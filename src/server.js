import http from "node:http";
import crypto from "node:crypto";
import { db, persist } from "./db.js";
import { TIME_SLOTS, ZONES } from "./seed.js";
import { createToken, hashPassword, publicUser, verifyPassword, verifyToken } from "./auth.js";

const PORT = Number(process.env.PORT || 3000);

const STATUS = {
  WAITING: "Menunggu Konfirmasi",
  CONFIRMED: "Dikonfirmasi",
  ASSIGNED: "Teknisi Ditugaskan",
  ON_THE_WAY: "Dalam Perjalanan",
  DIAGNOSIS: "Diagnosa",
  WAITING_APPROVAL: "Menunggu Persetujuan Biaya",
  IN_PROGRESS: "Dikerjakan",
  DONE: "Selesai",
  REJECTED: "Ditolak",
  CANCELLED: "Dibatalkan",
};

const TECHNICIAN_FLOW = {
  [STATUS.ASSIGNED]: [STATUS.ON_THE_WAY],
  [STATUS.ON_THE_WAY]: [STATUS.DIAGNOSIS],
  [STATUS.DIAGNOSIS]: [STATUS.IN_PROGRESS],
  [STATUS.IN_PROGRESS]: [STATUS.DONE],
};

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function send(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  });
  res.end(payload);
  return true;
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new ApiError(400, "Body permintaan harus berupa JSON yang valid.");
  }
}

function requireFields(body, fields) {
  for (const field of fields) {
    if (body[field] === undefined || body[field] === null || String(body[field]).trim() === "") {
      throw new ApiError(400, `Kolom ${field} wajib diisi.`);
    }
  }
}

function currentUser(req) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const payload = verifyToken(token);
  if (!payload) return null;
  return db.users.find((user) => user.id === payload.sub) || null;
}

function requireRole(req, roles) {
  const user = currentUser(req);
  if (!user) throw new ApiError(401, "Silakan masuk terlebih dahulu.");
  if (!roles.includes(user.role)) throw new ApiError(403, "Anda tidak memiliki akses untuk tindakan ini.");
  return user;
}

function findBooking(idOrCode) {
  const booking = db.bookings.find((item) => item.id === idOrCode || item.code === idOrCode);
  if (!booking) throw new ApiError(404, "Pemesanan tidak ditemukan.");
  return booking;
}

function canAccessBooking(user, booking) {
  if (user.role === "admin") return true;
  if (user.role === "buyer") return booking.buyerId === user.id;
  if (user.role === "technician") return booking.technicianId === user.technicianId;
  return false;
}

function bookingView(booking) {
  const service = db.services.find((item) => item.id === booking.serviceId);
  const technician = db.technicians.find((item) => item.id === booking.technicianId);
  const buyer = db.users.find((item) => item.id === booking.buyerId);
  return {
    ...booking,
    serviceName: service?.name || null,
    technicianName: technician?.name || null,
    buyerName: buyer?.name || null,
    remainingAmount: Math.max(0, booking.totalAmount - booking.paidAmount),
    history: db.statusHistory.filter((item) => item.bookingId === booking.id),
    review: db.reviews.find((item) => item.bookingId === booking.id) || null,
  };
}

function recordStatus(booking, status, actor, note = "") {
  booking.status = status;
  booking.updatedAt = new Date().toISOString();
  db.statusHistory.push({
    id: crypto.randomUUID(),
    bookingId: booking.id,
    status,
    actorId: actor?.id || null,
    actorRole: actor?.role || "system",
    note,
    createdAt: booking.updatedAt,
  });
}

// Harga selalu dihitung server dari data layanan, bukan diterima dari
// frontend. quantity dipakai untuk keranjang, sedangkan visitFee hanya
// dibebankan satu kali dalam satu checkout (lihat createCartBookings).
function calculatePrice(service, zoneKey, quantity = 1, chargeVisitFee = true) {
  const zone = ZONES[zoneKey];
  if (!zone) throw new ApiError(400, "Zona lokasi tidak valid.");
  const servicePrice = service.price * quantity;
  const visitFee = chargeVisitFee ? zone.visitFee : 0;
  return { servicePrice, visitFee, discount: 0, totalAmount: servicePrice + visitFee };
}

// Tanggal dan jam sekarang menurut zona waktu Asia/Jakarta (WIB), agar
// validasi jadwal di server sama dengan yang dilihat buyer di frontend.
function jakartaNow() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const value = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return {
    date: `${value.year}-${value.month}-${value.day}`,
    minutes: Number(value.hour) * 60 + Number(value.minute),
  };
}

function validateSchedule(date, timeSlot) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new ApiError(400, "Tanggal harus berformat YYYY-MM-DD.");
  }
  if (!TIME_SLOTS.includes(timeSlot)) throw new ApiError(400, "Jam kunjungan tidak valid.");
  const now = jakartaNow();
  if (date < now.date) {
    throw new ApiError(400, "Tanggal kunjungan tidak boleh sebelum hari ini.");
  }
  if (date === now.date) {
    const [hour, minute] = timeSlot.split(".").map(Number);
    if (hour * 60 + minute <= now.minutes) {
      throw new ApiError(400, "Jam kunjungan tersebut sudah lewat, silakan pilih jam lain.");
    }
  }
}

function validateQuantity(quantity) {
  const value = quantity === undefined ? 1 : Number(quantity);
  if (!Number.isInteger(value) || value < 1 || value > 20) {
    throw new ApiError(400, "Jumlah layanan harus berupa angka 1 sampai 20.");
  }
  return value;
}

async function handleAuth(req, res, pathname, body) {
  if (req.method === "POST" && pathname === "/api/auth/register") {
    requireFields(body, ["name", "email", "password"]);
    const email = String(body.email).trim().toLowerCase();
    if (db.users.some((user) => user.email === email)) {
      throw new ApiError(409, "Email sudah terdaftar.");
    }
    if (String(body.password).length < 6) {
      throw new ApiError(400, "Kata sandi minimal 6 karakter.");
    }
    const user = {
      id: crypto.randomUUID(),
      name: String(body.name).trim(),
      email,
      phone: String(body.phone || "").trim(),
      role: "buyer",
      passwordHash: hashPassword(String(body.password)),
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    persist();
    return send(res, 201, { user: publicUser(user), token: createToken(user) });
  }

  if (req.method === "POST" && pathname === "/api/auth/login") {
    requireFields(body, ["email", "password"]);
    const email = String(body.email).trim().toLowerCase();
    const user = db.users.find((item) => item.email === email);
    if (!user || !verifyPassword(String(body.password), user.passwordHash)) {
      throw new ApiError(401, "Email atau kata sandi tidak sesuai.");
    }
    return send(res, 200, { user: publicUser(user), token: createToken(user) });
  }

  if (req.method === "GET" && pathname === "/api/auth/me") {
    const user = requireRole(req, ["buyer", "admin", "technician"]);
    return send(res, 200, { user: publicUser(user) });
  }
  return false;
}

async function handleCatalog(req, res, url, body) {
  if (req.method === "GET" && url.pathname === "/api/services") {
    const category = url.searchParams.get("category");
    const search = (url.searchParams.get("search") || "").toLowerCase();
    let services = db.services.filter((service) => service.active);
    if (category && category !== "Semua Layanan") {
      services = services.filter((service) => service.category === category);
    }
    if (search) {
      services = services.filter((service) =>
        `${service.name} ${service.category} ${service.description}`.toLowerCase().includes(search));
    }
    return send(res, 200, { services, zones: ZONES, timeSlots: TIME_SLOTS });
  }

  const serviceMatch = url.pathname.match(/^\/api\/services\/([^/]+)$/);
  if (req.method === "GET" && serviceMatch) {
    const service = db.services.find((item) => item.id === serviceMatch[1] && item.active);
    if (!service) throw new ApiError(404, "Layanan tidak ditemukan.");
    return send(res, 200, { service });
  }

  const adminServiceMatch = url.pathname.match(/^\/api\/admin\/services\/([^/]+)$/);
  if (req.method === "PATCH" && adminServiceMatch) {
    requireRole(req, ["admin"]);
    const service = db.services.find((item) => item.id === adminServiceMatch[1]);
    if (!service) throw new ApiError(404, "Layanan tidak ditemukan.");
    if (body.price !== undefined) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price < 0) throw new ApiError(400, "Harga tidak valid.");
      service.price = Math.round(price);
    }
    if (body.active !== undefined) service.active = Boolean(body.active);
    persist();
    return send(res, 200, { service });
  }

  if (req.method === "GET" && url.pathname === "/api/technicians") {
    return send(res, 200, { technicians: db.technicians });
  }
  return false;
}

// Membuat satu objek pemesanan. Dipakai bersama oleh pemesanan tunggal
// dan checkout keranjang agar aturan harganya tidak ditulis dua kali.
function buildBooking(buyer, service, body, quantity, chargeVisitFee, orderId) {
  const price = calculatePrice(service, body.zone, quantity, chargeVisitFee);
  const paymentOption = body.paymentOption === "dp" ? "dp" : "pay_later";
  const paidAmount = paymentOption === "dp" ? Math.round(price.totalAmount * 0.3) : 0;

  db.counters.booking += 1;
  const booking = {
    id: crypto.randomUUID(),
    code: `TK-${new Date().getFullYear()}-${String(db.counters.booking).padStart(3, "0")}`,
    buyerId: buyer.id,
    orderId: orderId || crypto.randomUUID(),
    serviceId: service.id,
    technicianId: null,
    quantity,
    date: body.date,
    timeSlot: body.timeSlot,
    address: String(body.address).trim(),
    zone: body.zone,
    device: String(body.device).trim(),
    complaint: String(body.complaint).trim(),
    paymentOption,
    paymentMethod: "QRIS",
    ...price,
    additionalCost: 0,
    additionalCostReason: null,
    additionalCostStatus: null,
    paidAmount,
    diagnosis: null,
    status: STATUS.WAITING,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.bookings.push(booking);
  recordStatus(booking, STATUS.WAITING, buyer, "Pemesanan dibuat oleh buyer.");
  if (paidAmount > 0) {
    db.payments.push({
      id: crypto.randomUUID(), bookingId: booking.id, type: "dp",
      amount: paidAmount, method: "QRIS",
      createdAt: booking.createdAt,
    });
  }
  return booking;
}

function findActiveService(serviceId) {
  const service = db.services.find((item) => item.id === serviceId && item.active);
  if (!service) throw new ApiError(404, "Layanan tidak ditemukan atau tidak aktif.");
  return service;
}

async function createBooking(req, res, body) {
  const buyer = requireRole(req, ["buyer"]);
  requireFields(body, ["serviceId", "date", "timeSlot", "address", "zone", "device", "complaint"]);
  const service = findActiveService(body.serviceId);
  validateSchedule(body.date, body.timeSlot);
  const booking = buildBooking(buyer, service, body, validateQuantity(body.quantity), true);
  persist();
  return send(res, 201, { booking: bookingView(booking) });
}

// Checkout keranjang: beberapa layanan dalam satu kunjungan. Biaya
// kunjungan hanya dibebankan pada pemesanan pertama, setiap layanan tetap
// menjadi pemesanan tersendiri agar admin dapat menugaskan teknisi per
// layanan. Semua item divalidasi dulu sebelum ada yang disimpan.
async function createCartBookings(req, res, body) {
  const buyer = requireRole(req, ["buyer"]);
  requireFields(body, ["date", "timeSlot", "address", "zone", "device", "complaint"]);
  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new ApiError(400, "Keranjang kosong, silakan pilih minimal satu layanan.");
  }
  validateSchedule(body.date, body.timeSlot);
  const items = body.items.map((item) => ({
    service: findActiveService(item.serviceId),
    quantity: validateQuantity(item.quantity),
  }));
  const orderId = typeof body.orderId === "string" && body.orderId ? body.orderId : crypto.randomUUID();
  const bookings = items.map((item, index) =>
    buildBooking(buyer, item.service, body, item.quantity, index === 0, orderId));
  persist();
  return send(res, 201, { bookings: bookings.map(bookingView) });
}

async function handleBookings(req, res, url, body) {
  if (req.method === "POST" && url.pathname === "/api/bookings") {
    return createBooking(req, res, body);
  }

  if (req.method === "POST" && url.pathname === "/api/bookings/cart") {
    return createCartBookings(req, res, body);
  }

  if (req.method === "GET" && url.pathname === "/api/bookings") {
    const user = requireRole(req, ["buyer", "admin", "technician"]);
    const bookings = db.bookings
      .filter((booking) => canAccessBooking(user, booking))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map(bookingView);
    return send(res, 200, { bookings });
  }

  const match = url.pathname.match(/^\/api\/bookings\/([^/]+)(?:\/(cancel|pay|review|invoice))?$/);
  if (match) {
    const user = requireRole(req, ["buyer", "admin", "technician"]);
    const booking = findBooking(decodeURIComponent(match[1]));
    if (!canAccessBooking(user, booking)) throw new ApiError(403, "Anda tidak memiliki akses ke pemesanan ini.");
    const action = match[2];

    if (req.method === "GET" && !action) return send(res, 200, { booking: bookingView(booking) });

    if (req.method === "GET" && action === "invoice") {
      const service = db.services.find((item) => item.id === booking.serviceId);
      const warrantyUntil = new Date(booking.updatedAt);
      warrantyUntil.setDate(warrantyUntil.getDate() + (service?.warrantyDays || 30));
      return send(res, 200, {
        invoice: {
          code: booking.code,
          issuedAt: new Date().toISOString(),
          serviceName: service?.name,
          servicePrice: booking.servicePrice,
          visitFee: booking.visitFee,
          discount: booking.discount,
          additionalCost: booking.additionalCost,
          totalAmount: booking.totalAmount,
          paidAmount: booking.paidAmount,
          remainingAmount: Math.max(0, booking.totalAmount - booking.paidAmount),
          warrantyUntil: warrantyUntil.toISOString().slice(0, 10),
        },
      });
    }

    if (req.method === "POST" && action === "cancel") {
      if (user.role !== "buyer") throw new ApiError(403, "Hanya buyer yang dapat membatalkan pemesanan.");
      if (![STATUS.WAITING, STATUS.CONFIRMED, STATUS.ASSIGNED].includes(booking.status)) {
        throw new ApiError(409, "Pemesanan tidak dapat dibatalkan karena teknisi sudah berangkat atau proses telah selesai.");
      }
      recordStatus(booking, STATUS.CANCELLED, user, body.reason || "Dibatalkan oleh buyer.");
      persist();
      return send(res, 200, { booking: bookingView(booking) });
    }

    if (req.method === "POST" && action === "pay") {
      if (user.role !== "buyer") throw new ApiError(403, "Hanya buyer yang dapat melakukan pembayaran.");
      if (booking.status !== STATUS.DONE) throw new ApiError(409, "Pelunasan hanya dapat dilakukan setelah pengerjaan selesai.");
      const remaining = booking.totalAmount - booking.paidAmount;
      if (remaining <= 0) throw new ApiError(409, "Pemesanan ini sudah lunas.");
      booking.paidAmount += remaining;
      db.payments.push({
        id: crypto.randomUUID(), bookingId: booking.id, type: "settlement",
        amount: remaining, method: "QRIS",
        createdAt: new Date().toISOString(),
      });
      persist();
      return send(res, 200, { booking: bookingView(booking) });
    }

    if (req.method === "POST" && action === "review") {
      if (user.role !== "buyer") throw new ApiError(403, "Hanya buyer yang dapat memberi penilaian.");
      if (booking.status !== STATUS.DONE) throw new ApiError(409, "Penilaian hanya dapat diberikan setelah pengerjaan selesai.");
      if (db.reviews.some((review) => review.bookingId === booking.id)) {
        throw new ApiError(409, "Pemesanan ini sudah dinilai.");
      }
      const rating = Number(body.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new ApiError(400, "Penilaian harus berupa angka 1 sampai 5.");
      }
      const review = {
        id: crypto.randomUUID(), bookingId: booking.id, buyerId: user.id,
        rating, comment: String(body.comment || "").trim(),
        createdAt: new Date().toISOString(),
      };
      db.reviews.push(review);
      persist();
      return send(res, 201, { review });
    }
  }

  const decisionMatch = url.pathname.match(/^\/api\/bookings\/([^/]+)\/additional-cost\/decision$/);
  if (req.method === "POST" && decisionMatch) {
    const buyer = requireRole(req, ["buyer"]);
    const booking = findBooking(decodeURIComponent(decisionMatch[1]));
    if (booking.buyerId !== buyer.id) throw new ApiError(403, "Anda tidak memiliki akses ke pemesanan ini.");
    if (booking.status !== STATUS.WAITING_APPROVAL || booking.additionalCostStatus !== "pending") {
      throw new ApiError(409, "Tidak ada pengajuan biaya tambahan yang menunggu persetujuan.");
    }
    if (body.approved) {
      booking.additionalCostStatus = "approved";
      booking.totalAmount += booking.additionalCost;
      recordStatus(booking, STATUS.IN_PROGRESS, buyer, "Biaya tambahan disetujui oleh buyer.");
    } else {
      booking.additionalCostStatus = "rejected";
      booking.additionalCost = 0;
      recordStatus(booking, STATUS.IN_PROGRESS, buyer, "Biaya tambahan ditolak oleh buyer.");
    }
    persist();
    return send(res, 200, { booking: bookingView(booking) });
  }
  return false;
}

async function handleAdmin(req, res, url, body) {
  if (req.method === "GET" && url.pathname === "/api/admin/dashboard") {
    requireRole(req, ["admin"]);
    const activeStatuses = [STATUS.CONFIRMED, STATUS.ASSIGNED, STATUS.ON_THE_WAY, STATUS.DIAGNOSIS, STATUS.WAITING_APPROVAL, STATUS.IN_PROGRESS];
    const serviceCounts = {};
    for (const booking of db.bookings) {
      serviceCounts[booking.serviceId] = (serviceCounts[booking.serviceId] || 0) + 1;
    }
    const bestServiceId = Object.entries(serviceCounts).sort((a, b) => b[1] - a[1])[0]?.[0];
    return send(res, 200, {
      dashboard: {
        totalBookings: db.bookings.length,
        waitingConfirmation: db.bookings.filter((b) => b.status === STATUS.WAITING).length,
        activeBookings: db.bookings.filter((b) => activeStatuses.includes(b.status)).length,
        completedBookings: db.bookings.filter((b) => b.status === STATUS.DONE).length,
        revenue: db.payments.reduce((sum, payment) => sum + payment.amount, 0),
        bestService: db.services.find((service) => service.id === bestServiceId)?.name || null,
      },
    });
  }

  const match = url.pathname.match(/^\/api\/admin\/bookings\/([^/]+)\/(confirm|reject|assign)$/);
  if (req.method === "POST" && match) {
    const admin = requireRole(req, ["admin"]);
    const booking = findBooking(decodeURIComponent(match[1]));
    const action = match[2];

    if (action === "confirm") {
      if (booking.status !== STATUS.WAITING) throw new ApiError(409, "Hanya pemesanan yang menunggu konfirmasi yang dapat dikonfirmasi.");
      recordStatus(booking, STATUS.CONFIRMED, admin, "Pemesanan dikonfirmasi oleh admin.");
    } else if (action === "reject") {
      if (booking.status !== STATUS.WAITING) throw new ApiError(409, "Hanya pemesanan yang menunggu konfirmasi yang dapat ditolak.");
      recordStatus(booking, STATUS.REJECTED, admin, body.reason || "Pemesanan ditolak oleh admin.");
    } else {
      requireFields(body, ["technicianId"]);
      if (![STATUS.CONFIRMED, STATUS.ASSIGNED].includes(booking.status)) {
        throw new ApiError(409, "Teknisi hanya dapat ditugaskan setelah pemesanan dikonfirmasi.");
      }
      const technician = db.technicians.find((item) => item.id === body.technicianId);
      if (!technician) throw new ApiError(404, "Teknisi tidak ditemukan.");
      if (booking.technicianId === technician.id && booking.status === STATUS.ASSIGNED) {
        throw new ApiError(409, "Teknisi tersebut sudah ditugaskan pada pemesanan ini.");
      }
      const conflict = db.bookings.some((item) =>
        item.id !== booking.id &&
        item.technicianId === technician.id &&
        item.date === booking.date &&
        item.timeSlot === booking.timeSlot &&
        ![STATUS.CANCELLED, STATUS.REJECTED, STATUS.DONE].includes(item.status));
      if (conflict) throw new ApiError(409, "Teknisi sudah memiliki jadwal pada tanggal dan jam tersebut.");
      const previousTechnicianId = booking.technicianId;
      booking.technicianId = technician.id;
      recordStatus(booking, STATUS.ASSIGNED, admin, previousTechnicianId
        ? `Teknisi diganti menjadi ${technician.name} oleh admin.`
        : `Teknisi ${technician.name} ditugaskan.`);
    }
    persist();
    return send(res, 200, { booking: bookingView(booking) });
  }
  return false;
}

async function handleTechnician(req, res, url, body) {
  const statusMatch = url.pathname.match(/^\/api\/technician\/bookings\/([^/]+)\/status$/);
  if (req.method === "POST" && statusMatch) {
    const technicianUser = requireRole(req, ["technician"]);
    const booking = findBooking(decodeURIComponent(statusMatch[1]));
    if (booking.technicianId !== technicianUser.technicianId) {
      throw new ApiError(403, "Pemesanan ini tidak ditugaskan kepada Anda.");
    }
    requireFields(body, ["status"]);
    const allowed = TECHNICIAN_FLOW[booking.status] || [];
    if (!allowed.includes(body.status)) {
      throw new ApiError(409, `Status tidak dapat diubah dari "${booking.status}" menjadi "${body.status}".`);
    }
    if (body.diagnosis) booking.diagnosis = String(body.diagnosis).trim();
    recordStatus(booking, body.status, technicianUser, body.note || "");
    persist();
    return send(res, 200, { booking: bookingView(booking) });
  }

  const costMatch = url.pathname.match(/^\/api\/technician\/bookings\/([^/]+)\/additional-cost$/);
  if (req.method === "POST" && costMatch) {
    const technicianUser = requireRole(req, ["technician"]);
    const booking = findBooking(decodeURIComponent(costMatch[1]));
    if (booking.technicianId !== technicianUser.technicianId) {
      throw new ApiError(403, "Pemesanan ini tidak ditugaskan kepada Anda.");
    }
    if (![STATUS.DIAGNOSIS, STATUS.IN_PROGRESS].includes(booking.status)) {
      throw new ApiError(409, "Biaya tambahan hanya dapat diajukan saat diagnosa atau pengerjaan.");
    }
    const amount = Number(body.amount);
    if (!Number.isFinite(amount) || amount <= 0) throw new ApiError(400, "Nominal biaya tambahan tidak valid.");
    requireFields(body, ["reason"]);
    booking.additionalCost = Math.round(amount);
    booking.additionalCostReason = String(body.reason).trim();
    booking.additionalCostStatus = "pending";
    if (body.diagnosis) booking.diagnosis = String(body.diagnosis).trim();
    recordStatus(booking, STATUS.WAITING_APPROVAL, technicianUser, booking.additionalCostReason);
    persist();
    return send(res, 200, { booking: bookingView(booking) });
  }
  return false;
}

async function handleBuyerDashboard(req, res, url) {
  if (req.method === "GET" && url.pathname === "/api/buyer/dashboard") {
    const buyer = requireRole(req, ["buyer"]);
    const bookings = db.bookings.filter((booking) => booking.buyerId === buyer.id);
    return send(res, 200, {
      dashboard: {
        totalBookings: bookings.length,
        activeBookings: bookings.filter((b) => ![STATUS.DONE, STATUS.CANCELLED, STATUS.REJECTED].includes(b.status)).length,
        completedBookings: bookings.filter((b) => b.status === STATUS.DONE).length,
        waitingApproval: bookings.filter((b) => b.status === STATUS.WAITING_APPROVAL).length,
        outstandingAmount: bookings.reduce((sum, b) => sum + Math.max(0, b.totalAmount - b.paidAmount), 0),
      },
      bookings: bookings.map(bookingView),
    });
  }
  return false;
}

export const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "OPTIONS") return send(res, 204, {});
    const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
    const body = ["POST", "PATCH", "PUT"].includes(req.method) ? await readBody(req) : {};

    if (req.method === "GET" && url.pathname === "/") {
      return send(res, 200, {
        name: "TechKeliling Backend",
        status: "berjalan",
        dokumentasi: "Lihat README.md untuk daftar endpoint dan cara penggunaan dasbor admin serta buyer.",
      });
    }
    if (req.method === "GET" && url.pathname === "/api/health") {
      return send(res, 200, { status: "ok", time: new Date().toISOString() });
    }

    if (await handleAuth(req, res, url.pathname, body)) return;
    if (await handleCatalog(req, res, url, body)) return;
    if (await handleBookings(req, res, url, body)) return;
    if (await handleAdmin(req, res, url, body)) return;
    if (await handleTechnician(req, res, url, body)) return;
    if (await handleBuyerDashboard(req, res, url)) return;

    throw new ApiError(404, "Endpoint tidak ditemukan.");
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 500;
    if (status === 500) console.error(error);
    return send(res, status, { error: error.message || "Terjadi kesalahan pada server." });
  }
});

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  server.listen(PORT, () => {
    console.log(`TechKeliling Backend berjalan di http://localhost:${PORT}`);
  });
}
