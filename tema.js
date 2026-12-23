(() => {
  const root = document.documentElement;
  let tema = "gelap";
  try { tema = localStorage.getItem("tema") || "gelap"; } catch {}

  function pakai() {
    root.dataset.tema = tema;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = tema === "terang" ? "#f2f2f7" : "#000000";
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
