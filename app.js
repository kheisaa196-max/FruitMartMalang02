/**
 * FRESH FRUIT PREMIUM STORE — app.js
 * Features:
 *  - Load produk dari produk.json
 *  - Skeleton loading → render card otomatis
 *  - Search real-time + filter kategori
 *  - Modal detail produk
 *  - Form order dengan validasi
 *  - Submit ke Google Apps Script (POST)
 *  - Fallback WhatsApp jika GAS belum dikonfigurasi
 *  - Toast notification (sukses & error)
 *  - Navbar scroll + active link
 *  - Mobile menu
 *  - Reveal animation (IntersectionObserver)
 *  - Back to top button
 */

"use strict";

/* ── CONFIG ─────────────────────────────────────
   Ganti SCRIPT_URL dengan URL deployment Google Apps Script Anda.
   Ganti WA_NUMBER dengan nomor WhatsApp bisnis (tanpa + dan 0 di depan).
─────────────────────────────────────────────── */
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbweBQmufVN85m2NskJaNI6edCvLx94fb64_pqCr1ArluOmEedWkFYhjF0W46u08bSAj/exec";
const WA_NUMBER = "6281227933596";

/* ── STATE ──────────────────────────────────── */
let allProducts      = [];
let filteredProducts = [];
let activeCategory   = "all";
let searchQuery      = "";

/* ── DOM SHORTCUTS ──────────────────────────── */
const $id = id => document.getElementById(id);

const navbar         = $id("navbar");
const burger         = $id("burger");
const mobileMenu     = $id("mobileMenu");
const searchInput    = $id("searchInput");
const clearBtn       = $id("clearBtn");
const catPills       = $id("catPills");
const skeletonGrid   = $id("skeletonGrid");
const emptyState     = $id("emptyState");
const prodGrid       = $id("prodGrid");
const resultInfo     = $id("resultInfo");
const fName          = $id("fName");
const fPhone         = $id("fPhone");
const fAddress       = $id("fAddress");
const fProduct       = $id("fProduct");
const fQty           = $id("fQty");
const fNote          = $id("fNote");
const priceBox       = $id("priceBox");
const priceVal       = $id("priceVal");
const btnSubmit      = $id("btnSubmit");
const btnLabel       = $id("btnLabel");
const btnSpin        = $id("btnSpin");
const orderForm      = $id("orderForm");
const toast          = $id("toast");
const toastIc        = $id("toastIc");
const toastTitle     = $id("toastTitle");
const toastMsg       = $id("toastMsg");
const toastX         = $id("toastX");
const btt            = $id("btt");
const modalOverlay   = $id("modalOverlay");
const modalPanel     = $id("modalPanel");
const modalClose     = $id("modalClose");
const modalContent   = $id("modalContent");

/* ══════════════════════════════════════════════
   1. LOAD & RENDER PRODUCTS
══════════════════════════════════════════════ */
async function loadProducts() {
  showSkeleton(true);
  try {
    const res = await fetch("produk.json");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    allProducts = await res.json();
    filteredProducts = [...allProducts];
    populateDropdown();
    renderProducts(allProducts);
  } catch (err) {
    console.error("Failed to load produk.json:", err);
    showSkeleton(false);
    prodGrid.innerHTML = `
      <div style="grid-column:1/-1;text-align:center;padding:60px 20px;color:#ef4444">
        <p style="font-size:2.5rem;margin-bottom:8px">⚠️</p>
        <p style="font-size:1rem">
          Gagal memuat produk. Pastikan file <code>produk.json</code> ada di folder yang sama
          dan website dijalankan via web server (bukan buka file HTML langsung).
        </p>
      </div>`;
  }
}

function renderProducts(data) {
  showSkeleton(false);

  if (!data || data.length === 0) {
    emptyState.style.display = "block";
    prodGrid.innerHTML = "";
    resultInfo.textContent = "";
    return;
  }

  emptyState.style.display = "none";
  resultInfo.textContent = `Menampilkan ${data.length} produk`;

  prodGrid.innerHTML = data.map((p, i) => `
    <div class="pcard"
         onclick="openModal(${p.id})"
         role="button"
         tabindex="0"
         aria-label="Lihat detail ${p.nama}"
         onkeydown="if(event.key==='Enter')openModal(${p.id})"
         style="animation-delay:${i * 50}ms">
      <div class="pcard-img">
        <img
          src="${p.gambar}"
          alt="${p.nama}"
          loading="lazy"
          onerror="this.style.display='none';this.nextElementSibling.style.display='flex'"
        />
        <div class="pcard-emoji" style="display:none">${p.emoji || "🍎"}</div>
        ${p.badge ? `<span class="pcard-badge ${getBadgeClass(p.badge)}">${p.badge}</span>` : ""}
        <span class="pcard-stok ${p.stok <= 10 ? "low" : ""}">Stok: ${p.stok} ${p.satuan || "kg"}</span>
      </div>
      <div class="pcard-body">
        <h3 class="pcard-name">${p.nama}</h3>
        <div class="pcard-meta">
          <span class="pcard-stars">${getStars(p.rating || 0)}</span>
          <span>${p.rating || 0}</span>
          <span class="pcard-sold">· ${(p.terjual || 0).toLocaleString("id-ID")} terjual</span>
        </div>
        <p class="pcard-desc">${p.deskripsi || ""}</p>
        <div class="pcard-footer">
          <div>
            <div class="pcard-price">${formatRupiah(p.harga)}<small>/${p.satuan || "kg"}</small></div>
            <div class="pcard-stok-badge"><i class="fas fa-circle-check"></i> Stok Tersedia</div>
          </div>
          <button
            class="btn-buynow"
            onclick="event.stopPropagation(); quickOrder(${p.id})"
            aria-label="Beli ${p.nama}">
            <i class="fas fa-cart-plus"></i> Buy Now
          </button>
        </div>
      </div>
    </div>
  `).join("");

  /* Animate cards in */
  requestAnimationFrame(() => {
    prodGrid.querySelectorAll(".pcard").forEach(el => {
      el.style.opacity = "0";
      el.style.transform = "translateY(16px)";
      el.style.transition = "opacity .4s ease, transform .4s ease";
      requestAnimationFrame(() => {
        setTimeout(() => {
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
        }, parseInt(el.style.animationDelay) || 0);
      });
    });
  });
}

function showSkeleton(show) {
  skeletonGrid.style.display  = show ? "grid" : "none";
  prodGrid.style.display      = show ? "none" : "grid";
}

function getBadgeClass(badge) {
  const map = {
    "Terlaris":   "b-terlaris",
    "Best Seller":"b-bestseller",
    "Premium":    "b-premium",
    "Lokal":      "b-lokal",
    "Limited":    "b-limited",
    "Organik":    "b-organik",
    "Import":     "b-import",
  };
  return map[badge] || "b-default";
}

function getStars(rating) {
  const full = Math.floor(rating);
  const half = (rating % 1) >= 0.5;
  return "★".repeat(full) + (half ? "½" : "");
}

/* ══════════════════════════════════════════════
   2. SEARCH + FILTER
══════════════════════════════════════════════ */
function applyFilter() {
  let data = [...allProducts];

  if (activeCategory !== "all") {
    data = data.filter(p => p.kategori === activeCategory);
  }
  if (searchQuery.trim()) {
    const q = searchQuery.toLowerCase();
    data = data.filter(p =>
      p.nama.toLowerCase().includes(q) ||
      (p.deskripsi && p.deskripsi.toLowerCase().includes(q)) ||
      p.kategori.toLowerCase().includes(q)
    );
  }
  filteredProducts = data;
  renderProducts(data);
}

/* Search input listener */
searchInput.addEventListener("input", () => {
  searchQuery = searchInput.value;
  clearBtn.style.display = searchQuery ? "flex" : "none";
  applyFilter();
});

clearBtn.addEventListener("click", () => {
  searchInput.value = "";
  searchQuery = "";
  clearBtn.style.display = "none";
  applyFilter();
  searchInput.focus();
});

/* Category pill listener */
catPills.addEventListener("click", e => {
  if (!e.target.classList.contains("pill")) return;
  document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
  e.target.classList.add("active");
  activeCategory = e.target.dataset.cat;
  applyFilter();
});

/* Global reset (called from HTML) */
function resetFilter() {
  searchInput.value = "";
  searchQuery = "";
  activeCategory = "all";
  clearBtn.style.display = "none";
  document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
  document.querySelector('.pill[data-cat="all"]').classList.add("active");
  applyFilter();
}
window.resetFilter = resetFilter;

/* ══════════════════════════════════════════════
   3. PRODUCT MODAL
══════════════════════════════════════════════ */
function openModal(id) {
  const p = allProducts.find(x => x.id === id);
  if (!p) return;

  modalContent.innerHTML = `
    <div class="mc-header">
      <div class="mc-emoji">${p.emoji || "🍎"}</div>
      <h2 class="mc-name" id="modalProdName">${p.nama}</h2>
      <div class="mc-price">${formatRupiah(p.harga)}<small>/${p.satuan || "kg"}</small></div>
    </div>
    <div class="mc-row"><span class="mc-label">Kategori</span><span class="mc-val" style="text-transform:capitalize">${p.kategori}</span></div>
    <div class="mc-row"><span class="mc-label">Rating</span><span class="mc-val">${getStars(p.rating || 0)} ${p.rating}</span></div>
    <div class="mc-row">
      <span class="mc-label">Stok</span>
      <span class="mc-val" style="color:${p.stok <= 10 ? "#ef4444" : "#16a34a"}">
        ${p.stok} ${p.satuan || "kg"} ${p.stok <= 10 ? "⚠️" : "✅"}
      </span>
    </div>
    <div class="mc-row"><span class="mc-label">Terjual</span><span class="mc-val">${(p.terjual || 0).toLocaleString("id-ID")} ${p.satuan || "kg"}</span></div>
    <p class="mc-desc">${p.deskripsi || ""}</p>
    <div class="mc-btns">
      <a href="#contact" class="btn-primary" onclick="closeModal(); setDropdown(${p.id})">
        <i class="fas fa-clipboard-list"></i> Order
      </a>
      <a href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(`Halo! Saya mau order *${p.nama}* (${formatRupiah(p.harga)}/${p.satuan || "kg"}). Mohon konfirmasinya.`)}"
         target="_blank" rel="noopener" class="btn-buynow" onclick="closeModal()">
        <i class="fab fa-whatsapp"></i> WhatsApp
      </a>
    </div>
  `;

  modalOverlay.classList.add("open");
  document.body.style.overflow = "hidden";
}
window.openModal = openModal;

function closeModal() {
  modalOverlay.classList.remove("open");
  document.body.style.overflow = "";
}
window.closeModal = closeModal;

modalClose.addEventListener("click", closeModal);
modalOverlay.addEventListener("click", e => { if (e.target === modalOverlay) closeModal(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

/* Quick-order: scroll to form + prefill product */
function quickOrder(id) {
  closeModal();
  document.querySelector("#contact").scrollIntoView({ behavior: "smooth" });
  setTimeout(() => setDropdown(id), 600);
}
window.quickOrder = quickOrder;

function setDropdown(id) {
  fProduct.value = id;
  fProduct.dispatchEvent(new Event("change"));
}
window.setDropdown = setDropdown;

/* ══════════════════════════════════════════════
   4. ORDER FORM — DROPDOWN + PRICE ESTIMATE
══════════════════════════════════════════════ */
function populateDropdown() {
  fProduct.innerHTML = `<option value="">-- Select Product --</option>`;
  allProducts.forEach(p => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `${p.emoji || ""} ${p.nama} — ${formatRupiah(p.harga)}/${p.satuan || "kg"}`;
    fProduct.appendChild(opt);
  });
}

function updatePriceEstimate() {
  const id  = parseInt(fProduct.value);
  const qty = parseFloat(fQty.value) || 0;
  const p   = allProducts.find(x => x.id === id);
  if (p && qty > 0) {
    priceBox.style.display = "flex";
    priceVal.textContent   = formatRupiah(p.harga * qty);
  } else {
    priceBox.style.display = "none";
  }
}

fProduct.addEventListener("change", updatePriceEstimate);
fQty.addEventListener("input", updatePriceEstimate);

/* ══════════════════════════════════════════════
   5. FORM VALIDATION + SUBMIT
══════════════════════════════════════════════ */
function setFieldError(fieldId, errId, msg) {
  const field = $id(fieldId);
  const err   = $id(errId);
  if (err) err.textContent = msg;
  if (field && msg) field.classList.add("err");
  else if (field) field.classList.remove("err");
}

function clearErrors() {
  [
    ["fName","errName"], ["fPhone","errPhone"],
    ["fAddress","errAddress"], ["fProduct","errProduct"], ["fQty","errQty"]
  ].forEach(([f, e]) => setFieldError(f, e, ""));
}

function validateForm() {
  clearErrors();
  let valid = true;

  const name    = fName.value.trim();
  const phone   = fPhone.value.trim().replace(/[\s\-]/g, "");
  const address = fAddress.value.trim();
  const product = fProduct.value;
  const qty     = fQty.value;

  if (!name || name.length < 3) {
    setFieldError("fName", "errName", "Nama minimal 3 karakter.");
    valid = false;
  }
  if (!phone || !/^[0-9]{9,14}$/.test(phone)) {
    setFieldError("fPhone", "errPhone", "Nomor HP tidak valid (9–14 digit angka).");
    valid = false;
  }
  if (!address || address.length < 10) {
    setFieldError("fAddress", "errAddress", "Alamat minimal 10 karakter.");
    valid = false;
  }
  if (!product) {
    setFieldError("fProduct", "errProduct", "Pilih produk terlebih dahulu.");
    valid = false;
  }
  if (!qty || parseFloat(qty) < 1) {
    setFieldError("fQty", "errQty", "Jumlah minimal 1.");
    valid = false;
  }

  return valid;
}

orderForm.addEventListener("submit", async e => {
  e.preventDefault();
  if (!validateForm()) return;

  const selectedProduct = allProducts.find(p => p.id === parseInt(fProduct.value));
  const productLabel    = selectedProduct
    ? `${selectedProduct.nama} (${formatRupiah(selectedProduct.harga)}/${selectedProduct.satuan || "kg"})`
    : fProduct.options[fProduct.selectedIndex].text;

  const payload = {
    nama:    fName.value.trim(),
    nohp:    fPhone.value.trim(),
    alamat:  fAddress.value.trim(),
    produk:  productLabel,
    jumlah:  fQty.value,
    catatan: fNote.value.trim() || "-",
  };

  setSubmitLoading(true);
  const success = await sendToGAS(payload);
  setSubmitLoading(false);

  if (success) {
    showToast("success", "✅ Order Terkirim!", `Pesanan ${payload.nama} berhasil dicatat. Kami akan menghubungi Anda segera.`);
    orderForm.reset();
    priceBox.style.display = "none";
  } else {
    /* Fallback: kirim via WhatsApp */
    const waMsg = buildWAMessage(payload);
    window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waMsg)}`, "_blank");
    showToast("success", "✅ Lanjut via WhatsApp", "Kami redirect ke WhatsApp untuk konfirmasi pesanan Anda.");
    orderForm.reset();
    priceBox.style.display = "none";
  }
});

async function sendToGAS(data) {
  if (SCRIPT_URL.includes("GANTI_DENGAN_URL")) {
    console.warn("[FreshFruit] SCRIPT_URL belum diisi — fallback WhatsApp.");
    return false;
  }

  try {
    // Kirim sebagai FormData / URLSearchParams agar GAS bisa terima
    // tanpa masalah CORS preflight
    const params = new URLSearchParams();
    params.append("data", JSON.stringify(data));

    const res = await fetch(SCRIPT_URL, {
      method:  "POST",
      // TIDAK pakai no-cors agar bisa baca response
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body:    params.toString(),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    console.log("[FreshFruit] GAS response:", json);
    return json.status === "success";

  } catch (err) {
    console.error("[FreshFruit] Gagal kirim ke GAS:", err.message);
    return false;
  }
}

function buildWAMessage(d) {
  return `🛒 *ORDER BARU — Fresh Fruit Premium*\n\n` +
    `👤 *Nama:* ${d.nama}\n` +
    `📱 *No. HP:* ${d.nohp}\n` +
    `📍 *Alamat:* ${d.alamat}\n` +
    `🍎 *Produk:* ${d.produk}\n` +
    `⚖️ *Jumlah:* ${d.jumlah} kg\n` +
    `📝 *Catatan:* ${d.catatan}\n\n` +
    `_Mohon konfirmasi pesanan ini. Terima kasih!_ 🙏`;
}

function setSubmitLoading(loading) {
  btnSubmit.disabled = loading;
  btnLabel.textContent = loading ? "Sending..." : "Send Order";
  btnSpin.style.display = loading ? "inline-block" : "none";
}

/* ══════════════════════════════════════════════
   6. TOAST NOTIFICATION
══════════════════════════════════════════════ */
let toastTimer = null;

function showToast(type, title, msg) {
  clearTimeout(toastTimer);
  toastIc.textContent    = type === "success" ? "✅" : "❌";
  toastTitle.textContent = title;
  toastMsg.textContent   = msg;
  toast.className = `toast ${type === "error" ? "err" : ""} show`;
  toastTimer = setTimeout(hideToast, 5500);
}

function hideToast() {
  toast.classList.remove("show");
}

toastX.addEventListener("click", hideToast);

/* ══════════════════════════════════════════════
   7. NAVBAR
══════════════════════════════════════════════ */
window.addEventListener("scroll", onScroll, { passive: true });

function onScroll() {
  const scrollY = window.scrollY;

  /* Sticky style */
  navbar.classList.toggle("scrolled", scrollY > 50);

  /* Back to top */
  btt.classList.toggle("show", scrollY > 400);

  /* Active nav link */
  const ids = ["home", "products", "about", "testimonials", "contact"];
  let current = "home";
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el && scrollY >= el.offsetTop - 130) current = id;
  });
  document.querySelectorAll(".nav-link").forEach(a => {
    a.classList.toggle("active", a.getAttribute("href") === `#${current}`);
  });
}

/* ══════════════════════════════════════════════
   8. MOBILE MENU
══════════════════════════════════════════════ */
burger.addEventListener("click", () => {
  burger.classList.toggle("open");
  mobileMenu.classList.toggle("open");
  document.body.style.overflow = mobileMenu.classList.contains("open") ? "hidden" : "";
});

document.querySelectorAll(".mob-item, .mob-cta").forEach(el => {
  el.addEventListener("click", () => {
    burger.classList.remove("open");
    mobileMenu.classList.remove("open");
    document.body.style.overflow = "";
  });
});

/* ══════════════════════════════════════════════
   9. BACK TO TOP
══════════════════════════════════════════════ */
btt.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

/* ══════════════════════════════════════════════
   10. SCROLL REVEAL (IntersectionObserver)
══════════════════════════════════════════════ */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObs.unobserve(entry.target);
    }
  });
}, { threshold: 0.10, rootMargin: "0px 0px -30px 0px" });

function initReveal() {
  document.querySelectorAll(".reveal, .fade-up").forEach(el => revealObs.observe(el));
}

/* ══════════════════════════════════════════════
   11. SMOOTH SCROLL FOR INTERNAL LINKS
══════════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener("click", e => {
    const target = document.querySelector(a.getAttribute("href"));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: "smooth" });
    }
  });
});

/* ══════════════════════════════════════════════
   12. FORMAT HELPERS
══════════════════════════════════════════════ */
function formatRupiah(num) {
  return new Intl.NumberFormat("id-ID", {
    style:                 "currency",
    currency:              "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
}

/* ══════════════════════════════════════════════
   INIT
══════════════════════════════════════════════ */
document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  initReveal();
});
