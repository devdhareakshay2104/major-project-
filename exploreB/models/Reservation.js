const mongoose = require('mongoose');

const ReservationSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  business: { type: mongoose.Schema.Types.ObjectId, ref: 'Business', required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  numberOfGuests: { type: Number, min: 1, required: true },
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  specialRequests: { type: String, trim: true },
  status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled'], default: 'Pending' }
}, { timestamps: true });

module.exports = mongoose.model('Reservation', ReservationSchema);


