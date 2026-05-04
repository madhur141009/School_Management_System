const express = require('express');
const router = express.Router();
const { getTimetableByClass, getTimetableByTeacher, saveTimetableEntry, generateTimetable } = require('../controllers/timetableController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/class/:classId', protect, getTimetableByClass);
router.get('/teacher/:teacherId', protect, getTimetableByTeacher);
router.post('/entry', protect, admin, saveTimetableEntry);
router.post('/generate', protect, admin, generateTimetable);

module.exports = router;
