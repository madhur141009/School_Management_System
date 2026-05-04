const express = require('express');
const router = express.Router();
const { getTeachers, createTeacher, updateTeacher, deleteTeacher } = require('../controllers/teacherController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, admin, getTeachers)
  .post(protect, admin, createTeacher);

router.route('/:id')
  .put(protect, admin, updateTeacher)
  .delete(protect, admin, deleteTeacher);

module.exports = router;
