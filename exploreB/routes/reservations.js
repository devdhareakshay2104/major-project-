const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const auth = require('../middleware/auth');
const Reservation = require('../models/Reservation');
const Business = require('../models/Listing');

// Create reservation
router.post('/', auth(),
  body('business').notEmpty(),
  body('date').notEmpty(),
  body('time').notEmpty(),
  body('numberOfGuests').isInt({ min: 1 }),
  body('name').notEmpty(),
  body('phone').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
      const business = await Business.findById(req.body.business);
      if (!business) return res.status(404).json({ message: 'Business not found' });

      const reservation = await Reservation.create({
        user: req.user.id,
        business: business._id,
        date: req.body.date,
        time: req.body.time,
        numberOfGuests: req.body.numberOfGuests,
        name: req.body.name,
        phone: req.body.phone,
        specialRequests: req.body.specialRequests,
        status: 'Pending'
      });
      res.status(201).json(reservation);
    } catch (err) {
      console.error('Create reservation error:', err);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// Get current user's reservations
router.get('/user', auth(), async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.user.id })
      .populate('business');
    res.json(reservations);
  } catch (err) {
    console.error('Get reservations error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;


