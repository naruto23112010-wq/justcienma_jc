// Vercel serverless function — patch, not applied. Place at /api/tmdb.js and set TMDB_KEY in Vercel env vars.
export default async function handler(req, res) {
  const key = process.env.TMDB_KEY;
  if (!key) return res.status(500).json({ error: 'TMDB_KEY missing' });
  const path = String(req.query.path || '').replace(/^\/+/, '');
  if (!/^(movie|tv|trending|discover|search|genre)\//.test(path)) {
    return res.status(400).json({ error: 'path not allowed' });
  }
  const url = new URL(`https://api.themoviedb.org/3/${path}`);
  for (const [k, v] of Object.entries(req.query)) {
    if (k !== 'path') url.searchParams.set(k, String(v));
  }
  url.searchParams.set('api_key', key);
  if (!url.searchParams.get('language')) url.searchParams.set('language', 'ar-EG');
  res.setHeader('Cache-Control', 's-maxage=1800, stale-while-revalidate=86400');
  const r = await fetch(url);
  res.status(r.status).json(await r.json());
}
