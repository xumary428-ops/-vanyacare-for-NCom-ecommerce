// Nomor WhatsApp Admin VANYA Care (ganti dengan nomor tujuan Anda)
const WHATSAPP_NUMBER = "6281234567890";

const state = {
  m8Color: "Off-White",
  edgeColor: "Rose Gold",
  m8Index: 0,
  edgeIndex: 0
};

// Galeri foto produk (simpan foto asli di folder assets/ dengan nama di bawah)
const galleries = {
  m8: [
    "assets/m8 fan.png",
    
  ],
  edge: [
    "assets/edge18.png",
    "",
    ""
  ]
};

function toggleDrawer() {
  document.getElementById("nav-drawer").classList.toggle("hidden");
}

function selectFlow(mode) {
  const tabService = document.getElementById("tab-service");
  const tabProduct = document.getElementById("tab-product");
  const container = document.getElementById("dynamic-cards");

  if (mode === "service") {
    tabService.className = "text-left p-4 rounded-2xl border-2 border-magenta bg-magenta-light/50 transition";
    tabProduct.className = "text-left p-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 transition";
    container.innerHTML = `
      <div class="rounded-2xl border border-neutral-200 p-4 bg-white">
        <div class="h-36 rounded-xl bg-neutral-900 text-white p-5 flex flex-col justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-magenta">Official Protection</span>
          <div>
            <h3 class="text-lg font-extrabold">Klaim & Bantuan NCom / Vancare</h3>
            <p class="text-[11px] text-neutral-300">Fast service & shopping priority protection</p>
          </div>
        </div>
        <div class="mt-4">
          <h4 class="text-base font-extrabold text-neutral-900">Online Customer Service</h4>
          <p class="text-xs text-neutral-500 mt-0.5">Shopee NCom • NHNP Office • SHINGHAO Home Made</p>
          <button onclick="openModal('support', 'Online Customer Service')" class="mt-4 w-full py-3 rounded-full bg-neutral-900 hover:bg-magenta text-white text-xs font-bold transition">
            Ajukan Layanan →
          </button>
        </div>
      </div>
    `;
  } else {
    tabProduct.className = "text-left p-4 rounded-2xl border-2 border-magenta bg-magenta-light/50 transition";
    tabService.className = "text-left p-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 transition";
    container.innerHTML = `
      <div class="rounded-2xl border border-neutral-200 p-4 bg-white">
        <div class="h-36 rounded-xl bg-magenta text-white p-5 flex flex-col justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider bg-black/20 self-start px-2.5 py-0.5 rounded-full">Pre-Order Open</span>
          <div>
            <h3 class="text-lg font-extrabold">Vanya M8 & Smartwatch EDGE 18</h3>
            <p class="text-[11px] text-white/90">Gratis dompet, gantungan kunci & custom gift</p>
          </div>
        </div>
        <div class="mt-4">
          <h4 class="text-base font-extrabold text-neutral-900">Katalog Pre-Order Vanya</h4>
          <p class="text-xs text-neutral-500 mt-0.5">Pilih perangkat produktivitas & gaya hidup Anda</p>
          <a href="#detail-m8" class="mt-4 block text-center w-full py-3 rounded-full bg-neutral-900 hover:bg-magenta text-white text-xs font-bold transition">
            Lihat Produk →
          </a>
        </div>
      </div>
    `;
  }
}

function slideProduct(product, step) {
  const list = galleries[product];
  const key = `${product}Index`;
  state[key] = (state[key] + step + list.length) % list.length;

  const imgEl = document.getElementById(`${product}-carousel-img`);
  imgEl.style.opacity = "0.3";
  setTimeout(() => {
    imgEl.src = list[state[key]];
    imgEl.style.opacity = "1";
  }, 150);

  const dots = document.getElementById(`${product}-dots`).children;
  for (let i = 0; i < dots.length; i++) {
    dots[i].className = i === state[key]
      ? "w-2 h-2 rounded-full bg-neutral-900"
      : "w-2 h-2 rounded-full bg-neutral-300";
  }
}

function pickColor(product, colorName, btn) {
  state[`${product}Color`] = colorName;
  const siblings = btn.parentElement.querySelectorAll("button");
  siblings.forEach(el => el.classList.remove("ring-2", "ring-neutral-900", "ring-offset-2"));
  btn.classList.add("ring-2", "ring-neutral-900", "ring-offset-2");
}

function openOrderModal(productName, badgeText) {
  const modal = document.getElementById("action-modal");
  document.getElementById("modal-badge").textContent = badgeText;
  document.getElementById("modal-title").textContent = productName;
  const chosenColor = productName.includes("M8") ? state.m8Color : state.edgeColor;
  document.getElementById("input-detail").value = `${productName} (Varian: ${chosenColor})`;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function openModal(mode, topic = "") {
  const modal = document.getElementById("action-modal");
  const badge = document.getElementById("modal-badge");
  const title = document.getElementById("modal-title");
  const detail = document.getElementById("input-detail");

  if (mode === "tracking") {
    badge.textContent = "Lacak Status";
    title.textContent = "Lacak Pesanan / Tiket";
    detail.value = "Cek Resi / No. Tiket: #";
  } else if (mode === "account") {
    badge.textContent = "Akun Pelanggan";
    title.textContent = "Login / Verifikasi Vancare";
    detail.value = "Verifikasi Data Pelanggan";
  } else {
    badge.textContent = "Official Customer Care";
    title.textContent = topic || "Pusat Bantuan VANYA Care";
    detail.value = topic || "Bantuan Layanan Online";
  }

  modal.classList.remove("hidden");
  modal.classList.add("flex");
}

function closeModal() {
  const modal = document.getElementById("action-modal");
  modal.classList.add("hidden");
  modal.classList.remove("flex");
}

function submitForm(e) {
  e.preventDefault();
  const name = document.getElementById("input-name").value;
  const contact = document.getElementById("input-contact").value;
  const detail = document.getElementById("input-detail").value;

  const text = `Halo *VANYA Care (HM.NHNP)*,%0A%0A• *Nama:* ${encodeURIComponent(name)}%0A• *Kontak:* ${encodeURIComponent(contact)}%0A• *Kebutuhan:* ${encodeURIComponent(detail)}`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, "_blank");
  closeModal();
}
