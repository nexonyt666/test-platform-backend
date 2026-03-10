const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'proctorAI_secret_2026';
const RESULTS_FILE = path.join(__dirname, '..', 'data', 'results.json');
const USERS_FILE = path.join(__dirname, '..', 'data', 'users.json');

// Midleware to check admin token (for now just simple auth)
const auth = require('../middleware/auth');

function readJsonFile(filePath) {
    try {
        if (!fs.existsSync(filePath)) return [];
        return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    } catch {
        return [];
    }
}

// GET /api/admin/results
router.get('/results', auth, (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Доступ запрещен. Требуются права администратора.' });
        }

        const results = readJsonFile(RESULTS_FILE);
        const users = readJsonFile(USERS_FILE);

        // Merge results with user details
        const enrichedResults = results.map(r => {
            const user = users.find(u => u.id === r.userId) || {};
            return {
                ...r,
                name: user.name || 'Unknown',
                faculty: user.faculty || '-',
                direction: user.direction || '-',
                citizenship: user.citizenship || '-'
            };
        });

        // Sort descending by date
        enrichedResults.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json(enrichedResults);
    } catch (err) {
        console.error("Admin fetch error:", err);
        res.status(500).json({ message: 'Ошибка получения данных' });
    }
});

module.exports = router;
