const Timetable = require('../models/Timetable');
const Class = require('../models/Class');
const User = require('../models/User');

// @desc    Get timetable by class
// @route   GET /api/timetable/class/:classId
// @access  Private
exports.getTimetableByClass = async (req, res) => {
  try {
    const timetable = await Timetable.find({ class: req.params.classId })
      .populate('teacher', 'name department')
      .sort({ day: 1, periodNumber: 1 });
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get timetable by teacher
// @route   GET /api/timetable/teacher/:teacherId
// @access  Private
exports.getTimetableByTeacher = async (req, res) => {
  try {
    const timetable = await Timetable.find({ teacher: req.params.teacherId })
      .populate('class', 'classId grade section wing')
      .sort({ day: 1, periodNumber: 1 });
    res.json(timetable);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create/Update a single timetable entry
// @route   POST /api/timetable/entry
// @access  Private/Admin
exports.saveTimetableEntry = async (req, res) => {
  try {
    const { classId, day, periodNumber, subject, teacherId } = req.body;

    let entry = await Timetable.findOne({ class: classId, day, periodNumber });
    if (entry) {
      entry.subject = subject;
      entry.teacher = teacherId;
      await entry.save();
    } else {
      entry = await Timetable.create({
        class: classId,
        day,
        periodNumber,
        subject,
        teacher: teacherId,
      });
    }
    res.json(entry);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Generate default timetable
// @route   POST /api/timetable/generate
// @access  Private/Admin
exports.generateTimetable = async (req, res) => {
  try {
    await Timetable.deleteMany({}); // Clear existing

    const classes = await Class.find().populate('subjects.teacher');
    const teachers = await User.find({ role: 'teacher' });
    
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const periods = ['CT', '0', '1', '2', '3', '4', '5'];
    let entries = [];

    // Track daily periods per teacher
    // shape: { teacherId: { 'Monday': 3, 'Tuesday': 2, ... } }
    let teacherLoad = {};
    teachers.forEach(t => {
      teacherLoad[t._id.toString()] = {
        Monday: 0, Tuesday: 0, Wednesday: 0, Thursday: 0, Friday: 0, Saturday: 0
      };
    });

    for (let currentClass of classes) {
      const classTeacherId = currentClass.classTeacher ? currentClass.classTeacher.toString() : null;
      
      for (let day of days) {
        for (let periodNumber of periods) {
          
          if (periodNumber === 'CT' || periodNumber === '0') {
            if (classTeacherId) {
              entries.push({
                class: currentClass._id,
                day,
                periodNumber,
                subject: periodNumber === 'CT' ? 'Class Teacher Time' : 'Zero Period',
                teacher: classTeacherId
              });
              if (teacherLoad[classTeacherId]) teacherLoad[classTeacherId][day]++;
            }
            continue;
          }

          if (!currentClass.subjects || currentClass.subjects.length === 0) continue;

          // Simplistic algorithm: Rotate through subjects assigned to class
          const numericPeriod = parseInt(periodNumber);
          const subjectObj = currentClass.subjects[numericPeriod % currentClass.subjects.length];
          const teacherId = subjectObj.teacher?._id?.toString() || subjectObj.teacher;
          
          if (!teacherId) continue;

          // Constraints: Check if teacher is free & maxDailyPeriods not exceeded
          const teacher = teachers.find(t => t._id.toString() === teacherId);
          if (!teacher) continue;

          const isFree = !entries.some(e => e.teacher === teacherId && e.day === day && e.periodNumber === periodNumber);
          const underLoad = teacherLoad[teacherId][day] < (teacher.maxDailyPeriods || 6);

          if (isFree && underLoad) {
            entries.push({
              class: currentClass._id,
              day,
              periodNumber,
              subject: subjectObj.subject,
              teacher: teacherId
            });
            teacherLoad[teacherId][day]++;
          }
        }
      }
    }

    if (entries.length > 0) {
      await Timetable.insertMany(entries);
    }

    res.json({ message: 'Default timetable generated successfully', count: entries.length });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
