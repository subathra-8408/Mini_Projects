
require('dotenv').config();

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const path = require('path');

const { PORT = 3000, JWT_SECRET, JWT_EXPIRES_IN = '15m' } = process.env;

if (!JWT_SECRET || JWT_SECRET.length < 32) {
    console.error('JWT_SECRET is missing or shorter than 32 characters.');
    process.exit(1);
}

const app = express();

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Demo customer data
const users = [
    {
        id: 1,
        username: 'arun',
        hash: bcrypt.hashSync('Arun@123', 10),
        name: 'Arun Kumar',
        account: 'XXXX-XXXX-4521',
        balance: 58250.75
    },
    {
        id: 2,
        username: 'priya',
        hash: bcrypt.hashSync('Priya@123', 10),
        name: 'Priya Sharma',
        account: 'XXXX-XXXX-7834',
        balance: 124900.00
    }
];

const DUMMY_HASH = bcrypt.hashSync('no-such-user', 10);

const attempts = new Map();
const revokedTokens = new Set();

const MAX_ATTEMPTS = 3;
const LOCK_MS = 60 * 1000;

// Customer Login
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body || {};

    if (typeof username !== 'string' || typeof password !== 'string' ||
        !username || !password) {
        return res.status(400).json({
            message: 'Username and password are required'
        });
    }

    const record = attempts.get(username) || {
        count: 0,
        lockedUntil: 0
    };

    if (record.lockedUntil > Date.now()) {
        return res.status(429).json({
            message: 'Account locked. Try again after 1 minute'
        });
    }

    const user = users.find(u => u.username === username);

    const match = await bcrypt.compare(
        password,
        user ? user.hash : DUMMY_HASH
    );

    if (!user || !match) {
        record.count++;

        if (record.count >= MAX_ATTEMPTS) {
            record.count = 0;
            record.lockedUntil = Date.now() + LOCK_MS;
        }

        attempts.set(username, record);

        return res.status(401).json({
            message: 'Invalid username or password'
        });
    }

    attempts.delete(username);

    const token = jwt.sign(
        {
            sub: String(user.id),
            username: user.username
        },
        JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: JWT_EXPIRES_IN,
            jwtid: crypto.randomUUID()
        }
    );

    res.json({
        message: 'Login successful',
        token
    });
});

// Authentication Middleware
function authenticate(req, res, next) {
    const [scheme, token] =
        (req.headers.authorization || '').split(' ');

    if (scheme !== 'Bearer' || !token) {
        return res.status(401).json({
            message: 'Access token missing'
        });
    }

    try {
        const payload = jwt.verify(
            token,
            JWT_SECRET,
            { algorithms: ['HS256'] }
        );

        if (revokedTokens.has(payload.jti)) {
            return res.status(401).json({
                message: 'Token has been logged out'
            });
        }

        req.auth = payload;
        next();

    } catch (err) {
        const message =
            err.name === 'TokenExpiredError'
                ? 'Token expired'
                : 'Invalid token';

        res.status(401).json({ message });
    }
}

// Protected Account Details
app.get('/api/account', authenticate, (req, res) => {
    const user = users.find(
        u => String(u.id) === req.auth.sub
    );

    if (!user) {
        return res.status(404).json({
            message: 'User not found'
        });
    }

    const { name, account, balance } = user;

    res.json({ name, account, balance });
});

// Logout
app.post('/api/logout', authenticate, (req, res) => {
    revokedTokens.add(req.auth.jti);

    res.json({
        message: 'Logged out successfully'
    });
});

app.listen(PORT, () => {
    console.log(`Bank portal running at http://localhost:${PORT}`);
});
