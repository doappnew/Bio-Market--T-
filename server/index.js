import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config, db } from './lib.js';
import shop from './routes-shop.js';
import adminRoutes from './routes-admin.js';
import { mountTestReceive } from './test-receive/index.js';
import { startKeepAlive } from './keepalive.js';

for (const k of ['JWT_SECRET', 'SUPABASE_URL']) {
  if (!process.env[k]) { console.error(`Variable manquante : ${k}`); process.exit(1); }
}
// Les clés secrètes peuvent être ajoutées après le premier déploiement (l'URL sert à enregistrer l'app chez Pi).
const missing = ['PI_API_KEY', 'SUPABASE_SERVICE_KEY'].filter((k) => !process.env[k] && !(k === 'SUPABASE_SERVICE_KEY' && process.env.SUPABASE_SERVICE_ROLE_KEY));
if (missing.length) console.warn(`Configuration incomplète, API désactivée. Variables manquantes : ${missing.join(', ')}`);

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.set('trust proxy', 1);
app.use(helmet({
  contentSecurityPolicy: false,
  frameguard: false,
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: false,
  crossOriginResourcePolicy: false
}));
app.use(compression());
app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 200 }));
app.use('/api/auth', rateLimit({ windowMs: 60_000, limit: 20 }));

// Santé : toujours rapide. Avec ?db=1, lit aussi la base (garde Supabase actif et signale une base en pause par un 503).
app.get('/api/health', async (req, res) => {
  const out = { ok: true, configured: missing.length === 0 };
  if (req.query.db === '1' && out.configured) {
    try {
      const r = await Promise.race([
        db.from('categories').select('id').limit(1),
        new Promise((_, rej) => setTimeout(() => rej(new Error('delai')), 8000))
      ]);
      if (r.error) throw new Error('base');
      out.db = true;
    } catch {
      return res.status(503).json({ ...out, db: false });
    }
  }
  res.json(out);
});
app.use('/api', (_req, res, next) =>
  missing.length ? res.status(503).json({ error: 'configuration_incomplete' }) : next()
);
mountTestReceive(app);
app.use('/api', shop);
app.use('/api', adminRoutes);

// /validation-key.txt (vérification de domaine Pi) : la clé vient de la variable PI_VALIDATION_KEY
app.get('/validation-key.txt', (req, res, next) => {
  const k = (process.env.PI_VALIDATION_KEY || '').trim();
  if (!k) return next();
  res.type('text/plain').send(k);
});
app.use(express.static(path.join(__dirname, 'public'), { dotfiles: 'ignore' }));

const dist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(dist)) {
  // La page d'accueil n'est jamais gardée en cache : une mise à jour du design s'affiche dès la réouverture
  app.use(express.static(dist, { setHeaders: (res, f) => { if (f.endsWith('.html')) res.setHeader('Cache-Control', 'no-cache'); } }));
  app.get('*', (_req, res) => { res.setHeader('Cache-Control', 'no-cache'); res.sendFile(path.join(dist, 'index.html')); });
}

app.use((err, _req, res, _next) => {
  console.error('erreur:', err.message);
  res.status(500).json({ error: 'erreur_serveur' });
});

app.listen(config.port, () => { console.log(`BioMarket sur le port ${config.port}`); startKeepAlive(); });
