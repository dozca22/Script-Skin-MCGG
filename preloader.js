(() => {
  if (sessionStorage.getItem("intro") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  sessionStorage.setItem("intro", "1");

  const box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;z-index:999;display:grid;place-items:center";
  const huruf = [..."Dozca22"].map((h, i) =>
    `<i style="display:inline-block;font-style:normal;opacity:0;color:${i < 5 ? "var(--ink,#f5f1ec)" : "var(--hot,#ff8a1f)"}">${h}</i>`).join("");
  box.innerHTML = '<div style="position:absolute;inset:0;background:var(--bg,#000)"></div>' +
    `<span style="position:relative;font-size:40px;font-weight:800">${huruf}</span>`;
  document.body.append(box);
  const [bg, teks] = box.children;

  const siap = new Promise(ok => document.addEventListener("DOMContentLoaded", ok));

  // tunggu layar benar-benar tampil, baru mulai, supaya animasinya kelihatan
  const muncul = new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => {
    const anim = [...teks.children].map((el, i) => el.animate(
      { opacity: [0, 1], transform: ["translateX(-14px)", "none"] },
      { duration: 450, delay: 150 + i * 90, easing: "ease-out", fill: "both" }));
    anim.at(-1).onfinish = ok;
  })));

  Promise.all([siap, muncul]).then(() => setTimeout(() => {
    const logo = document.querySelector("main > .top > a:first-child, main > .top > span:first-child, main > .head > a:first-child");
    const opsi = { duration: 800, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" };
    bg.animate({ opacity: [1, 0] }, opsi);
    box.style.pointerEvents = "none";

    let gerak;
    if (logo) {
      const a = teks.getBoundingClientRect(), b = logo.getBoundingClientRect();
      const x = b.left + b.width / 2 - (a.left + a.width / 2);
      const y = b.top + b.height / 2 - (a.top + a.height / 2);
      logo.style.visibility = "hidden";
      gerak = teks.animate({ transform: ["none", `translate(${x}px,${y}px) scale(${b.width / a.width})`] }, opsi);
    } else {
      gerak = teks.animate({ opacity: [1, 0] }, opsi);
    }
    gerak.onfinish = () => {
      if (logo) logo.style.visibility = "";
      box.remove();
    };
  }, 500));
})();
