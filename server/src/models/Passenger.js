const mongoose = require('mongoose');

const passengerSchema = new mongoose.Schema(
  {
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
    name: { type: String, required: true },
    age: { type: Number, required: true },
    gender: { type: String, enum: ['M', 'F', 'O'], required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Passenger', passengerSchema);

