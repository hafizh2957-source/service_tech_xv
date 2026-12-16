# TechKeliling - Frontend HTML, CSS, dan JavaScript

Proyek ini adalah tampilan website **TechKeliling** (booking service komputer keliling) yang dibuat hanya dengan HTML, CSS, dan JavaScript murni, tanpa framework. Seluruh berkas dapat dibuka dan diedit langsung di Visual Studio Code.

## Struktur Berkas

```text
techkeliling-vscode/
  index.html          Struktur halaman utama
  style.css           Seluruh gaya tampilan
  script.js           Logika katalog, pemesanan, dan dasbor
  assets/
    images/
      hero-technician.jpg   Foto banner utama
      windows-logo.png      Logo Windows untuk layanan instalasi
      ssd.jpg               Foto SSD
      ram.jpg               Foto modul RAM
      battery.jpg           Foto penggantian baterai laptop
      fan.jpg               Foto kipas pendingin laptop
      keyboard.jpg          Foto keyboard laptop
      router.jpg            Foto router Wi-Fi
      screen.jpg            Foto penggantian layar laptop
      motherboard.jpg       Foto perawatan motherboard
  README.md           Panduan ini
```

Seluruh gambar pada folder `assets/images` adalah foto asli yang bersumber dari internet, bukan gambar hasil generate. Poster layanan Instalasi Windows hanya menampilkan logo Windows.

## Cara Membuka di VS Code

1. Ekstrak berkas ZIP proyek ini.
2. Buka folder `techkeliling-vscode` di Visual Studio Code melalui menu **File > Open Folder**.
3. Edit `index.html` untuk struktur halaman, `style.css` untuk tampilan, dan `script.js` untuk logika website.
4. Untuk melihat hasilnya, klik kanan `index.html` lalu pilih **Open with Live Server** apabila ekstensi Live Server terpasang. Tanpa ekstensi tersebut, berkas `index.html` juga dapat dibuka langsung di peramban.

## Menghubungkan ke Backend

Website ini secara otomatis memeriksa backend TechKeliling di `http://localhost:3000`.

- Apabila backend berjalan (`npm start` pada folder `techkeliling-backend`), website menggunakan REST API backend dan data tersimpan permanen di server.
- Apabila backend tidak berjalan, website beralih ke mode lokal: data demonstrasi disimpan di `localStorage` peramban sehingga seluruh alur tetap dapat dicoba.

Alamat backend dapat diubah pada baris berikut di `script.js`:

```javascript
const API_BASE = "http://localhost:3000/api";
```

## Akun Demonstrasi

Kata sandi seluruh akun: `demo123`

| Peran | Email |
| --- | --- |
| Buyer | `buyer@demo.id` |
| Admin | `admin@demo.id` |
| Teknisi | `teknisi@demo.id` |

## Fitur

- Sidebar kategori layanan: Semua Layanan, Servis Laptop, Upgrade, Sparepart, Jaringan, dan Kantor.
- Banner hero dan tulisan **View All** hanya tampil pada kategori **Semua Layanan**.
- Katalog Explore Services bergaya poster dengan nomor peringkat, harga, bar rating, dan panah geser.
- Pencarian layanan dan suku cadang.
- Keranjang layanan: buyer dapat memilih lebih dari satu layanan dalam satu kunjungan, biaya kunjungan hanya dihitung satu kali.
- Tanggal kunjungan mengikuti tanggal hari ini (live update), tanggal dan jam yang sudah lewat tidak dapat dipilih.
- Pembayaran hanya melalui QRIS: DP 30% ditampilkan nominalnya sebelum pemesanan dan halaman QRIS muncul setelah pemesanan dibuat.
- Detail layanan, pemesanan jadwal, biaya kunjungan per zona serta pilihan uang muka 30% atau pembayaran setelah pengerjaan.
- Dasbor Buyer: memantau pemesanan, membatalkan, menyetujui biaya tambahan, membayar pelunasan, invoice, dan penilaian.
- Dasbor Admin: statistik, konfirmasi pemesanan, penugasan teknisi anti-bentrok, serta pengelolaan harga layanan.
- Dasbor Teknisi: memperbarui status pengerjaan, mencatat diagnosa, dan mengajukan biaya tambahan.
- Pelacakan pemesanan berdasarkan kode booking.

## Alur Proses Bisnis

```text
Buyer memilih layanan dan jadwal
  -> Admin mengonfirmasi pemesanan
  -> Admin menugaskan teknisi
  -> Teknisi berangkat dan melakukan diagnosa
  -> Buyer menyetujui biaya tambahan apabila ada
  -> Pengerjaan selesai
  -> Buyer membayar pelunasan dan memberi penilaian
```
