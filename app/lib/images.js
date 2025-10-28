// lib/images.js
const PIXABAY_KEY = process.env.PIXABAY_KEY || '';

export async function tryWikimedia(keyword) {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(keyword)}&gsrlimit=6&prop=imageinfo&iiprop=url|extmetadata&format=json&origin=*`;
    const r = await fetch(url);
    if (!r.ok) return null;
    const data = await r.json();
    const pages = data.query?.pages ? Object.values(data.query.pages) : [];
    for (const p of pages) {
      if (!p.imageinfo || !p.imageinfo[0]) continue;
      const info = p.imageinfo[0];
      const meta = info.extmetadata || {};
      const credit = (meta.Artist?.value || meta.Credit?.value || '').replace(/<[^>]+>/g,'').trim();
      const license = (meta.LicenseShortName?.value || meta.License?.value || '').replace(/<[^>]+>/g,'').trim();
      return { url: info.url, sourcePage: `https://commons.wikimedia.org/wiki?curid=${p.pageid}`, credit, license, provider: 'Wikimedia Commons' };
    }
  } catch (err) {
    console.error("Wikimedia error:", err);
  }
  return null;
}

export async function tryPixabay(keyword) {
  try {
    if (!PIXABAY_KEY) return null;
    const url = `https://pixabay.com/api/?key=${PIXABAY_KEY}&q=${encodeURIComponent(keyword)}&image_type=photo&per_page=6`;
    const r = await fetch(url);
    if (!r.ok) return null;
    const data = await r.json();
    const hit = data.hits && data.hits[0];
    if (!hit) return null;
    return { url: hit.webformatURL || hit.largeImageURL, sourcePage: hit.pageURL, credit: hit.user || 'Pixabay', license: 'Pixabay License (free)', provider: 'Pixabay' };
  } catch (err) {
    console.error("Pixabay error:", err);
  }
  return null;
}

export async function getFreeImageFor(keyword) {
  if (!keyword) return null;
  const wm = await tryWikimedia(keyword);
  if (wm) return wm;
  const px = await tryPixabay(keyword);
  if (px) return px;
  return null;
}
