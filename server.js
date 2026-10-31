const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const { Server } = require('socket.io');
require('dotenv').config();

const errorHandler = require('./middleware/errorHandler');
const routes = require('./routes');
const attachChatSocket = require('./sockets/chatSocket');

const app = express();

app.set('trust proxy', 1);

app.use(helmet({ crossOriginResourcePolicy: false }));
// Restricted to the actual frontend origins -- an unrestricted cors()
// meant any website could make authenticated requests against this API
// from a victim's browser using a token it had somehow gotten hold of.
// No Origin header (native apps, curl, server-to-server) is left
// unrestricted since CORS is a browser-only enforcement mechanism.
// realtime.erydu.com hosts both this API and the admin panel's static
// files (see docs/deployment.md) -- its own admin UI calling back into
// this same API needs to be allowed too, not just the learner-facing site.
const ALLOWED_ORIGINS = [
  'https://erydu.com',
  'https://www.erydu.com',
  'https://realtime.erydu.com',
  'https://marketplace.erydu.com', // the book marketplace app (same accounts, own site)
];
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || ALLOWED_ORIGINS.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
morgan.token('safe-url', req => String(req.originalUrl || req.url).split('?')[0].replace(/(\/verify\/)[^/]+/g, '$1[redacted]'));
app.use(morgan(':remote-addr :method :safe-url :status :response-time ms'));

// Stripe webhook needs raw body — register BEFORE express.json
app.use('/api/payments/webhook/stripe', express.raw({ type: 'application/json' }));
app.use('/api/payments/webhook/connect', express.raw({ type: 'application/json' }));

// JSON for everything else
// rawBody is kept for webhook signature checks (Agent Office GitHub webhook).
app.use(express.json({ limit: '2mb', verify: (req, res, buf) => { req.rawBody = buf; } }));
app.use('/docs', require('express').static(require('path').join(__dirname, 'docs')));

// Static files (uploads)
// Uploaded files: never let the browser guess a type (e.g. treat a .png that
// contains HTML as a page), and never run them as documents on this origin.
app.use('/api/uploads', express.static(require('path').join(__dirname, 'public', 'uploads'), {
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Content-Security-Policy', "default-src 'none'; img-src 'self'; media-src 'self'; sandbox");
  },
}));

// Global rate limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 3000,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

app.use('/api', require('./middleware/browserSession').middleware);
app.use('/api/auth/browser', require('./middleware/browserSession').router);

app.use('/api/legal', require('./routes/legalRoutes'));
app.use('/api/admin/legal', require('./routes/adminLegalRoutes'));
app.use('/api', routes);

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((req, res) => {
  res.status(404).json({ error: `Endpoint not found: ${req.method} ${req.url}` });
});

app.use(errorHandler);

const PORT = process.env.PORT || 8080;
const server = http.createServer(app);

// ── Socket.IO ──
const io = new Server(server, {
  path: '/api/chat/socket',
  cors: {
    origin: ALLOWED_ORIGINS,
    credentials:true,
    methods: ['GET', 'POST'],
  },
  // A2 Apache proxy doesn't support WS upgrade → use polling first
  transports: ['polling', 'websocket'],
});
app.set('io', io);

// ── Start the notification scheduler (streak reminders, re-engagement, cleanup) ──
try {
  require('./services/notificationScheduler').start();
} catch (e) {
  console.error('notificationScheduler start failed:', e.message);
}

// Hand the same io instance to the notification service so it can
// emit `notifications:new` events when writing to the inbox.
try {
  require('./services/notificationService').setIo(io);
} catch (e) {
  console.error('notificationService.setIo failed:', e.message);
}

attachChatSocket(io);

server.listen(PORT, () => {
  console.log(`✅ Daybook backend + chat running on port ${PORT}`);
  console.log(`   REST API:   http://localhost:${PORT}/api`);
  console.log(`   Socket.IO:  ws://localhost:${PORT}/api/chat/socket`);
});
