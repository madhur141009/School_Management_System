const mongoose = require('mongoose');

const timetableSchema = new mongoose.Schema({
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true,
  },
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    required: true,
  },
  periodNumber: {
    type: String,
    required: true,
  },
  subject: {
    type: String,
    required: true,
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  }
}, {
  timestamps: true,
});

// Avoid overlapping periods for a teacher or a class
timetableSchema.index({ teacher: 1, day: 1, periodNumber: 1 }, { unique: true });
timetableSchema.index({ class: 1, day: 1, periodNumber: 1 }, { unique: true });

const Timetable = mongoose.model('Timetable', timetableSchema);
module.exports = Timetable;
