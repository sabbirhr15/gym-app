const mongoose = require('mongoose');

const classSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    trainer: { type: String, required: true, trim: true },
    startAt: { type: Date, required: true },
    capacity: { type: Number, required: true },
  },
  { timestamps: true }
);

// collection name: classes
module.exports = mongoose.model('GymClass', classSchema, 'classes');
