const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Listing = require('../models/Listing');

// Route: Create a new listing (only accessible by business_owner role)
router.post('/', auth('business_owner'), async (req, res) => {
  try {
    // Use authenticated user's id as owner of the listing
    const newListing = new Listing({ ...req.body, owner: req.user.id });
    
    // Save to database
    const saved = await newListing.save();
    
    // Respond with saved listing detail
    res.status(201).json(saved);
  } catch (err) {
    console.error('Error creating listing:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Route: Get all listings optionally filtered by category
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;

    // Populate owner info (only name and email)
    const listings = await Listing.find(filter).populate('owner', 'name email');
    res.json(listings);
  } catch (err) {
    console.error('Error fetching listings:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
