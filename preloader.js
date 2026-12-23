(() => {
  if (sessionStorage.getItem("intro") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  sessionStorage.setItem("intro", "1");

  const box = document.createElement("div");
  box.style.cssText = "position:fixed;inset:0;z-index:999;display:grid;place-items:center";
  box.innerHTML = '<div style="position:absolute;inset:0;background:#000"></div>' +
    '<span style="position:relative;font-size:40px;font-weight:800;color:#f5f1ec">Dozca<span style="color:#ff8a1f">22</span></span>';
  document.body.append(box);
  const [bg, teks] = box.children;

    teks.style.cssText += ";-webkit-mask-image:linear-gradient(90deg,#000 33%,transparent 66%);-webkit-mask-size:300% 100%";
  teks.animate(
    { webkitMaskPosition: ["100% 0", "0% 0"] },
    { duration: 900, easing: "ease-out", fill: "both" }
  );

  document.addEventListener("DOMContentLoaded", () => setTimeout(() => {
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
  }, 1500));
})();
