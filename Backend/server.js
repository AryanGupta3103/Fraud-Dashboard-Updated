require('dotenv').config(); // ✅ Load environment variables first

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');

const app = express();
const PORT = process.env.PORT || 5050;
const publicRoutes = require('./routes/publicRoutes');

// ✅ Middleware imports
const auditLogger = require('./middleware/auditLogger');
const authMiddleware = require('./middleware/auth');
const rateLimiter = require('./middleware/rateLimit');


// ✅ Kafka & Event Processor
const { connectProducer } = require('./utils/kafkaClient');
const { startProcessor } = require('./services/eventProcessor');

// ✅ Register Smart Contract Event Listeners
const { registerListeners } = require('./listeners/eventListeners');
registerListeners();

// ✅ CORS Configuration — OPEN FOR ALL (for dev + Ngrok)
app.use(cors()); // ❗ Open access — change for production

// ✅ JSON Parsing & Logging
app.use(express.json());
app.use(morgan('combined'));
app.use('/api', publicRoutes); // ✅ Your API prefix

// ✅ Health Check Routes
app.get('/', (req, res) => {
  res.send('🎉 API Root - Online');
});

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

app.get('/status', (req, res) => {
  res.status(200).json({ ok: true });
});

app.get('/test', (req, res) => {
  console.log('✅ /test route hit');
  res.send('It works!');
});

// ✅ PUBLIC ROUTES (mounted BEFORE auth middleware)
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/contract', require('./routes/contractRoutes'));
app.use('/api/token', require('./routes/token'));


// ✅ PROTECTED MIDDLEWARE (after public routes)
app.use(authMiddleware);
app.use(rateLimiter);
app.use(auditLogger);

// ✅ PROTECTED ROUTES
app.use('/api/wallet', require('./routes/wallet'));
app.use('/api/stats', require('./routes/statsRoutes'));
app.use('/api/reports', require('./routes/reportRoutes'));
app.use('/api/risk', require('./routes/riskRoutes'));
app.use('/api/reports/export', require('./routes/exportRoutes'));
app.use('/api/login-logs', require('./routes/loginLogRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/reports/summary', require('./routes/summaryRoutes'));
app.use('/api/events', require('./routes/eventRoutes'));
app.use('/api/panic', require('./routes/panic'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/escalate', require('./routes/escalate'));
app.use('/api/escalation', require('./routes/escalation'));
app.use('/simulate-rbi-alert', require('./routes/fakeRBI'));
app.use('/api/feedback/rl', require('./routes/rlFeedbackRoutes'));

// ✅ Connect MongoDB & Initialize Kafka
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('✅ MongoDB connected');

  // ✅ Start Kafka Producer
  await connectProducer();

  // ✅ Create Default Admin User
  const User = require('./models/User');
  const bcrypt = require('bcrypt');
  const email = process.env.ADMIN_EMAIL || 'aryangupta3103@gmail.com';
  const password = process.env.ADMIN_PASSWORD || 'Aryan&Keval';

  const existingAdmin = await User.findOne({ email });
  if (!existingAdmin) {
    console.log(`ℹ️ Creating default admin: ${email}`);
    const hashedPassword = await bcrypt.hash(password, 10);
    await User.create({ email, password: hashedPassword, role: 'admin' });
    console.log(`✅ Admin created: ${email}`);
  } else {
    console.log(`ℹ️ Admin already exists: ${email}`);
  }

  // ✅ Start Kafka Consumer
  startProcessor();

  // ✅ Start Express Server
  app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
})
.catch((err) => {
  console.error('❌ MongoDB connection error:', err.message);
  process.exit(1);
});
