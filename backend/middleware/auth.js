// REAL LOGIN (Member 1). Stub er jaygay eta boshe. Export gula same: authenticate, requireAdmin, requireMember
// req.user = { _id, name, email, role }
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    if (!header.startsWith('Bearer ')) return res.status(401).json({ message: 'Please login first' });
    const payload = jwt.verify(header.slice(7), process.env.JWT_SECRET); // 10 min por expire hole error dey
    const user = await User.findById(payload.id).select('name email role').lean();
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = user;
    next();
  } catch (e) {
    res.status(401).json({ message: 'Session expired or invalid. Please login again.' });
  }
};

exports.requireAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  res.status(403).json({ message: 'Admin only' });
};

exports.requireMember = (req, res, next) => {
  if (req.user && req.user.role === 'member') return next();
  res.status(403).json({ message: 'Only members can do this' });
};
