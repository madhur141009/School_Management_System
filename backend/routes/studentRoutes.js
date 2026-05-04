const express = require('express');
const router = express.Router();
const Student = require('../models/Student');
const StudentAttendance = require('../models/StudentAttendance');
const { protect } = require('../middleware/authMiddleware');

// @desc    Get all students (optionally by class)
// @route   GET /api/students
router.get('/', protect, async (req, res) => {
  try {
    const { classId } = req.query;
    const query = classId ? { class: classId } : {};
    const students = await Student.find(query).sort({ rollNo: 1 });
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add a new student
// @route   POST /api/students
router.post('/', protect, async (req, res) => {
  try {
    const { name, admissionId, classId, photo } = req.body;
    
    const student = await Student.create({
      name,
      admissionId,
      class: classId,
      photo
    });

    // Re-calculate roll numbers for the class
    await updateRollNumbers(classId);

    const updatedStudent = await Student.findById(student._id);
    res.status(201).json(updatedStudent);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Update a student
// @route   PUT /api/students/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const oldClassId = student.class.toString();
    
    Object.assign(student, req.body);
    await student.save();

    // If class changed, update roll numbers for both old and new classes
    if (req.body.class && req.body.class !== oldClassId) {
      await updateRollNumbers(oldClassId);
      await updateRollNumbers(req.body.class);
    } else {
      await updateRollNumbers(student.class);
    }

    res.json(student);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Delete a student
// @route   DELETE /api/students/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const classId = student.class;
    await student.deleteOne();

    // Re-calculate roll numbers
    await updateRollNumbers(classId);

    res.json({ message: 'Student removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Mark student attendance
// @route   POST /api/students/attendance
router.post('/attendance', protect, async (req, res) => {
  try {
    const { attendanceRecords, classId, date } = req.body;
    
    // Time Restriction: Only allow attendance marking before 12:00 PM
    const now = new Date();
    if (now.getHours() >= 12) {
      return res.status(403).json({ message: 'Attendance window closed. It is after 12:00 PM.' });
    }

    const startOfDay = new Date(date);
    startOfDay.setHours(0,0,0,0);
    
    const operations = attendanceRecords.map(record => ({
      updateOne: {
        filter: { student: record.studentId, date: startOfDay },
        update: { 
          status: record.status, 
          class: classId,
          markedBy: req.user._id 
        },
        upsert: true
      }
    }));

    await StudentAttendance.bulkWrite(operations);
    res.json({ message: 'Attendance marked successfully' });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Helper function to update roll numbers based on admissionId ascending
async function updateRollNumbers(classId) {
  const students = await Student.find({ class: classId }).sort({ admissionId: 1 });
  
  const updates = students.map((student, index) => ({
    updateOne: {
      filter: { _id: student._id },
      update: { rollNo: index + 1 }
    }
  }));

  if (updates.length > 0) {
    await Student.bulkWrite(updates);
  }
}

// @desc    Get attendance report
// @route   GET /api/students/attendance/report
router.get('/attendance/report', protect, async (req, res) => {
  try {
    const { date, classId } = req.query;
    const startOfDay = new Date(date);
    startOfDay.setHours(0,0,0,0);
    
    const attendance = await StudentAttendance.find({
      date: startOfDay,
      class: classId
    }).populate('student');
    
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
