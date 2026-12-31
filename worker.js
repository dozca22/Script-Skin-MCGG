// Server Dozca22 Premium (ringan, tahan spam, + fitur Request Script, Vote & Prioritas).
// Kunci rahasia disimpan di Secret bernama FIREBASE_KEY.
const PROYEK = "dozca22-155f2";
const ADMIN = "dozca222@gmail.com";
const ASAL = ["https://dozca22.my.id", "https://dozca22.github.io"];
const PAKET = {
  weekly:   { label: "1 Minggu", hari: 7,  kuota: 5,  harga: 20000 },
  biweekly: { label: "2 Minggu", hari: 14, kuota: 10, harga: 30000 },
  monthly:  { label: "1 Bulan",  hari: 30, kuota: 15, harga: 35000 }
};
const KAT_REQ = ["Commander", "Chessboard", "Efek Hero", "Lainnya"];
const STATUS_REQ = ["Menunggu", "Diproses", "Selesai"];
const DB = `projects/${PROYEK}/databases/(default)/documents`;
const API = "https://firestore.googleapis.com/v1/";

class Gagal extends Error { constructor(pesan, kode = 400) { super(pesan); this.kode = kode; } }

/* ---------- Kunci dan login ---------- */
const b64 = d => btoa(String.fromCharCode(...new Uint8Array(d))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const teks = s => new TextEncoder().encode(s);
const baca = s => JSON.parse(new TextDecoder().decode(unb64(s)));
const RSA = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };

async function hashEmail(email) {
  const buf = await crypto.subtle.digest("SHA-256", teks("dozca22-vote:" + email));
  return b64(buf).slice(0, 16);
}

let simpanan = { token: "", sampai: 0 };
async function tokenServer(env) {
  if (Date.now() < simpanan.sampai) return simpanan.token;
  const k = JSON.parse(env.FIREBASE_KEY), now = Math.floor(Date.now() / 1000);
  const isi = b64(teks(JSON.stringify({ alg: "RS256", typ: "JWT" }))) + "." + b64(teks(JSON.stringify({
    iss: k.client_email, scope: "https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/identitytoolkit",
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

let jwkCache = { keys: [], sampai: 0, terakhir: 0 };
async function ambilJwk(kid) {
  const now = Date.now();
  let jwk = now < jwkCache.sampai ? jwkCache.keys.find(k => k.kid === kid) : null;
  if (!jwk && (now >= jwkCache.sampai || now - jwkCache.terakhir > 60000)) {
    jwkCache.terakhir = now;
    const r = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
    if (!r.ok) throw new Gagal("Gagal verifikasi login", 503);
    const d = await r.json();
    jwkCache = { keys: d.keys || [], sampai: now + 3600000, terakhir: now };
    jwk = jwkCache.keys.find(k => k.kid === kid);
  }
  return jwk;
}

async function siapa(req) {
  const authHeader = req.headers.get("Authorization") || "";
  if (!authHeader.startsWith("Bearer ")) throw new Gagal("Login dulu pakai Google", 401);
  const parts = authHeader.slice(7).trim().split(".");
  if (parts.length !== 3 || parts.some(x => !x)) throw new Gagal("Login dulu pakai Google", 401);
  try {
    const [h, p, s] = parts;
    const header = baca(h);
    const u = baca(p), now = Date.now() / 1000;
    if (header.alg !== "RS256" || !header.kid || u.aud !== PROYEK || u.iss !== "https://securetoken.google.com/" + PROYEK || !(u.exp > now) || !u.sub || !u.email || !u.email_verified) {
      throw new Gagal("Login dulu pakai Google", 401);
    }
    const jwk = await ambilJwk(header.kid);
    if (!jwk) throw new Gagal("Login dulu pakai Google", 401);
    const kunci = await crypto.subtle.importKey("jwk", jwk, RSA, false, ["verify"]);
    const sah = await crypto.subtle.verify(RSA, kunci, unb64(s), teks(h + "." + p));
    if (sah) return u.email.toLowerCase();
  } catch (e) {
    if (e instanceof Gagal && e.kode === 503) throw e;
  }
  throw new Gagal("Login dulu pakai Google", 401);
}

async function siapaOpsional(req) {
  if (!(req.headers.get("Authorization") || "").startsWith("Bearer ")) return null;
  try { return await siapa(req); } catch { return null; }
}

/* ---------- Firestore ---------- */
const ke = v => v instanceof Date ? { timestampValue: v.toISOString() }
  : typeof v === "number" ? { integerValue: String(v) }
  : typeof v === "boolean" ? { booleanValue: v }
  : Array.isArray(v) ? { arrayValue: { values: v.map(ke) } }
  : v === null || v === undefined ? { nullValue: null }
  : { stringValue: String(v) };
const dari = v => !v ? null
  : "integerValue" in v ? Number(v.integerValue)
  : "booleanValue" in v ? Boolean(v.booleanValue)
  : "nullValue" in v ? null
  : "timestampValue" in v ? new Date(v.timestampValue)
  : "arrayValue" in v ? (v.arrayValue.values || []).map(dari)
  : "mapValue" in v ? objek(v.mapValue.fields)
  : Object.values(v)[0];
const objek = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, dari(v)]));
const tulis = (path, data) => ({ update: { name: `${DB}/${path}`, fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, ke(v)])) } });

async function fs(env, url, body, method) {
  const m = method || (body ? "POST" : "GET");
  const r = await fetch(API + url, { method: m, body: body && JSON.stringify(body),
    headers: { Authorization: "Bearer " + await tokenServer(env) } });
  if (r.status === 409) throw new Gagal("BENTROK", 409);
  if (r.status === 404 && m === "DELETE") return {};
  if (r.status === 429) throw new Gagal("Kuota database harian sedang habis, coba lagi setelah reset (sekitar 15:00 WIB)", 429);
  if (!r.ok) throw new Gagal("Database bermasalah", 500);
  return r.json();
}

async function ambilSatu(env, path) {
  const r = await fetch(`${API}${DB}/${path}`, { method: "GET",
    headers: { Authorization: "Bearer " + await tokenServer(env) } });
  if (r.status === 404) return null;
  if (r.status === 429) throw new Gagal("Kuota database harian sedang habis, coba lagi setelah reset (sekitar 15:00 WIB)", 429);
  if (!r.ok) throw new Gagal("Database bermasalah", 500);
  const d = await r.json();
  return d.fields ? objek(d.fields) : null;
}

async function transaksi(env, kerja) {
  for (let coba = 0; coba < 4; coba++) {
    const { transaction } = await fs(env, DB + ":beginTransaction", {});
    const ambil = async (...paths) => {
      const hasil = await fs(env, DB + ":batchGet", { documents: paths.map(p => `${DB}/${p}`), transaction });
      return paths.map(p => { const d = hasil.find(x => x.found?.name === `${DB}/${p}`); return d ? objek(d.found.fields) : null; });
    };
    try {
      const { writes, balas } = await kerja(ambil);
      if (writes.length) await fs(env, DB + ":commit", { writes, transaction });
      return balas;
    } catch (e) { if (e.kode !== 409) throw e; }
  }
  throw new Gagal("Server sibuk, coba lagi", 503);
}

async function semua(env, path, max = 300, urutTanggal = false) {
  let hasil = [], lanjut = "";
  const qsOrder = urutTanggal ? "&orderBy=" + encodeURIComponent("tanggal desc") : "";
  do {
    const sisa = max - hasil.length;
    if (sisa <= 0) break;
    const pageSize = Math.min(300, sisa);
    const tok = lanjut ? "&pageToken=" + encodeURIComponent(lanjut) : "";
    const d = await fs(env, `${DB}/${path}?pageSize=${pageSize}${qsOrder}${tok}`);
    hasil.push(...(d.documents || []).map(x => objek(x.fields)));
    lanjut = d.nextPageToken || "";
  } while (lanjut && hasil.length < max);
  return hasil.sort((a, b) => (b.tanggal || 0) - (a.tanggal || 0));
}

/* ---------- Helper ---------- */
const kunciItem = (id, opsi) => id + "__" + b64(teks(opsi));
function cekInput(id, opsi) {
  if (typeof id !== "string" || !/^[\w-]+$/.test(id) || typeof opsi !== "string" || !opsi || opsi.length > 80) {
    throw new Gagal("Data tidak lengkap");
  }
}
const catatan = (post, opsi, sumber) => ({ judul: post.judul, opsi, kategori: (post.kategori || []).filter(Boolean).join(", "), tanggal: new Date(), sumber });

async function bacaBody(req) {
  const len = Number(req.headers.get("Content-Length") || 0);
  if (len > 4096) throw new Gagal("Data terlalu besar", 413);
  const raw = await req.text();
  if (raw.length > 4096) throw new Gagal("Data terlalu besar", 413);
  try { return raw ? JSON.parse(raw) : {}; }
  catch { throw new Gagal("Format JSON salah", 400); }
}

const riwayatCooldown = new Map();
function bolehCatatRiwayat(kunci) {
  const now = Date.now();
  if (riwayatCooldown.size > 5000) riwayatCooldown.clear();
  const akhir = riwayatCooldown.get(kunci) || 0;
  if (now - akhir < 15000) return false;
  riwayatCooldown.set(kunci, now);
  return true;
}

/* ---------- Fitur Premium ---------- */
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
      writes.push(tulis(`riwayat/${email}/item/${crypto.randomUUID()}`, { ...catatan(post, opsi, sumber), status: "Link diberikan" }));
    } else if (bolehCatatRiwayat(`${email}:${id}:${opsi}`)) {
      writes.push(tulis(`riwayat/${email}/item/${crypto.randomUUID()}`, { ...catatan(post, opsi, sumber), status: "Link diberikan" }));
    }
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
    const aktifSampai = new Date((aktif ? m.aktifSampai.getTime() : Date.now()) + p.hari * 86400000);
    const kuota = (aktif ? m.kuota || 0 : 0) + p.kuota;
    return { writes: [
      tulis(`members/${email}`, { paket, kuota, aktifSampai }),
      tulis(`transaksi/${email}/item/${crypto.randomUUID()}`, { jenis: "Membership " + p.label, harga: p.harga, tanggal: new Date() })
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
      tulis(`transaksi/${email}/item/${crypto.randomUUID()}`, { jenis: `${post.judul} (${opsi})`, harga: [].concat(post.kategori || []).some(k => /chess/i.test(k)) ? 2000 : 5000, tanggal: new Date() })
    ], balas: { email } };
  });
}

async function saya(env, email) {
  const [member, punya, riwayat, transaksiList] = await Promise.all([
    ambilSatu(env, `members/${email}`),
    semua(env, `akses/${email}/item`, 300, true),
    semua(env, `riwayat/${email}/item`, 50, true),
    semua(env, `transaksi/${email}/item`, 50, true)
  ]);
  return { email, member, punya, riwayat, transaksi: transaksiList };
}

/* ---------- Fitur Request Script ---------- */
let reqCache = { list: [], sampai: 0 };

async function muatRequests(env, paksa = false) {
  if (!paksa && Date.now() < reqCache.sampai) return reqCache.list;
  const d = await fs(env, `${DB}/requests?pageSize=100`);
  const list = (d.documents || []).map(x => ({
    id: x.name.split("/").pop(),
    ...objek(x.fields)
  }));
  const prioAktif = x => (x.prioritas && (x.status || "Menunggu") !== "Selesai") ? 1 : 0;
  list.sort((a, b) =>
    prioAktif(b) - prioAktif(a)
    || Number(!!b.prioritas) - Number(!!a.prioritas)
    || (b.votes || 0) - (a.votes || 0)
    || (b.dibuat || 0) - (a.dibuat || 0)
  );
  reqCache = { list, sampai: Date.now() + 30000 };
  return list;
}

const buatSlug = s => String(s || "").toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_-]+/g, "-").slice(0, 60);

async function listRequestsPublic(env, email) {
  const [list, vh] = await Promise.all([muatRequests(env), email ? hashEmail(email) : null]);
  return {
    items: list.map(r => ({
      id: r.id,
      judul: r.judul,
      kategori: r.kategori,
      replace: r.replace || "Bebas",
      catatan: r.catatan || "",
      status: r.status || "Menunggu",
      prioritas: !!r.prioritas,
      linkPost: r.linkPost || "",
      balasan: r.balasan || "",
      balasanPada: r.balasanPada ? r.balasanPada.toISOString() : null,
      balasanDiedit: !!r.balasanDiedit,
      votes: r.votes || 0,
      dibuat: r.dibuat ? r.dibuat.toISOString() : null,
      sudahVote: !!(vh && Array.isArray(r.voters) && (r.voters.includes(vh) || r.voters.includes(email.toLowerCase())))
    }))
  };
}

async function listRequestsAdmin(env) {
  const list = await muatRequests(env, true);
  return {
    items: list.map(r => ({
      id: r.id,
      judul: r.judul,
      kategori: r.kategori,
      replace: r.replace || "Bebas",
      catatan: r.catatan || "",
      status: r.status || "Menunggu",
      prioritas: !!r.prioritas,
      linkPost: r.linkPost || "",
      balasan: r.balasan || "",
      balasanPada: r.balasanPada ? r.balasanPada.toISOString() : null,
      balasanDiedit: !!r.balasanDiedit,
      peminta: r.peminta || "-",
      votes: r.votes || 0,
      dibuat: r.dibuat ? r.dibuat.toISOString() : null
    }))
  };
}

async function buatRequest(env, email, data) {
  const judul = String(data.judul || "").trim().slice(0, 80);
  const kategori = KAT_REQ.includes(data.kategori) ? data.kategori : "Commander";
  const replace = String(data.replace || "Bebas").trim().slice(0, 40) || "Bebas";
  const cat = String(data.catatan || "").trim().slice(0, 200);
  const prioritas = email === ADMIN && !!data.prioritas;
  if (judul.length < 3) throw new Gagal("Nama hero / skin minimal 3 huruf");

  const slug = buatSlug(kategori + "-" + judul);
  if (!slug) throw new Gagal("Nama request tidak valid");
  const vh = await hashEmail(email);

  if (email !== ADMIN) {
    const aktif = (await semua(env, "requests", 1000)).find(r =>
      [r.peminta, r.pemintaEmail].includes(email) && (r.status || "Menunggu") === "Menunggu");
    if (aktif) throw new Gagal(`Kamu masih punya request aktif: "${aktif.judul}". Tunggu diproses dulu.`, 429);
  }

  const hasil = await transaksi(env, async ambil => {
    const [ada, limitDoc] = await ambil(`requests/${slug}`, `limits/${email}`);
    if (ada) throw new Gagal("Script ini sudah ada di daftar! Klik tombol Vote saja.", 409);

    if (email !== ADMIN && limitDoc?.reqAt) {
      const sisaDetik = Math.ceil((limitDoc.reqAt.getTime() + 86400000 - Date.now()) / 1000);
      if (sisaDetik > 0) {
        const jam = Math.ceil(sisaDetik / 3600);
        throw new Gagal(`Tunggu sekitar ${jam} jam lagi sebelum kirim request baru.`, 429);
      }
    }

    const sekarang = new Date();
    return {
      writes: [
        tulis(`requests/${slug}`, {
          judul, kategori, replace, catatan: cat,
          status: "Menunggu", prioritas, linkPost: "",
          balasan: "", balasanPada: null, balasanDiedit: false,
          peminta: email, votes: 1, voters: [vh], dibuat: sekarang
        }),
        tulis(`limits/${email}`, { reqAt: sekarang })
      ],
      balas: {
        id: slug, judul, kategori, replace, catatan: cat,
        status: "Menunggu", prioritas, linkPost: "",
        balasan: "", balasanPada: null, balasanDiedit: false,
        votes: 1, dibuat: sekarang.toISOString(), sudahVote: true
      }
    };
  });

  reqCache.sampai = 0;
  return hasil;
}

async function voteRequest(env, email, { id }) {
  if (typeof id !== "string" || !/^[\w-]+$/.test(id)) throw new Gagal("ID request tidak valid");
  const vh = await hashEmail(email);
  const hasil = await transaksi(env, async ambil => {
    const [r] = await ambil(`requests/${id}`);
    if (!r) throw new Gagal("Request tidak ditemukan", 404);
    const voters = Array.isArray(r.voters) ? [...r.voters] : [];
    const idx = voters.findIndex(v => v === vh || v === email.toLowerCase());
    let sudahVote;
    if (idx >= 0) {
      voters.splice(idx, 1);
      sudahVote = false;
    } else {
      voters.push(vh);
      sudahVote = true;
    }
    const votes = voters.length;
    return {
      writes: [tulis(`requests/${id}`, { ...r, voters, votes })],
      balas: { id, votes, sudahVote }
    };
  });
  reqCache.sampai = 0;
  return hasil;
}

async function listAkun(env) {
  const project = JSON.parse(env.FIREBASE_KEY).project_id;
  const token = await tokenServer(env);
  const akun = [];
  let halaman = "";
  do {
    const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/${project}/accounts:batchGet?maxResults=500${halaman}`,
      { headers: { Authorization: "Bearer " + token } });
    const h = await r.json();
    if (!r.ok) throw new Gagal("Gagal ambil akun: " + (h.error?.message || r.status), 502);
    for (const u of h.users || []) {
      if (u.email) akun.push({ email: u.email.toLowerCase(), dibuat: Number(u.createdAt) || 0 });
    }
    halaman = h.nextPageToken ? "&nextPageToken=" + encodeURIComponent(h.nextPageToken) : "";
  } while (halaman);
  akun.sort((a, b) => b.dibuat - a.dibuat);
  return { akun };
}

async function adminRequest(env, data) {
  const id = data.id;
  if (typeof id !== "string" || !/^[\w-]+$/.test(id)) throw new Gagal("ID request tidak valid");
  if (data.hapus) {
    await fs(env, `${DB}/requests/${id}`, null, "DELETE");
    reqCache.sampai = 0;
    return { id, terhapus: true };
  }
  const status = STATUS_REQ.includes(data.status) ? data.status : "Menunggu";
  const linkPost = String(data.linkPost || "").trim();
  if (linkPost && !/^(https:\/\/|\/?post(\/|\.html)\?id=)/.test(linkPost)) {
    throw new Gagal("Link postingan harus diawali https:// atau /post/?id=");
  }
  const hasil = await transaksi(env, async ambil => {
    const [r] = await ambil(`requests/${id}`);
    if (!r) throw new Gagal("Request tidak ditemukan", 404);
    const prioritas = data.prioritas !== undefined ? !!data.prioritas : !!r.prioritas;
    let balasan = r.balasan || "";
    let balasanPada = r.balasanPada || null;
    let balasanDiedit = !!r.balasanDiedit;

    if (data.balasan !== undefined) {
      const teksBalas = String(data.balasan || "").trim().slice(0, 500);
      if (!teksBalas) {
        balasan = "";
        balasanPada = null;
        balasanDiedit = false;
      } else if (teksBalas !== balasan) {
        balasanDiedit = !!balasan;
        balasan = teksBalas;
        balasanPada = new Date();
      }
    }

    return {
      writes: [tulis(`requests/${id}`, { ...r, status, prioritas, linkPost, balasan, balasanPada, balasanDiedit })],
      balas: { id, status, prioritas, linkPost, balasan, balasanPada: balasanPada ? balasanPada.toISOString() : null, balasanDiedit }
    };
  });
  reqCache.sampai = 0;
  return hasil;
}

export default {
  async fetch(req, env) {
    const asal = req.headers.get("Origin") || "";
    const allowOrigin = ASAL.includes(asal) ? asal : ASAL[0];
    const head = { "Access-Control-Allow-Origin": allowOrigin, "Vary": "Origin",
      "Access-Control-Allow-Headers": "Authorization, Content-Type",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Cache-Control": "no-store" };
    const balas = (d, status = 200) => Response.json(d, { status, headers: head });
    if (req.method === "OPTIONS") return new Response(null, { headers: head });
    try {
      const rute = req.method + " " + new URL(req.url).pathname;
      if (rute === "GET /requests") {
        const email = await siapaOpsional(req);
        return balas(await listRequestsPublic(env, email));
      }
      const email = await siapa(req);
      if (rute === "GET /saya") return balas(await saya(env, email));
      const data = req.method === "POST" ? await bacaBody(req) : {};
      if (rute === "POST /unduh") return balas(await unduh(env, email, data));
      if (rute === "POST /request") return balas(await buatRequest(env, email, data));
      if (rute === "POST /request/vote") return balas(await voteRequest(env, email, data));
      if (rute.startsWith("GET /admin/") || rute.startsWith("POST /admin/")) {
        if (email !== ADMIN) throw new Gagal("Khusus admin", 403);
        if (rute === "GET /admin/akun") return balas(await listAkun(env));
        if (rute === "GET /admin/requests") return balas(await listRequestsAdmin(env));
        if (rute === "POST /admin/request") return balas(await adminRequest(env, data));
        if (rute === "POST /admin/aktif") return balas(await aktifkan(env, data));
        if (rute === "POST /admin/satuan") return balas(await satuan(env, data));
      }
      throw new Gagal("Tidak ada", 404);
    } catch (e) {
      return balas({ pesan: e instanceof Gagal ? e.message : "Server error" }, e.kode || 500);
    }
  }
};