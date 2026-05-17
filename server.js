require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS || '*',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from frontend
app.use(express.static(path.join(__dirname, 'frontend')));

// API Routes
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Being Suites Inventory API is running' });
});

// Import routes
const authRoutes = require('./backend/routes/auth');
const itemRoutes = require('./backend/routes/items');
const transactionRoutes = require('./backend/routes/transactions');
const balanceRoutes = require('./backend/routes/balances');
const countRoutes = require('./backend/routes/counts');
const dashboardRoutes = require('./backend/routes/dashboard');

// Use routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/balances', balanceRoutes);
app.use('/api/counts', countRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/cafe', require('./backend/routes/cafe'));
app.use('/api/export', require('./backend/routes/export'));
app.use('/api/import', require('./backend/routes/import'));

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.name || 'Internal Server Error',
    message: err.message || 'An unexpected error occurred'
  });
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
