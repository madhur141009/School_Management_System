const Class = require('../models/Class');
const User = require('../models/User');

// @desc    Get all classes
// @route   GET /api/classes
// @access  Private/Admin
exports.getClasses = async (req, res) => {
  try {
    const classes = await Class.find().populate('classTeacher', 'name email').populate('subjects.teacher', 'name');
    res.json(classes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a single class
// @route   POST /api/classes
// @access  Private/Admin
exports.createClass = async (req, res) => {
  try {
    const { classId, grade, section, wing, classTeacher, subjects } = req.body;
    
    const classExists = await Class.findOne({ classId });
    if (classExists) {
      return res.status(400).json({ message: 'Class already exists' });
    }

    const newClass = await Class.create({
      classId,
      grade,
      section,
      wing,
      classTeacher,
      subjects,
    });

    res.status(201).json(newClass);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auto-generate default classes (1A-12C)
// @route   POST /api/classes/generate
// @access  Private/Admin
exports.generateDefaultClasses = async (req, res) => {
  try {
    const sections = ['A', 'B', 'C'];
    const generatedClasses = [];

    for (let grade = 1; grade <= 12; grade++) {
      let wing = 'junior';
      if (grade >= 6 && grade <= 8) wing = 'middle';
      if (grade >= 9 && grade <= 12) wing = 'senior';

      for (let section of sections) {
        const classId = `${grade}${section}`;
        const classExists = await Class.findOne({ classId });
        
        if (!classExists) {
          const newClass = await Class.create({
            classId,
            grade,
            section,
            wing,
          });
          generatedClasses.push(newClass);
        }
      }
    }

    res.status(201).json({ message: `${generatedClasses.length} classes generated`, classes: generatedClasses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a class
// @route   PUT /api/classes/:id
// @access  Private/Admin
exports.updateClass = async (req, res) => {
  try {
    const classToUpdate = await Class.findById(req.params.id);

    if (classToUpdate) {
      classToUpdate.classTeacher = req.body.classTeacher || classToUpdate.classTeacher;
      classToUpdate.subjects = req.body.subjects || classToUpdate.subjects;
      
      const updatedClass = await classToUpdate.save();
      res.json(updatedClass);
    } else {
      res.status(404).json({ message: 'Class not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
