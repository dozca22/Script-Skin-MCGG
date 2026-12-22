// Tombol akun di navbar: belum login = tombol Google, sudah login = foto profil + popup
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const auth = getAuth(initializeApp({apiKey:"AIzaSyCsw_ysTE2y_IRpddZ-KSWRPYyod4ve6C4",authDomain:"dozca22-155f2.firebaseapp.com",projectId:"dozca22-155f2",appId:"1:826878749908:web:6603948b92f93ac54d1f41"}));
const wadah = document.getElementById("akun");
wadah.innerHTML = `<button class="avatar"></button>
<div class="pop" hidden><div class="siapa"><b></b><small></small></div>
<a href="dashboard.html"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h6v7H4zM14 4h6v4h-6zM14 12h6v8h-6zM4 15h6v5H4z"/></svg>Dashboard</a>
<a href="membership.html"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 16 3 7l5 4 4-6 4 6 5-4-1 9zM5 20h14"/></svg>Membership</a>
<a href="dashboard.html#profil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></svg>Pengaturan akun</a>
<button class="keluar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/></svg>Logout</button></div>`;
const tombol = wadah.querySelector(".avatar"), pop = wadah.querySelector(".pop");
tombol.onclick = () => {
  if (auth.currentUser) pop.hidden = !pop.hidden;
  else signInWithPopup(auth, new GoogleAuthProvider()).catch(e => alert("Gagal login: " + e.code));
};
wadah.querySelector(".keluar").onclick = () => signOut(auth);
addEventListener("click", e => { if (!wadah.contains(e.target)) pop.hidden = true; });
// Logo Google resmi dimuat dari server Google
const tampilMasuk = () => {
  tombol.classList.add("masuk");
  tombol.innerHTML = `<img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="">Login Google`;
};
tampilMasuk();
onAuthStateChanged(auth, u => {
  pop.hidden = true;
  if (!u) { tombol.removeAttribute("aria-label"); return tampilMasuk(); }
  tombol.classList.remove("masuk");
  tombol.setAttribute("aria-label", "Menu akun");
  wadah.querySelector(".siapa b").textContent = u.displayName || "";
  wadah.querySelector(".siapa small").textContent = u.email;
  if (u.photoURL) {
    const img = new Image();
    img.referrerPolicy = "no-referrer"; img.alt = ""; img.src = u.photoURL;
    tombol.textContent = ""; tombol.append(img);
  } else tombol.textContent = u.email[0].toUpperCase();
});
