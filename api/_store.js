// Download counter kept in Upstash Redis, reached over its REST API (no package needed).
// Vercel's Upstash integration sets one of these pairs of environment variables.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const KEY = 'book:downloads';

export async function redis(...parts) {
  if (!URL_ || !TOKEN) return null;
  const res = await fetch(`${URL_}/${parts.map(encodeURIComponent).join('/')}`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  if (!res.ok) return null;
  const body = await res.json();
  return body.result;
}
