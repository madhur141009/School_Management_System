const Substitution = require('../models/Substitution');
const Attendance = require('../models/Attendance');
const Timetable = require('../models/Timetable');
const User = require('../models/User');
const Class = require('../models/Class');

// The Core AI Substitution Algorithm
// Triggered manually or by Cron Job
// @desc    Run AI Substitution Algorithm
// @route   POST /api/substitution/run
// @access  Private/Admin
exports.runSubstitutionAI = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDay = days[new Date().getDay()];

    if (currentDay === 'Sunday') {
      return res.json({ message: 'No substitutions needed on Sunday' });
    }

    // 1. Find absent teachers
    // Simplification: ANY teacher who is NOT in the attendance table for today as 'present' is considered absent.
    const allTeachers = await User.find({ role: 'teacher' });
    const presentAttendances = await Attendance.find({ date: today, status: 'present' });
    const presentTeacherIds = presentAttendances.map(a => a.teacher.toString());
    
    const absentTeachers = allTeachers.filter(t => !presentTeacherIds.includes(t._id.toString()));

    if (absentTeachers.length === 0) {
      return res.json({ message: 'All teachers present. No substitutions needed.' });
    }

    let generatedSubstitutions = [];
    await Substitution.deleteMany({ date: today, status: 'PENDING' }); // clear previous pending for today

    // 2. Process each absent teacher
    for (let absentTeacher of absentTeachers) {
      // Find what classes they were supposed to teach today
      const absentSchedule = await Timetable.find({ teacher: absentTeacher._id, day: currentDay }).populate('class');

      if (absentSchedule.length === 0) continue;

      for (let period of absentSchedule) {
        // Find all other teachers
        const availableTeachers = allTeachers.filter(t => t._id.toString() !== absentTeacher._id.toString() && presentTeacherIds.includes(t._id.toString()));
        
        let bestSubstitute = null;
        let highestScore = -1;
        let bestReasoning = '';

        for (let candidate of availableTeachers) {
          let score = 0;
          let reasons = [];

          // Constraints
          // 5. Free Period Check: Ensure candidate doesn't already have a class in this period
          const candidateSchedule = await Timetable.find({ teacher: candidate._id, day: currentDay });
          const isBusy = candidateSchedule.some(s => s.periodNumber === period.periodNumber);
          if (isBusy) continue; // Hard constraint

          // 6. Daily Load Check: Ensure candidate is under maxDailyPeriods
          // We also need to factor in already assigned substitutions for today
          const existingSubs = await Substitution.find({ substituteTeacher: candidate._id, date: today });
          const totalLoadToday = candidateSchedule.length + existingSubs.length;
          
          if (totalLoadToday >= (candidate.maxDailyPeriods || 6)) continue; // Hard constraint

          // 2. Wing Eligibility Constraint
          const classObj = period.class;
          if (!candidate.eligibleWings.includes(classObj.wing)) continue; // Hard constraint

          // SCORING LOGIC
          // 1. Subject Match First
          const isSameSubject = candidate.subjects.includes(period.subject);
          if (isSameSubject) {
            score += 40;
            reasons.push('Matches Subject');
          } else if (candidate.department === absentTeacher.department) {
            score += 20;
            reasons.push('Same Department');
          }

          // 3. Grade Eligibility Constraint
          const isGradeEligible = candidate.eligibleGrades.includes(classObj.grade);
          if (isGradeEligible) {
            score += 30;
            reasons.push('Eligible for Grade');
          } else {
             // Let's make grade a strong preference, but not absolute hard constraint (emergency fallback allowed if wing matches)
             score -= 10;
          }

          // 4. Assigned Class Priority
          const isAssignedToClass = candidate.assignedClasses.includes(classObj._id);
          if (isAssignedToClass) {
            score += 20;
            reasons.push('Already teaches this class');
          }

          // 7. Fairness Balancing (prefer teachers with lower current load)
          score += (10 - totalLoadToday) * 2; // the lower the load, the higher the score
          reasons.push(`Load: ${totalLoadToday}`);

          if (score > highestScore) {
            highestScore = score;
            bestSubstitute = candidate;
            bestReasoning = reasons.join(', ');
          }
        }

        if (bestSubstitute) {
          const sub = await Substitution.create({
            absentTeacher: absentTeacher._id,
            substituteTeacher: bestSubstitute._id,
            date: today,
            periodNumber: period.periodNumber,
            class: period.class._id,
            status: 'PENDING',
            confidenceScore: Math.min(100, highestScore), // normalize to max 100
            reasoning: bestReasoning
          });
          generatedSubstitutions.push(sub);
        }
      }
    }

    res.json({ message: `AI generated ${generatedSubstitutions.length} substitutions.`, substitutions: generatedSubstitutions });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all substitutions
// @route   GET /api/substitution
// @access  Private
exports.getSubstitutions = async (req, res) => {
  try {
    const subs = await Substitution.find()
      .populate('absentTeacher', 'name')
      .populate('substituteTeacher', 'name')
      .populate('class', 'classId grade section')
      .sort({ date: -1 });
    res.json(subs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update substitution status
// @route   PUT /api/substitution/:id
// @access  Private/Admin
exports.updateSubstitutionStatus = async (req, res) => {
  try {
    const { status, substituteTeacher } = req.body;
    const sub = await Substitution.findById(req.params.id);
    
    if (!sub) return res.status(404).json({ message: 'Not found' });

    if (status) sub.status = status;
    if (substituteTeacher) sub.substituteTeacher = substituteTeacher;

    await sub.save();
    res.json(sub);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
