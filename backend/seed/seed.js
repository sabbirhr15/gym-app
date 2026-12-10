// Sample data: 1 admin, 3 member, plans, classes, memberships.
// Chalao:  npm run seed   (nijer DB_NAME er shob data muche abar banabe)
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');
const User = require('../models/User');
const Plan = require('../models/Plan');
const Membership = require('../models/Membership');
const GymClass = require('../models/GymClass');
const ClassBooking = require('../models/ClassBooking');
const { dhakaToday, addDays } = require('../utils/dates');

async function seed() {
  await connectDB();
  await Promise.all([User, Plan, Membership, GymClass, ClassBooking].map((M) => M.deleteMany({})));
  await ClassBooking.syncIndexes();

  const passwordHash = await bcrypt.hash('password123', 10);
  const [admin, ali, sara, rafi] = await User.create([
    { name: 'Admin', email: 'admin@gym.com', passwordHash, role: 'admin' },
    { name: 'Ali', email: 'ali@x.com', passwordHash, role: 'member' },
    { name: 'Sara', email: 'sara@x.com', passwordHash, role: 'member' },
    { name: 'Rafi', email: 'rafi@x.com', passwordHash, role: 'member' },
  ]);

  const [weekly, monthly, quarterly, yearly] = await Plan.create([
    { name: 'Weekly', durationDays: 7, price: 500 },
    { name: 'Monthly', durationDays: 30, price: 1500 },
    { name: 'Quarterly', durationDays: 90, price: 4000 },
    { name: 'Yearly', durationDays: 365, price: 12000 },
  ]);

  const today = dhakaToday();
  // Ali: active Monthly membership. Rafi: Weekly. Sara: kono membership nai (kena test korar jonno)
  await Membership.create([
    { user: ali._id, plan: monthly._id, startDate: today, endDate: addDays(today, 30) },
    { user: rafi._id, plan: weekly._id, startDate: today, endDate: addDays(today, 7) },
  ]);

  const at = (dateStr, time) => new Date(`${dateStr}T${time}:00+06:00`);
  const tomorrow = addDays(today, 1);
  const dayAfter = addDays(today, 2);
  const nextMonth = addDays(today, 60); // Ali/Rafi er membership er baire (F5 test)
  await GymClass.create([
    { title: 'Morning Yoga', trainer: 'Nadia', startAt: at(tomorrow, '07:00'), capacity: 3 },
    { title: 'Zumba', trainer: 'Farhan', startAt: at(tomorrow, '09:00'), capacity: 5 },
    { title: 'Spinning', trainer: 'Imran', startAt: at(tomorrow, '18:00'), capacity: 2 },
    { title: 'Strength Training', trainer: 'Imran', startAt: at(dayAfter, '08:00'), capacity: 1 },
    { title: 'Pilates', trainer: 'Nadia', startAt: at(dayAfter, '17:00'), capacity: 4 },
    { title: 'Boxing (membership baire)', trainer: 'Rakib', startAt: at(nextMonth, '10:00'), capacity: 5 },
    // Cancel rule test: ei class 1 ghonta er kom por shuru (seed er ~40 min por)
    { title: 'Express HIIT (starts in 40 min)', trainer: 'Rakib', startAt: new Date(Date.now() + 40 * 60 * 1000), capacity: 3 },
  ]);

  console.log('Seed done. Login password shobar: password123');
  console.log('Users: admin@gym.com (admin), ali@x.com, sara@x.com, rafi@x.com');
  await mongoose.disconnect();
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
