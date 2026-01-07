const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/bookings', require('./routes/bookings'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'Booking Service' });
});

const PORT = process.env.PORT || 3003;

app.listen(PORT, () => {
  console.log(`Booking Service running on port ${PORT}`);
});
