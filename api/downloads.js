import { redis, KEY } from './_store.js';

// Returns the current download count as JSON: { "count": 42 }.
export default async function handler(req, res) {
  let count = 0;
  try { count = Number(await redis('get', KEY)) || 0; } catch {}
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.end(JSON.stringify({ count }));
}
