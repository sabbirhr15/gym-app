const mongoose = require('mongoose');

module.exports = async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.DB_NAME || 'gym' });
  console.log('MongoDB connected (' + (process.env.DB_NAME || 'gym') + ')');
};
