require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const rateLimit = require('express-rate-limit');
const { sequelize } = require('./models');

const app = express();

// Security
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://10.168.119.165:5173',
  process.env.FRONTEND_URL
].filter(Boolean);

app.use(cors({
  origin: true,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 500 });
app.use('/api', limiter);

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/residents', require('./routes/residents'));
app.use('/api/v1/households', require('./routes/households'));
app.use('/api/v1/documents', require('./routes/documents'));
app.use('/api/v1/kp', require('./routes/kp'));
app.use('/api/v1/reports', require('./routes/reports'));
app.use('/api/v1/qr', require('./routes/qr'));
app.use('/api/v1/users', require('./routes/users'));
app.use('/api/v1/sync', require('./routes/sync'));
app.use('/api/v1/gis',  require('./routes/gis'));
app.use('/api/v1/attendance', require('./routes/attendance'));
app.use('/api/v1/barangays', require('./routes/barangays'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'CRPS API', time: new Date() }));

// 404
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL connected');
    await sequelize.sync();
    console.log('✅ Models synced');
    
    // Only listen if this file is run directly
    if (require.main === module) {
      app.listen(PORT, () => console.log(`🚀 CRPS API running on http://localhost:${PORT}`));
    }
  } catch (err) {
    console.error('❌ Server start failed:', err);
    if (require.main === module) process.exit(1);
  }
};

startServer();

module.exports = app;
