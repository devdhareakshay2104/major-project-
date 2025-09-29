const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Business = require('../models/Listing');
const Review = require('../models/Review');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Uploads directory and multer config
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
const storage = multer.diskStorage({
  destination: function (req, file, cb) { cb(null, uploadDir); },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Create a new business (owner only)
router.post('/', auth('business-owner'),
  upload.array('images', 3),
  body('name').notEmpty(),
  body('category').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const imageUrls = (req.files || []).map(f => '/uploads/' + f.filename);
      let priceRange = req.body.priceRange;
      if (!priceRange && (req.body.priceMin || req.body.priceMax)) {
        priceRange = { min: Number(req.body.priceMin || 0), max: Number(req.body.priceMax || 0) };
      }
      const location = req.body.location ? JSON.parse(req.body.location) : undefined;
      const businessHours = req.body.businessHours ? JSON.parse(req.body.businessHours) : undefined;
      const business = await Business.create({
        name: req.body.name,
        owner: req.user.id,
        category: req.body.category,
        description: req.body.description,
        priceRange,
        images: imageUrls.length ? imageUrls : (req.body.images || []),
        location,
        businessHours,
        hasTableBooking: !!req.body.hasTableBooking,
        hasFoodOrdering: !!req.body.hasFoodOrdering
      });
      res.status(201).json(business);
    } catch (err) {
      console.error('Create business error:', err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Owner: list my businesses (defined early to avoid ":id" conflicts)
router.get('/owner/me', auth('business-owner'), async (req, res) => {
  try {
    const list = await Business.find({ owner: req.user.id }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    console.error('Owner list error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Owner: reservations for a business (placed before generic :id routes)
router.get('/:id/reservations', auth(), async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) return res.status(404).json({ message: 'Not found' });
    const Reservation = require('../models/Reservation');
    const reservations = await Reservation.find({ business: business._id }).sort({ createdAt: -1 });
    res.json(reservations);
  } catch (err) {
    console.error('Business reservations error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Fetch all businesses with search, category, and price filtering
router.get('/', async (req, res) => {
  try {
    const { search, category, minPrice, maxPrice } = req.query;
    const filter = {};

    if (category) filter.category = category;
    if (search) filter.name = { $regex: search, $options: 'i' };
    if (minPrice || maxPrice) {
      filter['priceRange.min'] = minPrice ? { $gte: Number(minPrice) } : undefined;
      filter['priceRange.max'] = maxPrice ? { $lte: Number(maxPrice) } : undefined;
    }

    // Clean undefined keys
    Object.keys(filter).forEach(k => (filter[k] === undefined) && delete filter[k]);

    const businesses = await Business.find(filter)
      .populate('owner', 'name email')
      .select('-__v');
    res.json(businesses);
  } catch (err) {
    console.error('Fetch businesses error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Fetch a single business with hours and reviews
router.get('/:id', async (req, res) => {
  try {
    const business = await Business.findById(req.params.id)
      .populate('owner', 'name email')
      .populate({ path: 'reviews', populate: { path: 'user', select: 'name' } });
    if (!business) return res.status(404).json({ message: 'Not found' });
    res.json(business);
  } catch (err) {
    console.error('Fetch business error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete business (owner only)
router.delete('/:id', auth(), async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) return res.status(404).json({ message: 'Not found' });
    if (business.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    await Business.deleteOne({ _id: business._id });
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error('Delete business error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Owner: list my businesses
router.get('/owner/me', auth('business-owner'), async (req, res) => {
  try {
    const list = await Business.find({ owner: req.user.id }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    console.error('Owner list error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Owner: update business
router.patch('/:id', auth(), async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) return res.status(404).json({ message: 'Not found' });
    if (business.owner.toString() !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
    const updatable = ['name','description','priceRange','hasTableBooking','hasFoodOrdering','roomsAvailable','businessHours','location'];
    updatable.forEach(k => {
      if (req.body[k] !== undefined) business[k] = req.body[k];
    });
    await business.save();
    res.json(business);
  } catch (err) {
    console.error('Update business error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Owner: reservations for a business
router.get('/:id/reservations', auth(), async (req, res) => {
  try {
    const business = await Business.findById(req.params.id);
    if (!business) return res.status(404).json({ message: 'Not found' });
    const Reservation = require('../models/Reservation');
    const reservations = await Reservation.find({ business: business._id }).sort({ createdAt: -1 });
    res.json(reservations);
  } catch (err) {
    console.error('Business reservations error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


