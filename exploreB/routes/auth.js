const express = require('express');
const router = express.Router();
const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

router.post('/google', async (req, res) => {
  const { token } = req.body;
  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID
    });

    const payload = ticket.getPayload();

    let assignedRole = 'user'; // default role
    if (payload.email && payload.email.endsWith('@business.com')) {
      assignedRole = 'business_owner';
    }

    let user = await User.findOne({ googleId: payload.sub });
    if (!user) {
      user = new User({
        googleId: payload.sub,
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
        role: assignedRole,
      });
      await user.save();
    }

    // If user exists but role is not what we want, optionally update
    if (user.role !== assignedRole) {
      user.role = assignedRole;
      await user.save();
    }

    const jwtToken = jwt.sign({
      id: user._id,
      role: user.role,
      email: user.email,
      name: user.name,
      picture: user.picture
    }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({ token: jwtToken, user });
  } catch (error) {
    console.error('Google auth error:', error);
    res.status(401).json({ message: 'Invalid token' });
  }
});

module.exports = router;
