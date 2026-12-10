// Member 3: F5 Book a class, F6 Cancel a booking
const router = require('express').Router();
const GymClass = require('../models/GymClass');
const ClassBooking = require('../models/ClassBooking');
const Membership = require('../models/Membership');
const { authenticate, requireMember } = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { toDhakaDate, dhakaDayRange } = require('../utils/dates');

const ONE_HOUR = 60 * 60 * 1000;
const MAX_PER_DAY = 2;

// Upcoming class list: kotojon book korse, seat baki koto, ami book korsi kina
router.get(
  '/classes',
  authenticate,
  asyncHandler(async (req, res) => {
    const classes = await GymClass.find({ startAt: { $gt: new Date() } }).sort({ startAt: 1 }).lean();
    const ids = classes.map((c) => c._id);
    const confirmed = await ClassBooking.find({ class: { $in: ids }, status: 'confirmed' }).lean();
    const result = classes.map((c) => {
      const list = confirmed.filter((b) => String(b.class) === String(c._id));
      return {
        ...c,
        confirmedCount: list.length,
        seatsLeft: c.capacity - list.length,
        booked: list.some((b) => String(b.user) === String(req.user._id)),
      };
    });
    res.json({ classes: result });
  })
);

// F5: Book
router.post(
  '/',
  authenticate,
  requireMember,
  asyncHandler(async (req, res) => {
    if (!req.body.classId) return res.status(400).json({ message: 'classId is required' });
    const cls = await GymClass.findById(req.body.classId);
    if (!cls) return res.status(404).json({ message: 'Class not found' });
    if (cls.startAt <= new Date()) return res.status(400).json({ message: 'This class has already started' });

    // 1) Membership class er date cover korte hobe
    const classDate = toDhakaDate(cls.startAt);
    const membership = await Membership.findOne({
      user: req.user._id,
      startDate: { $lte: classDate },
      endDate: { $gte: classDate },
    });
    if (!membership) return res.status(403).json({ message: 'Your membership does not cover this class date' });

    // 2) Duplicate booking
    const duplicate = await ClassBooking.findOne({ user: req.user._id, class: cls._id, status: 'confirmed' });
    if (duplicate) return res.status(409).json({ message: 'You already booked this class' });

    // 3) Class full
    const taken = await ClassBooking.countDocuments({ class: cls._id, status: 'confirmed' });
    if (taken >= cls.capacity) return res.status(409).json({ message: 'Class is full' });

    // 4) Ek dine max 2 ta class (Dhaka time er din)
    const { start, end } = dhakaDayRange(classDate);
    const sameDayClasses = await GymClass.find({ startAt: { $gte: start, $lt: end } }).select('_id');
    const bookedThatDay = await ClassBooking.countDocuments({
      user: req.user._id,
      status: 'confirmed',
      class: { $in: sameDayClasses.map((c) => c._id) },
    });
    if (bookedThatDay >= MAX_PER_DAY)
      return res.status(409).json({ message: `You can book at most ${MAX_PER_DAY} classes per day` });

    const booking = await ClassBooking.create({ user: req.user._id, class: cls._id, status: 'confirmed' });
    res.status(201).json({ booking });
  })
);

// My bookings
router.get(
  '/mine',
  authenticate,
  asyncHandler(async (req, res) => {
    const list = await ClassBooking.find({ user: req.user._id }).populate('class').sort({ createdAt: -1 }).lean();
    const now = Date.now();
    const bookings = list
      .filter((b) => b.class)
      .map((b) => ({ ...b, canCancel: b.status === 'confirmed' && b.class.startAt.getTime() - now > ONE_HOUR }));
    res.json({ bookings });
  })
);

// F6: Cancel (class 1 ghonta er beshi dure thakle)
router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const booking = await ClassBooking.findById(req.params.id);
    if (!booking || String(booking.user) !== String(req.user._id))
      return res.status(404).json({ message: 'Booking not found' });
    if (booking.status === 'cancelled') return res.status(400).json({ message: 'Booking is already cancelled' });

    const cls = await GymClass.findById(booking.class);
    if (!cls || cls.startAt.getTime() - Date.now() <= ONE_HOUR)
      return res.status(400).json({ message: 'You can cancel only if the class starts in more than 1 hour' });

    booking.status = 'cancelled'; // delete na, status change. Seat free hoye jay (confirmed count kome)
    await booking.save();
    res.json({ message: 'Booking cancelled', booking });
  })
);

module.exports = router;
