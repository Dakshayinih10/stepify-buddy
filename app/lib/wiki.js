// lib/wiki.js
export async function fetchWikiSummary(title) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Wikipedia summary fetch failed: ${res.status}`);
  return res.json();
}

export async function fetchWikiSections(title) {
  const url = `https://en.wikipedia.org/api/rest_v1/page/mobile-sections/${encodeURIComponent(title)}`;
  const res = await fetch(url);
  if (!res.ok) return null;
  return res.json();
}

export function stripHtml(raw = '') {
  return raw.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}
