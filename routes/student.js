const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Get static faculties/specialties
router.get('/faculties', (req, res) => {
    res.json(['Computer Science', 'Modern Arts', 'Engineering', 'Medicine']);
});

router.get('/specialties', (req, res) => {
    res.json(['Software Engineering', 'AI & ML', 'Data Science', 'Cybersecurity']);
});

router.post('/profile', auth, (req, res) => {
    const { citizenship, faculty, direction, specialty } = req.body;
    // Save to DB in real app
    res.json({ message: 'Profile updated successfully', profile: { user_id: req.user.id, faculty, specialty } });
});

module.exports = router;
