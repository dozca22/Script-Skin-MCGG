// Navigasi atas (laptop), menu bawah (HP), drawer samping, dan footer: satu sumber untuk semua halaman
(() => {
  const menu = [
    ["/", "Home", "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"],
    ["/scripts/", "Script", "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"],
    ["/request/", "Request", "M12 5v14M5 12h14"],
    ["/membership/", "Member", "M4 16L3 7l5 4 4-6 4 6 5-4-1 9zM5 20h14"],
    ["/dashboard/", "Akun", "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-4 4-6 8-6s7 2 8 6"]
  ];
  const ekstra = [
    ["/kritik/", "Kritik & Saran", "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"],
    ["/kebijakan-privasi/", "Kebijakan Privasi", "M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"]
  ];
  const norm = p => {
    let s = (p || "/").replace(/index\.html$/, "").replace(/\.html$/, "/");
    if (!s.endsWith("/")) s += "/";
    return s;
  };
  let hal = norm(location.pathname);
  if (hal.startsWith("/post/")) hal = "/post/"; // termasuk link judul /post/nama-postingan
  const aktif = h => h === hal || (hal === "/post/" && h === "/scripts/");
  const link = ([h, n, d], ikon) =>
    `<a href="${h}"${aktif(h) ? ' aria-current="page"' : ""}>${
      ikon
        ? `<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></i>`
        : ""
    }${n}</a>`;
  const nav = (kelas, ikon, items = menu) => `<nav class="${kelas}">${items.map(m => link(m, ikon)).join("")}</nav>`;

  const akun = document.getElementById("akun");
  if (akun) akun.insertAdjacentHTML("beforebegin", nav("atas", false));
  document.querySelector("main")?.insertAdjacentHTML(
    "beforeend",
    `<footer><b>Dozca<span class="brand-dot">22</span></b><p>Koleksi script skin MCGG, versi gratis &amp; premium.</p>${nav("kaki", false, [...menu, ...ekstra])}<a href="https://wa.me/6285604017578?text=Halo%20atmin">Hubungi atmin (WhatsApp)</a><p><small>© ${new Date().getFullYear()} Dozca22</small></p></footer>`
  );

  // Menu samping (HP)
  const laci = document.createElement("div");
  laci.className = "laci";
  laci.inert = true;
  laci.innerHTML = `<div class="tirai"></div><aside aria-label="Menu">
    <div class="kepala"><b>Dozca<span class="brand-dot">22</span></b><button class="tutup" aria-label="Tutup menu">✕</button></div>
    <form action="/scripts/"><input name="q" aria-label="Cari script" placeholder="Cari nama commander..."></form>
    <button class="google"><img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="">Masuk dengan Google</button>
    ${nav("daftarmenu", true, [...menu, ...ekstra])}
    <a class="wa" href="https://wa.me/6285604017578?text=Halo%20atmin">Chat atmin di WhatsApp</a>
  </aside>`;
  document.body.append(laci);

  const buka = document.createElement("button");
  buka.className = "garis";
  buka.textContent = "☰";
  buka.setAttribute("aria-label", "Buka menu");
  if (akun) akun.after(buka);
  else document.querySelector(".top")?.append(buka);

  const google = laci.querySelector(".google");
  const atur = ya => {
    google.hidden = !document.querySelector("#akun .avatar.masuk");
    laci.classList.toggle("buka", ya);
    laci.inert = !ya;
    document.body.style.overflow = ya ? "hidden" : "";
  };
  buka.onclick = () => atur(true);
  google.onclick = () => { atur(false); document.querySelector("#akun .avatar")?.click(); };
  laci.onclick = e => { if (e.target.closest(".tirai, .tutup, nav a")) atur(false); };
  addEventListener("keydown", e => e.key === "Escape" && atur(false));
  addEventListener("pageshow", () => atur(false));

  if (["/", "/scripts/", "/post/", "/membership/", "/dashboard/", "/request/", "/kritik/"].includes(hal)) {
    document.body.insertAdjacentHTML("beforeend", nav("bawah", true));
  }
})();
// Bar bawah: pil cair yang meluncur, bisa digeser pakai jari
(() => {
  const bar = document.querySelector("nav.bawah");
  if (!bar) return;
  const item = [...bar.querySelectorAll("a")];
  document.head.insertAdjacentHTML("beforeend", `<style>
    .bawah { touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
    .bawah a { position: relative; z-index: 1; -webkit-tap-highlight-color: transparent; -webkit-user-drag: none; }
    .bawah a i, .bawah a[aria-current] i { background: transparent !important; color: inherit !important; }
    .bawah a, .bawah a[aria-current] { color: var(--mute) !important; background: transparent !important; }
    .bawah a.on { color: #1a0d00 !important; }
    .bawah .pil { position: absolute; top: 5px; bottom: 5px; left: 0; width: 0; opacity: 0; border-radius: 16px;
      background: linear-gradient(160deg, #ffb45c, var(--hot) 55%);
      box-shadow: inset 0 1px 1px rgba(255,255,255,.55), 0 4px 16px rgba(255,138,31,.45);
      pointer-events: none; transition: transform .18s ease; }
    .bawah .pil.pegang { transform: scale(1.12, 1.18); }
  </style>`);
  const pil = document.createElement("span");
  pil.className = "pil";
  bar.append(pil);
  const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const asal = item.find(a => a.hasAttribute("aria-current"));
  let pilih = asal, mulaiX = null, geser = false, abaikanKlik = false, tunda;

  const posisi = a => ({ left: a.offsetLeft, width: a.offsetWidth });
  const tandai = a => item.forEach(x => x.classList.toggle("on", x === a));
  const taruh = (left, width) => Object.assign(pil.style, { left: left + "px", width: width + "px", opacity: 1 });

  function luncur(a) {
    const dari = { left: pil.offsetLeft, width: pil.offsetWidth };
    const ke = posisi(a);
    const ada = pil.style.opacity === "1";
    pil.getAnimations().forEach(x => x.cancel());
    taruh(ke.left, ke.width);
    tandai(a);
    if (!ada || diam) return;
    // melar menutupi asal dan tujuan, lalu membal ke ukuran pas
    const kiri = Math.min(dari.left, ke.left);
    const kanan = Math.max(dari.left + dari.width, ke.left + ke.width);
    pil.animate([
      { left: dari.left + "px", width: dari.width + "px" },
      { left: kiri + (kanan - kiri) * .08 + "px", width: (kanan - kiri) * .84 + "px", offset: .4 },
      { left: ke.left + 3 + "px", width: ke.width - 6 + "px", offset: .75 },
      { left: ke.left + "px", width: ke.width + "px" }
    ], { duration: 380, easing: "ease-out" });
  }

  function reset() {
    clearTimeout(tunda);
    pilih = asal; mulaiX = null; geser = false;
    pil.classList.remove("pegang");
    if (asal) { const p = posisi(asal); taruh(p.left, p.width); }
    else pil.style.opacity = 0;
    tandai(asal);
  }

  function pindah(a) {
    clearTimeout(tunda);
    pilih = a;
    luncur(a);
    if (a !== asal) tunda = setTimeout(() => { location.href = a.href; }, diam ? 0 : 280);
  }

  const terdekat = x => item.reduce((a, b) => {
    const jarak = el => { const r = el.getBoundingClientRect(); return Math.abs(x - (r.left + r.width / 2)); };
    return jarak(b) < jarak(a) ? b : a;
  });

  bar.addEventListener("pointerdown", e => {
    if (e.button) return;
    clearTimeout(tunda);
    mulaiX = e.clientX; geser = false; abaikanKlik = false;
  });
  bar.addEventListener("pointermove", e => {
    if (mulaiX === null) return;
    if (!geser && Math.abs(e.clientX - mulaiX) < 8) return;
    if (!geser) { geser = true; bar.setPointerCapture(e.pointerId); pil.classList.add("pegang"); }
    pil.getAnimations().forEach(x => x.cancel());
    const r = bar.getBoundingClientRect();
    const w = item[0].offsetWidth;
    const kiri = item[0].offsetLeft;
    const maks = item[item.length - 1].offsetLeft;
    taruh(Math.max(kiri, Math.min(maks, e.clientX - r.left - w / 2)), w);
    pilih = terdekat(e.clientX);
    tandai(pilih);
  });
  bar.addEventListener("pointerup", () => {
    mulaiX = null;
    if (!geser) return;
    geser = false; abaikanKlik = true;
    pil.classList.remove("pegang");
    pindah(pilih);
  });
  bar.addEventListener("pointercancel", reset);
  bar.addEventListener("click", e => {
    if (abaikanKlik) { abaikanKlik = false; e.preventDefault(); return; }
    const a = e.target.closest("a");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || a === asal) return;
    e.preventDefault();
    pindah(a);
  });

  addEventListener("resize", reset);
  addEventListener("pageshow", reset);
  document.fonts?.ready.then(reset);
  reset();
})();
