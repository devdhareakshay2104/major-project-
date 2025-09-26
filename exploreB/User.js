const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  googleId: { type: String, required: true, unique: true },
  email: String,
  name: String,
  picture: String,
  role: { type: String, default: 'user' }, // roles: user, business_owner, admin
});

module.exports = mongoose.model('User', UserSchema);
