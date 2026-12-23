const header = document.querySelector("main > .top, main > .head");
if (header) {
  const cek = () => header.classList.toggle("melayang", scrollY > 10);
  addEventListener("scroll", cek, { passive: true });
  cek();
}

// Kartu muncul halus saat di-scroll
(() => {
  if (!("IntersectionObserver" in window) || !Element.prototype.animate) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const target = ".card, .step, .benefit-card, .price-chip, .promo-card, .faq-list details";
  const sudah = new WeakSet();

  const pantau = new IntersectionObserver(daftar => {
    let urut = 0;
    daftar.forEach(({ target: el, isIntersecting }) => {
      if (!isIntersecting) { el.style.opacity = "0"; return; }
      pantau.unobserve(el);
      if (el.style.opacity !== "0") return; // sudah kelihatan dari awal
      el.style.opacity = "";
      el.animate(
        [{ opacity: 0, translate: "0 18px" }, { opacity: 1, translate: "0 0" }],
        { duration: 400, delay: Math.min(urut++, 4) * 70, easing: "ease-out", fill: "backwards" }
      );
    });
  });

  const daftarkan = () => document.querySelectorAll(target).forEach(el => {
    if (sudah.has(el)) return;
    sudah.add(el);
    pantau.observe(el);
  });

  daftarkan();
  // kartu yang dimuat belakangan (dari database) ikut dipantau
  new MutationObserver(daftarkan).observe(document.body, { childList: true, subtree: true });
})();
