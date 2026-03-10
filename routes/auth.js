const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');

const JWT_SECRET = process.env.JWT_SECRET || 'proctorAI_secret_2026';
const DB_FILE = path.join(__dirname, '..', 'data', 'users.json');

// ── Ensure data directory and users file exist ─────────────────────
function ensureDB() {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify([]));
}

function readUsers() {
    ensureDB();
    try { return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8')); }
    catch { return []; }
}

function writeUsers(users) {
    ensureDB();
    fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2));
}

// ── POST /api/auth/register ────────────────────────────────────────
router.post('/register', async (req, res) => {
    const { name, email, password, citizenship, faculty, direction, specialty } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Имя, почта и пароль обязательны' });
    }

    const users = readUsers();

    // Check if email already taken
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        return res.status(409).json({ message: 'Пользователь с этой почтой уже зарегистрирован' });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 12);
        const newUser = {
            id: Date.now().toString(),
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            citizenship: citizenship || '',
            faculty: faculty || '',
            direction: direction || '',
            specialty: specialty || '',
            createdAt: new Date().toISOString(),
        };

        users.push(newUser);
        writeUsers(users);

        const token = jwt.sign(
            { id: newUser.id, email: newUser.email },
            JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.status(201).json({
            token,
            user: { id: newUser.id, name: newUser.name, email: newUser.email },
        });
    } catch (err) {
        console.error('Register error:', err);
        res.status(500).json({ message: 'Ошибка сервера' });
    }
});

// ── POST /api/auth/login ───────────────────────────────────────────
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Укажите почту и пароль' });
    }

    const users = readUsers();
    const user = users.find(u => u.email === email.toLowerCase());

    if (!user) {
        return res.status(401).json({ message: 'Неверная почта или пароль' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
        return res.status(401).json({ message: 'Неверная почта или пароль' });
    }

    const token = jwt.sign(
        { id: user.id, email: user.email },
        JWT_SECRET,
        { expiresIn: '8h' }
    );

    res.json({
        token,
        user: { id: user.id, name: user.name, email: user.email },
    });
});

// ── POST /api/auth/admin-login ─────────────────────────────────────
router.post('/admin-login', (req, res) => {
    const { email, password } = req.body;

    // Hardcoded simple admin credentials
    if (email === 'admin' && password === 'admin') {
        const token = jwt.sign(
            { id: 'admin_sys', role: 'admin' },
            JWT_SECRET,
            { expiresIn: '12h' }
        );

        return res.json({
            token,
            user: { id: 'admin_sys', name: 'Super Admin', email: 'admin' },
        });
    }

    return res.status(401).json({ message: 'Неверный логин или пароль администратора' });
});

// ── GET /api/auth/me ───────────────────────────────────────────────
router.get('/me', (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ message: 'Нет токена' });

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const users = readUsers();
        const user = users.find(u => u.id === decoded.id);
        if (!user) return res.status(401).json({ message: 'Пользователь не найден' });
        res.json({ id: user.id, name: user.name, email: user.email });
    } catch {
        res.status(401).json({ message: 'Недействительный токен' });
    }
});

module.exports = router;
