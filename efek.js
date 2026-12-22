const header = document.querySelector("main > .top, main > .head");
const cek = () => header.classList.toggle("melayang", scrollY > 10);
addEventListener("scroll", cek, { passive: true });
cek();

if ("IntersectionObserver" in window) {
  const lihat = new IntersectionObserver(list => list.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("tampil");
    lihat.unobserve(e.target);
  }));
  const sudah = new WeakSet();
  const pasang = () => document.querySelectorAll(".card, .tile, .yt, table, h2.sub, .paket, details, .banner").forEach(el => {
    if (sudah.has(el)) return;
    sudah.add(el);
    el.classList.add("gulir");
    lihat.observe(el);
  });
  // Postingan dimuat belakangan, jadi pantau elemen baru
  new MutationObserver(pasang).observe(document.querySelector("main"), { childList: true, subtree: true });
  pasang();
}
