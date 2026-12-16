# TechKeliling Backend

Backend REST API untuk website pemesanan layanan servis komputer keliling **TechKeliling**. Backend ini dibuat dengan Node.js murni tanpa framework dan tanpa dependensi tambahan, sehingga mudah dipelajari: seluruh logika bisnis berada di `src/server.js`, autentikasi di `src/auth.js`, penyimpanan data di `src/db.js`, dan data awal di `src/seed.js`.

Data disimpan dalam berkas JSON (`data/db.json`) yang dibuat otomatis saat server pertama kali dijalankan. Untuk penggunaan produksi, lapisan `src/db.js` dapat diganti dengan database seperti PostgreSQL atau MySQL tanpa mengubah endpoint API.

## Cara Menjalankan

Persyaratan: Node.js versi 20 atau lebih baru.

```bash
cd techkeliling-backend
npm start
```

Server berjalan di `http://localhost:3000`. Buka `http://localhost:3000/api/health` untuk memastikan server aktif.

Untuk pengembangan dengan pemuatan ulang otomatis:

```bash
npm run dev
```

Untuk menjalankan pengujian alur bisnis lengkap:

```bash
npm test
```

## Akun Demonstrasi

Kata sandi seluruh akun: `demo123`

| Peran | Email |
| --- | --- |
| Admin | `admin@demo.id` |
| Buyer | `buyer@demo.id` |
| Teknisi | `teknisi@demo.id` |

Buyer juga dapat mendaftar akun baru melalui endpoint registrasi.

## Cara Kerja Dasbor Buyer

1. Buyer mendaftar atau masuk, lalu menerima token autentikasi.
2. Buyer memilih layanan, tanggal, dan jam kunjungan (09.00, 11.00, 13.00, 15.00, atau 17.00).
3. Buyer mengisi alamat, zona lokasi, perangkat, dan keluhan. Server menghitung biaya layanan dan biaya kunjungan per zona, lalu menampilkan total estimasi. Buyer juga dapat memesan beberapa layanan sekaligus melalui keranjang; biaya kunjungan hanya dihitung satu kali dalam satu checkout. Tanggal kunjungan tidak boleh sebelum hari ini, dan jam yang sudah lewat pada hari ini tidak dapat dipilih.
4. Buyer memilih uang muka (DP) 30% via QRIS atau pembayaran penuh setelah pengerjaan via QRIS. Nominal DP ditampilkan sebelum pemesanan dibuat, dan setelah pemesanan dengan DP dibuat buyer diarahkan ke halaman pembayaran QRIS, lalu menerima kode booking.
5. Di dasbor, buyer hanya melihat pemesanannya sendiri beserta status, teknisi yang ditugaskan, rincian biaya, dan riwayat status.
6. Buyer dapat membatalkan pemesanan sebelum teknisi berangkat.
7. Apabila teknisi mengajukan biaya tambahan, buyer menyetujui atau menolaknya sebelum pengerjaan dilanjutkan.
8. Setelah status selesai, buyer membayar pelunasan, mengunduh invoice, dan memberikan penilaian bintang.

## Cara Kerja Dasbor Admin

1. Admin masuk dengan akun admin dan melihat statistik: total pemesanan, pemesanan yang menunggu konfirmasi, pemesanan aktif, pemesanan selesai, pendapatan, dan layanan terlaris.
2. Admin memeriksa pemesanan yang masuk, kemudian mengonfirmasi atau menolaknya.
3. Admin menugaskan teknisi. Server menolak penugasan apabila teknisi sudah memiliki jadwal pada tanggal dan jam yang sama.
4. Admin memantau seluruh pemesanan beserta riwayat perubahan statusnya.
5. Admin dapat mengubah harga layanan dan mengaktifkan atau menonaktifkan layanan. Perubahan tersimpan dan berlaku untuk pemesanan berikutnya.

Dasbor teknisi juga tersedia: teknisi melihat tugas yang ditugaskan kepadanya, memperbarui status pengerjaan secara berurutan, mencatat hasil diagnosa, dan mengajukan biaya tambahan.

## Alur Status Pemesanan

```text
Menunggu Konfirmasi
  -> Dikonfirmasi
  -> Teknisi Ditugaskan
  -> Dalam Perjalanan
  -> Diagnosa
  -> Menunggu Persetujuan Biaya (hanya bila ada biaya tambahan)
  -> Dikerjakan
  -> Selesai

Status akhir lain: Ditolak, Dibatalkan
```

## Daftar Endpoint

Seluruh endpoint yang memerlukan autentikasi menggunakan header `Authorization: Bearer <token>`.

### Autentikasi

| Metode | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/api/auth/register` | Mendaftar akun buyer baru |
| POST | `/api/auth/login` | Masuk sebagai buyer, admin, atau teknisi |
| GET | `/api/auth/me` | Melihat profil pengguna yang sedang masuk |

### Katalog

| Metode | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/api/services?category=Upgrade&search=ssd` | Daftar layanan aktif, dapat disaring per kategori dan kata kunci |
| GET | `/api/services/:id` | Detail satu layanan |
| GET | `/api/technicians` | Daftar teknisi |
| PATCH | `/api/admin/services/:id` | Admin mengubah harga atau status aktif layanan |

### Pemesanan (Buyer)

| Metode | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/api/bookings` | Membuat pemesanan baru |
| POST | `/api/bookings/cart` | Checkout keranjang: beberapa layanan dalam satu kunjungan, biaya kunjungan dihitung satu kali |
| GET | `/api/bookings` | Daftar pemesanan sesuai peran pengguna |
| GET | `/api/bookings/:id` | Detail pemesanan beserta riwayat status |
| POST | `/api/bookings/:id/cancel` | Membatalkan pemesanan sebelum teknisi berangkat |
| POST | `/api/bookings/:id/additional-cost/decision` | Menyetujui atau menolak biaya tambahan |
| POST | `/api/bookings/:id/pay` | Membayar pelunasan setelah pengerjaan selesai |
| POST | `/api/bookings/:id/review` | Memberikan penilaian bintang |
| GET | `/api/bookings/:id/invoice` | Melihat invoice dan masa garansi |
| GET | `/api/buyer/dashboard` | Ringkasan dasbor buyer |

### Admin

| Metode | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/api/admin/dashboard` | Statistik dasbor admin |
| POST | `/api/admin/bookings/:id/confirm` | Mengonfirmasi pemesanan |
| POST | `/api/admin/bookings/:id/reject` | Menolak pemesanan |
| POST | `/api/admin/bookings/:id/assign` | Menugaskan teknisi (anti-bentrok jadwal) |

### Teknisi

| Metode | Endpoint | Keterangan |
| --- | --- | --- |
| POST | `/api/technician/bookings/:id/status` | Memperbarui status pengerjaan |
| POST | `/api/technician/bookings/:id/additional-cost` | Mengajukan biaya tambahan |

Contoh permintaan siap pakai tersedia di berkas `examples.http`.

## Struktur Proyek

```text
techkeliling-backend/
  package.json
  README.md
  examples.http
  src/
    server.js   Server HTTP, routing, dan logika bisnis
    auth.js     Hash kata sandi dan token autentikasi
    db.js       Penyimpanan data JSON
    seed.js     Data awal: layanan, teknisi, akun demo, zona, slot jam
  test/
    api.test.js Pengujian alur bisnis lengkap
  data/
    db.json     Dibuat otomatis saat server pertama berjalan
```

## Catatan Keamanan

- Kata sandi disimpan dalam bentuk hash scrypt, tidak pernah sebagai teks biasa.
- Token autentikasi ditandatangani dengan HMAC. Ganti `TOKEN_SECRET` melalui variabel lingkungan sebelum digunakan di luar keperluan belajar.
- Peran pengguna selalu diperiksa di sisi server. Buyer hanya dapat mengakses pemesanannya sendiri dan teknisi hanya dapat mengakses tugas yang ditugaskan kepadanya.
- Pembayaran pada backend ini masih berupa simulasi. Untuk penggunaan nyata, hubungkan endpoint pembayaran dengan penyedia pembayaran resmi.
