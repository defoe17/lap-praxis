const courses = ['medien', 'ecommerce', 'reisebuero'];
const formats = ['', 'gruppe', 'simulation', 'einzel'];
const maxBytes = 12000;
function send(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(payload));
}
async function parseBody(req) {
  if (req.body !== undefined) {
    const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    if (Buffer.byteLength(raw) > maxBytes) throw new Error('size');
    return JSON.parse(raw);
  }
  const chunks = [];
  let size = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > maxBytes) {
      req.resume();
      throw new Error('size');
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}
export async function handle(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Nur POST erlaubt.' });
  }
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return send(res, 415, { error: 'JSON erforderlich.' });
  }
  let body;
  try {
    body = await parseBody(req);
  } catch (error) {
    return send(res, error.message === 'size' ? 413 : 400, { error: 'Ungültige Anfrage.' });
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return send(res, 400, { error: 'Ungültige Anfrage.' });
  }
  const field = (key) => typeof body[key] === 'string' ? body[key].trim() : '';
  if (field('website')) return send(res, 200, { ok: true });
  const role = field('role');
  const course = field('course');
  const format = field('format');
  const name = field('name');
  const email = field('email');
  const company = role === 'betrieb' ? field('company') : '';
  const message = field('message');
  const valid = ['lehrling', 'betrieb'].includes(role) && courses.includes(course)
    && formats.includes(format) && name.length >= 2 && name.length <= 120
    && email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)
    && (role !== 'betrieb' || (company.length > 0 && company.length <= 160))
    && message.length <= 2000;
  if (!valid) return send(res, 422, { error: 'Bitte prüfe deine Angaben.' });
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) return send(res, 503, { error: 'Anfragen sind derzeit nicht verfügbar.' });
  try {
    const response = await fetch(new URL('/rest/v1/anfragen', url), {
      method: 'POST',
      headers: { apikey: key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ role, course, format: format || null, name, email, company: company || null, message: message || null }),
      signal: AbortSignal.timeout(8000)
    });
    if (!response.ok) {
      console.error('Supabase insert failed', response.status);
      return send(res, 502, { error: 'Anfrage konnte nicht gespeichert werden.' });
    }
    return send(res, 201, { ok: true });
  } catch {
    return send(res, 502, { error: 'Anfrage konnte nicht gespeichert werden.' });
  }
}
export default handle;
