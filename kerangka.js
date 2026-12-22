// Navigasi atas (laptop), menu bawah (HP), dan footer: satu sumber untuk semua halaman
(() => {
const menu = [["index.html", "Home", "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"], ["scripts.html", "Script", "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"], ["membership.html", "Member", "M4 16L3 7l5 4 4-6 4 6 5-4-1 9zM5 20h14"], ["dashboard.html", "Akun", "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21c1-4 4-6 8-6s7 2 8 6"]];
const hal = location.pathname.split("/").pop() || "index.html";
const link = ([h, n, d], ikon) => `<a href="${h}"${h === hal ? ' aria-current="page"' : ""}>${ikon ? `<i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></i>` : ""}${n}</a>`;
const nav = (kelas, ikon) => `<nav class="${kelas}">${menu.map(m => link(m, ikon)).join("")}</nav>`;
document.getElementById("akun").insertAdjacentHTML("beforebegin", nav("atas", false));
document.querySelector("main").insertAdjacentHTML("beforeend", `<footer><b>DOZCA22</b><p>Script skin MCGG</p>${nav("kaki", false)}<a href="https://wa.me/6285604017578?text=Halo%20atmin">Hubungi atmin</a><p><small>© ${new Date().getFullYear()} Dozca22</small></p></footer>`);
const atas = document.querySelector("nav.atas"), buka = document.createElement("button");
buka.className = "garis"; buka.textContent = "☰"; buka.setAttribute("aria-label", "Menu");
const atur = ya => { atas.classList.toggle("buka", ya); buka.textContent = ya ? "✕" : "☰"; buka.setAttribute("aria-expanded", ya); };
buka.onclick = () => atur(!atas.classList.contains("buka"));
atas.onclick = () => atur(false);
addEventListener("keydown", e => e.key === "Escape" && atur(false));
document.getElementById("akun").after(buka);
})();
