(() => {
  const root = document.documentElement;
  let tema = "gelap";
  try { tema = localStorage.getItem("tema") || "gelap"; } catch {}

  const ikonSvg = mode => {
    const svg = mode === "terang"
      ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#2563eb"/><path d="M18 14h13c12 0 19 7 19 18s-7 18-19 18H18zm10 9v18h3c6 0 9-3 9-9s-3-9-9-9z" fill="#ffffff"/></svg>`
      : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fbbf24"/><stop offset="100%" stop-color="#f59e0b"/></linearGradient></defs><rect width="64" height="64" rx="14" fill="url(#g)"/><path d="M18 14h13c12 0 19 7 19 18s-7 18-19 18H18zm10 9v18h3c6 0 9-3 9-9s-3-9-9-9z" fill="#111827"/></svg>`;
    return "data:image/svg+xml," + encodeURIComponent(svg);
  };

  function pakai() {
    root.dataset.tema = tema;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = tema === "terang" ? "#f4f4f6" : "#000000";
    let ico = document.querySelector('link[rel~="icon"]');
    if (!ico) {
      ico = document.createElement("link");
      ico.rel = "icon";
      ico.type = "image/svg+xml";
      document.head.appendChild(ico);
    }
    ico.type = "image/svg+xml";
    ico.href = ikonSvg(tema);
    const t = document.getElementById("tema");
    if (t) {
      t.textContent = tema === "terang" ? "🌙" : "☀️";
      t.setAttribute("aria-label", tema === "terang" ? "Pakai mode gelap" : "Pakai mode terang");
    }
  }
  pakai();

  document.addEventListener("DOMContentLoaded", () => {
    const bar = document.querySelector("main > .top, main > .head");
    if (!bar) return;
    const t = document.createElement("button");
    t.type = "button";
    t.id = "tema";
    t.onclick = () => {
      tema = tema === "terang" ? "gelap" : "terang";
      try { localStorage.setItem("tema", tema); } catch {}
      pakai();
    };
    bar.insertBefore(t, bar.querySelector("#akun"));
    pakai();
  });
})();
