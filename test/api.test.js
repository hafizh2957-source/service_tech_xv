import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Gunakan database sementara agar pengujian tidak mengubah data utama.
process.env.DB_FILE = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "techkeliling-")), "db.json");
process.env.TOKEN_SECRET = "secret-untuk-pengujian";

const { server } = await import("../src/server.js");
await new Promise((resolve) => server.listen(0, resolve));
const base = `http://127.0.0.1:${server.address().port}`;

async function call(method, pathname, { token, body } = {}) {
  const response = await fetch(`${base}${pathname}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: response.status, data: await response.json() };
}

// Tanggal kunjungan selalu seminggu dari hari ini agar pengujian tidak
// kedaluwarsa dan tidak ditolak validasi jadwal.
const visitDate = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);

test("alur bisnis lengkap buyer, admin, dan teknisi", async () => {
  const health = await call("GET", "/api/health");
  assert.equal(health.status, 200);

  const buyerLogin = await call("POST", "/api/auth/login", {
    body: { email: "buyer@demo.id", password: "demo123" },
  });
  assert.equal(buyerLogin.status, 200);
  const buyerToken = buyerLogin.data.token;

  const created = await call("POST", "/api/bookings", {
    token: buyerToken,
    body: {
      serviceId: "svc-windows",
      date: visitDate,
      timeSlot: "09.00",
      address: "Jl. Contoh No. 1, Jakarta Selatan",
      zone: "jakarta",
      device: "Laptop ASUS VivoBook 14",
      complaint: "Windows gagal masuk ke desktop.",
      paymentOption: "dp",
    },
  });
  assert.equal(created.status, 201);
  const booking = created.data.booking;
  assert.equal(booking.totalAmount, 225000); // 200.000 + biaya kunjungan 25.000
  assert.equal(booking.paidAmount, 67500); // uang muka (DP) 30% via QRIS
  assert.equal(booking.paymentMethod, "QRIS");

  const adminLogin = await call("POST", "/api/auth/login", {
    body: { email: "admin@demo.id", password: "demo123" },
  });
  const adminToken = adminLogin.data.token;

  const confirmed = await call("POST", `/api/admin/bookings/${booking.id}/confirm`, { token: adminToken, body: {} });
  assert.equal(confirmed.data.booking.status, "Dikonfirmasi");

  const assigned = await call("POST", `/api/admin/bookings/${booking.id}/assign`, {
    token: adminToken,
    body: { technicianId: "tech-1" },
  });
  assert.equal(assigned.data.booking.status, "Teknisi Ditugaskan");

  const techLogin = await call("POST", "/api/auth/login", {
    body: { email: "teknisi@demo.id", password: "demo123" },
  });
  const techToken = techLogin.data.token;

  for (const status of ["Dalam Perjalanan", "Diagnosa"]) {
    const moved = await call("POST", `/api/technician/bookings/${booking.id}/status`, {
      token: techToken,
      body: { status },
    });
    assert.equal(moved.data.booking.status, status);
  }

  const proposed = await call("POST", `/api/technician/bookings/${booking.id}/additional-cost`, {
    token: techToken,
    body: { amount: 100000, reason: "Penggantian kabel fleksibel layar.", diagnosis: "Kabel fleksibel rusak." },
  });
  assert.equal(proposed.data.booking.status, "Menunggu Persetujuan Biaya");

  const approved = await call("POST", `/api/bookings/${booking.id}/additional-cost/decision`, {
    token: buyerToken,
    body: { approved: true },
  });
  assert.equal(approved.data.booking.totalAmount, 325000);
  assert.equal(approved.data.booking.status, "Dikerjakan");

  const done = await call("POST", `/api/technician/bookings/${booking.id}/status`, {
    token: techToken,
    body: { status: "Selesai" },
  });
  assert.equal(done.data.booking.status, "Selesai");

  const paid = await call("POST", `/api/bookings/${booking.id}/pay`, {
    token: buyerToken,
    body: { method: "QRIS" },
  });
  assert.equal(paid.data.booking.remainingAmount, 0);

  const review = await call("POST", `/api/bookings/${booking.id}/review`, {
    token: buyerToken,
    body: { rating: 5, comment: "Pengerjaan rapi dan tepat waktu." },
  });
  assert.equal(review.status, 201);

  const dashboard = await call("GET", "/api/admin/dashboard", { token: adminToken });
  assert.equal(dashboard.data.dashboard.completedBookings, 1);
  assert.equal(dashboard.data.dashboard.revenue, 325000);
});

test("checkout keranjang: biaya kunjungan sekali, DP 30% dari total", async () => {
  const buyerLogin = await call("POST", "/api/auth/login", {
    body: { email: "buyer@demo.id", password: "demo123" },
  });
  const buyerToken = buyerLogin.data.token;

  // SSD 850.000 + RAM 420.000 + biaya kunjungan Jakarta 25.000 (sekali)
  // = 1.295.000, DP 30% = 388.500.
  const created = await call("POST", "/api/bookings/cart", {
    token: buyerToken,
    body: {
      items: [
        { serviceId: "svc-ssd", quantity: 1 },
        { serviceId: "svc-ram", quantity: 1 },
      ],
      date: visitDate,
      timeSlot: "11.00",
      address: "Jl. Contoh No. 1, Jakarta Selatan",
      zone: "jakarta",
      device: "Laptop ASUS VivoBook 14",
      complaint: "Upgrade SSD dan RAM sekaligus.",
      paymentOption: "dp",
    },
  });
  assert.equal(created.status, 201);
  const bookings = created.data.bookings;
  assert.equal(bookings.length, 2);
  assert.equal(bookings[0].visitFee, 25000);
  assert.equal(bookings[1].visitFee, 0);
  assert.equal(bookings.reduce((sum, item) => sum + item.totalAmount, 0), 1295000);
  assert.equal(bookings.reduce((sum, item) => sum + item.paidAmount, 0), 388500);
  assert.ok(bookings.every((item) => item.paymentMethod === "QRIS"));

  // Tanggal yang sudah lewat harus ditolak server, bukan hanya frontend.
  const past = await call("POST", "/api/bookings", {
    token: buyerToken,
    body: {
      serviceId: "svc-windows",
      date: "2020-01-01",
      timeSlot: "09.00",
      address: "Jl. Contoh No. 1, Jakarta Selatan",
      zone: "jakarta",
      device: "Laptop ASUS VivoBook 14",
      complaint: "Tanggal lampau.",
      paymentOption: "dp",
    },
  });
  assert.equal(past.status, 400);
});

test.after(() => server.close());
