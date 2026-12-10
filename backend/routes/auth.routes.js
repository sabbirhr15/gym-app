// Member 1: F1 Registration/login, F2 Forgot/reset password
const router = require('express').Router();
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_TOKEN_SECONDS = 30;

const cleanEmail = (email) => String(email || '').trim().toLowerCase();
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
const makeJwt = (user) => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '10m' }); // F1: 10 min
const publicUser = (u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role });

// F1: Register
router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = cleanEmail(req.body.email);
    const password = String(req.body.password || '');

    if (!name) return res.status(400).json({ message: 'Name is required' });
    if (!EMAIL_REGEX.test(email)) return res.status(400).json({ message: 'Valid email is required' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });

    // email lowercase kora, tai Ali@x.com ar ali@x.com ek-i
    if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, role: 'member' });
    res.status(201).json({ token: makeJwt(user), user: publicUser(user) });
  })
);

// F1: Login
router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const email = cleanEmail(req.body.email);
    const password = String(req.body.password || '');
    const user = await User.findOne({ email });
    const ok = user && (await bcrypt.compare(password, user.passwordHash));
    if (!ok) return res.status(401).json({ message: 'Invalid email or password' });
    res.json({ token: makeJwt(user), user: publicUser(user) });
  })
);

// F2: Forgot password. Email thakuk na thakuk response same (format o same)
router.post(
  '/forgot',
  asyncHandler(async (req, res) => {
    const email = cleanEmail(req.body.email);
    const token = crypto.randomBytes(20).toString('hex');
    const link = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset/${token}`;

    const user = await User.findOne({ email });
    if (user) {
      user.resetTokenHash = hashToken(token);
      user.resetTokenExpires = new Date(Date.now() + RESET_TOKEN_SECONDS * 1000);
      await user.save();
      console.log(`[RESET LINK] ${email} -> ${link}  (valid ${RESET_TOKEN_SECONDS} seconds)`);
    }
    // email na thakle fake link dei (kaj korbe na), jate response dekhe bojha na jay email ache kina
    res.json({ message: 'If this email exists, a reset link has been generated.', resetLink: link });
  })
);

// F2: Reset password (token 30 sec, ek bar-i kaj kore)
router.post(
  '/reset/:token',
  asyncHandler(async (req, res) => {
    const password = String(req.body.password || '');
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });

    const passwordHash = await bcrypt.hash(password, 10);
    // find + update ek sathe: ek-i token duibar use hobe na
    const user = await User.findOneAndUpdate(
      { resetTokenHash: hashToken(req.params.token), resetTokenExpires: { $gt: new Date() } },
      { $set: { passwordHash }, $unset: { resetTokenHash: 1, resetTokenExpires: 1 } }
    );
    if (!user) return res.status(400).json({ message: 'Reset link is invalid, expired or already used' });
    res.json({ message: 'Password changed. You can login now.' });
  })
);

module.exports = router;
