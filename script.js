"use strict";

/*
  TechKeliling - JavaScript utama
  --------------------------------
  Website ini dapat berjalan dalam dua mode:
  1. Mode backend  : apabila backend TechKeliling berjalan di
                     http://localhost:3000, data diambil dan disimpan
                     melalui REST API backend tersebut.
  2. Mode lokal    : apabila backend tidak berjalan, data demonstrasi
                     disimpan di localStorage peramban sehingga website
                     tetap dapat dibuka langsung dari berkas index.html.

  Untuk mengubah alamat backend, ubah nilai API_BASE di bawah ini.
*/
const API_BASE = "http://localhost:3000/api";
const LOCAL_DB_KEY = "techkeliling_vscode_db_v1";
const SESSION_KEY = "techkeliling_vscode_session_v1";
const CART_KEY = "techkeliling_vscode_cart_v1";

const CATEGORIES = ["Semua Layanan", "Servis Laptop", "Upgrade", "Sparepart", "Jaringan", "Kantor"];
const TIME_SLOTS = ["09.00", "11.00", "13.00", "15.00", "17.00"];
const ZONES = {
  jakarta: { label: "Jakarta", visitFee: 25000 },
  penyangga: { label: "Bogor, Depok, Tangerang, Bekasi", visitFee: 50000 },
  luar: { label: "Di luar area utama", visitFee: 75000 },
};

const SERVICE_SEED = [
  { id: "svc-windows", code: "SFT", name: "Instalasi Windows dan Aplikasi", category: "Servis Laptop", price: 200000, durationMinutes: 90, warrantyDays: 30, rating: 4.9, customers: 15200, active: true, image: "assets/images/windows-logo.png", isLogo: true, description: "Instalasi sistem operasi Windows beserta aplikasi standar, pembaruan driver, dan pemeriksaan keamanan dasar pada perangkat Anda.", includes: ["Instalasi Windows", "Aplikasi standar perkantoran", "Pembaruan driver", "Pemeriksaan keamanan dasar"] },
  { id: "svc-ssd", code: "UPG", name: "Upgrade SSD 512GB", category: "Upgrade", price: 850000, durationMinutes: 45, warrantyDays: 365, rating: 4.9, customers: 12400, active: true, image: "assets/images/ssd.jpg", description: "Penggantian media penyimpanan menjadi SSD 512GB, termasuk migrasi data dan pengujian kinerja perangkat.", includes: ["SSD 512GB", "Migrasi data", "Pengujian kecepatan", "Garansi komponen"] },
  { id: "svc-ram", code: "UPG", name: "Penambahan RAM 8GB DDR4", category: "Upgrade", price: 420000, durationMinutes: 30, warrantyDays: 365, rating: 4.8, customers: 8400, active: true, image: "assets/images/ram.jpg", description: "Penambahan modul memori DDR4 8GB untuk meningkatkan kelancaran multitasking dan respons aplikasi.", includes: ["Modul RAM DDR4 8GB", "Pemeriksaan kompatibilitas", "Pengujian memori"] },
  { id: "svc-battery", code: "SPR", name: "Penggantian Baterai Laptop", category: "Sparepart", price: 450000, durationMinutes: 40, warrantyDays: 180, rating: 4.9, customers: 6100, active: true, image: "assets/images/battery.jpg", description: "Penggantian baterai laptop dengan komponen yang sesuai spesifikasi, termasuk kalibrasi dan pengujian pengisian daya.", includes: ["Baterai sesuai model", "Kalibrasi baterai", "Pengujian pengisian daya"] },
  { id: "svc-cleaning", code: "SRV", name: "Pembersihan dan Thermal Paste", category: "Servis Laptop", price: 150000, durationMinutes: 60, warrantyDays: 30, rating: 4.9, customers: 12700, active: true, image: "assets/images/fan.jpg", description: "Pembersihan kipas dan saluran udara serta penggantian thermal paste untuk menjaga suhu perangkat tetap stabil.", includes: ["Pembersihan kipas", "Penggantian thermal paste", "Pengujian suhu"] },
  { id: "svc-keyboard", code: "SPR", name: "Penggantian Keyboard Laptop", category: "Sparepart", price: 350000, durationMinutes: 40, warrantyDays: 90, rating: 4.7, customers: 3900, active: true, image: "assets/images/keyboard.jpg", description: "Penggantian keyboard laptop yang rusak dengan komponen yang kompatibel, termasuk pengujian seluruh tombol.", includes: ["Keyboard kompatibel", "Pemasangan di lokasi", "Pengujian seluruh tombol"] },
  { id: "svc-wifi", code: "NET", name: "Perbaikan Wi-Fi dan Router", category: "Jaringan", price: 200000, durationMinutes: 60, warrantyDays: 30, rating: 4.8, customers: 5500, active: true, image: "assets/images/router.jpg", description: "Diagnosa dan perbaikan koneksi Wi-Fi, konfigurasi router, serta pengoptimalan jangkauan sinyal di lokasi Anda.", includes: ["Diagnosa jaringan", "Konfigurasi router", "Pengoptimalan sinyal"] },
  { id: "svc-screen", code: "SPR", name: "Penggantian Layar Laptop 14 Inci", category: "Sparepart", price: 950000, durationMinutes: 50, warrantyDays: 180, rating: 4.9, customers: 4800, active: true, image: "assets/images/screen.jpg", description: "Penggantian panel layar laptop 14 inci, termasuk pemeriksaan kabel fleksibel dan pengujian kualitas tampilan.", includes: ["Panel layar 14 inci", "Pemeriksaan kabel fleksibel", "Pengujian tampilan"] },
  { id: "svc-office", code: "B2B", name: "Pemeliharaan Komputer Kantor", category: "Kantor", price: 300000, durationMinutes: 120, warrantyDays: 30, rating: 5.0, customers: 2300, active: true, image: "assets/images/motherboard.jpg", description: "Pemeliharaan berkala komputer kantor per unit, mencakup pemeriksaan perangkat keras, perangkat lunak, dan jaringan.", includes: ["Pemeriksaan perangkat keras", "Pemeriksaan perangkat lunak", "Laporan kondisi unit"] },
];

const TECHNICIAN_SEED = [
  { id: "tech-1", name: "Andi Pratama", specialty: "Perangkat keras laptop dan PC", rating: 4.9 },
  { id: "tech-2", name: "Budi Santoso", specialty: "Sistem operasi dan jaringan", rating: 4.8 },
  { id: "tech-3", name: "Citra Lestari", specialty: "Laptop dan pemeliharaan kantor", rating: 5.0 },
];

const state = {
  mode: "local", // "api" atau "local"
  category: "Semua Layanan",
  search: "",
  gridMode: false,
  view: "home",
  services: [],
  technicians: TECHNICIAN_SEED,
  bookings: [],
  user: null,
  token: null,
  selectedSlot: "09.00",
  cart: JSON.parse(localStorage.getItem(CART_KEY) || "[]"), // [{serviceId, quantity}]
};

const $ = (selector) => document.querySelector(selector);
const rupiah = (value) => "Rp" + Number(value || 0).toLocaleString("id-ID");
const escapeHtml = (value) => String(value ?? "")
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;").replaceAll("'", "&#039;");

function toast(message) {
  const element = $("#toast");
  element.textContent = message;
  element.classList.add("show");
  window.clearTimeout(toast.timer);
  toast.timer = window.setTimeout(() => element.classList.remove("show"), 3200);
}

/* ---------- Basis data lokal (mode tanpa backend) ---------- */
function loadLocalDb() {
  const saved = localStorage.getItem(LOCAL_DB_KEY);
  if (saved) return JSON.parse(saved);
  const db = {
    services: structuredClone(SERVICE_SEED),
    users: [
      { id: "usr-admin", name: "Admin TechKeliling", email: "admin@demo.id", password: "demo123", role: "admin" },
      { id: "usr-buyer", name: "Buyer Demo", email: "buyer@demo.id", password: "demo123", role: "buyer" },
      { id: "usr-technician", name: "Andi Pratama", email: "teknisi@demo.id", password: "demo123", role: "technician", technicianId: "tech-1" },
    ],
    bookings: [],
    counter: 0,
  };
  localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(db));
  return db;
}
let localDb = loadLocalDb();
// Bersihkan riwayat status ganda berurutan dari data lama (spam penugasan).
localDb.bookings.forEach((booking) => {
  booking.history = (booking.history || []).filter((entry, index, all) =>
    index === 0 || entry.status !== all[index - 1].status || entry.note !== all[index - 1].note);
});
localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(localDb));
function cleanHistory(history) {
  return (history || []).filter((entry, index, all) =>
    index === 0 || entry.status !== all[index - 1].status || entry.note !== all[index - 1].note);
}
function saveLocalDb() {
  localStorage.setItem(LOCAL_DB_KEY, JSON.stringify(localDb));
}

/* ---------- Komunikasi dengan backend ---------- */
async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Permintaan ke backend gagal.");
  return data;
}

async function detectBackend() {
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 1500);
    const response = await fetch(`${API_BASE}/health`, { signal: controller.signal });
    window.clearTimeout(timer);
    return response.ok;
  } catch {
    return false;
  }
}

/* ---------- Lapisan data: backend atau lokal ---------- */
function serviceImage(service) {
  if (service.image && service.image.startsWith("assets/")) return service.image;
  const seed = SERVICE_SEED.find((item) => item.id === service.id);
  return seed ? seed.image : "assets/images/hero-technician.jpg";
}
function normalizeService(service) {
  const seed = SERVICE_SEED.find((item) => item.id === service.id) || {};
  return { ...seed, ...service, image: serviceImage(service), isLogo: Boolean(seed.isLogo) };
}
function bookingView(booking) {
  const service = state.services.find((item) => item.id === booking.serviceId);
  const technician = state.technicians.find((item) => item.id === booking.technicianId);
  return {
    ...booking,
    serviceName: booking.serviceName || service?.name || "-",
    technicianName: booking.technicianName || technician?.name || null,
    remainingAmount: Math.max(0, booking.totalAmount - booking.paidAmount),
    history: booking.history || [],
  };
}

async function loadCatalog() {
  if (state.mode === "api") {
    const data = await api("/services");
    state.services = data.services.map(normalizeService);
    const tech = await api("/technicians");
    state.technicians = tech.technicians;
  } else {
    state.services = localDb.services.filter((service) => service.active).map(normalizeService);
    state.technicians = TECHNICIAN_SEED;
  }
}

async function loadBookings() {
  if (!state.user) { state.bookings = []; return; }
  if (state.mode === "api") {
    const data = await api("/bookings");
    state.bookings = data.bookings.map(bookingView);
  } else {
    state.bookings = localDb.bookings
      .filter((booking) =>
        state.user.role === "admin" ||
        (state.user.role === "buyer" && booking.buyerId === state.user.id) ||
        (state.user.role === "technician" && booking.technicianId === state.user.technicianId))
      .map(bookingView);
  }
}

function saveSession() {
  if (state.user) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ user: state.user, token: state.token, mode: state.mode }));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

async function login(email, password) {
  if (state.mode === "api") {
    const data = await api("/auth/login", { method: "POST", body: { email, password } });
    state.user = data.user;
    state.token = data.token;
  } else {
    const user = localDb.users.find((item) => item.email === email && item.password === password);
    if (!user) throw new Error("Email atau kata sandi tidak sesuai.");
    const { password: _ignored, ...safeUser } = user;
    state.user = safeUser;
    state.token = null;
  }
  saveSession();
  await loadBookings();
}

async function register(name, email, phone, password) {
  if (state.mode === "api") {
    const data = await api("/auth/register", { method: "POST", body: { name, email, phone, password } });
    state.user = data.user;
    state.token = data.token;
  } else {
    if (localDb.users.some((item) => item.email === email)) throw new Error("Email sudah terdaftar.");
    const user = { id: crypto.randomUUID(), name, email, phone, password, role: "buyer" };
    localDb.users.push(user);
    saveLocalDb();
    const { password: _ignored, ...safeUser } = user;
    state.user = safeUser;
    state.token = null;
  }
  saveSession();
  await loadBookings();
}

function logout() {
  state.user = null;
  state.token = null;
  state.bookings = [];
  saveSession();
  renderAll();
  toast("Anda telah keluar dari akun.");
}

function calculatePrice(service, zoneKey, quantity = 1, visitFeeOverride = null) {
  const visitFee = visitFeeOverride === null ? ZONES[zoneKey].visitFee : visitFeeOverride;
  const servicePrice = service.price * quantity;
  return { servicePrice, visitFee, discount: 0, totalAmount: servicePrice + visitFee };
}

// Tanggal hari ini menurut zona waktu perangkat pengguna (bukan UTC),
// dihitung ulang setiap kali form dibuka agar selalu mengikuti tanggal
// sekarang (live update). Tanggal sebelum hari ini tidak dapat dipilih.
function todayLocal(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// Jam kunjungan yang masih tersedia pada tanggal tertentu. Untuk hari ini,
// jam yang sudah lewat dinonaktifkan.
function availableSlots(dateValue) {
  if (dateValue !== todayLocal()) return TIME_SLOTS;
  const now = new Date();
  return TIME_SLOTS.filter((slot) => {
    const [hour, minute] = slot.split(".").map(Number);
    return hour > now.getHours() || (hour === now.getHours() && minute > now.getMinutes());
  });
}

async function createBooking(service, form) {
  if (!form.date || form.date < todayLocal()) {
    throw new Error("Tanggal kunjungan tidak boleh sebelum hari ini.");
  }
  if (!availableSlots(form.date).includes(form.timeSlot)) {
    throw new Error("Jam kunjungan tersebut sudah lewat, silakan pilih jam lain.");
  }
  if (state.mode === "api") {
    const data = await api("/bookings", { method: "POST", body: { serviceId: service.id, ...form } });
    return data.booking;
  }
  const price = calculatePrice(service, form.zone, form.quantity || 1, form.visitFeeOverride ?? null);
  const paidAmount = form.paymentOption === "dp" ? Math.round(price.totalAmount * 0.3) : 0;
  localDb.counter += 1;
  const booking = {
    id: crypto.randomUUID(),
    code: `TK-${new Date().getFullYear()}-${String(localDb.counter).padStart(3, "0")}`,
    buyerId: state.user.id,
    buyerName: state.user.name,
    serviceId: service.id,
    technicianId: null,
    ...form,
    ...price,
    additionalCost: 0,
    additionalCostReason: null,
    additionalCostStatus: null,
    paidAmount,
    paymentMethod: "QRIS",
    diagnosis: null,
    status: "Menunggu Konfirmasi",
    history: [{ status: "Menunggu Konfirmasi", note: "Pemesanan dibuat oleh buyer.", createdAt: new Date().toISOString() }],
    createdAt: new Date().toISOString(),
  };
  localDb.bookings.push(booking);
  saveLocalDb();
  return bookingView(booking);
}

function localBooking(id) {
  const booking = localDb.bookings.find((item) => item.id === id);
  if (!booking) throw new Error("Pemesanan tidak ditemukan.");
  return booking;
}
function setLocalStatus(booking, status, note = "") {
  booking.status = status;
  booking.history.push({ status, note, createdAt: new Date().toISOString() });
  saveLocalDb();
}

async function bookingAction(action, booking, payload = {}) {
  if (state.mode === "api") {
    const routes = {
      confirm: [`/admin/bookings/${booking.id}/confirm`, {}],
      reject: [`/admin/bookings/${booking.id}/reject`, {}],
      assign: [`/admin/bookings/${booking.id}/assign`, { technicianId: payload.technicianId }],
      cancel: [`/bookings/${booking.id}/cancel`, {}],
      pay: [`/bookings/${booking.id}/pay`, { method: "transfer" }],
      review: [`/bookings/${booking.id}/review`, payload],
      decision: [`/bookings/${booking.id}/additional-cost/decision`, payload],
      status: [`/technician/bookings/${booking.id}/status`, payload],
      additional: [`/technician/bookings/${booking.id}/additional-cost`, payload],
    };
    const [path, body] = routes[action];
    await api(path, { method: "POST", body });
  } else {
    const item = localBooking(booking.id);
    if (action === "confirm") setLocalStatus(item, "Dikonfirmasi", "Pemesanan dikonfirmasi oleh admin.");
    if (action === "reject") setLocalStatus(item, "Ditolak", "Pemesanan ditolak oleh admin.");
    if (action === "assign") {
      if (item.technicianId === payload.technicianId && item.status === "Teknisi Ditugaskan") {
        throw new Error("Teknisi tersebut sudah ditugaskan pada pemesanan ini.");
      }
      const conflict = localDb.bookings.some((other) =>
        other.id !== item.id && other.orderId !== item.orderId &&
        other.technicianId === payload.technicianId &&
        other.date === item.date && other.timeSlot === item.timeSlot &&
        !["Dibatalkan", "Ditolak", "Selesai"].includes(other.status));
      if (conflict) throw new Error("Teknisi sudah memiliki jadwal pada tanggal dan jam tersebut.");
      const previousTechnicianId = item.technicianId;
      item.technicianId = payload.technicianId;
      const technician = TECHNICIAN_SEED.find((tech) => tech.id === payload.technicianId);
      setLocalStatus(item, "Teknisi Ditugaskan", previousTechnicianId
        ? `Teknisi diganti menjadi ${technician ? technician.name : "teknisi lain"} oleh admin.`
        : `Teknisi ${technician ? technician.name : ""} ditugaskan oleh admin.`);
    }
    if (action === "cancel") setLocalStatus(item, "Dibatalkan", "Dibatalkan oleh buyer.");
    if (action === "status") {
      if (payload.diagnosis) item.diagnosis = payload.diagnosis;
      setLocalStatus(item, payload.status, payload.note || "");
    }
    if (action === "additional") {
      item.additionalCost = payload.amount;
      item.additionalCostReason = payload.reason;
      item.additionalCostStatus = "pending";
      if (payload.diagnosis) item.diagnosis = payload.diagnosis;
      setLocalStatus(item, "Menunggu Persetujuan Biaya", payload.reason);
    }
    if (action === "decision") {
      if (payload.approved) {
        item.totalAmount += item.additionalCost;
        item.additionalCostStatus = "approved";
        setLocalStatus(item, "Dikerjakan", "Biaya tambahan disetujui oleh buyer.");
      } else {
        item.additionalCost = 0;
        item.additionalCostStatus = "rejected";
        setLocalStatus(item, "Dikerjakan", "Biaya tambahan ditolak oleh buyer.");
      }
    }
    if (action === "pay") { item.paidAmount = item.totalAmount; saveLocalDb(); }
    if (action === "review") { item.review = payload; saveLocalDb(); }
  }
  await loadBookings();
}

/* ---------- Tampilan katalog ---------- */
function filteredServices() {
  return state.services.filter((service) => {
    const categoryOk = state.category === "Semua Layanan" || service.category === state.category;
    const searchOk = !state.search ||
      `${service.name} ${service.category} ${service.description}`.toLowerCase().includes(state.search);
    return categoryOk && searchOk;
  });
}

/* ---------- Keranjang ---------- */
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
  renderCartButton();
}
function cartDetailed() {
  return state.cart
    .map((item) => ({ service: state.services.find((svc) => svc.id === item.serviceId), quantity: item.quantity }))
    .filter((item) => item.service);
}
function canBuy() {
  // Hanya buyer (atau pengunjung yang belum masuk) yang dapat membeli.
  // Admin dan teknisi tidak dapat memesan layanan.
  return !state.user || state.user.role === "buyer";
}
function isAdmin() {
  return state.user && state.user.role === "admin";
}
async function saveServicePrice(serviceId, price) {
  if (!isAdmin()) throw new Error("Hanya admin yang dapat mengubah harga layanan.");
  if (!Number.isFinite(price) || price <= 0) throw new Error("Harga layanan harus lebih dari Rp0.");
  if (state.mode === "api") {
    await api(`/admin/services/${serviceId}`, { method: "PATCH", body: { price } });
  } else {
    localDb.services.find((service) => service.id === serviceId).price = price;
    saveLocalDb();
  }
  await loadCatalog();
}
function renderCartButton() {
  const button = $("#cartButton");
  if (button) button.style.display = canBuy() ? "" : "none";
  const badge = $("#cartCount");
  if (badge) badge.textContent = state.cart.reduce((sum, item) => sum + item.quantity, 0);
}
function addToCart(serviceId) {
  if (!canBuy()) { toast("Admin dan teknisi tidak dapat membeli layanan."); return; }
  const existing = state.cart.find((item) => item.serviceId === serviceId);
  if (existing) existing.quantity += 1;
  else state.cart.push({ serviceId, quantity: 1 });
  saveCart();
  const service = state.services.find((item) => item.id === serviceId);
  toast(`${service ? service.name : "Layanan"} ditambahkan ke keranjang.`);
}
function openCartModal() {
  if (!canBuy()) { toast("Admin dan teknisi tidak dapat membeli layanan."); return; }
  const items = cartDetailed();
  const subtotal = items.reduce((sum, item) => sum + item.service.price * item.quantity, 0);
  openModal(`
    <div class="modal-head">
      <div><h2>Keranjang Layanan</h2>
      <p>Anda dapat memesan beberapa layanan sekaligus dalam satu kunjungan teknisi. Biaya kunjungan hanya dihitung satu kali.</p></div>
      <button class="close-btn" data-close-modal type="button" aria-label="Tutup">×</button>
    </div>
    <div class="modal-body">
      ${items.length ? items.map((item) => `
        <div class="cart-row">
          <img src="${item.service.image}" alt="${escapeHtml(item.service.name)}" class="${item.service.isLogo ? "cart-logo" : ""}">
          <div class="cart-info">
            <strong>${escapeHtml(item.service.name)}</strong>
            <span>${rupiah(item.service.price)} per layanan</span>
          </div>
          <div class="qty-control">
            <button type="button" data-qty="-1" data-id="${item.service.id}" aria-label="Kurangi">−</button>
            <span>${item.quantity}</span>
            <button type="button" data-qty="1" data-id="${item.service.id}" aria-label="Tambah">+</button>
          </div>
          <strong>${rupiah(item.service.price * item.quantity)}</strong>
          <button type="button" class="btn secondary small" data-remove="${item.service.id}">Hapus</button>
        </div>`).join("") : `<div class="empty-state">Keranjang masih kosong. Tambahkan layanan dari katalog.</div>`}
      ${items.length ? `
      <div class="summary-box">
        <div class="summary-row total"><span>Subtotal layanan</span><span>${rupiah(subtotal)}</span></div>
        <p>Biaya kunjungan dan pilihan pembayaran dihitung pada langkah berikutnya.</p>
      </div>
      <div class="form-actions">
        <button class="btn secondary" data-close-modal type="button">Lanjut Belanja</button>
        <button class="btn" id="checkoutCart" type="button">Checkout (${items.reduce((n, i) => n + i.quantity, 0)} layanan)</button>
      </div>` : ""}
    </div>`);
  document.querySelectorAll("[data-close-modal]").forEach((button) =>
    button.addEventListener("click", closeModal));
  document.querySelectorAll("[data-qty]").forEach((button) =>
    button.addEventListener("click", () => {
      const item = state.cart.find((entry) => entry.serviceId === button.dataset.id);
      if (!item) return;
      item.quantity += Number(button.dataset.qty);
      if (item.quantity <= 0) state.cart = state.cart.filter((entry) => entry.serviceId !== item.serviceId);
      saveCart();
      openCartModal();
    }));
  document.querySelectorAll("[data-remove]").forEach((button) =>
    button.addEventListener("click", () => {
      state.cart = state.cart.filter((entry) => entry.serviceId !== button.dataset.remove);
      saveCart();
      openCartModal();
    }));
  const checkout = $("#checkoutCart");
  if (checkout) checkout.addEventListener("click", () => {
    if (!state.user) { openAuthModal("login"); toast("Silakan masuk sebagai buyer untuk checkout."); return; }
    if (state.user.role !== "buyer") { toast("Pemesanan hanya dapat dibuat oleh akun buyer."); return; }
    openBookingModal(cartDetailed(), true);
  });
}

function renderCategories() {
  $("#categoryNav").innerHTML = CATEGORIES.map((category) => {
    const count = category === "Semua Layanan"
      ? state.services.length
      : state.services.filter((service) => service.category === category).length;
    return `<button type="button" class="side-link ${state.category === category ? "active" : ""}" data-category="${escapeHtml(category)}">
      <span>${escapeHtml(category)}</span><em>${count}</em>
    </button>`;
  }).join("");
}

function renderAuth() {
  const area = $("#authArea");
  if (!state.user) {
    area.innerHTML = `<button class="btn" id="loginButton" type="button">Masuk</button>`;
    $("#loginButton").addEventListener("click", () => openAuthModal("login"));
    return;
  }
  area.innerHTML = `
    <div class="user-chip">
      <span class="avatar">${escapeHtml(state.user.name.charAt(0).toUpperCase())}</span>
      <span>${escapeHtml(state.user.name)}<br><small>${escapeHtml(state.user.role)}</small></span>
      <button class="btn secondary small" id="logoutButton" type="button">Keluar</button>
    </div>`;
  $("#logoutButton").addEventListener("click", logout);
}

function serviceCard(service, index) {
  const customers = service.customers >= 1000
    ? `${(service.customers / 1000).toFixed(1).replace(".", ",")}K`
    : service.customers;
  return `
    <article class="service-card">
      <div class="poster ${service.isLogo ? "logo-poster" : ""}" data-service="${service.id}" role="button" tabindex="0" aria-label="Lihat detail ${escapeHtml(service.name)}">
        <span class="rank">${index + 1}</span>
        <img src="${service.image}" alt="${service.isLogo ? "Logo Windows" : escapeHtml(service.name)}" loading="lazy">
      </div>
      <h3 class="service-name">${escapeHtml(service.name)}</h3>
      <div class="service-price"><small>Mulai</small> ${rupiah(service.price)}</div>
      <div class="rating-bar">
        <span class="code-badge">${escapeHtml(service.code || "SRV")}</span>
        <span class="spacer"></span>
        <span class="star">★</span> ${String(service.rating).replace(".", ",")}
        <span class="heart">♥</span> ${customers}
      </div>
      ${isAdmin() ? `
      <div class="admin-price-edit">
        <label>Harga layanan (Rp)
          <input type="number" min="1000" step="1000" value="${service.price}" id="price-${service.id}">
        </label>
        <button type="button" class="btn small add-cart-btn" data-save-price="${service.id}">Simpan Harga</button>
      </div>` : canBuy()
        ? `<button type="button" class="btn secondary small add-cart-btn" data-add-cart="${service.id}">+ Keranjang</button>`
        : ""}
    </article>`;
}

function renderHome() {
  const services = filteredServices();
  const isAll = state.category === "Semua Layanan";
  $("#viewRoot").innerHTML = `
    ${isAll ? `
    <section class="hero">
      <img src="assets/images/hero-technician.jpg" alt="Teknisi memperbaiki laptop di lokasi pelanggan">
      <div class="hero-content">
        <h1>Servis komputer profesional, langsung di lokasi Anda.</h1>
        <p>Teknisi kami akan datang ke rumah atau kantor Anda sesuai jadwal yang dipilih. Estimasi biaya disampaikan secara transparan sebelum pengerjaan, dan setiap layanan dilindungi garansi resmi.</p>
        <div class="hero-stats">
          <div><strong>${state.services.length}</strong><span>layanan unggulan</span></div>
          <div><strong>4,9/5</strong><span>penilaian pelanggan</span></div>
          <div><strong>30 hari</strong><span>garansi servis</span></div>
        </div>
      </div>
    </section>` : ""}

    <section>
      <div class="section-head">
        <div class="section-title">
          <h2>Explore Services</h2>
          <p>${isAll ? "Layanan dan suku cadang yang siap dipasang di lokasi Anda." : `Layanan kategori ${escapeHtml(state.category)} yang tersedia untuk Anda.`}</p>
        </div>
        ${isAll ? `<button class="view-all" id="viewAllButton" type="button">${state.gridMode ? "Carousel ›" : "View All ›"}</button>` : ""}
      </div>

      ${services.length ? `
      <div class="carousel-wrap">
        ${state.gridMode ? "" : `<button class="arrow left" id="arrowLeft" type="button" aria-label="Geser ke kiri">‹</button>`}
        <div class="poster-row ${state.gridMode ? "grid-mode" : ""}" id="posterRow">
          ${services.map(serviceCard).join("")}
        </div>
        ${state.gridMode ? "" : `<button class="arrow right" id="arrowRight" type="button" aria-label="Geser ke kanan">›</button>`}
      </div>` : `<div class="empty-state">Tidak ada layanan yang sesuai dengan pencarian Anda.</div>`}
      <div class="dotted-line"></div>
    </section>

    <section class="info-grid">
      <article class="info-card"><h3>Teknisi Terverifikasi</h3><p>Setiap teknisi melalui proses verifikasi identitas dan penilaian keterampilan sebelum menerima penugasan.</p></article>
      <article class="info-card"><h3>Biaya Transparan</h3><p>Estimasi biaya layanan dan biaya kunjungan ditampilkan sebelum Anda mengonfirmasi pemesanan.</p></article>
      <article class="info-card"><h3>Garansi Pengerjaan</h3><p>Setiap layanan dilindungi garansi sesuai ketentuan yang tertera pada invoice Anda.</p></article>
    </section>`;

  const viewAll = $("#viewAllButton");
  if (viewAll) viewAll.addEventListener("click", () => { state.gridMode = !state.gridMode; renderHome(); });
  const row = $("#posterRow");
  const left = $("#arrowLeft");
  const right = $("#arrowRight");
  if (left) left.addEventListener("click", () => row.scrollBy({ left: -560, behavior: "smooth" }));
  if (right) right.addEventListener("click", () => row.scrollBy({ left: 560, behavior: "smooth" }));
  document.querySelectorAll("[data-service]").forEach((element) => {
    element.addEventListener("click", () => openServiceModal(element.dataset.service));
  });
  document.querySelectorAll("[data-add-cart]").forEach((button) =>
    button.addEventListener("click", () => addToCart(button.dataset.addCart)));
  document.querySelectorAll("[data-save-price]").forEach((button) =>
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        const price = Number(document.querySelector(`#price-${button.dataset.savePrice}`).value);
        await saveServicePrice(button.dataset.savePrice, price);
        renderHome();
        toast("Harga layanan berhasil diperbarui.");
      } catch (error) {
        toast(error.message);
        button.disabled = false;
      }
    }));
}

function renderProcess() {
  $("#viewRoot").innerHTML = `
    <div class="dashboard-head">
      <h2>Cara Kerja TechKeliling</h2>
      <p>Proses pemesanan dirancang agar Anda mengetahui jadwal, biaya, dan status pengerjaan secara jelas pada setiap tahap.</p>
    </div>
    <section class="steps">
      <article class="step"><i>1</i><strong>Pilih Layanan</strong><p>Pilih layanan atau suku cadang dari katalog sesuai kebutuhan perangkat Anda.</p></article>
      <article class="step"><i>2</i><strong>Tentukan Jadwal</strong><p>Pilih tanggal dan jam kunjungan, lalu lengkapi alamat serta keluhan perangkat.</p></article>
      <article class="step"><i>3</i><strong>Konfirmasi Admin</strong><p>Admin memeriksa pemesanan dan menugaskan teknisi yang jadwalnya tersedia.</p></article>
      <article class="step"><i>4</i><strong>Pengerjaan di Lokasi</strong><p>Teknisi melakukan diagnosa dan pengerjaan. Biaya tambahan hanya dilakukan setelah persetujuan Anda.</p></article>
      <article class="step"><i>5</i><strong>Pembayaran dan Garansi</strong><p>Selesaikan pembayaran, terima invoice, dan berikan penilaian atas layanan yang Anda terima.</p></article>
    </section>
    <section class="guide-box">
      <h3>Cara Kerja Dasbor Buyer</h3>
      <ol>
        <li>Masuk atau daftar, kemudian buat pemesanan dan terima kode booking.</li>
        <li>Pantau status pemesanan dan teknisi yang ditugaskan melalui dasbor.</li>
        <li>Setujui atau tolak pengajuan biaya tambahan apabila ada.</li>
        <li>Bayar pelunasan setelah pengerjaan selesai, unduh invoice, dan beri penilaian.</li>
      </ol>
    </section>
    <section class="guide-box">
      <h3>Cara Kerja Dasbor Admin</h3>
      <ol>
        <li>Periksa statistik dan pemesanan yang menunggu konfirmasi.</li>
        <li>Konfirmasi atau tolak pemesanan yang masuk.</li>
        <li>Tugaskan teknisi yang jadwalnya tidak bentrok.</li>
        <li>Pantau seluruh status pemesanan serta kelola harga dan status aktif layanan.</li>
      </ol>
    </section>`;
}

function renderTracking() {
  $("#viewRoot").innerHTML = `
    <div class="dashboard-head">
      <h2>Lacak Pemesanan</h2>
      <p>Masuk ke akun Anda, kemudian masukkan ID pesanan untuk melihat status pengerjaan terkini.</p>
    </div>
    <form id="trackingForm" class="booking-card">
      <div class="form-grid">
        <label class="field">ID Pesanan
          <input name="code" placeholder="Contoh: ORD-2026-001" required>
        </label>
        <div class="field"><span>&nbsp;</span><button class="btn" type="submit">Lacak Status</button></div>
      </div>
      <p class="error-text" id="trackingError"></p>
      <div id="trackingResult"></div>
    </form>`;
  $("#trackingForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const code = new FormData(event.target).get("code").trim().toUpperCase();
    if (!state.user) { openAuthModal("login"); return; }
    await loadBookings();
    const group = groupOrders(state.bookings).find((items) =>
      orderCodeOf(items) === code || items.some((item) => item.code === code));
    $("#trackingResult").innerHTML = group ? orderCard(group) : "";
    $("#trackingError").textContent = group ? "" : "ID pesanan tidak ditemukan pada akun Anda.";
    bindBookingActions();
  });
}

/* ---------- Dasbor ---------- */
function statusClass(status) {
  if (status === "Selesai") return "done";
  if (["Ditolak", "Dibatalkan"].includes(status)) return "bad";
  return "";
}

function bookingActions(booking) {
  if (!state.user) return "";
  const actions = [];
  if (state.user.role === "buyer") {
    if (["Menunggu Konfirmasi", "Dikonfirmasi", "Teknisi Ditugaskan"].includes(booking.status)) {
      actions.push(`<button class="btn secondary small" data-action="cancel" data-id="${booking.id}">Batalkan</button>`);
    }
    if (booking.status === "Menunggu Persetujuan Biaya") {
      actions.push(`<button class="btn small" data-action="approve-cost" data-id="${booking.id}">Setujui Biaya ${rupiah(booking.additionalCost)}</button>`);
      actions.push(`<button class="btn secondary small" data-action="reject-cost" data-id="${booking.id}">Tolak Biaya</button>`);
    }
    if (booking.status === "Selesai" && booking.remainingAmount > 0) {
      actions.push(`<button class="btn small" data-action="pay" data-id="${booking.id}">Bayar Pelunasan ${rupiah(booking.remainingAmount)}</button>`);
    }
    if (booking.status === "Selesai" && !booking.review) {
      actions.push(`<button class="btn secondary small" data-action="review" data-id="${booking.id}">Beri Penilaian</button>`);
    }
  }
  // Admin bertindak per ID pesanan (konfirmasi dan penugasan teknisi
  // berlaku untuk seluruh layanan dalam pesanan), lihat openOrderModal.
  if (state.user.role === "technician") {
    const next = {
      "Teknisi Ditugaskan": "Dalam Perjalanan",
      "Dalam Perjalanan": "Diagnosa",
      "Diagnosa": "Dikerjakan",
      "Dikerjakan": "Selesai",
    }[booking.status];
    if (next) actions.push(`<button class="btn small" data-action="next-status" data-next="${next}" data-id="${booking.id}">Ubah ke ${next}</button>`);
    if (["Diagnosa", "Dikerjakan"].includes(booking.status)) {
      actions.push(`<button class="btn secondary small" data-action="additional" data-id="${booking.id}">Ajukan Biaya Tambahan</button>`);
    }
  }
  actions.push(`<button class="btn secondary small" data-action="invoice" data-id="${booking.id}">Invoice</button>`);
  return `<div class="booking-actions">${actions.join("")}</div>`;
}

function bookingCard(booking, withActions = true) {
  return `
    <article class="booking-card">
      <div class="booking-top">
        <div>
          <h3>${escapeHtml(booking.serviceName)} <small>(${escapeHtml(booking.code)})</small></h3>
          <p>${escapeHtml(booking.date)} pukul ${escapeHtml(booking.timeSlot)} WIB • ${escapeHtml(booking.address)}<br>
          Perangkat: ${escapeHtml(booking.device)} • Keluhan: ${escapeHtml(booking.complaint)}<br>
          Teknisi: ${escapeHtml(booking.technicianName || "Belum ditugaskan")} •
          Total: <strong>${rupiah(booking.totalAmount)}</strong> •
          Terbayar: ${rupiah(booking.paidAmount)} •
          Sisa: ${rupiah(booking.remainingAmount)}<br>
          Pembayaran: ${booking.paymentOption === "dp"
            ? `DP 30% via QRIS (${rupiah(booking.paidAmount)}), sisa dibayar setelah pengerjaan`
            : "Penuh setelah pengerjaan via QRIS"}</p>
          ${booking.additionalCostStatus === "pending" ? `<p><strong>Pengajuan biaya tambahan:</strong> ${rupiah(booking.additionalCost)} - ${escapeHtml(booking.additionalCostReason || "")}</p>` : ""}
          ${booking.diagnosis ? `<p><strong>Hasil diagnosa:</strong> ${escapeHtml(booking.diagnosis)}</p>` : ""}
        </div>
        <span class="status-badge ${statusClass(booking.status)}">${escapeHtml(booking.status)}</span>
      </div>
      ${cleanHistory(booking.history).length ? `<ul class="timeline">${cleanHistory(booking.history).map((item) =>
        `<li><span><strong>${escapeHtml(item.status)}</strong>${item.note ? ` - ${escapeHtml(item.note)}` : ""}</span></li>`).join("")}</ul>` : ""}
      ${withActions ? bookingActions(booking) : ""}
    </article>`;
}

// Mengelompokkan pemesanan per order (satu checkout). Pemesanan lama yang
// belum memiliki orderId dikelompokkan dari buyer, jadwal, alamat, dan
// waktu pembuatan yang sama agar tetap tampil sebagai satu order.
function groupOrders(bookings) {
  const groups = new Map();
  for (const booking of bookings) {
    const key = booking.orderId ||
      [booking.buyerId, booking.date, booking.timeSlot, booking.address,
       String(booking.createdAt || "").slice(0, 16)].join("|");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(booking);
  }
  return [...groups.values()];
}

// Satu kartu order: satu buyer dengan seluruh layanannya. Status dan
// tindakan (konfirmasi, penugasan teknisi, invoice) tetap per layanan.
function orderCard(group) {
  const first = group[0];
  const total = group.reduce((sum, b) => sum + b.totalAmount, 0);
  const paid = group.reduce((sum, b) => sum + b.paidAmount, 0);
  const remaining = Math.max(0, total - paid);
  const serviceCount = group.reduce((sum, b) => sum + (b.quantity || 1), 0);
  return `
    <article class="booking-card order-card">
      <div class="booking-top">
        <div>
          <h3>${escapeHtml(orderCodeOf(group))} <small>(${escapeHtml(first.buyerName || "Buyer")})</small></h3>
          <p>${escapeHtml(first.date)} pukul ${escapeHtml(first.timeSlot)} WIB • ${escapeHtml(first.address)}<br>
          Perangkat: ${escapeHtml(first.device)} • Keluhan: ${escapeHtml(first.complaint)}<br>
          ${serviceCount} layanan dalam satu kunjungan • Total: <strong>${rupiah(total)}</strong> •
          Terbayar: ${rupiah(paid)} • Sisa: ${rupiah(remaining)}<br>
          Pembayaran: ${first.paymentOption === "dp"
            ? `DP 30% via QRIS (${rupiah(paid)}), sisa dibayar setelah pengerjaan`
            : "Penuh setelah pengerjaan via QRIS"}</p>
        </div>
        <span class="status-badge">${serviceCount} layanan</span>
      </div>
      <div class="order-items">
        ${group.map((booking) => `
        <div class="order-item">
          <div class="order-item-head">
            <strong>${escapeHtml(booking.serviceName)}${booking.quantity > 1 ? ` × ${booking.quantity}` : ""}</strong>
            <span>${escapeHtml(booking.code)} • ${rupiah(booking.totalAmount)} • Teknisi: ${escapeHtml(booking.technicianName || "Belum ditugaskan")}</span>
            <span class="status-badge ${statusClass(booking.status)}">${escapeHtml(booking.status)}</span>
          </div>
          ${booking.additionalCostStatus === "pending" ? `<p><strong>Pengajuan biaya tambahan:</strong> ${rupiah(booking.additionalCost)} - ${escapeHtml(booking.additionalCostReason || "")}</p>` : ""}
          ${booking.diagnosis ? `<p><strong>Hasil diagnosa:</strong> ${escapeHtml(booking.diagnosis)}</p>` : ""}
          ${cleanHistory(booking.history).length ? `<ul class="timeline">${cleanHistory(booking.history).map((item) =>
            `<li><span><strong>${escapeHtml(item.status)}</strong>${item.note ? ` - ${escapeHtml(item.note)}` : ""}</span></li>`).join("")}</ul>` : ""}
          ${bookingActions(booking)}
        </div>`).join("")}
      </div>
    </article>`;
}

function orderCodeOf(group) {
  return group[0].orderCode || group[0].code;
}
function orderTotals(group) {
  const total = group.reduce((sum, b) => sum + b.totalAmount, 0);
  const paid = group.reduce((sum, b) => sum + b.paidAmount, 0);
  return {
    total, paid, remaining: Math.max(0, total - paid),
    serviceCount: group.reduce((sum, b) => sum + (b.quantity || 1), 0),
  };
}
function orderStatusLabel(group) {
  const statuses = [...new Set(group.map((b) => b.status))];
  return statuses.length === 1 ? statuses[0] : `${statuses.length} status berbeda`;
}

// Baris ringkas satu ID pesanan di dasbor. Detail lengkap baru tampil
// setelah baris ini diklik, agar daftar pesanan tetap rapi.
function orderRow(group, index) {
  const first = group[0];
  const { total, serviceCount } = orderTotals(group);
  const technicianName = group.find((b) => b.technicianName)?.technicianName;
  return `
    <button type="button" class="order-row" data-order-index="${index}">
      <span class="order-row-main">
        <strong>${escapeHtml(orderCodeOf(group))}</strong>
        <span>${escapeHtml(first.buyerName || "Buyer")} • ${escapeHtml(first.date)} pukul ${escapeHtml(first.timeSlot)} WIB</span>
      </span>
      <span class="order-row-meta">${serviceCount} layanan${technicianName ? ` • Teknisi: ${escapeHtml(technicianName)}` : ""}</span>
      <span class="order-row-total">${rupiah(total)}</span>
      <span class="status-badge ${statusClass(orderStatusLabel(group))}">${escapeHtml(orderStatusLabel(group))}</span>
      <span class="order-row-arrow">Lihat Detail ›</span>
    </button>`;
}

// Tindakan admin untuk satu ID pesanan: berlaku ke seluruh layanannya.
async function orderAction(action, group, payload = {}) {
  const eligible = group.filter((booking) =>
    action === "assign"
      ? ["Dikonfirmasi", "Teknisi Ditugaskan"].includes(booking.status)
      : booking.status === "Menunggu Konfirmasi");
  if (!eligible.length) throw new Error("Tidak ada layanan yang dapat diproses pada pesanan ini.");
  if (action === "assign" && eligible.every((b) => b.technicianId === payload.technicianId)) {
    throw new Error("Teknisi tersebut sudah ditugaskan pada pesanan ini.");
  }
  for (const booking of eligible) {
    if (action === "assign" && booking.technicianId === payload.technicianId) continue;
    await bookingAction(action, booking, payload);
  }
}

function openOrderModal(group) {
  const first = group[0];
  const waiting = group.some((b) => b.status === "Menunggu Konfirmasi");
  const assignable = group.some((b) => ["Dikonfirmasi", "Teknisi Ditugaskan"].includes(b.status));
  const currentTechnicianId = group.find((b) => b.technicianId)?.technicianId || state.technicians[0]?.id;
  const allAssignedToCurrent = assignable &&
    group.filter((b) => ["Dikonfirmasi", "Teknisi Ditugaskan"].includes(b.status))
      .every((b) => b.technicianId === currentTechnicianId);
  openModal(`
    <div class="modal-head">
      <div><h2>Pesanan ${escapeHtml(orderCodeOf(group))}</h2>
      <p>${escapeHtml(first.buyerName || "Buyer")} • ${escapeHtml(first.date)} pukul ${escapeHtml(first.timeSlot)} WIB • ${escapeHtml(first.address)}</p></div>
      <button class="close-btn" data-close-modal type="button" aria-label="Tutup">×</button>
    </div>
    <div class="modal-body">
      ${isAdmin() && (waiting || assignable) ? `
      <div class="order-admin-actions">
        ${waiting ? `
          <button class="btn" id="orderConfirm" type="button">Konfirmasi Pesanan</button>
          <button class="btn secondary" id="orderReject" type="button">Tolak Pesanan</button>` : ""}
        ${assignable ? `
          <select id="orderTechnician">${state.technicians.map((tech) =>
            `<option value="${tech.id}" ${currentTechnicianId === tech.id ? "selected" : ""}>${escapeHtml(tech.name)}</option>`).join("")}</select>
          <button class="btn" id="orderAssign" type="button" ${allAssignedToCurrent ? "disabled" : ""}>${allAssignedToCurrent ? "Ganti Teknisi" : "Tugaskan Teknisi"}</button>
          <span class="order-admin-note">Satu teknisi menangani seluruh layanan dalam pesanan ini.</span>` : ""}
      </div>` : ""}
      ${orderCard(group)}
    </div>`);
  document.querySelectorAll("[data-close-modal]").forEach((button) =>
    button.addEventListener("click", closeModal));
  bindBookingActions();
  const refresh = async (message) => {
    await loadBookings();
    const fresh = groupOrders(state.bookings).find((items) =>
      items.some((item) => item.id === first.id));
    if (state.view === "dashboard") renderDashboard();
    if (fresh) openOrderModal(fresh);
    toast(message);
  };
  const wire = (selector, action, message, getPayload) => {
    const button = $(selector);
    if (!button) return;
    button.addEventListener("click", async () => {
      if (button.disabled) return;
      button.disabled = true;
      try {
        await orderAction(action, group, getPayload ? getPayload() : {});
        await refresh(message);
      } catch (error) {
        toast(error.message);
        button.disabled = false;
      }
    });
  };
  wire("#orderConfirm", "confirm", "Pesanan dikonfirmasi.");
  wire("#orderReject", "reject", "Pesanan ditolak.");
  wire("#orderAssign", "assign", "Teknisi ditugaskan untuk seluruh layanan dalam pesanan ini.",
    () => ({ technicianId: $("#orderTechnician").value }));
  const technicianSelect = $("#orderTechnician");
  const assignButton = $("#orderAssign");
  if (technicianSelect && assignButton) {
    technicianSelect.addEventListener("change", () => {
      assignButton.disabled = technicianSelect.value === currentTechnicianId && allAssignedToCurrent;
    });
  }
}

async function renderDashboard() {
  if (!state.user) {
    $("#viewRoot").innerHTML = `
      <div class="empty-state">
        <h2>Silakan masuk terlebih dahulu</h2>
        <p>Dasbor tersedia untuk buyer, admin, dan teknisi sesuai peran akun Anda.</p>
        <button class="btn" id="dashboardLogin" type="button">Masuk</button>
      </div>`;
    $("#dashboardLogin").addEventListener("click", () => openAuthModal("login"));
    return;
  }
  await loadBookings();
  const bookings = state.bookings;
  const orders = groupOrders(bookings);
  const revenue = bookings.reduce((sum, booking) => sum + booking.paidAmount, 0);
  const active = bookings.filter((b) => !["Selesai", "Dibatalkan", "Ditolak"].includes(b.status)).length;
  const guides = {
    buyer: ["Buat pemesanan dari katalog layanan.", "Pantau status dan teknisi yang ditugaskan.", "Setujui atau tolak biaya tambahan apabila diajukan.", "Bayar pelunasan, unduh invoice, dan beri penilaian setelah selesai."],
    admin: ["Periksa pemesanan yang menunggu konfirmasi.", "Konfirmasi atau tolak pemesanan yang masuk.", "Tugaskan teknisi yang jadwalnya tidak bentrok.", "Ubah harga langsung dari kartu layanan di katalog."],
    technician: ["Lihat tugas yang ditugaskan kepada Anda.", "Perbarui status pengerjaan secara berurutan.", "Catat hasil diagnosa pada perangkat pelanggan.", "Ajukan biaya tambahan hanya dengan alasan yang jelas."],
  };
  const titles = { buyer: "Dasbor Buyer", admin: "Dasbor Admin", technician: "Dasbor Teknisi" };

  $("#viewRoot").innerHTML = `
    <div class="dashboard-head">
      <h2>${titles[state.user.role]}</h2>
      <p>Selamat datang, ${escapeHtml(state.user.name)}. Berikut ringkasan aktivitas Anda di TechKeliling.</p>
    </div>
    <section class="stats-grid">
      <div class="stat-card"><span>${state.user.role === "technician" ? "Total Tugas" : "Total Pesanan"}</span><strong>${state.user.role === "technician" ? bookings.length : orders.length}</strong></div>
      <div class="stat-card"><span>Pemesanan Aktif</span><strong>${active}</strong></div>
      <div class="stat-card"><span>Selesai</span><strong>${bookings.filter((b) => b.status === "Selesai").length}</strong></div>
      <div class="stat-card"><span>${state.user.role === "admin" ? "Pendapatan Terbayar" : "Total Terbayar"}</span><strong>${rupiah(revenue)}</strong></div>
    </section>
    <section class="guide-box">
      <h3>Cara Menggunakan Dasbor Ini</h3>
      <ol>${guides[state.user.role].map((item) => `<li>${item}</li>`).join("")}</ol>
    </section>
    <h3>Daftar Pesanan</h3>
    <section class="booking-list">
      ${bookings.length
        ? (state.user.role === "technician"
            ? bookings.map((booking) => bookingCard(booking)).join("")
            : orders.map(orderRow).join(""))
        : `<div class="empty-state">Belum ada pesanan pada akun ini.</div>`}
    </section>`;
  document.querySelectorAll("[data-order-index]").forEach((row) =>
    row.addEventListener("click", () => openOrderModal(orders[Number(row.dataset.orderIndex)])));
  bindBookingActions();
}

function bindBookingActions() {
  document.querySelectorAll('select[id^="tech-"]').forEach((select) => {
    const bookingId = select.id.slice(5);
    const booking = state.bookings.find((item) => item.id === bookingId);
    const button = document.querySelector(`[data-action="assign"][data-id="${bookingId}"]`);
    if (!booking || !button) return;
    select.addEventListener("change", () => {
      button.disabled = select.value === booking.technicianId;
    });
  });
  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", async () => {
      if (button.disabled) return;
      button.disabled = true; // cegah klik ganda / spam tindakan yang sama
      const booking = state.bookings.find((item) => item.id === button.dataset.id);
      try {
        if (button.dataset.action === "save-price") {
          const price = Number(document.querySelector(`#price-${button.dataset.id}`).value);
          if (state.mode === "api") {
            await api(`/admin/services/${button.dataset.id}`, { method: "PATCH", body: { price } });
          } else {
            localDb.services.find((service) => service.id === button.dataset.id).price = price;
            saveLocalDb();
          }
          await loadCatalog();
          toast("Harga layanan berhasil diperbarui.");
          return renderDashboard();
        }
        if (!booking) return;
        const action = button.dataset.action;
        if (action === "invoice") return openInvoice(booking);
        if (action === "assign") {
          await bookingAction("assign", booking, { technicianId: document.querySelector(`#tech-${booking.id}`).value });
        } else if (action === "approve-cost") {
          await bookingAction("decision", booking, { approved: true });
        } else if (action === "reject-cost") {
          await bookingAction("decision", booking, { approved: false });
        } else if (action === "next-status") {
          const diagnosis = button.dataset.next === "Dikerjakan"
            ? window.prompt("Tuliskan hasil diagnosa perangkat:", booking.diagnosis || "") || ""
            : booking.diagnosis;
          await bookingAction("status", booking, { status: button.dataset.next, diagnosis });
        } else if (action === "additional") {
          const amount = Number(window.prompt("Nominal biaya tambahan (Rp):", "100000"));
          const reason = window.prompt("Alasan biaya tambahan:");
          if (!amount || !reason) return;
          await bookingAction("additional", booking, { amount, reason });
        } else if (action === "review") {
          const rating = Number(window.prompt("Berikan penilaian 1 sampai 5:", "5"));
          const comment = window.prompt("Tuliskan ulasan Anda:", "Pengerjaan rapi dan tepat waktu.") || "";
          await bookingAction("review", booking, { rating, comment });
        } else {
          await bookingAction(action, booking);
        }
        toast("Perubahan berhasil disimpan.");
        if (state.view === "dashboard") renderDashboard();
        if (state.view === "tracking") renderTracking();
      } catch (error) {
        toast(error.message);
        button.disabled = false;
      }
    });
  });
}

/* ---------- Modal ---------- */
function openModal(html) {
  $("#modalRoot").innerHTML = `<div class="modal-backdrop" id="modalBackdrop"><section class="modal">${html}</section></div>`;
  $("#modalBackdrop").addEventListener("click", (event) => {
    if (event.target.id === "modalBackdrop") closeModal();
  });
  document.querySelectorAll("[data-close-modal]").forEach((button) =>
    button.addEventListener("click", closeModal));
}
function closeModal() { $("#modalRoot").innerHTML = ""; }

function openAuthModal(mode = "login") {
  const isLogin = mode === "login";
  openModal(`
    <div class="modal-head">
      <div><h2>${isLogin ? "Masuk ke TechKeliling" : "Daftar Akun Buyer"}</h2>
      <p>${isLogin ? "Masuk untuk memesan layanan dan memantau status pengerjaan Anda." : "Buat akun buyer untuk mulai memesan layanan servis komputer keliling."}</p></div>
      <button class="close-btn" data-close-modal type="button" aria-label="Tutup">×</button>
    </div>
    <div class="modal-body">
      <form id="authForm" class="form-grid">
        ${isLogin ? "" : `<label class="field">Nama Lengkap<input name="name" required></label>
        <label class="field">Nomor Telepon<input name="phone" required></label>`}
        <label class="field ${isLogin ? "full" : ""}">Email<input name="email" type="email" required></label>
        <label class="field ${isLogin ? "full" : ""}">Kata Sandi<input name="password" type="password" minlength="6" required></label>
        <p class="error-text full" id="authError"></p>
        <div class="form-actions full">
          <button class="btn secondary" type="button" id="switchAuth">${isLogin ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}</button>
          <button class="btn" type="submit">${isLogin ? "Masuk" : "Daftar"}</button>
        </div>
      </form>
    </div>`);
  $("#switchAuth").addEventListener("click", () => openAuthModal(isLogin ? "register" : "login"));
  $("#authForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.target));
    try {
      if (isLogin) await login(form.email.trim().toLowerCase(), form.password);
      else await register(form.name, form.email.trim().toLowerCase(), form.phone, form.password);
      closeModal();
      renderAll();
      toast(`Selamat datang, ${state.user.name}.`);
    } catch (error) {
      $("#authError").textContent = error.message;
    }
  });
}

function openServiceModal(serviceId) {
  const service = state.services.find((item) => item.id === serviceId);
  if (!service) return;
  openModal(`
    <div class="modal-head">
      <div><h2>${escapeHtml(service.name)}</h2><p>${escapeHtml(service.description)}</p></div>
      <button class="close-btn" data-close-modal type="button" aria-label="Tutup">×</button>
    </div>
    <div class="modal-body">
      <div class="detail-image ${service.isLogo ? "logo-detail" : ""}">
        <img src="${service.image}" alt="${service.isLogo ? "Logo Windows" : escapeHtml(service.name)}">
      </div>
      <div class="meta-row">
        <span class="meta-chip">Kategori: ${escapeHtml(service.category)}</span>
        <span class="meta-chip">Estimasi: ${service.durationMinutes} menit</span>
        <span class="meta-chip">Garansi: ${service.warrantyDays} hari</span>
        <span class="meta-chip">Penilaian: ${String(service.rating).replace(".", ",")}/5</span>
      </div>
      <h3>Cakupan Layanan</h3>
      <ul>${(service.includes || []).map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>
      <div class="summary-box">
        <div class="summary-row total"><span>Harga mulai</span><span>${rupiah(service.price)}</span></div>
        <p>Biaya kunjungan dihitung berdasarkan zona lokasi Anda dan ditampilkan secara transparan sebelum pemesanan dikonfirmasi.</p>
      </div>
      ${isAdmin() ? `
      <div class="admin-price-edit detail">
        <label>Harga layanan (Rp)
          <input type="number" min="1000" step="1000" value="${service.price}" id="detailPrice">
        </label>
        <button class="btn" id="savePriceDetail" type="button">Simpan Harga</button>
      </div>` : ""}
      <div class="form-actions">
        <button class="btn secondary" data-close-modal type="button">Kembali</button>
        ${canBuy() ? `
        <button class="btn secondary" id="addCartDetail" type="button">+ Keranjang</button>
        <button class="btn" id="bookNow" type="button">Pesan Layanan Ini</button>` : ""}
      </div>
    </div>`);
  document.querySelectorAll("[data-close-modal]").forEach((button) =>
    button.addEventListener("click", closeModal));
  const savePriceButton = $("#savePriceDetail");
  if (savePriceButton) savePriceButton.addEventListener("click", async () => {
    savePriceButton.disabled = true;
    try {
      await saveServicePrice(service.id, Number($("#detailPrice").value));
      closeModal();
      renderAll();
      toast("Harga layanan berhasil diperbarui.");
    } catch (error) {
      toast(error.message);
      savePriceButton.disabled = false;
    }
  });
  const addCartButton = $("#addCartDetail");
  if (addCartButton) addCartButton.addEventListener("click", () => addToCart(service.id));
  const bookButton = $("#bookNow");
  if (bookButton) bookButton.addEventListener("click", () => {
    if (!state.user) { openAuthModal("login"); toast("Silakan masuk sebagai buyer untuk membuat pemesanan."); return; }
    if (state.user.role !== "buyer") { toast("Pemesanan hanya dapat dibuat oleh akun buyer."); return; }
    openBookingModal([{ service, quantity: 1 }]);
  });
}

function openBookingModal(items, fromCart = false) {
  // Tanggal dihitung ulang saat form dibuka (live update mengikuti hari ini).
  // Apabila seluruh jam hari ini sudah lewat, tanggal awal bergeser ke besok.
  const today = todayLocal();
  const defaultDate = availableSlots(today).length ? today : todayLocal(1);
  state.selectedSlot = availableSlots(defaultDate)[0] || "09.00";
  const title = items.length === 1
    ? `Pemesanan ${escapeHtml(items[0].service.name)}`
    : `Pemesanan ${items.reduce((n, i) => n + i.quantity, 0)} Layanan`;
  openModal(`
    <div class="modal-head">
      <div><h2>${title}</h2>
      <p>Lengkapi jadwal dan data perangkat Anda. Admin akan memeriksa pemesanan dan menugaskan teknisi yang tersedia.</p></div>
      <button class="close-btn" data-close-modal type="button" aria-label="Tutup">×</button>
    </div>
    <div class="modal-body">
      <form id="bookingForm" class="form-grid">
        <label class="field">Tanggal Kunjungan<input name="date" id="dateInput" type="date" value="${defaultDate}" min="${today}" required></label>
        <label class="field">Zona Lokasi
          <select name="zone" id="zoneSelect">
            ${Object.entries(ZONES).map(([key, zone]) => `<option value="${key}">${zone.label} - ${rupiah(zone.visitFee)}</option>`).join("")}
          </select>
        </label>
        <div class="field full">Jam Kunjungan
          <div class="slot-row" id="slotRow"></div>
        </div>
        <label class="field full">Alamat Lengkap<textarea name="address" rows="2" required placeholder="Jalan, nomor rumah, kecamatan, kota"></textarea></label>
        <label class="field full">Perangkat<input name="device" required placeholder="Contoh: Laptop ASUS VivoBook 14"></label>
        <label class="field full">Keluhan Perangkat<textarea name="complaint" rows="3" required placeholder="Jelaskan kendala yang dialami perangkat Anda"></textarea></label>
        <label class="field full">Pilihan Pembayaran
          <select name="paymentOption" id="paymentSelect">
            <option value="dp">Uang muka (DP) 30% via QRIS, pelunasan setelah pengerjaan</option>
            <option value="pay_later">Pembayaran penuh setelah pengerjaan via QRIS</option>
          </select>
        </label>
        <div class="summary-box full" id="bookingSummary"></div>
        <p class="error-text full" id="bookingError"></p>
        <div class="form-actions full">
          <button class="btn secondary" data-close-modal type="button">Batal</button>
          <button class="btn" type="submit">Buat Pemesanan</button>
        </div>
      </form>
    </div>`);
  document.querySelectorAll("[data-close-modal]").forEach((button) =>
    button.addEventListener("click", closeModal));

  const renderSlots = () => {
    const dateValue = $("#dateInput").value;
    const available = availableSlots(dateValue);
    if (!available.includes(state.selectedSlot)) state.selectedSlot = available[0] || null;
    $("#slotRow").innerHTML = TIME_SLOTS.map((slot) => {
      const disabled = !available.includes(slot);
      return `<button type="button" class="slot-btn ${slot === state.selectedSlot ? "selected" : ""}"
        data-slot="${slot}" ${disabled ? "disabled" : ""}>${slot} WIB${disabled ? " (lewat)" : ""}</button>`;
    }).join("") + (available.length ? "" :
      `<p class="error-text">Seluruh jam kunjungan hari ini sudah lewat, silakan pilih tanggal berikutnya.</p>`);
    document.querySelectorAll("[data-slot]").forEach((button) => {
      button.addEventListener("click", () => {
        state.selectedSlot = button.dataset.slot;
        renderSlots();
      });
    });
  };

  const updateSummary = () => {
    const visitFee = ZONES[$("#zoneSelect").value].visitFee;
    const servicesTotal = items.reduce((sum, item) => sum + item.service.price * item.quantity, 0);
    const total = servicesTotal + visitFee;
    const isDp = $("#paymentSelect").value === "dp";
    const dpAmount = Math.round(total * 0.3);
    $("#bookingSummary").innerHTML = `
      ${items.map((item) => `<div class="summary-row"><span>${escapeHtml(item.service.name)}${item.quantity > 1 ? ` × ${item.quantity}` : ""}</span><span>${rupiah(item.service.price * item.quantity)}</span></div>`).join("")}
      <div class="summary-row"><span>Biaya kunjungan (satu kali kunjungan)</span><span>${rupiah(visitFee)}</span></div>
      <div class="summary-row total"><span>Total estimasi</span><span>${rupiah(total)}</span></div>
      ${isDp ? `
      <div class="summary-row dp-row"><span>Dibayar sekarang — DP 30% via QRIS</span><span>${rupiah(dpAmount)}</span></div>
      <div class="summary-row"><span>Sisa dibayar setelah pengerjaan</span><span>${rupiah(total - dpAmount)}</span></div>`
      : `<div class="summary-row dp-row"><span>Dibayar setelah pengerjaan via QRIS</span><span>${rupiah(total)}</span></div>`}`;
  };
  renderSlots();
  updateSummary();
  $("#zoneSelect").addEventListener("change", updateSummary);
  $("#paymentSelect").addEventListener("change", updateSummary);
  $("#dateInput").addEventListener("change", (event) => {
    // Live update: batas minimal selalu tanggal hari ini saat form digunakan.
    event.target.min = todayLocal();
    if (event.target.value < todayLocal()) {
      event.target.value = todayLocal();
      toast("Tanggal kunjungan tidak boleh sebelum hari ini.");
    }
    renderSlots();
  });
  $("#bookingForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.target));
    if (!state.selectedSlot) {
      $("#bookingError").textContent = "Silakan pilih tanggal dan jam kunjungan yang masih tersedia.";
      return;
    }
    try {
      // Satu checkout = satu ID pesanan, walaupun berisi beberapa layanan.
      form.orderId = crypto.randomUUID();
      if (state.mode === "local") {
        localDb.orderCounter = (localDb.orderCounter || 0) + 1;
        form.orderCode = `ORD-${new Date().getFullYear()}-${String(localDb.orderCounter).padStart(3, "0")}`;
        saveLocalDb();
      }
      let bookings;
      if (state.mode === "api") {
        // Satu permintaan checkout keranjang ke backend. Server menghitung
        // harga dan membebankan biaya kunjungan satu kali untuk seluruh
        // layanan, sama seperti ringkasan yang dilihat buyer.
        const data = await api("/bookings/cart", {
          method: "POST",
          body: {
            items: items.map((item) => ({ serviceId: item.service.id, quantity: item.quantity })),
            ...form,
            timeSlot: state.selectedSlot,
          },
        });
        bookings = data.bookings;
      } else {
        bookings = [];
        for (let index = 0; index < items.length; index += 1) {
          const item = items[index];
          // Mode lokal: biaya kunjungan hanya dibebankan satu kali,
          // pada pemesanan pertama.
          const visitFeeOverride = index === 0 ? ZONES[form.zone].visitFee : 0;
          bookings.push(await createBooking(item.service, {
            ...form, timeSlot: state.selectedSlot, quantity: item.quantity, visitFeeOverride,
          }));
        }
      }
      if (fromCart) { state.cart = []; saveCart(); }
      await loadBookings();
      if (form.paymentOption === "dp") {
        const dpTotal = bookings.reduce((sum, booking) => sum + booking.paidAmount, 0);
        openQrisModal(bookings, dpTotal);
      } else {
        closeModal();
        state.view = "dashboard";
        renderAll();
        toast(`Pesanan ${bookings[0].orderCode || bookings[0].code} berhasil dibuat dan menunggu konfirmasi admin.`);
      }
    } catch (error) {
      $("#bookingError").textContent = error.message;
    }
  });
}

// Halaman pembayaran QRIS setelah pemesanan dengan DP 30% dibuat.
function openQrisModal(bookings, dpTotal) {
  openModal(`
    <div class="modal-head">
      <div><h2>Pembayaran DP via QRIS</h2>
      <p>Pemesanan Anda berhasil dibuat. Selesaikan pembayaran uang muka agar admin dapat mengonfirmasi jadwal kunjungan.</p></div>
      <button class="close-btn" data-close-modal type="button" aria-label="Tutup">×</button>
    </div>
    <div class="modal-body qris-body">
      <div class="qris-card">
        <strong class="qris-brand">QRIS</strong>
        <span>TechKeliling</span>
        <img src="assets/images/qris-demo.png" alt="Kode QRIS pembayaran TechKeliling">
        <span class="qris-amount">${rupiah(dpTotal)}</span>
        <span>DP 30% untuk pesanan ${escapeHtml(bookings[0].orderCode || bookings[0].code)}</span>
      </div>
      <p>Pindai kode QRIS di atas menggunakan aplikasi perbankan atau dompet digital Anda, lalu masukkan nominal sebesar <strong>${rupiah(dpTotal)}</strong>. Sisa pembayaran dilunasi setelah pengerjaan selesai.</p>
      <div class="form-actions">
        <button class="btn secondary" id="qrisLater" type="button">Bayar Nanti</button>
        <button class="btn" id="qrisPaid" type="button">Saya Sudah Bayar</button>
      </div>
    </div>`);
  const finish = (message) => {
    closeModal();
    state.view = "dashboard";
    renderAll();
    toast(message);
  };
  document.querySelectorAll("[data-close-modal]").forEach((button) =>
    button.addEventListener("click", () => finish("Pemesanan menunggu konfirmasi admin.")));
  $("#qrisLater").addEventListener("click", () =>
    finish("Pemesanan dibuat. Selesaikan DP 30% via QRIS agar jadwal dapat dikonfirmasi admin."));
  $("#qrisPaid").addEventListener("click", () =>
    finish(`Pembayaran DP ${rupiah(dpTotal)} via QRIS tercatat. Pemesanan menunggu konfirmasi admin.`));
}

function openInvoice(booking) {
  const service = state.services.find((item) => item.id === booking.serviceId);
  const warrantyUntil = new Date(Date.now() + (service?.warrantyDays || 30) * 86400000)
    .toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  openModal(`
    <div class="modal-head">
      <div><h2>Invoice ${escapeHtml(booking.code)}</h2><p>TechKeliling - Layanan Servis Komputer Keliling</p></div>
      <button class="close-btn" data-close-modal type="button" aria-label="Tutup">×</button>
    </div>
    <div class="modal-body">
      <p><strong>Layanan:</strong> ${escapeHtml(booking.serviceName)}<br>
      <strong>Jadwal:</strong> ${escapeHtml(booking.date)} pukul ${escapeHtml(booking.timeSlot)} WIB<br>
      <strong>Teknisi:</strong> ${escapeHtml(booking.technicianName || "Belum ditugaskan")}<br>
      <strong>Garansi berlaku hingga:</strong> ${warrantyUntil}</p>
      <div class="summary-box">
        <div class="summary-row"><span>Biaya layanan</span><span>${rupiah(booking.servicePrice)}</span></div>
        <div class="summary-row"><span>Biaya kunjungan</span><span>${rupiah(booking.visitFee)}</span></div>
        <div class="summary-row"><span>Biaya tambahan disetujui</span><span>${rupiah(booking.additionalCostStatus === "approved" ? booking.additionalCost : 0)}</span></div>
        <div class="summary-row total"><span>Total</span><span>${rupiah(booking.totalAmount)}</span></div>
        <div class="summary-row"><span>Sudah dibayar</span><span>${rupiah(booking.paidAmount)}</span></div>
        <div class="summary-row"><span>Sisa pembayaran</span><span>${rupiah(booking.remainingAmount)}</span></div>
      </div>
      <div class="form-actions">
        <button class="btn secondary" data-close-modal type="button">Tutup</button>
        <button class="btn" type="button" onclick="window.print()">Cetak / Simpan PDF</button>
      </div>
    </div>`);
  document.querySelectorAll("[data-close-modal]").forEach((button) =>
    button.addEventListener("click", closeModal));
}

/* ---------- Inisialisasi ---------- */
function renderAll() {
  renderCartButton();
  renderCategories();
  renderAuth();
  if (state.view === "home") renderHome();
  if (state.view === "dashboard") renderDashboard();
  if (state.view === "tracking") renderTracking();
  if (state.view === "process") renderProcess();
}

async function init() {
  state.mode = (await detectBackend()) ? "api" : "local";
  $("#modeInfo").textContent = state.mode === "api"
    ? "Terhubung ke backend di localhost:3000."
    : "Mode lokal: backend tidak terdeteksi, data demonstrasi disimpan di peramban.";

  const savedSession = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
  if (savedSession && savedSession.mode === state.mode) {
    state.user = savedSession.user;
    state.token = savedSession.token;
  }

  await loadCatalog();
  await loadBookings();
  renderAll();

  $("#categoryNav").addEventListener("click", (event) => {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    state.category = button.dataset.category;
    state.view = "home";
    state.gridMode = false;
    renderAll();
  });
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => { state.view = button.dataset.view; renderAll(); });
  });
  $("#brandButton").addEventListener("click", () => {
    state.category = "Semua Layanan";
    state.view = "home";
    renderAll();
  });
  renderCartButton();
  $("#cartButton").addEventListener("click", openCartModal);
  $("#searchInput").addEventListener("input", (event) => {
    state.search = event.target.value.trim().toLowerCase();
    state.view = "home";
    renderHome();
  });
}

init().catch((error) => {
  console.error(error);
  toast("Terjadi kesalahan saat memuat website.");
});
