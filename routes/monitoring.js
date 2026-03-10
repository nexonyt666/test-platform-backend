const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => {
        cb(null, `violation-${Date.now()}${path.extname(file.originalname)}`);
    }
});

const upload = multer({ storage });

let violationsCount = {}; // Mock in-memory violation tracker per exam session

router.post('/violation', auth, (req, res) => {
    const { type, exam_id } = req.body;

    if (!violationsCount[exam_id]) violationsCount[exam_id] = 0;
    violationsCount[exam_id]++;

    const isTerminated = violationsCount[exam_id] >= 3;

    res.json({
        message: 'Violation recorded',
        count: violationsCount[exam_id],
        terminated: isTerminated
    });
});

router.post('/screenshot', auth, upload.single('screenshot'), (req, res) => {
    res.json({
        message: 'Screenshot uploaded',
        url: `/uploads/${req.file.filename}`
    });
});

module.exports = router;
