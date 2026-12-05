// Shared settings for the Vercel functions in this folder.
// Same Supabase project and public key as the website; the database rules decide what they can read.
const SUPABASE_URL = 'https://gmpgnzhpgokosjiwjycd.supabase.co';
const SUPABASE_KEY = 'sb_publishable_bTpHWlWKVaVbRq7aMF0Skg_S2Na6n6-';
// Change this when you move to your own domain.
const SITE = 'https://revanics.vercel.app';

async function select(table, query) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, { headers: { apikey: SUPABASE_KEY } });
  if (!res.ok) throw new Error(`${table}: ${res.status}`);
  return res.json();
}
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

module.exports = { select, esc, SITE };
