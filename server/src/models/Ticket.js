const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    train: { type: mongoose.Schema.Types.ObjectId, ref: 'Train', required: true },
    routeCode: { type: Number, required: true },
    departureDate: { type: Date },
    arrivalDate: { type: Date },
    departureTimeFromStart: { type: Number, required: true },
    arrivalTimeFromStart: { type: Number, required: true },
    duration: { type: Number, required: true },
    sourceStation: { type: String, required: true },
    destinationStation: { type: String, required: true },
    price: { type: Number, required: true },
    email: { type: String, required: true },
    contactNo: { type: String, required: true },
    noOfPassenger: { type: Number, required: true, min: 1 },
    status: { type: String, enum: ['booked', 'cancelled'], default: 'booked' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ticket', ticketSchema);

