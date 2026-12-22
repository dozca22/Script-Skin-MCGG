// Server Dozca22 Premium. Kunci rahasia disimpan di Secret bernama FIREBASE_KEY.
const PROYEK = "dozca22-155f2";
const ADMIN = "dozca222@gmail.com";
const ASAL = "https://dozca22.github.io";
const PAKET = { weekly: { hari: 7, kuota: 5, harga: 15000 }, monthly: { hari: 30, kuota: 15, harga: 25000 } };
const DB = `projects/${PROYEK}/databases/(default)/documents`;
const API = "https://firestore.googleapis.com/v1/";

class Gagal extends Error { constructor(pesan, kode = 400) { super(pesan); this.kode = kode; } }

/* ---------- Kunci dan login ---------- */
const b64 = d => btoa(String.fromCharCode(...new Uint8Array(d))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const teks = s => new TextEncoder().encode(s);
const baca = s => JSON.parse(new TextDecoder().decode(unb64(s)));
const RSA = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };

let simpanan = { token: "", sampai: 0 };
async function tokenServer(env) {
  if (Date.now() < simpanan.sampai) return simpanan.token;
  const k = JSON.parse(env.FIREBASE_KEY), now = Math.floor(Date.now() / 1000);
  const isi = b64(teks(JSON.stringify({ alg: "RS256", typ: "JWT" }))) + "." + b64(teks(JSON.stringify({
    iss: k.client_email, scope: "https://www.googleapis.com/auth/datastore",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 })));
  const pem = unb64(k.private_key.replace(/-----[^-]+-----|\s/g, ""));
  const kunci = await crypto.subtle.importKey("pkcs8", pem, RSA, false, ["sign"]);
  const jwt = isi + "." + b64(await crypto.subtle.sign(RSA, kunci, teks(isi)));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }) });
  const d = await r.json();
  if (!d.access_token) throw new Gagal("Kunci server ditolak", 500);
  simpanan = { token: d.access_token, sampai: Date.now() + 3000000 };
  return d.access_token;
}

async function siapa(req) {
  try {
    const [h, p, s] = (req.headers.get("Authorization") || "").replace("Bearer ", "").split(".");
    const { keys } = await (await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")).json();
    const jwk = keys.find(k => k.kid === baca(h).kid);
    const kunci = await crypto.subtle.importKey("jwk", jwk, RSA, false, ["verify"]);
    const sah = await crypto.subtle.verify(RSA, kunci, unb64(s), teks(h + "." + p));
    const u = baca(p), now = Date.now() / 1000;
    if (sah && u.aud === PROYEK && u.iss === "https://securetoken.google.com/" + PROYEK && u.exp > now && u.sub && u.email && u.email_verified)
      return u.email.toLowerCase();
  } catch (e) {}
  throw new Gagal("Login dulu pakai Google", 401);
}

/* ---------- Firestore ---------- */
const ke = v => v instanceof Date ? { timestampValue: v.toISOString() }
  : typeof v === "number" ? { integerValue: String(v) }
  : { stringValue: String(v) };
const dari = v => !v ? null
  : "integerValue" in v ? Number(v.integerValue)
  : "timestampValue" in v ? new Date(v.timestampValue)
  : "arrayValue" in v ? (v.arrayValue.values || []).map(dari)
  : "mapValue" in v ? objek(v.mapValue.fields)
  : Object.values(v)[0];
const objek = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, dari(v)]));
const tulis = (path, data) => ({ update: { name: `${DB}/${path}`, fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, ke(v)])) } });

async function fs(env, url, body) {
  const r = await fetch(API + url, { method: body ? "POST" : "GET", body: body && JSON.stringify(body),
    headers: { Authorization: "Bearer " + await tokenServer(env) } });
  if (r.status === 409) throw new Gagal("BENTROK", 409);
  if (!r.ok) throw new Gagal("Database bermasalah", 500);
  return r.json();
}

// Transaksi: klik ganda atau dua HP barengan tidak memotong kuota dua kali
async function transaksi(env, kerja) {
  for (let coba = 0; coba < 4; coba++) {
    const { transaction } = await fs(env, DB + ":beginTransaction", {});
    const ambil = async (...paths) => {
      const hasil = await fs(env, DB + ":batchGet", { documents: paths.map(p => `${DB}/${p}`), transaction });
      return paths.map(p => { const d = hasil.find(x => x.found?.name === `${DB}/${p}`); return d ? objek(d.found.fields) : null; });
    };
    try {
      const { writes, balas } = await kerja(ambil);
      await fs(env, DB + ":commit", { writes, transaction });
      return balas;
    } catch (e) { if (e.kode !== 409) throw e; }
  }
  throw new Gagal("Server sibuk, coba lagi", 503);
}

async function semua(env, path) {
  let hasil = [], lanjut = "";
  do {
    const d = await fs(env, `${DB}/${path}?pageSize=300&pageToken=${lanjut}`);
    hasil.push(...(d.documents || []).map(x => objek(x.fields)));
    lanjut = d.nextPageToken || "";
  } while (lanjut);
  return hasil.sort((a, b) => b.tanggal - a.tanggal);
}

/* ---------- Fitur ---------- */
const kunciItem = (id, opsi) => id + "__" + b64(teks(opsi));
function cekInput(id, opsi) {
  if (typeof id !== "string" || !/^[\w-]+$/.test(id) || typeof opsi !== "string" || !opsi) throw new Gagal("Data tidak lengkap");
}
const catatan = (post, opsi, sumber) => ({ judul: post.judul, opsi, kategori: (post.kategori || []).join(", "), tanggal: new Date(), sumber });

function unduh(env, email, { id, opsi }) {
  cekInput(id, opsi);
  const item = `akses/${email}/item/${kunciItem(id, opsi)}`;
  return transaksi(env, async ambil => {
    const [post, premium, punya, m] = await ambil(`posts/${id}`, `premium/${id}`, item, `members/${email}`);
    if (!post) throw new Gagal("Postingan tidak ditemukan", 404);
    const url = premium?.links?.[opsi];
    if (!/^https:\/\//.test(url || "")) throw new Gagal("Link belum tersedia, hubungi atmin", 404);
    const writes = [];
    let kuota = m?.kuota || 0, sumber = punya?.sumber;
    if (!punya) {
      if (!(m?.aktifSampai > new Date())) throw new Gagal("Membership tidak aktif", 403);
      if (kuota < 1) throw new Gagal("Kuota habis", 403);
      kuota--; sumber = "membership";
      writes.push(tulis(`members/${email}`, { ...m, kuota }), tulis(item, { ...catatan(post, opsi, sumber), id }));
    }
    writes.push(tulis(`riwayat/${email}/item/${crypto.randomUUID()}`, { ...catatan(post, opsi, sumber), status: "Link diberikan" }));
    return { writes, balas: { url, kuota } };
  });
}

function aktifkan(env, { email, paket }) {
  const p = PAKET[paket];
  if (!p || !/^[^\s\/]+@[^\s\/]+$/.test(email || "")) throw new Gagal("Email atau paket salah");
  email = email.trim().toLowerCase();
  return transaksi(env, async ambil => {
    const [m] = await ambil(`members/${email}`);
    const aktif = m?.aktifSampai > new Date();
    // Masih aktif: sisa hari dan kuota dibawa. Sudah expired: mulai dari nol.
    const aktifSampai = new Date((aktif ? m.aktifSampai.getTime() : Date.now()) + p.hari * 86400000);
    const kuota = (aktif ? m.kuota || 0 : 0) + p.kuota;
    return { writes: [
      tulis(`members/${email}`, { paket, kuota, aktifSampai }),
      tulis(`transaksi/${email}/item/${crypto.randomUUID()}`, { jenis: "Membership " + paket, harga: p.harga, tanggal: new Date() })
    ], balas: { email, kuota, aktifSampai } };
  });
}

function satuan(env, { email, id, opsi }) {
  cekInput(id, opsi);
  if (!/^[^\s\/]+@[^\s\/]+$/.test(email || "")) throw new Gagal("Email salah");
  email = email.trim().toLowerCase();
  return transaksi(env, async ambil => {
    const [post] = await ambil(`posts/${id}`);
    if (!post?.opsi?.some(o => o.nama === opsi)) throw new Gagal("Script atau replace tidak ditemukan", 404);
    return { writes: [
      tulis(`akses/${email}/item/${kunciItem(id, opsi)}`, { ...catatan(post, opsi, "satuan"), id }),
      tulis(`transaksi/${email}/item/${crypto.randomUUID()}`, { jenis: `${post.judul} (${opsi})`, harga: 5000, tanggal: new Date() })
    ], balas: { email } };
  });
}

async function saya(env, email) {
  const member = await transaksi(env, async ambil => ({ writes: [], balas: (await ambil(`members/${email}`))[0] }));
  return { email, member, punya: await semua(env, `akses/${email}/item`), riwayat: await semua(env, `riwayat/${email}/item`), transaksi: await semua(env, `transaksi/${email}/item`) };
}

export default {
  async fetch(req, env) {
    const head = { "Access-Control-Allow-Origin": ASAL, "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Allow-Methods": "GET, POST", "Cache-Control": "no-store" };
    const balas = (d, status = 200) => Response.json(d, { status, headers: head });
    if (req.method === "OPTIONS") return new Response(null, { headers: head });
    try {
      const rute = req.method + " " + new URL(req.url).pathname;
      if (rute === "GET /cek") { await tokenServer(env); return balas({ ok: true }); }
      const email = await siapa(req);
      if (rute === "GET /saya") return balas(await saya(env, email));
      const data = req.method === "POST" ? await req.json() : {};
      if (rute === "POST /unduh") return balas(await unduh(env, email, data));
      if (rute.startsWith("POST /admin/")) {
        if (email !== ADMIN) throw new Gagal("Khusus admin", 403);
        if (rute === "POST /admin/aktif") return balas(await aktifkan(env, data));
        if (rute === "POST /admin/satuan") return balas(await satuan(env, data));
      }
      throw new Gagal("Tidak ada", 404);
    } catch (e) {
      return balas({ pesan: e instanceof Gagal ? e.message : "Server error" }, e.kode || 500);
    }
  }
};
