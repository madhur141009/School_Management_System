const mongoose = require('mongoose');

const substitutionSchema = new mongoose.Schema({
  absentTeacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  substituteTeacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  periodNumber: {
    type: String,
    required: true,
  },
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true,
  },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED'],
    default: 'PENDING',
  },
  confidenceScore: {
    type: Number, // Percentage 0-100
  },
  reasoning: {
    type: String,
  }
}, {
  timestamps: true,
});

const Substitution = mongoose.model('Substitution', substitutionSchema);
module.exports = Substitution;
