const express = require('express');
const http = require('http');
const cors = require('cors');
const dotenv = require('dotenv');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to Database
connectDB();

// Init Cron Jobs
require('./services/CronJobs')();

// Warm up Elite Bloom Filter
const BloomFilterService = require('./services/BloomFilterService');
BloomFilterService.warmUp().catch(err => console.error('[BLOOM] Failed to warm up:', err));

// Register Elite Background Event Handlers
const EventService = require('./services/EventService');
EventService.registerHandlers();

// Bootstrap Elite QuadTree (Precision Spatial Discovery)
const SpatialService = require('./services/SpatialService');
const User = require('./models/User');
User.find({ mapVisibility: true }).then(users => {
    SpatialService.rebuildTree(users);
}).catch(err => console.error('[SPATIAL] Failed to bootstrap QuadTree:', err));

const app = express();
const server = http.createServer(app);

const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(',').map(o => o.trim())
  : '*';

// Security headers & hide Express fingerprint
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '0');
  res.setHeader('Permissions-Policy', 'geolocation=(self), camera=(self), microphone=(self)');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
});

// Middleware
app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '2mb' }));

// Socket.IO Setup
const io = new Server(server, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST']
  }
});

require('./sockets')(io);
app.set('io', io);

// Routes
app.use('/auth', require('./routes/auth'));
app.use('/user', require('./routes/user'));
app.use('/users', require('./routes/discover'));
app.use('/swipe', require('./routes/swipe'));
app.use('/match', require('./routes/match'));
app.use('/message', require('./routes/message'));
app.use('/reels', require('./routes/reels'));
app.use('/community', require('./routes/community'));
app.use('/recording', require('./routes/recording'));
app.use('/blind-date', require('./routes/blindDate'));
app.use('/crushh', require('./routes/crushh'));
app.use('/hangout', require('./routes/hangout'));
app.use('/wall', require('./routes/wall'));
app.use('/posts', require('./routes/posts'));
app.use('/notifications', require('./routes/notifications'));
app.use('/admin', require('./routes/admin'));

app.get('/', (req, res) => {
  res.send('Flayra API is running...');
});

// Lightweight cached public platform stats for Landing Page
let publicStatsCache = { data: null, expiresAt: 0 };
app.get('/stats/public', async (req, res) => {
  try {
    if (publicStatsCache.data && Date.now() < publicStatsCache.expiresAt) {
      return res.json(publicStatsCache.data);
    }
    const [totalUsers, universities, wallPosts] = await Promise.all([
      User.countDocuments({}),
      User.distinct('university'),
      require('./models/WallPost').countDocuments({}),
    ]);
    const payload = {
      users: totalUsers,
      campuses: universities.filter(Boolean).length,
      wallPosts,
    };
    publicStatsCache = { data: payload, expiresAt: Date.now() + 60000 };
    return res.json(payload);
  } catch (err) {
    console.error('[STATS] public error:', err.message);
    return res.status(500).json({ error: 'Failed to load stats' });
  }
});

const PORT = process.env.PORT || 5001;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
