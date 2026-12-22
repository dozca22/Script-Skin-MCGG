const header = document.querySelector("main > .top, main > .head");
if (header) {
  const cek = () => header.classList.toggle("melayang", scrollY > 10);
  addEventListener("scroll", cek, { passive: true });
  cek();
}