// Member 2: F3 Plans (admin)
const router = require('express').Router();
const Plan = require('../models/Plan');
const Membership = require('../models/Membership');
const { authenticate, requireAdmin } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

function validatePlan(body) {
  const name = String(body.name || '').trim();
  const durationDays = Number(body.durationDays);
  const price = Number(body.price);
  if (!name) return { error: 'Plan name is required' };
  if (!Number.isInteger(durationDays) || durationDays < 7 || durationDays > 365)
    return { error: 'Duration must be a whole number from 7 to 365 days' };
  if (!(price > 0)) return { error: 'Price must be greater than 0' };
  return { data: { name, durationDays, price } };
}

// Shobai plan dekhte pare
router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    res.json({ plans: await Plan.find().sort({ durationDays: 1 }) });
  })
);

router.post(
  '/',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { error, data } = validatePlan(req.body);
    if (error) return res.status(400).json({ message: error });
    res.status(201).json({ plan: await Plan.create(data) });
  })
);

router.put(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { error, data } = validatePlan(req.body);
    if (error) return res.status(400).json({ message: error });
    const plan = await Plan.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    res.json({ plan });
  })
);

router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    if (await Membership.exists({ plan: req.params.id }))
      return res.status(409).json({ message: 'This plan has memberships, cannot delete' });
    const plan = await Plan.findByIdAndDelete(req.params.id);
    if (!plan) return res.status(404).json({ message: 'Plan not found' });
    res.json({ message: 'Plan deleted' });
  })
);

module.exports = router;
