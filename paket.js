// Kartu membership: pilih paket lewat tab, wajib login Google sebelum lanjut ke WhatsApp
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
const auth = getAuth(initializeApp({apiKey:"AIzaSyCsw_ysTE2y_IRpddZ-KSWRPYyod4ve6C4",authDomain:"dozca22-155f2.firebaseapp.com",projectId:"dozca22-155f2",appId:"1:826878749908:web:6603948b92f93ac54d1f41"}));
const PAKET = {
  Weekly: { harga: "Rp15.000", script: 5, hari: 7 },
  Monthly: { harga: "Rp25.000", script: 15, hari: 30 }
};
const wadah = document.getElementById("paket");
let pilih = "Monthly", user = null;
function gambar() {
  const p = PAKET[pilih];
  const fitur = [`Download sampai ${p.script} script premium`, `Akses member selama ${p.hari} hari`, "Download langsung dari website", "Download ulang tanpa potong kuota"];
  const pesan = user ? `Halo atmin, saya mau beli membership ${pilih} ${p.harga}. Email Google saya: ${user.email}` : "";
  wadah.innerHTML = `<div class="tab">${Object.keys(PAKET).map(n => `<button data-p="${n}" aria-pressed="${n === pilih}">${n}</button>`).join("")}</div>
<div class="paket utama">${pilih === "Monthly" ? '<span class="lencana">Paling hemat</span>' : ""}
<b>${pilih}</b><strong>${p.harga}</strong>
<ul>${fitur.map(f => `<li>${f}</li>`).join("")}</ul>
${user
  ? `<a href="https://wa.me/6285604017578?text=${encodeURIComponent(pesan)}">Beli ${pilih} lewat WhatsApp</a><p class="ket" id="ket"></p>`
  : `<div class="kunci"><b>Masuk dulu, ya</b><p>Login Google supaya membership diaktifkan di akun yang benar.</p><button class="google"><img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="">Masuk dengan Google</button></div>`}
</div>`;
  if (user) wadah.querySelector("#ket").textContent = "Aktif setelah admin verifikasi pembayaran. Akun: " + user.email;
}
wadah.onclick = e => {
  const tab = e.target.closest("[data-p]");
  if (tab) { pilih = tab.dataset.p; gambar(); }
  else if (e.target.closest(".google")) signInWithPopup(auth, new GoogleAuthProvider()).catch(x => alert("Gagal login: " + x.code));
};
onAuthStateChanged(auth, u => { user = u; gambar(); });
gambar();
