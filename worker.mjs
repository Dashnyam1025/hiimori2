const files = {
  '/': ['index.html', 'text/html'],
  '/admin': ['index.html', 'text/html'],
  '/img/map.svg': ['img/map.svg', 'image/svg+xml'],
  '/css/main.css': ['css/main.css', 'text/css'],
  '/styles.css': ['styles.css', 'text/css'],
  '/app.js': ['app.js', 'text/javascript']
};
const cookie = 'hiimori_staff';
const ttl = 8 * 60 * 60;
const json = (value, status = 200, headers = {}) => Response.json(value, {
  status, headers: { 'Cache-Control': 'no-store', ...headers }
});
const reject = (status, message) => { throw Object.assign(new Error(message), { status }); };
const hex = (bytes) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
const random = (length) => hex(crypto.getRandomValues(new Uint8Array(length)));
const hash = async (value) => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value))));

function field(value, label, limit = 80) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > limit) {
    reject(400, label + ' талбарыг зөв бөглөнө үү.');
  }
  return value.trim();
}

function phone(value) {
  const number = String(value ?? '').replace(/[\s-]/g, '').replace(/^\+976/, '');
  if (!/^\d{8}$/.test(number)) reject(400, 'Утасны дугаараа 8 оронтой оруулна уу.');
  return number;
}

async function input(request) {
  try {
    const raw = await request.text();
    if (raw.length > 4096) throw new Error();
    const value = JSON.parse(raw);
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error();
    return value;
  } catch {
    reject(400, 'Мэдээллийг дахин шалгана уу.');
  }
}

async function api(request, env, url) {
  const path = url.pathname;
  const method = request.method;
  const db = env.DB;
  if (method === 'POST' && request.headers.get('Origin') !== url.origin) {
    reject(403, 'Хүсэлтийг зөвшөөрөхгүй байна.');
  }
  if (method === 'GET' && path === '/api/contact') {
    return json({
      address: env.PICKUP_ADDRESS || '', hours: env.HOURS || '', phone: env.CONTACT_PHONE || '',
      map: /^https:\/\//.test(env.MAP_URL || '') ? env.MAP_URL : ''
    });
  }
  if (method === 'POST' && path === '/api/track') {
    const body = await input(request);
    const code = String(body.code ?? '').trim().toUpperCase();
    if (!/^[A-F0-9]{16}$/.test(code)) reject(400, 'Хайлтын кодоо шалгана уу.');
    const { results } = await db.prepare(`SELECT id, direction, province, district, description,
      fee, created_at, paid_at, dispatched_at, arrived_at, vehicle, plate, driver FROM cargo
      WHERE tracking_code = ? AND phone = ?`).bind(code, phone(body.phone)).all();
    return json(results);
  }
  if (!path.startsWith('/api/admin/')) reject(404, 'Хуудас олдсонгүй.');
  if (method === 'POST' && path === '/api/admin/login') {
    const body = await input(request);
    if (!env.ADMIN_PASSWORD) reject(503, 'Ажилтны нууц үгийг тохируулна уу.');
    const given = await hash(String(body.password ?? ''));
    const expected = await hash(env.ADMIN_PASSWORD);
    let difference = 0;
    for (let i = 0; i < expected.length; i++) difference |= given.charCodeAt(i) ^ expected.charCodeAt(i);
    if (difference) reject(401, 'Нууц үгээ шалгана уу.');
    const token = random(32);
    const now = Date.now();
    await db.batch([
      db.prepare('DELETE FROM sessions WHERE expires_at <= ?').bind(now),
      db.prepare('INSERT INTO sessions VALUES (?, ?)').bind(await hash(token), now + ttl * 1000)
    ]);
    return json({ ok: true }, 200, { 'Set-Cookie': cookie + '=' + token + '; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=' + ttl });
  }

  const token = request.headers.get('Cookie')?.match(/(?:^|; )hiimori_staff=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (!token) reject(401, 'Ажилтны хэсэгт нэвтэрнэ үү.');
  const tokenHash = await hash(token);
  const session = await db.prepare('SELECT token_hash FROM sessions WHERE token_hash = ? AND expires_at > ?')
    .bind(tokenHash, Date.now()).first();
  if (!session) reject(401, 'Ажилтны хэсэгт нэвтэрнэ үү.');
  if (method === 'POST' && path === '/api/admin/logout') {
    await db.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(tokenHash).run();
    return json({ ok: true }, 200, { 'Set-Cookie': cookie + '=; Secure; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
  }

  if (path === '/api/admin/cargo' && method === 'GET') {
    return json((await db.prepare('SELECT * FROM cargo ORDER BY id DESC').all()).results);
  }
  if (path === '/api/admin/cargo' && method === 'POST') {
    const body = await input(request);
    if (!['incoming', 'outgoing'].includes(body.direction)) reject(400, 'Ачааны төрлийг сонгоно уу.');
    if (!Number.isSafeInteger(body.fee) || body.fee < 0 || body.fee > 100000000) reject(400, 'Төлбөрийн дүнг шалгана уу.');
    const code = random(8).toUpperCase();
    const result = await db.prepare(`INSERT INTO cargo
      (phone, tracking_code, direction, province, district, description, fee, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).bind(phone(body.phone), code, body.direction,
      field(body.province, 'Аймаг'), field(body.district, 'Сум'),
      field(body.description, 'Ачааны нэр'), body.fee, new Date().toISOString()).run();
    return json({ id: result.meta.last_row_id, tracking_code: code }, 201);
  }

  const action = path.match(/^\/api\/admin\/cargo\/(\d+)\/(paid|dispatch|arrive)$/);
  if (method !== 'POST' || !action) reject(404, 'Хуудас олдсонгүй.');
  const [, id, operation] = action;
  const cargo = await db.prepare('SELECT direction, dispatched_at FROM cargo WHERE id = ?').bind(id).first();
  if (!cargo) reject(404, 'Ачаа олдсонгүй.');
  const now = new Date().toISOString();
  if (operation === 'paid') {
    await db.prepare('UPDATE cargo SET paid_at = ? WHERE id = ? AND paid_at IS NULL').bind(now, id).run();
  } else if (operation === 'arrive') {
    if (cargo.direction !== 'incoming') reject(409, 'Ирэх ачааг сонгоно уу.');
    await db.prepare('UPDATE cargo SET arrived_at = ? WHERE id = ? AND arrived_at IS NULL').bind(now, id).run();
  } else {
    if (cargo.direction !== 'outgoing') reject(409, 'Явах ачааг сонгоно уу.');
    if (!cargo.dispatched_at) {
      const body = await input(request);
      await db.prepare(`UPDATE cargo SET dispatched_at = ?, vehicle = ?, plate = ?, driver = ?
        WHERE id = ? AND dispatched_at IS NULL`).bind(now, field(body.vehicle, 'Унаа'),
        field(body.plate, 'Улсын дугаар', 20), phone(body.driver), id).run();
    }
  }
  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      if (url.pathname.startsWith('/api/')) return await api(request, env, url);
      const path = url.pathname;
      const modulePath = path.startsWith('/js/') && Object.hasOwn(assets, path.slice(1));
      const entry = Object.hasOwn(files, path) ? files[path] : modulePath && [path.slice(1), 'text/javascript'];
      if (request.method !== 'GET' || !entry) reject(404, 'Хуудас олдсонгүй.');
      const [file, type] = entry;
      return new Response(assets[file], { headers: {
        'Content-Type': type + '; charset=utf-8', 'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'no-referrer',
        'Content-Security-Policy': "default-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'"
      } });
    } catch (error) {
      if (!error.status) console.error(error);
      return json({ error: error.status ? error.message : 'Түр алдаа гарлаа.' }, error.status || 500);
    }
  }
};
