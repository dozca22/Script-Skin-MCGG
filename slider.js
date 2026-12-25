// Ganti dengan link saluran WhatsApp kamu
const LINK_SALURAN = "https://whatsapp.com/channel/0029Vb8JkgdIN9iu6b90yX2n";

(() => {
  const box = document.getElementById("slider");
  if (!box) return;

  const lewat = Date.now() > new Date("2026-12-30T23:59:59+07:00").getTime();
  let promo = document.getElementById("banner");
  if (!promo) {
    promo = document.createElement("section");
    promo.className = "banner-slim";
    promo.innerHTML = `<div><b>👑 Join Membership mulai Rp${lewat ? "20.000" : "15.000"}</b><span>5–15 kuota, download instan</span></div><a class="btn-hot" href="/membership/">Lihat paket</a>`;
    box.append(promo);
  }
  promo.dataset.slide = "promo";

  const wa = document.createElement("section");
  wa.className = "banner-slim";
  wa.dataset.slide = "wa";
  wa.innerHTML = `<div><b>📢 Join Saluran WhatsApp</b><span>Info script & skin terbaru</span></div><a class="btn-hot" target="_blank" rel="noopener">Join</a>`;
  wa.querySelector("a").href = LINK_SALURAN;
  box.append(wa);

  const css = document.createElement("style");
  css.textContent = "#slider{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin:14px 0}#slider>[data-slide]{flex:0 0 100%;box-sizing:border-box;margin:0;scroll-snap-align:start}#slider>[data-slide][hidden]{display:none!important}";
  document.head.append(css);

  let i = 0;
  setInterval(() => {
    const s = [...box.children].filter(x => !x.hidden);
    if (s.length < 2) return;
    i = (i + 1) % s.length;
    box.scrollTo({ left: s[i].offsetLeft - s[0].offsetLeft, behavior: "smooth" });
  }, 4000);
})();
