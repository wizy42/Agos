// Waitlist signup: stores the email as a Resend contact in this site's segment.
// Env: RESEND_API_KEY (sensitive), RESEND_SEGMENT_ID, ALLOWED_ORIGIN (e.g. https://afterlaunch.app).
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

async function resend(path, method, body) {
  const res = await fetch(`https://api.resend.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  return { ok: res.ok, status: res.status, data };
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  const origin = req.headers.origin;
  const allowed = (process.env.ALLOWED_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (origin && allowed.length && !allowed.includes(origin) && !origin.endsWith('.vercel.app')) {
    return res.status(403).json({ error: 'origin_not_allowed' });
  }
  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {};
  if (body.company) return res.status(200).json({ ok: true }); // honeypot: bots fill it
  const email = String(body.email || '').trim().toLowerCase();
  if (!EMAIL.test(email) || email.length > 320) {
    return res.status(400).json({ error: 'invalid_email' });
  }
  const segment = process.env.RESEND_SEGMENT_ID;
  if (!process.env.RESEND_API_KEY || !segment) {
    return res.status(503).json({ error: 'not_configured' });
  }
  const created = await resend('/contacts', 'POST', {
    email,
    unsubscribed: false,
    segments: [{ id: segment }],
  });
  if (created.ok) return res.status(200).json({ ok: true });
  // Already a contact (from another waitlist): add them to this segment instead.
  const added = await resend(`/contacts/${encodeURIComponent(email)}/segments/${segment}`, 'POST');
  if (added.ok) return res.status(200).json({ ok: true });
  console.error('waitlist_join_failed', created.status, JSON.stringify(created.data), added.status, JSON.stringify(added.data));
  return res.status(502).json({ error: 'storage_failed' });
};

function safeParse(s) { try { return JSON.parse(s); } catch { return {}; } }
