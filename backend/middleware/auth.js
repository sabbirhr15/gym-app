// ============================================================
// STUB LOGIN (skeleton). Member 1 ei ekta file replace korbe real JWT diye.
// Export gula (authenticate, requireAdmin, requireMember) same thakbe.
// req.user = { _id, name, email, role }
// ============================================================
const User = require('../models/User');

exports.authenticate = async (req, res, next) => {
  try {
    const id = req.headers['x-user-id'];
    const query = id ? User.findById(id) : User.findOne({ email: process.env.STUB_DEFAULT_EMAIL || 'ali@x.com' });
    const user = await query.select('name email role').lean();
    if (!user) return res.status(401).json({ message: 'Stub user paoa jay nai. "npm run seed" chalao.' });
    req.user = user;
    next();
  } catch (e) {
    res.status(401).json({ message: 'Invalid x-user-id' });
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
