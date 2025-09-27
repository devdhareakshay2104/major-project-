const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Listing = require('../models/Listing');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Set up multer for file uploads
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});
const upload = multer({ storage });

// Create new listing
router.post('/', auth('business_owner'), upload.fields([
  { name: 'image1', maxCount: 1 },
  { name: 'image2', maxCount: 1 },
  { name: 'image3', maxCount: 1 }
]), async (req, res) => {
  try {
    const images = [];
    ['image1', 'image2', 'image3'].forEach(field => {
      if (req.files && req.files[field] && req.files[field][0]) {
        images.push('/uploads/' + req.files[field][0].filename);
      }
    });

    let priceRange = undefined;
    if (req.body.priceMin !== undefined && req.body.priceMax !== undefined) {
      priceRange = {
        min: Number(req.body.priceMin),
        max: Number(req.body.priceMax)
      };
    }

    let businessHours = undefined;
    if (req.body.hours) {
      try {
        businessHours = JSON.parse(req.body.hours);
      } catch {
        businessHours = undefined;
      }
    }

    const newListing = new Listing({
      owner: req.user.id,
      name: req.body.name,
      category: req.body.category,
      description: req.body.description,
      images,
      priceRange,
      address: req.body.location,
      businessHours
    });

    const saved = await newListing.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('Error creating listing:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


// Get listings with optional category filter
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;

    const listings = await Listing.find(filter).populate('owner', 'name email');
    res.json(listings);
  } catch (err) {
    console.error('Error fetching listings:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


// Delete listing - only the owner can delete
router.delete('/:id', auth('business_owner'), async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ message: 'Listing not found' });
    }
    if (listing.owner.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this listing' });
    }
    // Use deleteOne or findByIdAndDelete
    await Listing.deleteOne({ _id: req.params.id });
    // Alternatively: await Listing.findByIdAndDelete(req.params.id);

    res.json({ message: 'Listing deleted successfully' });
  } catch (err) {
    console.error('Error deleting listing:', err);
    res.status(500).json({ message: 'Server error' });
  }
});




module.exports = router;
