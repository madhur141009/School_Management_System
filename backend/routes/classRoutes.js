const express = require('express');
const router = express.Router();
const { getClasses, createClass, generateDefaultClasses, updateClass } = require('../controllers/classController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, admin, getClasses)
  .post(protect, admin, createClass);

router.post('/generate', protect, admin, generateDefaultClasses);

router.route('/:id')
  .put(protect, admin, updateClass);

module.exports = router;
