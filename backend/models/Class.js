const mongoose = require('mongoose');

const classSchema = new mongoose.Schema({
  classId: {
    type: String, // e.g., '10A'
    required: true,
    unique: true,
  },
  grade: {
    type: Number,
    required: true,
  },
  section: {
    type: String,
    required: true,
  },
  wing: {
    type: String,
    enum: ['junior', 'middle', 'senior'],
    required: true,
  },
  classTeacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  subjects: [{
    subject: {
      type: String,
      required: true,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    }
  }]
}, {
  timestamps: true,
});

const Class = mongoose.model('Class', classSchema);
module.exports = Class;
