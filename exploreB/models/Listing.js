const mongoose = require('mongoose');

const ListingSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: String,
  category: String,
  description: String,
  images: [String],
  priceRange: { min: Number, max: Number },
  address: String,
  businessHours: [{
    day: String,
    open: String,
    close: String,
    closed: Boolean,
  }],
}, { timestamps: true });

module.exports = mongoose.model('Listing', ListingSchema);
