// Member 2: F3 Classes (admin)
const router = require('express').Router();
const GymClass = require('../models/GymClass');
const ClassBooking = require('../models/ClassBooking');
const { authenticate, requireAdmin } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');

function validateClass(body) {
  const title = String(body.title || '').trim();
  const trainer = String(body.trainer || '').trim();
  const startAt = new Date(body.startAt);
  const capacity = Number(body.capacity);
  if (!title) return { error: 'Title is required' };
  if (!trainer) return { error: 'Trainer is required' };
  if (isNaN(startAt.getTime())) return { error: 'Valid start time is required' };
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 5) return { error: 'Capacity must be a whole number from 1 to 5' };
  return { data: { title, trainer, startAt, capacity } };
}

const countConfirmed = (classId) => ClassBooking.countDocuments({ class: classId, status: 'confirmed' });

// List (confirmedCount shoho)
router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const classes = await GymClass.find().sort({ startAt: 1 }).lean();
    const counts = await ClassBooking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: '$class', n: { $sum: 1 } } },
    ]);
    const countMap = {};
    counts.forEach((c) => (countMap[String(c._id)] = c.n));
    res.json({ classes: classes.map((c) => ({ ...c, confirmedCount: countMap[String(c._id)] || 0 })) });
  })
);

router.post(
  '/',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { error, data } = validateClass(req.body);
    if (error) return res.status(400).json({ message: error });
    if (data.startAt <= new Date()) return res.status(400).json({ message: 'Start time must be in the future' });
    res.status(201).json({ class: await GymClass.create(data) });
  })
);

router.put(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const cls = await GymClass.findById(req.params.id);
    if (!cls) return res.status(404).json({ message: 'Class not found' });

    // body te jeta nai, ager ta-i thakbe
    const { error, data } = validateClass({
      title: req.body.title ?? cls.title,
      trainer: req.body.trainer ?? cls.trainer,
      startAt: req.body.startAt ?? cls.startAt,
      capacity: req.body.capacity ?? cls.capacity,
    });
    if (error) return res.status(400).json({ message: error });

    // start time change korle seta future hote hobe
    if (data.startAt.getTime() !== cls.startAt.getTime() && data.startAt <= new Date())
      return res.status(400).json({ message: 'Start time must be in the future' });

    // capacity confirmed booking er niche jabe na
    const confirmed = await countConfirmed(cls._id);
    if (data.capacity < confirmed)
      return res.status(400).json({ message: `Capacity cannot be less than confirmed bookings (${confirmed})` });

    Object.assign(cls, data);
    await cls.save();
    res.json({ class: cls });
  })
);

router.delete(
  '/:id',
  authenticate,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const cls = await GymClass.findById(req.params.id);
    if (!cls) return res.status(404).json({ message: 'Class not found' });
    if ((await countConfirmed(cls._id)) > 0)
      return res.status(409).json({ message: 'This class has confirmed bookings, cannot delete' });
    await ClassBooking.deleteMany({ class: cls._id });
    await cls.deleteOne();
    res.json({ message: 'Class deleted' });
  })
);

module.exports = router;
