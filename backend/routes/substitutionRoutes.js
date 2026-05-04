const express = require('express');
const router = express.Router();
const { runSubstitutionAI, getSubstitutions, updateSubstitutionStatus } = require('../controllers/substitutionController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/run', protect, admin, runSubstitutionAI);
router.get('/', protect, getSubstitutions);
router.put('/:id', protect, admin, updateSubstitutionStatus);

module.exports = router;
