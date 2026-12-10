// Stub only: user switcher dropdown er jonno user list. Member 1 real login e eta faka kore dibe.
const router = require('express').Router();
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

router.get(
  '/users',
  asyncHandler(async (req, res) => {
    const users = await User.find().select('name email role').sort({ role: 1, name: 1 }).lean();
    res.json({ users });
  })
);

module.exports = router;
