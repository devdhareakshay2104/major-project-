const mongoose = require('mongoose');

const BusinessHourSchema = new mongoose.Schema({
  day: { type: String, required: true },
  open: { type: String },
  close: { type: String },
  closed: { type: Boolean, default: false }
}, { _id: false });

const ListingSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  category: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  priceRange: { min: { type: Number }, max: { type: Number } },
  images: [{ type: String }],
  location: {
    address: { type: String, trim: true },
    coordinates: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], index: '2dsphere' } // [lng, lat]
    }
  },
  businessHours: [BusinessHourSchema],
  averageRating: { type: Number, default: 0 },
  reviews: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Review' }],
  hasTableBooking: { type: Boolean, default: false },
  hasFoodOrdering: { type: Boolean, default: false },
  roomsAvailable: { type: Number, default: 0 }
}, { timestamps: true });

// Virtual: rating count
ListingSchema.virtual('ratingsCount', {
  ref: 'Review',
  localField: '_id',
  foreignField: 'business',
  count: true
});

module.exports = mongoose.model('Business', ListingSchema);
