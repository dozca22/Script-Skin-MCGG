// Shared static catalog loader (/posts.json) to keep Firestore reads near zero.
const CACHE_KEY = "posts_json_v1";
const CACHE_TTL = 5 * 60 * 1000;

export const keMs = t => {
  if (!t) return 0;
  if (typeof t?.toMillis === "function") return t.toMillis();
  if (typeof t === "number") return Number.isFinite(t) ? t : 0;
  return new Date(t).getTime() || 0;
};

export const waktuUrut = p => Math.max(keMs(p?.diubah), keMs(p?.dibuat));

export const baruDiupdate = p => {
  const du = keMs(p?.diubah);
  return !!(du && du > keMs(p?.dibuat) + 60000 && (Date.now() - du) <= 14 * 86400000);
};

export function bersihkanCacheKatalog() {
  try {
    localStorage.removeItem(CACHE_KEY);
    localStorage.removeItem("posts_cache_v1");
    localStorage.removeItem("posts_latest_v1");
  } catch {}
}

export async function ambilKatalog() {
  try {
    const raw = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (raw && Array.isArray(raw.items) && raw.items.length && Date.now() - raw.t < CACHE_TTL) {
      return raw.items;
    }
  } catch {}

  try {
    const bucket = Math.floor(Date.now() / CACHE_TTL);
    const r = await fetch(`/posts.json?v=${bucket}`);
    if (!r.ok) return null;
    const data = await r.json();
    if (!Array.isArray(data) || !data.length) return null;
    const items = data.slice().sort((a, b) => waktuUrut(b) - waktuUrut(a));
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), items })); } catch {}
    return items;
  } catch {
    return null;
  }
}

export function cariDiKatalog(items, id, slug) {
  if (!Array.isArray(items)) return null;
  if (id) {
    const byId = items.find(p => p.id === id);
    if (byId) return byId;
  }
  if (slug) {
    const bySlug = items.find(p => p.slug === slug);
    if (bySlug) return bySlug;
  }
  return null;
}
