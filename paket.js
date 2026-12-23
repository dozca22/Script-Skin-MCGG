// Kartu membership: 3 paket (1 Minggu, 2 Minggu, 1 Bulan), hitung hemat/script, wajib login Google
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const auth = getAuth(initializeApp({
  apiKey: "AIzaSyCsw_ysTE2y_IRpddZ-KSWRPYyod4ve6C4",
  authDomain: "dozca22-155f2.firebaseapp.com",
  projectId: "dozca22-155f2",
  appId: "1:826878749908:web:6603948b92f93ac54d1f41"
}));

const PAKET = {
  "1 Minggu": { harga: "Rp20.000", nominal: 20000, script: 5, hari: 7 },
  "2 Minggu": { harga: "Rp30.000", nominal: 30000, script: 10, hari: 14 },
  "1 Bulan":  { harga: "Rp35.000", nominal: 35000, script: 15, hari: 30 }
};

const wadah = document.getElementById("paket");
let pilih = "1 Bulan", user = null;

function gambar() {
  const p = PAKET[pilih];
  const perScript = Math.round(p.nominal / p.script);
  const hemat = Math.round((1 - perScript / 5000) * 100);
  const fitur = [
    `Download sampai ${p.script} script premium (${p.script} kuota)`,
    `Akses member selama ${p.hari} hari`,
    "Download langsung dari website (tanpa tunggu admin)",
    "Download ulang tanpa potong kuota",
    "Berlaku untuk semua kategori & opsi replace"
  ];
  const pesan = user
    ? `Halo atmin, saya mau beli membership ${pilih} ${p.harga} (${p.script} kuota). Email Google saya: ${user.email}`
    : "";

  wadah.innerHTML = `
    <div class="tab" role="tablist">
      ${Object.keys(PAKET).map(n => `<button role="tab" data-p="${n}" aria-pressed="${n === pilih}">${n}<small>${PAKET[n].harga}</small></button>`).join("")}
    </div>
    <div class="paket utama">
      ${pilih === "1 Bulan" ? '<span class="lencana">Paling hemat</span>' : ""}
      <div class="paket-head">
        <div>
          <b>Paket ${pilih}</b>
          <strong>${p.harga}</strong>
        </div>
        <div class="paket-save">
          <span>Hemat ${hemat}%</span>
          <small>Rp${perScript.toLocaleString("id-ID")}/script</small>
        </div>
      </div>
      <ul>${fitur.map(f => `<li>${f}</li>`).join("")}</ul>
      ${user
        ? `<a href="https://wa.me/6285604017578?text=${encodeURIComponent(pesan)}">Beli Paket ${pilih} lewat WhatsApp</a><p class="ket" id="ket"></p>`
        : `<div class="kunci"><b>Masuk dulu, ya</b><p>Login Google supaya membership diaktifkan di akun yang benar.</p><button class="google"><img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="">Masuk dengan Google</button></div>`}
    </div>`;

  if (user) {
    wadah.querySelector("#ket").textContent = "Aktif setelah admin verifikasi pembayaran. Akun: " + user.email;
  }
}

wadah.onclick = e => {
  const tab = e.target.closest("[data-p]");
  if (tab) { pilih = tab.dataset.p; gambar(); }
  else if (e.target.closest(".google")) {
    signInWithPopup(auth, new GoogleAuthProvider()).catch(x => alert("Gagal login: " + x.code));
  }
};

onAuthStateChanged(auth, u => { user = u; gambar(); });
gambar();