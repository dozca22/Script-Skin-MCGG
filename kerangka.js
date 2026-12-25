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