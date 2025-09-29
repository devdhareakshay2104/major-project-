const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');
const Business = require('../models/Listing');

// Toggle favorite
router.post('/:id', auth(), async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const businessId = req.params.id;

    if (!await Business.findById(businessId)) {
      return res.status(404).json({ message: 'Business not found' });
    }

    const idx = user.favorites.findIndex(f => f.toString() === businessId);
    if (idx >= 0) {
      user.favorites.splice(idx, 1);
    } else {
      user.favorites.push(businessId);
    }
    await user.save();
    const populated = await user.populate('favorites');
    res.json({ favorites: populated.favorites });
  } catch (err) {
    console.error('Toggle favorite error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all favorites for logged-in user
router.get('/', auth(), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('favorites');
    res.json({ favorites: user.favorites });
  } catch (err) {
    console.error('Get favorites error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


