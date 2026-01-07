const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/routes', require('./routes/routes'));
app.use('/api/schedules', require('./routes/schedules'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', service: 'Route Service' });
});

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
  console.log(`Route Service running on port ${PORT}`);
});
