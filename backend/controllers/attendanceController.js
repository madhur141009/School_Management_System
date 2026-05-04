const Attendance = require('../models/Attendance');
const User = require('../models/User');
const axios = require('axios');

const PYTHON_SERVICE_URL = 'http://localhost:5001';

// @desc    Teacher Face Check-In
// @route   POST /api/attendance/check-in
// @access  Private/Teacher
exports.checkIn = async (req, res) => {
  try {
    const { image } = req.body; // Base64 image
    
    if (!image) {
      return res.status(400).json({ message: 'No image provided' });
    }

    // Call Python Face Recognition Service
    let recognitionResult;
    try {
      const response = await axios.post(`${PYTHON_SERVICE_URL}/recognize`, { image });
      recognitionResult = response.data;
    } catch (error) {
      return res.status(401).json({ 
        message: error.response?.data?.error || 'Face recognition service failed' 
      });
    }

    const matchedTeacherId = recognitionResult.teacherId;

    // Verify it matches the logged in user (optional, but good for security)
    if (matchedTeacherId !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Face does not match your profile' });
    }

    // Create or Update Attendance Record
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let attendance = await Attendance.findOne({
      teacher: req.user._id,
      date: today,
    });

    if (attendance) {
      if (attendance.status === 'present') {
        return res.status(400).json({ message: 'Already checked in today' });
      }
      attendance.status = 'present';
      attendance.checkInTime = new Date();
      await attendance.save();
    } else {
      attendance = await Attendance.create({
        teacher: req.user._id,
        date: today,
        status: 'present',
        checkInTime: new Date(),
      });
    }

    res.json({ message: 'Check-in successful', attendance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin Register Teacher Face
// @route   POST /api/attendance/register-face
// @access  Private/Admin
exports.registerFace = async (req, res) => {
  try {
    const { teacherId, images } = req.body; // Array of base64 images

    if (!teacherId || !images || images.length === 0) {
      return res.status(400).json({ message: 'Teacher ID and images are required' });
    }

    // Call Python Service
    try {
      await axios.post(`${PYTHON_SERVICE_URL}/register`, { teacherId, images });
    } catch (error) {
      return res.status(400).json({ 
        message: error.response?.data?.error || 'Face registration failed' 
      });
    }

    // Update User Model
    await User.findByIdAndUpdate(teacherId, { hasRegisteredFace: true });

    res.json({ message: 'Face registered successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Admin Kiosk Face Check-In
// @route   POST /api/attendance/kiosk-check-in
// @access  Private/Admin
exports.kioskCheckIn = async (req, res) => {
  try {
    const { image } = req.body;
    
    if (!image) {
      return res.status(400).json({ message: 'No image provided' });
    }

    // Call Python Face Recognition Service
    let recognitionResult;
    try {
      const response = await axios.post(`${PYTHON_SERVICE_URL}/recognize`, { image });
      recognitionResult = response.data;
    } catch (error) {
      return res.status(401).json({ 
        message: error.response?.data?.error || 'Face recognition service failed' 
      });
    }

    const matchedTeacherId = recognitionResult.teacherId;

    // Fetch the matched teacher to get their name
    const matchedTeacher = await User.findById(matchedTeacherId);
    if (!matchedTeacher) {
      return res.status(404).json({ message: 'Teacher not found in database' });
    }

    // Create or Update Attendance Record
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let attendance = await Attendance.findOne({
      teacher: matchedTeacherId,
      date: today,
    });

    if (attendance) {
      if (attendance.status === 'present') {
        return res.status(400).json({ message: `Teacher ${matchedTeacher.name} already checked in today` });
      }
      attendance.status = 'present';
      attendance.checkInTime = new Date();
      await attendance.save();
    } else {
      attendance = await Attendance.create({
        teacher: matchedTeacherId,
        date: today,
        status: 'present',
        checkInTime: new Date(),
      });
    }

    res.json({ message: `Check-in successful! Welcome, ${matchedTeacher.name}!`, attendance });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
