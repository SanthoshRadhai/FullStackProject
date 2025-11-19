const mongoose = require('mongoose');

const routeSchema = new mongoose.Schema(
  {
    routeCode: { type: Number, required: true },
    train: { type: mongoose.Schema.Types.ObjectId, ref: 'Train', required: true },
    currentStation: { type: String, required: true },
    remainingSeats: { type: Number, required: true },
    timeFromStart: { type: Number, required: true },
    currentDate: { type: Date, required: true },
  },
  { timestamps: true }
);

routeSchema.index({ routeCode: 1, train: 1, currentStation: 1 }, { unique: true });

module.exports = mongoose.model('Route', routeSchema);

