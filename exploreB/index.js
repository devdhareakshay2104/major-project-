const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./db');

dotenv.config();

connectDB();

const app = express();
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(require('path').join(__dirname, '../uploads')));

const authRoutes = require('./routes/auth');
const legacyListingRoutes = require('./routes/listings');
const businessRoutes = require('./routes/businesses');
const reviewRoutes = require('./routes/reviews');
const favoritesRoutes = require('./routes/favorites');
const reservationsRoutes = require('./routes/reservations');

app.use('/api/auth', authRoutes);
// Legacy listings route kept for compatibility
app.use('/api/listings', legacyListingRoutes);
// New HomeHeavens API
app.use('/api/businesses', businessRoutes);
app.use('/api/businesses/:id/reviews', (req, res, next) => { req.params.id = req.params.id; next(); }, reviewRoutes);
app.use('/api/users/favorites', favoritesRoutes);
app.use('/api/reservations', reservationsRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
