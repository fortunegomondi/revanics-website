// /sitemap.xml: lists every public page for Google, including each news post and product page.
const { select, esc, SITE } = require('./_supabase');

module.exports = async (req, res) => {
  const urls = [
    { loc: `${SITE}/`, priority: '1.0' },
    { loc: `${SITE}/news.html`, priority: '0.7' },
    { loc: `${SITE}/privacy.html`, priority: '0.3' },
  ];
  try {
    const [products, posts] = await Promise.all([
      select('products', 'visible=eq.true&select=key,updated_at&order=sort_order'),
      select('news_posts', 'published=eq.true&select=slug,published_at,updated_at&order=published_at.desc&limit=500'),
    ]);
    products.forEach((p) => urls.push({ loc: `${SITE}/products/${p.key}`, lastmod: p.updated_at, priority: '0.8' }));
    posts.forEach((n) => urls.push({ loc: `${SITE}/news.html?p=${n.slug}`, lastmod: n.updated_at || n.published_at, priority: '0.6' }));
  } catch (e) { console.error(e); }
  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.end(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${esc(u.loc)}</loc>${u.lastmod ? `<lastmod>${esc(String(u.lastmod).slice(0, 10))}</lastmod>` : ''}<priority>${u.priority}</priority></url>`).join('\n')}
</urlset>`);
};
