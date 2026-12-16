import { hashPassword } from "./auth.js";

export const ZONES = {
  jakarta: { label: "Jakarta", visitFee: 25000 },
  penyangga: { label: "Bogor, Depok, Tangerang, Bekasi", visitFee: 50000 },
  luar: { label: "Di luar area utama", visitFee: 75000 },
};

export const TIME_SLOTS = ["09.00", "11.00", "13.00", "15.00", "17.00"];

export function createSeedData() {
  const now = new Date().toISOString();
  return {
    users: [
      {
        id: "usr-admin",
        name: "Admin TechKeliling",
        email: "admin@demo.id",
        phone: "081200000001",
        role: "admin",
        passwordHash: hashPassword("demo123"),
        createdAt: now,
      },
      {
        id: "usr-buyer",
        name: "Buyer Demo",
        email: "buyer@demo.id",
        phone: "081200000002",
        role: "buyer",
        passwordHash: hashPassword("demo123"),
        createdAt: now,
      },
      {
        id: "usr-technician",
        name: "Andi Pratama",
        email: "teknisi@demo.id",
        phone: "081200000003",
        role: "technician",
        technicianId: "tech-1",
        passwordHash: hashPassword("demo123"),
        createdAt: now,
      },
    ],
    technicians: [
      { id: "tech-1", name: "Andi Pratama", specialty: "Perangkat keras laptop dan PC", rating: 4.9, area: "Jakarta Selatan" },
      { id: "tech-2", name: "Budi Santoso", specialty: "Sistem operasi dan jaringan", rating: 4.8, area: "Jakarta Timur" },
      { id: "tech-3", name: "Citra Lestari", specialty: "Laptop dan pemeliharaan kantor", rating: 5.0, area: "Jakarta Pusat" },
    ],
    services: [
      { id: "svc-windows", code: "SFT", name: "Instalasi Windows dan Aplikasi", category: "Servis Laptop", price: 200000, durationMinutes: 90, warrantyDays: 30, rating: 4.9, customers: 15200, active: true, image: "windows-logo.png", description: "Instalasi sistem operasi Windows beserta aplikasi standar, pembaruan driver, dan pemeriksaan keamanan dasar pada perangkat Anda." },
      { id: "svc-ssd", code: "UPG", name: "Upgrade SSD 512GB", category: "Upgrade", price: 850000, durationMinutes: 45, warrantyDays: 365, rating: 4.9, customers: 12400, active: true, image: "ssd.jpg", description: "Penggantian media penyimpanan menjadi SSD 512GB, termasuk migrasi data dan pengujian kinerja perangkat." },
      { id: "svc-ram", code: "UPG", name: "Penambahan RAM 8GB DDR4", category: "Upgrade", price: 420000, durationMinutes: 30, warrantyDays: 365, rating: 4.8, customers: 8400, active: true, image: "ram.jpg", description: "Penambahan modul memori DDR4 8GB untuk meningkatkan kelancaran multitasking dan respons aplikasi." },
      { id: "svc-battery", code: "SPR", name: "Penggantian Baterai Laptop", category: "Sparepart", price: 450000, durationMinutes: 40, warrantyDays: 180, rating: 4.9, customers: 6100, active: true, image: "battery.jpg", description: "Penggantian baterai laptop dengan komponen yang sesuai spesifikasi, termasuk kalibrasi dan pengujian pengisian daya." },
      { id: "svc-cleaning", code: "SRV", name: "Pembersihan dan Thermal Paste", category: "Servis Laptop", price: 150000, durationMinutes: 60, warrantyDays: 30, rating: 4.9, customers: 12700, active: true, image: "fan.jpg", description: "Pembersihan kipas dan saluran udara serta penggantian thermal paste untuk menjaga suhu perangkat tetap stabil." },
      { id: "svc-keyboard", code: "SPR", name: "Penggantian Keyboard Laptop", category: "Sparepart", price: 350000, durationMinutes: 40, warrantyDays: 90, rating: 4.7, customers: 3900, active: true, image: "keyboard.jpg", description: "Penggantian keyboard laptop yang rusak dengan komponen yang kompatibel, termasuk pengujian seluruh tombol." },
      { id: "svc-wifi", code: "NET", name: "Perbaikan Wi-Fi dan Router", category: "Jaringan", price: 200000, durationMinutes: 60, warrantyDays: 30, rating: 4.8, customers: 5500, active: true, image: "router.jpg", description: "Diagnosa dan perbaikan koneksi Wi-Fi, konfigurasi router, serta pengoptimalan jangkauan sinyal di lokasi Anda." },
      { id: "svc-screen", code: "SPR", name: "Penggantian Layar Laptop 14 Inci", category: "Sparepart", price: 950000, durationMinutes: 50, warrantyDays: 180, rating: 4.9, customers: 4800, active: true, image: "screen.jpg", description: "Penggantian panel layar laptop 14 inci, termasuk pemeriksaan kabel fleksibel dan pengujian kualitas tampilan." },
      { id: "svc-office", code: "B2B", name: "Pemeliharaan Komputer Kantor", category: "Kantor", price: 300000, durationMinutes: 120, warrantyDays: 30, rating: 5.0, customers: 2300, active: true, image: "motherboard.jpg", description: "Pemeliharaan berkala komputer kantor per unit, mencakup pemeriksaan perangkat keras, perangkat lunak, dan jaringan." },
    ],
    bookings: [],
    payments: [],
    reviews: [],
    statusHistory: [],
    counters: { booking: 0 },
  };
}
