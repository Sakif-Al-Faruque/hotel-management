import { isProduction } from './env.js'; // first, so settings are loaded before the other modules read them
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import express from 'express';
import { passwordGate, requireAdmin } from './auth.js';
import { getStore, initStore, storeStatus } from './store/index.js';
import adminRouter from './routes/admin.js';
import authRouter from './routes/auth.js';
import siteRouter from './routes/site.js';
import subscribersRouter from './routes/subscribers.js';

const app = express();
if (isProduction) app.set('trust proxy', 1); // Hostinger's web server passes on the visitor's address

const { APP_USER = 'admin', APP_PASSWORD } = process.env;
if (APP_PASSWORD) app.use(passwordGate(APP_USER, APP_PASSWORD));

app.use(express.json());
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/api/health', (req, res) => res.json({ ok: true, db: storeStatus() }));

// Everything below needs the database
app.use('/api', (req, res, next) => {
  if (storeStatus().connected) return next();
  res.status(503).json({ error: 'Database not connected. Check the database settings.' });
});

app.use('/api/auth', authRouter);
app.use('/api/admin', requireAdmin, adminRouter);
app.use('/api/subscribers', subscribersRouter);
app.use('/api', siteRouter);

// Addresses of pages inside the React app (see client/src/App.jsx)
const PAGES = ['/admin', '/blog', '/blog/:id'];

// Live, this server also delivers the built React app. In development Vite does that.
if (isProduction) {
  const dist = join(import.meta.dirname, '..', '..', 'client', 'dist');
  if (!existsSync(join(dist, 'index.html'))) console.error('[web] client/dist is missing. Run "npm run build" first.');
  app.use(express.static(dist));
  app.get(PAGES, (req, res) => res.sendFile(join(dist, 'index.html')));
}

app.use((req, res) => res.status(404).json({ error: 'Not found' }));
// Express recognises an error handler by its four parameters
app.use((err, req, res, next) => {
  if (!err.status) console.error(err);
  res.status(err.status || 500).json({ error: err.status ? err.message : 'Internal server error' });
});

// No top-level await: Hostinger loads the app with require(), which doesn't support it
const port = process.env.PORT || 5000; // Hostinger assigns PORT
const ready = initStore().then(async () => {
  if (isProduction && !(await getStore().hasAdmin())) {
    console.warn('[auth] No admin yet. Register now at /admin: the first person to open it can become the admin.');
  }
}).catch((err) => console.error(err));
Promise.race([ready, new Promise((r) => setTimeout(r, 5000))]).then(() => {
  app.listen(port, () => console.log(`[api] Listening on port ${port}`));
});
