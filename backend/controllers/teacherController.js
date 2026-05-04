const User = require('../models/User');

// @desc    Get all teachers
// @route   GET /api/teachers
// @access  Private/Admin
exports.getTeachers = async (req, res) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('-password').populate('assignedClasses');
    res.json(teachers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a teacher
// @route   POST /api/teachers
// @access  Private/Admin
exports.createTeacher = async (req, res) => {
  try {
    const { name, email, password, department, subjects, eligibleWings, eligibleGrades, maxDailyPeriods } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const teacher = await User.create({
      name,
      email,
      password,
      role: 'teacher',
      department,
      subjects,
      eligibleWings,
      eligibleGrades,
      maxDailyPeriods,
    });

    res.status(201).json(teacher);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a teacher
// @route   PUT /api/teachers/:id
// @access  Private/Admin
exports.updateTeacher = async (req, res) => {
  try {
    const teacher = await User.findById(req.params.id);

    if (teacher) {
      teacher.name = req.body.name || teacher.name;
      teacher.email = req.body.email || teacher.email;
      teacher.department = req.body.department || teacher.department;
      teacher.subjects = req.body.subjects || teacher.subjects;
      teacher.eligibleWings = req.body.eligibleWings || teacher.eligibleWings;
      teacher.eligibleGrades = req.body.eligibleGrades || teacher.eligibleGrades;
      teacher.maxDailyPeriods = req.body.maxDailyPeriods || teacher.maxDailyPeriods;
      teacher.assignedClasses = req.body.assignedClasses || teacher.assignedClasses;
      
      if (req.body.password) {
        teacher.password = req.body.password;
      }

      const updatedTeacher = await teacher.save();
      res.json(updatedTeacher);
    } else {
      res.status(404).json({ message: 'Teacher not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a teacher
// @route   DELETE /api/teachers/:id
// @access  Private/Admin
exports.deleteTeacher = async (req, res) => {
  try {
    const teacher = await User.findById(req.params.id);

    if (teacher) {
      await User.deleteOne({ _id: req.params.id });
      res.json({ message: 'Teacher removed' });
    } else {
      res.status(404).json({ message: 'Teacher not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
