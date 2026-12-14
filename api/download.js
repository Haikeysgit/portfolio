import { redis, KEY } from './_store.js';

const PDF = '/book/edit-your-videos-with-claude.pdf';

// Counts one download, then sends the visitor to the PDF. A counter failure never blocks the download.
export default async function handler(req, res) {
  try { await redis('incr', KEY); } catch {}
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.writeHead(302, { Location: PDF });
  res.end();
}
