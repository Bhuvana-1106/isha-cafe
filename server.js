const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const Database = require('better-sqlite3');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');

const app = express();
const port = Number(process.env.PORT) || 3000;
const dataDir = process.env.DATA_DIR || path.join(__dirname, 'data');
fs.mkdirSync(dataDir, { recursive:true });
const db = new Database(path.join(dataDir, 'isha.sqlite'));
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, customer_name TEXT NOT NULL, item TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity BETWEEN 1 AND 20), status TEXT NOT NULL DEFAULT 'received',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS memberships (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const menu = [
  { name:'Isha Signature Latte', category:'coffee', price:220 },
  { name:'Hazelnut Cold Brew', category:'coffee', price:240 },
  { name:'Spanish Flat White', category:'coffee', price:210 },
  { name:'Garden Pesto Toast', category:'bites', price:260 },
  { name:'Classic Croissant', category:'bites', price:180 },
  { name:'Isha Breakfast Bowl', category:'bites', price:320 },
  { name:'Dark Chocolate Tart', category:'sweet', price:230 },
  { name:'Berry Cheesecake', category:'sweet', price:250 },
  { name:'Basque Burnt Cheesecake', category:'sweet', price:270 }
];
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',').map(value => value.trim()).filter(Boolean);
app.disable('x-powered-by');
app.use(helmet({ crossOriginResourcePolicy:{ policy:'cross-origin' } }));
app.use((req, res, next) => {
  const origin = req.get('origin');
  if (origin && (allowedOrigins.includes(origin) || (!allowedOrigins.length && /^https?:\/\/localhost(?::\d+)?$/.test(origin)))) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json({ limit:'10kb', strict:true }));
app.use('/api', rateLimit({ windowMs:15 * 60 * 1000, limit:100, standardHeaders:'draft-7', legacyHeaders:false }));

app.get('/api/health', (req, res) => res.json({ status:'ok', service:'isha-cafe-api' }));
app.get('/api/menu', (req, res) => res.json({ menu }));
app.post('/api/orders', (req, res) => {
  const customerName = typeof req.body?.customerName === 'string' ? req.body.customerName.trim() : '';
  const itemName = typeof req.body?.item === 'string' ? req.body.item.trim() : '';
  const quantity = Number(req.body?.quantity);
  const item = menu.find(entry => entry.name === itemName);
  if (customerName.length < 2 || customerName.length > 80) return res.status(400).json({ error:'Please enter a name between 2 and 80 characters.' });
  if (!item) return res.status(400).json({ error:'Please choose an item from the café menu.' });
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) return res.status(400).json({ error:'Quantity must be between 1 and 20.' });
  const id = crypto.randomUUID();
  db.prepare('INSERT INTO orders (id, customer_name, item, quantity) VALUES (?, ?, ?, ?)').run(id, customerName, item.name, quantity);
  return res.status(201).json({ order:{ id, customerName, item:item.name, quantity, status:'received', total:item.price * quantity } });
});
app.post('/api/memberships', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (name.length < 2 || name.length > 80) return res.status(400).json({ error:'Please enter a name between 2 and 80 characters.' });
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error:'Please enter a valid email address.' });
  const existing = db.prepare('SELECT id, name FROM memberships WHERE email = ?').get(email);
  if (existing) return res.json({ created:false, member:{ id:existing.id, name:existing.name } });
  const id = crypto.randomUUID();
  db.prepare('INSERT INTO memberships (id, name, email) VALUES (?, ?, ?)').run(id, name, email);
  return res.status(201).json({ created:true, member:{ id, name } });
});
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && 'body' in err) return res.status(400).json({ error:'Please send valid JSON.' });
  console.error(err);
  return res.status(500).json({ error:'Something went wrong. Please try again.' });
});
app.listen(port, '0.0.0.0', () => console.log(`Isha Café API listening on ${port}`));
