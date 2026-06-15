const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: 200,
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
  },
  targetRole: {
    type: String,
    enum: ['all', 'admin', 'teacher', 'student'],
    default: 'all',
  },
  createdBy: {
    type: String,
    required: [true, 'Creator email is required'],
    trim: true,
  },
}, {
  timestamps: true,
});

announcementSchema.index({ targetRole: 1, createdAt: -1 });

module.exports = mongoose.model('Announcement', announcementSchema);
