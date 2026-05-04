const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  admissionId: {
    type: String,
    required: true,
    unique: true,
  },
  rollNo: {
    type: Number,
  },
  class: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Class',
    required: true,
  },
  photo: {
    type: String, // Base64 or URL
  }
}, {
  timestamps: true,
});

// Index for efficient sorting by admissionId within a class
studentSchema.index({ class: 1, admissionId: 1 });

const Student = mongoose.model('Student', studentSchema);
module.exports = Student;
