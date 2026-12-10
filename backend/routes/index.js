// ============================================================
// SHARED FILE: keu edit korbe na. Shob route age thekei mount kora.
// Nijer route file (routes/xxx.routes.js) replace kore kaj korbe.
// ============================================================
const router = require('express').Router();
const { authenticate } = require('../middleware/auth');

router.use('/stub', require('./stub.routes')); // Member 1 (real login er por faka kore dibe)
router.use('/auth', require('./auth.routes')); // Member 1: F1, F2
router.get('/me', authenticate, (req, res) => res.json({ user: req.user }));
router.use('/plans', require('./plans.routes')); // Member 2: F3
router.use('/classes', require('./classes.routes')); // Member 2: F3
router.use('/memberships', require('./memberships.routes')); // Member 2: F4
router.use('/bookings', require('./bookings.routes')); // Member 3: F5, F6

module.exports = router;
