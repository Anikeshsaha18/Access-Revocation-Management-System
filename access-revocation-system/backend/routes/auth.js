const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, role, adminCode } = req.body;
    if (typeof name !== 'string' || !name.trim()
      || typeof email !== 'string' || !email.trim()
      || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (await User.findOne({ email: normalizedEmail }))
      return res.status(409).json({ error: 'EMAIL_TAKEN' });

    let finalRole = 'USER';
    if (role === 'ADMIN') {
      const code = process.env.ADMIN_SIGNUP_CODE || '';
      if (!code) return res.status(403).json({ error: 'ADMIN_SIGNUP_DISABLED' });
      if (adminCode !== code) return res.status(403).json({ error: 'INVALID_ADMIN_CODE' });
      finalRole = 'ADMIN';
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash, role: finalRole });

    res.status(201).json({ id: user._id });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ error: 'EMAIL_TAKEN' });
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
      return res.status(401).json({ error: 'INVALID_CREDENTIALS' });

    const token = generateToken(user);
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role, accessStatus: user.accessStatus } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;