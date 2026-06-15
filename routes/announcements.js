const express = require('express');
const router = express.Router();
const Announcement = require('../models/Announcement');
const { authenticateToken } = require('../middleware/auth');

router.get('/', async (req, res) => {
  try {
    const announcements = await Announcement.find().sort({ createdAt: -1 });
    res.json({ code: 200, data: announcements, count: announcements.length });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) {
      return res.status(404).json({ code: 404, message: 'Announcement not found' });
    }
    res.json({ code: 200, data: announcement });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

router.get('/role/:role', async (req, res) => {
  try {
    const { role } = req.params;
    const validRoles = ['all', 'admin', 'teacher', 'student'];
    const query = validRoles.includes(role)
      ? { $or: [{ targetRole: role }, { targetRole: 'all' }] }
      : { targetRole: 'all' };
    const announcements = await Announcement.find(query).sort({ createdAt: -1 });
    res.json({ code: 200, data: announcements, count: announcements.length });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, message, targetRole } = req.body;
    if (!title || !message) {
      return res.status(400).json({ code: 400, message: 'Title and message are required' });
    }
    const announcement = new Announcement({
      title,
      message,
      targetRole: targetRole || 'all',
      createdBy: req.user.username || 'unknown',
    });
    const saved = await announcement.save();
    res.status(201).json({ code: 200, data: saved, message: 'Announcement created successfully' });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { title, message, targetRole } = req.body;
    const existing = await Announcement.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ code: 404, message: 'Announcement not found' });
    }
    if (title !== undefined) existing.title = title;
    if (message !== undefined) existing.message = message;
    if (targetRole !== undefined) existing.targetRole = targetRole;
    const updated = await existing.save();
    res.json({ code: 200, data: updated, message: 'Announcement updated successfully' });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const result = await Announcement.findByIdAndDelete(req.params.id);
    if (!result) {
      return res.status(404).json({ code: 404, message: 'Announcement not found' });
    }
    res.json({ code: 200, message: 'Announcement deleted successfully' });
  } catch (err) {
    res.status(500).json({ code: 500, message: err.message });
  }
});

module.exports = router;
