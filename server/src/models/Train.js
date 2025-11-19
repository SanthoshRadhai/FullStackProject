const mongoose = require('mongoose');

const trainSchema = new mongoose.Schema(
  {
    trainName: { type: String, required: true, unique: true, trim: true },
    runsOn: { type: String, required: true },
    totalSeats: { type: Number, required: true },
    startTime: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Train', trainSchema);

