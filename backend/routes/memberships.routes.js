// Member 2: F4 Buy a membership
const router = require('express').Router();
const Plan = require('../models/Plan');
const Membership = require('../models/Membership');
const { authenticate, requireMember } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { dhakaToday, addDays } = require('../utils/dates');

router.post(
  '/',
  authenticate,
  requireMember,
  asyncHandler(async (req, res) => {
    if (!req.body.planId) return res.status(400).json({ message: 'planId is required' });
    const plan = await Plan.findById(req.body.planId);
    if (!plan) return res.status(404).json({ message: 'Plan not found' });

    const today = dhakaToday();
    // Shob theke shesh hoy ja membership, seta ekhono cholche/baki thakle tar porer din theke shuru (overlap nai)
    const latest = await Membership.findOne({ user: req.user._id }).sort({ endDate: -1 });
    const startDate = latest && latest.endDate >= today ? addDays(latest.endDate, 1) : today;
    const endDate = addDays(startDate, plan.durationDays); // end = start + duration

    const membership = await Membership.create({ user: req.user._id, plan: plan._id, startDate, endDate });
    res.status(201).json({ membership: await membership.populate('plan') });
  })
);

router.get(
  '/mine',
  authenticate,
  asyncHandler(async (req, res) => {
    const today = dhakaToday();
    const list = await Membership.find({ user: req.user._id }).populate('plan').sort({ startDate: -1 }).lean();
    const memberships = list.map((m) => ({
      ...m,
      status: m.endDate < today ? 'expired' : m.startDate > today ? 'upcoming' : 'active',
    }));
    res.json({ memberships });
  })
);

module.exports = router;
