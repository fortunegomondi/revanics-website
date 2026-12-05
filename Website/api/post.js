// /news/<slug>: the address to share for a news post.
// Link previews (WhatsApp, LinkedIn, X, Slack) read the title, summary and picture from this page;
// people are sent straight on to the post itself.
const { select, esc, SITE } = require('./_supabase');

module.exports = async (req, res) => {
  const slug = String(req.query.slug || '').toLowerCase();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    res.statusCode = 302; res.setHeader('Location', '/news.html'); return res.end();
  }
  let post = null;
  try {
    const rows = await select('news_posts', `slug=eq.${slug}&published=eq.true&select=slug,title,summary,cover_url,published_at,author_name`);
    post = rows[0] || null;
  } catch (e) { console.error(e); }
  if (!post) { res.statusCode = 302; res.setHeader('Location', '/news.html'); return res.end(); }

  const target = `/news.html?p=${encodeURIComponent(post.slug)}`;
  const image = /^https:\/\//.test(post.cover_url || '') ? post.cover_url : `${SITE}/og-image.png`;
  const desc = post.summary || 'News from Revanics.';
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
  res.end(`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<title>${esc(post.title)} — Revanics</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}${target}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Revanics">
<meta property="og:title" content="${esc(post.title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE}/news/${esc(post.slug)}">
<meta property="og:image" content="${esc(image)}">
${post.published_at ? `<meta property="article:published_time" content="${esc(post.published_at)}">` : ''}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(post.title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
<meta http-equiv="refresh" content="0; url=${esc(target)}">
<script>location.replace(${JSON.stringify(target)});</script>
</head><body style="background:#050508;color:#f3f4f6;font-family:sans-serif">
<p><a href="${esc(target)}" style="color:#22d3ee">${esc(post.title)}</a></p>
</body></html>`);
};
