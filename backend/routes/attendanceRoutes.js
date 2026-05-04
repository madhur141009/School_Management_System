const express = require('express');
const router = express.Router();
const { checkIn, registerFace, kioskCheckIn } = require('../controllers/attendanceController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/check-in', protect, checkIn);
router.post('/register-face', protect, admin, registerFace);
router.post('/kiosk-check-in', protect, admin, kioskCheckIn);

// @desc    Get attendance report
// @route   GET /api/attendance/report
router.get('/report', protect, admin, async (req, res) => {
  try {
    const { date } = req.query;
    const startOfDay = new Date(date);
    startOfDay.setHours(0,0,0,0);
    
    const attendance = await require('../models/Attendance').find({
      date: startOfDay
    }).populate('teacher', 'name email department');
    
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
