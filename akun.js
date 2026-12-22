import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const app = initializeApp({
  apiKey: "AIzaSyCsw_ysTE2y_IRpddZ-KSWRPYyod4ve6C4",
  authDomain: "dozca22-155f2.firebaseapp.com",
  projectId: "dozca22-155f2",
  appId: "1:826878749908:web:6603948b92f93ac54d1f41"
});
const auth = getAuth(app);

// Injeksi modal konfirmasi logout sekali ke dalam body
function pasangModalLogout() {
  if (document.getElementById("modalKonfirmLogout")) return;
  const wrap = document.createElement("div");
  wrap.id = "modalKonfirmLogout";
  wrap.className = "modal-backdrop";
  wrap.hidden = true;
  wrap.innerHTML = `
    <div class="modal-box" role="dialog" aria-modal="true" aria-labelledby="modalLogoutTitle">
      <div class="modal-icon">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
      </div>
      <h3 id="modalLogoutTitle">Yakin mau logout?</h3>
      <p>Sesi login kamu akan diakhiri dan kamu akan kembali ke halaman utama.</p>
      <div class="modal-btns">
        <button type="button" class="btn-ghost" id="btnBatalLogout">Batal</button>
        <button type="button" class="btn-del-modal" id="btnYaLogout">Ya, Logout</button>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);

  const tutup = () => (wrap.hidden = true);
  wrap.addEventListener("click", e => { if (e.target === wrap) tutup(); });
  wrap.querySelector("#btnBatalLogout").onclick = tutup;
  window.addEventListener("keydown", e => { if (e.key === "Escape" && !wrap.hidden) tutup(); });

  wrap.querySelector("#btnYaLogout").onclick = async () => {
    try {
      await signOut(auth);
      location.href = "index.html";
    } catch (err) {
      alert("Gagal logout: " + err.message);
    }
  };
}

export function mintaLogout() {
  pasangModalLogout();
  document.getElementById("modalKonfirmLogout").hidden = false;
  const pop = document.querySelector("#akun .pop");
  if (pop) pop.hidden = true;
}

const akunEl = document.getElementById("akun");

if (akunEl) {
  onAuthStateChanged(auth, user => {
    akunEl.innerHTML = "";
    if (!user) {
      // Belum login -> tombol mengarah ke halaman login.html (bukan langsung popup)
      const ref = encodeURIComponent(location.pathname + location.search);
      const a = document.createElement("a");
      a.className = "avatar masuk";
      a.href = `login.html?ref=${ref}`;
      a.innerHTML = `<img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="">Login`;
      akunEl.appendChild(a);
      return;
    }

    // Sudah login -> Tampilkan avatar dan dropdown menu
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "avatar";
    btn.setAttribute("aria-label", "Menu Akun");
    if (user.photoURL) {
      btn.innerHTML = `<img src="${user.photoURL}" alt="" referrerpolicy="no-referrer">`;
    } else {
      btn.textContent = (user.displayName || user.email || "U")[0].toUpperCase();
    }

    const pop = document.createElement("div");
    pop.className = "pop";
    pop.hidden = true;
    pop.innerHTML = `
      <div class="siapa">
        <b>${user.displayName || "Pengguna Dozca22"}</b>
        <small>${user.email}</small>
      </div>
      <a href="dashboard.html">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        Dashboard
      </a>
      <a href="membership.html">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        Membership
      </a>
      <button type="button" class="keluar" id="btnKeluarAkun">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
        Logout
      </button>
    `;

    btn.onclick = e => {
      e.stopPropagation();
      pop.hidden = !pop.hidden;
    };

    pop.querySelector("#btnKeluarAkun").onclick = e => {
      e.stopPropagation();
      mintaLogout();
    };

    document.addEventListener("click", e => {
      if (!akunEl.contains(e.target)) pop.hidden = true;
    });

    akunEl.appendChild(btn);
    akunEl.appendChild(pop);
  });
}