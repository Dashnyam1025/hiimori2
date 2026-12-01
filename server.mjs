import { createServer } from 'node:http';
import { readFileSync, mkdirSync, existsSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { randomBytes, timingSafeEqual } from 'node:crypto';

const port = Number(process.env.PORT || 4180);
const password = process.env.ADMIN_PASSWORD || 'hiimori-demo';
const data = new URL('./data/', import.meta.url);
mkdirSync(data, { recursive: true });
const db = new DatabaseSync(new URL('cargo.sqlite', data));
db.exec(`
  CREATE TABLE IF NOT EXISTS cargo (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    direction TEXT NOT NULL CHECK (direction IN ('outgoing', 'incoming')),
    province TEXT NOT NULL,
    district TEXT NOT NULL,
    description TEXT NOT NULL,
    fee INTEGER NOT NULL CHECK (fee >= 0),
    created_at TEXT NOT NULL,
    paid_at TEXT,
    dispatched_at TEXT,
    arrived_at TEXT,
    vehicle TEXT,
    plate TEXT,
    driver TEXT
  );
  CREATE INDEX IF NOT EXISTS cargo_phone ON cargo(phone);
`);

const files = {
  '/': ['index.html', 'text/html'],
  '/admin': ['index.html', 'text/html'],
  '/js/fontawesomeall.min.js': ['js/fontawesomeall.min.js', 'text/javascript'],
  '/img/map.svg': ['img/map.svg', 'image/svg+xml'],
  '/css/main.css': ['css/main.css', 'text/css'],
  '/styles.css': ['styles.css', 'text/css'],
  '/app.js': ['app.js', 'text/javascript']
};
const sessions = new Map();
const sessionDuration = 8 * 60 * 60 * 1000;
const location = {
  address: process.env.PICKUP_ADDRESS || '',
  map: /^https:\/\//.test(process.env.MAP_URL || '') ? process.env.MAP_URL : '',
  phone: process.env.CONTACT_PHONE || '',
  hours: process.env.HOURS || ''
};

function fail(status, message) {
  throw Object.assign(new Error(message), { status });
}

function send(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

async function readBody(req) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of req) {
    bytes += chunk.length;
    if (bytes > 4096) fail(413, 'Мэдээлэл хэт урт байна.');
    chunks.push(chunk);
  }
  try {
    const value = JSON.parse(Buffer.concat(chunks));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value;
  } catch {
    fail(400, 'Мэдээллийг дахин шалгана уу.');
  }
}

function phone(value) {
  const normalized = String(value ?? '').replace(/[\s-]/g, '').replace(/^\+976/, '');
  if (!/^\d{8}$/.test(normalized)) fail(400, 'Утасны дугаараа 8 оронтой оруулна уу.');
  return normalized;
}

function field(value, label, limit = 80) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > limit) {
    fail(400, `${label} талбарыг зөв бөглөнө үү.`);
  }
  return value.trim();
}

function session(req) {
  return req.headers.cookie?.match(/(?:^|; )session=([a-f0-9]+)(?:;|$)/)?.[1];
}

async function api(req, res, path) {
  if (req.method === 'POST' && req.headers.origin && req.headers.origin !== `http://${req.headers.host}`) {
    fail(403, 'Хүсэлтийг зөвшөөрөхгүй байна.');
  }
  if (req.method === 'GET' && path === '/api/contact') return send(res, 200, location);
  if (req.method === 'POST' && path === '/api/track') {
    const input = await readBody(req);
    const rows = db.prepare(`SELECT id, direction, province, district, description, fee, created_at,
      paid_at, dispatched_at, arrived_at, vehicle, plate, driver FROM cargo
      WHERE phone = ? ORDER BY id DESC`).all(phone(input.phone));
    return send(res, 200, rows);
  }

  if (!path.startsWith('/api/admin/')) fail(404, 'Хуудас олдсонгүй.');
  if (req.method === 'POST' && path === '/api/admin/login') {
    const input = await readBody(req);
    const given = Buffer.from(String(input.password ?? ''));
    const expected = Buffer.from(password);
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) {
      fail(401, 'Нууц үгээ шалгана уу.');
    }
    for (const [key, expires] of sessions) {
      if (expires <= Date.now()) sessions.delete(key);
    }
    const token = randomBytes(32).toString('hex');
    sessions.set(token, Date.now() + sessionDuration);
    res.setHeader('Set-Cookie', `session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${sessionDuration / 1000}`);
    return send(res, 200, { ok: true });
  }

  const token = session(req);
  if (!(sessions.get(token) > Date.now())) fail(401, 'Ажилтны хэсэгт нэвтэрнэ үү.');
  if (req.method === 'POST' && path === '/api/admin/logout') {
    sessions.delete(token);
    res.setHeader('Set-Cookie', 'session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0');
    return send(res, 200, { ok: true });
  }

  if (path === '/api/admin/cargo' && req.method === 'GET') {
    return send(res, 200, db.prepare('SELECT * FROM cargo ORDER BY id DESC').all());
  }
  if (path === '/api/admin/cargo' && req.method === 'POST') {
    const input = await readBody(req);
    if (!['outgoing', 'incoming'].includes(input.direction)) fail(400, 'Ачааны төрлийг сонгоно уу.');
    if (!Number.isSafeInteger(input.fee) || input.fee < 0 || input.fee > 100000000) {
      fail(400, 'Төлбөрийн дүнг шалгана уу.');
    }
    const result = db.prepare(`INSERT INTO cargo (phone, direction, province, district, description, fee, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)`).run(phone(input.phone), input.direction,
      field(input.province, 'Аймаг'), field(input.district, 'Сум'), field(input.description, 'Ачааны нэр'),
      input.fee, new Date().toISOString());
    return send(res, 201, { id: result.lastInsertRowid });
  }

  const action = path.match(/^\/api\/admin\/cargo\/(\d+)\/(paid|dispatch|arrive)$/);
  if (req.method !== 'POST' || !action) fail(404, 'Хуудас олдсонгүй.');
  const [, id, operation] = action;
  const row = db.prepare('SELECT * FROM cargo WHERE id = ?').get(id);
  if (!row) fail(404, 'Ачаа олдсонгүй.');
  const now = new Date().toISOString();

  if (operation === 'paid') {
    db.prepare('UPDATE cargo SET paid_at = ? WHERE id = ? AND paid_at IS NULL').run(now, id);
  } else if (operation === 'arrive') {
    if (row.direction !== 'incoming') fail(409, 'Ирэх ачааг сонгоно уу.');
    db.prepare('UPDATE cargo SET arrived_at = ? WHERE id = ? AND arrived_at IS NULL').run(now, id);
  } else {
    if (row.direction !== 'outgoing') fail(409, 'Явах ачааг сонгоно уу.');
    if (!row.dispatched_at) {
      const input = await readBody(req);
      db.prepare(`UPDATE cargo SET dispatched_at = ?, vehicle = ?, plate = ?, driver = ?
        WHERE id = ? AND dispatched_at IS NULL`).run(now, field(input.vehicle, 'Унаа'),
        field(input.plate, 'Улсын дугаар', 20), phone(input.driver), id);
    }
  }
  return send(res, 200, { ok: true });
}

createServer(async (req, res) => {
  try {
    const path = new URL(req.url, 'http://localhost').pathname;
    if (path.startsWith('/api/')) return await api(req, res, path);
    const modulePath = /^\/js\/(?:[a-zA-Z0-9]+\/)*[a-zA-Z0-9]+\.js$/.test(path);
    const entry = Object.hasOwn(files, path) ? files[path] : modulePath && [path.slice(1), 'text/javascript'];
    if (req.method !== 'GET' || !entry) fail(404, 'Хуудас олдсонгүй.');
    const [file, type] = entry;
    const asset = new URL('./src/' + file, import.meta.url);
    if (!existsSync(asset)) fail(404, 'Хуудас олдсонгүй.');
    res.writeHead(200, { 'Content-Type': `${type}; charset=utf-8`, 'X-Content-Type-Options': 'nosniff' });
    res.end(readFileSync(asset));
  } catch (error) {
    if (!error.status) console.error(error);
    if (!res.headersSent) send(res, error.status || 500, { error: error.status ? error.message : 'Түр алдаа гарлаа.' });
  }
}).listen(port, '127.0.0.1', () => console.log(`Хийморь http://127.0.0.1:${port}`));
