const express = require('express');
const router = express.Router({ mergeParams: true });
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Business = require('../models/Listing');
const Review = require('../models/Review');

// Submit a review for a business
router.post('/', auth(),
  body('rating').isInt({ min: 1, max: 5 }),
  body('comment').optional().isString(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const business = await Business.findById(req.params.id);
      if (!business) return res.status(404).json({ message: 'Business not found' });

      const review = await Review.create({
        user: req.user.id,
        business: business._id,
        rating: req.body.rating,
        comment: req.body.comment
      });

      business.reviews.push(review._id);
      // Recalculate average rating
      const pipeline = [
        { $match: { business: business._id } },
        { $group: { _id: '$business', avg: { $avg: '$rating' } } }
      ];
      const result = await Review.aggregate(pipeline);
      business.averageRating = result[0]?.avg || 0;
      await business.save();

      const populated = await review.populate('user', 'name');
      res.status(201).json(populated);
    } catch (err) {
      console.error('Create review error:', err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Get all reviews for a business
router.get('/', async (req, res) => {
  try {
    const reviews = await Review.find({ business: req.params.id })
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    console.error('Get reviews error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


