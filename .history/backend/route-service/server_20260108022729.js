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

// Global error handler
app.use((err, req, res, next) => {
  console.error('[ERROR]', err);
  res.status(500).json({ success: false, message: 'Server error', error: err.message });
});

// Handle unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('[Unhandled Rejection]', reason);
});

process.on('uncaughtException', (error) => {
  console.error('[Uncaught Exception]', error);
});

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
  console.log(`Route Service running on port ${PORT}`);
});
