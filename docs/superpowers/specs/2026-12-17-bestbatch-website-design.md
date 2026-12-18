# Best Batch Website — Design

Tanggal: 2026-12-17 · Status: draft, menunggu persetujuan

**Konteks rilis:** target pertama adalah **demo pada 18 Desember 2026**, dikerjakan sebagai satu v1 utuh tanpa pemangkasan cakupan (keputusan pemilik). Urutan pengerjaan mendahulukan apa yang paling terlihat di demo, agar bagian yang belum selesai tidak mengganggu alur utama. Demo berjalan di Vercel + Postgres dengan Midtrans **sandbox**; hosting produksi yang lebih proper menyusul, jadi aplikasi harus tetap portabel (lihat §10).

## 1. Maksud & alasan

Best Batch adalah brand F&B terintegrasi: 3 cabang coffee shop (Aloha PIK 2, Golf Island PIK 2, Sunter), coffee roastery, artisan pastry, dan central kitchen. Website ini adalah rumah digital tunggal untuk semua lini itu, untuk pelanggan menengah–menengah atas dan calon mitra B2B.

Ini proyek **produksi sungguhan** (bukan pitch). Proyek sebelumnya (`_example/best-batchers.zip`, Next.js 15 + Supabase + GSAP) punya fitur yang benar tapi setengah jadi dan berantakan, terutama panel admin yang ditulis tangan. Tujuan build ini: **fondasi rapi yang mudah dirawat dan bisa tumbuh**, bukan daftar fitur lebih panjang. Proyek lama dan `_example/bestbatch.html` dipakai sebagai referensi saja; tidak ada kode yang dibawa.

Brief lengkap pemilik ada di percakapan; ringkasannya: identitas brand, pengalaman pelanggan, eksplorasi produk, penjualan (online store + WhatsApp), dan pengembangan bisnis B2B. "One brand. Multiple experiences. One integrated digital presence."

## 2. Tujuan, non-tujuan, anti-tujuan

**Tujuan (v1)**
- 8 halaman publik: Home, Locations, Menu, Coffee Roastery, Artisan Pastry, Business & Partnerships, About, Contact. Plus Shop/keranjang/checkout, Journal (artikel), akun pelanggan.
- Dua bahasa, ID (default) dan EN, di seluruh konten dan UI.
- Online store untuk **coffee beans dan merchandise** dengan pembayaran sungguhan via **Midtrans Snap**.
- Checkout tamu; akun pelanggan opsional (riwayat pesanan, alamat tersimpan).
- Semua konten (produk, menu cabang, cabang, artikel, teks halaman utama) dikelola tim Best Batch lewat panel admin, tanpa developer.
- Responsif (mobile/tablet/desktop), cepat, gambar teroptimasi, SEO yang baik.

**Non-tujuan v1 (dicatat untuk nanti)**
- Sistem reservasi: v1 cukup tombol WhatsApp per cabang.
- Pemesanan pastry/catering lewat keranjang: v1 lewat WhatsApp.
- Kartu stamp loyalitas fungsional (scan QR di cabang, integrasi ESB POS): v1 hanya tampil sebagai "Segera Hadir", tidak bisa diklik.
- Login Google/sosial.
- Ulasan pelanggan.

**Anti-tujuan (gagal walau "jalan")**
- Terlihat seperti template coffee shop generik, ramai, atau penuh animasi tanpa tujuan.
- Admin harus pakai developer untuk ganti harga/menu/foto.
- Pesanan ditandai lunas tanpa konfirmasi Midtrans yang terverifikasi.
- Kode jadi berantakan lagi seperti proyek lama.

## 3. Batasan

- Data asli cabang ada di proyek lama (`src/data/branches.ts`): alamat, jam buka, fasilitas, link Maps. Nomor WhatsApp cabang masih placeholder — harus diisi pemilik sebelum launch.
- Belum ada foto produk/cabang atau file logo. Logo v1 = wordmark teks "BEST \ BATCH" (lihat §5). Situs harus tampil layak dengan placeholder sampai foto tersedia.
- Pembayaran: Midtrans (akun pemilik). Kunci rahasia hanya di environment variable.
- Kasir memakai ESB; integrasi ditunda, tapi model data harus siap menerimanya.

## 4. Pendekatan

| | Pendekatan | Untung | Rugi |
|---|---|---|---|
| A | Next.js + Supabase + panel admin buatan sendiri | Sama dengan proyek lama, sudah dikenal | Admin ditulis tangan — sumber utama kekacauan proyek lama |
| **B** | **Next.js + Payload CMS + Postgres** | Admin, auth, upload, lokalisasi ID/EN dihasilkan dari definisi koleksi; satu aplikasi; data tetap di Postgres | Satu alat baru untuk dipelajari |
| C | Next.js + Shopify + CMS terpisah | Toko paling matang | Tetap butuh gateway untuk QRIS/VA, biaya bulanan, dua sistem untuk konten |

**Dipilih: B** (oleh pemilik), dengan **Midtrans Snap** untuk pembayaran (QRIS, VA, e-wallet, kartu).

## 5. Identitas visual (dari `_example/bestbatch.html`)

- Palet monokrom: ink `#232322`, paper `#f6f5f2`, paper-2 `#efeeea`, abu-abu `#3a3a38 / #8b8c8e / #a9aaab / #d8d6d0 / #e4e2dc / #ecece8`, garis `rgba(35,35,34,.14)`, putih. Tanpa warna aksen kecuali pemilik memberikan warna resmi.
- Tipografi: Oswald (judul, kapital), Inter (teks), JetBrains Mono (label, tombol, navigasi).
- Wordmark "BEST \ BATCH"; tagline "Uncommonly Made ◆ Uncommon Goods".
- Motif khas: **batch stamp** (label mono berbingkai, miring −1.1°) dipakai untuk lot/tanggal roast, badge, dan status.
- Easing `cubic-bezier(.22,.68,.35,1)`; animasi halus dan bermakna; hormati `prefers-reduced-motion`.
- Teks brand (Our Story, Philosophy, Wholesale, angka 12kg/24h) dari HTML boleh dipakai sebagai draf konten — kecuali klaim "lima venue di Jakarta, Bandung, Surabaya, Bali" yang salah; yang benar 3 cabang.

## 6. Isi halaman

- **Home**: hero wordmark + tagline; produk unggulan (beans & pastry); empat lini bisnis (Cafés, Roastery, Pastry, Central Kitchen/B2B); sorotan 3 cabang; cerita & filosofi; teaser kartu stamp "Segera Hadir"; CTA ke Shop, Locations, Partnerships.
- **Locations**: daftar 3 cabang; per cabang: foto, alamat, jam buka, fasilitas, catatan, embed Google Maps, tombol WhatsApp (reservasi/kontak), dan menu yang tersedia di cabang itu. URL per cabang (`/locations/aloha-pik-2`).
- **Menu**: kategori Kopi / Non-Kopi / Makanan; foto, deskripsi, harga; filter per cabang dan penanda ketersediaan per cabang. Hanya informasi, tidak dijual online.
- **Coffee Roastery**: katalog beans dengan asal, proses, tasting notes, profil roast, varian berat/gilingan; tombol tambah ke keranjang.
- **Artisan Pastry**: koleksi, unggulan, musiman; pemesanan khusus/catering via WhatsApp dengan pesan terisi otomatis.
- **Business & Partnerships**: kapabilitas produksi (roastery, central kitchen), wholesale beans, suplai pastry, pesanan korporat; formulir pertanyaan B2B yang tersimpan di admin dan memberi notifikasi email ke tim.
- **About**: cerita, filosofi, nilai, craftsmanship, ekosistem bisnis.
- **Contact**: kontak pusat, WhatsApp, media sosial, kontak tiap cabang, form kontak.
- **Journal**: daftar & detail artikel (brewing guide, origin story, berita).
- **Shop**: semua produk yang bisa dibeli (beans + merchandise), filter kategori; keranjang (drawer); checkout; halaman status pesanan.
- **Akun**: daftar, login, verifikasi email, lupa password, riwayat pesanan, alamat tersimpan, kartu stamp "Segera Hadir" (non-interaktif).
- **Pencarian**: pencarian produk + artikel sederhana di header.

## 7. Model konten (koleksi Payload)

Semua field teks yang tampil ke pengunjung dilokalisasi ID/EN.

- **Branches**: nama, slug, alamat, koordinat/Maps, jam buka, fasilitas, catatan, foto, nomor WhatsApp, aktif.
- **MenuItems** (menu kafe, tidak dijual online): nama, kategori (kopi/non-kopi/makanan), deskripsi, harga, foto, cabang yang menyediakan.
- **Products** (dijual online): tipe (beans/merchandise), nama, slug, deskripsi, foto, varian (berat untuk beans, ukuran untuk merchandise) dengan harga & stok per varian; gilingan beans adalah pilihan tanpa stok (digiling saat pesanan) *(keputusan Claude)*. Saat menambah beans ke keranjang, pembeli memilih gilingan dengan **bahasa barista** (keputusan pemilik), berdasarkan metode seduh: *Whole Bean* (tidak digiling), *Espresso*, *Moka Pot*, *Pour Over / V60*, *AeroPress*, *French Press*, *Cold Brew* — masing-masing dengan keterangan singkat ukuran gilingan (fine → extra coarse). Daftar ini dikelola admin., unggulan, aktif. Beans punya: asal, proses, tasting notes, profil roast, tanggal roast/lot opsional.
- **Pastries** (katalog, pesan via WhatsApp): nama, deskripsi, foto, unggulan, musiman, harga indikatif opsional.
- **Articles**: judul, slug, ringkasan, isi rich text, sampul, tanggal terbit, SEO.
- **Orders**: nomor pesanan, item (snapshot nama/varian/harga), subtotal, ongkir, total, kontak & alamat pengiriman, pelanggan (opsional), status (`pending` → `paid` → `shipped` → `completed`, atau `expired`/`cancelled`/`refunded`), referensi transaksi Midtrans, token pelacakan untuk tamu.
- **Customers** (auth): nama, email, telepon, alamat tersimpan.
- **Users** (auth admin/staf): peran `admin` / `staff`. *(Keputusan Claude)* `admin` = semua. `staff` = kelola Orders (ubah status, isi nomor resi), Inquiries, ketersediaan MenuItems per cabang, dan Articles; tidak bisa ubah harga/produk/cabang/pengguna. Staf tidak dibatasi per cabang di v1.
- **Inquiries**: pesan dari form B2B & kontak (jenis, nama bisnis, kontak, isi, status tindak lanjut).
- **Pengiriman** (keputusan pemilik: tarif mengikuti layanan yang dipilih, bukan flat): tarif diambil **real-time dari agregator kurir (Biteship)** berdasarkan layanan kurir yang dipilih (mis. JNE REG, SiCepat BEST, GoSend Same Day), berat total keranjang, dan kode pos asal (roastery) → tujuan. Karena itu setiap varian produk punya **berat kirim**. Pengiriman ke seluruh Indonesia. *(Keputusan Claude)* Opsi **Ambil di Cabang** (gratis, pilih salah satu dari 3 cabang) disediakan. *(Keputusan Claude)* Admin bisa memilih layanan kurir mana yang ditampilkan; bila API kurir gagal, checkout menampilkan pesan dan opsi Ambil di Cabang tetap tersedia. Tarif dihitung ulang di server saat membuat Order.
- **Pages**: halaman kebijakan yang bisa diedit admin — Syarat & Ketentuan, Kebijakan Pengembalian/Refund, Kebijakan Privasi (diwajibkan untuk aktivasi Midtrans dan UU PDP). *(Keputusan Claude)* Claude menulis draf; pemilik memeriksa sebelum launch.
- **Globals**: teks Home/About, info kontak pusat, media sosial, pengaturan situs.
- **Loyalty (disiapkan, belum dipakai)**: tidak ada UI; cukup pastikan Customers punya ID stabil dan Orders menyimpan sumber (`web`) agar stamp dari scan QR/ESB bisa ditambahkan nanti.

## 8. Alur checkout & pembayaran

1. Keranjang disimpan di browser (beans/merch saja).
2. Checkout: tamu atau login; isi kontak, alamat (dengan kode pos), lalu pilih layanan kurir dari tarif real-time, atau Ambil di Cabang.
3. Server menghitung ulang harga dari database (harga dari browser tidak dipercaya), cek stok, membuat Order `pending` **dan menahan stok** selama pending, lalu meminta token Midtrans Snap.
4. Popup Snap terbuka; pelanggan membayar di Midtrans (data kartu tidak pernah melewati server kita).
5. **Notifikasi Midtrans (webhook)** diverifikasi tanda tangannya lalu status dicek ulang ke API Midtrans; hanya ini yang mengubah Order menjadi `paid`. Webhook harus idempoten.
6. Pelanggan diarahkan ke halaman status pesanan (tamu via link bertoken, juga dikirim lewat email). Email konfirmasi ke pelanggan dan notifikasi ke admin.
7. Order `pending` yang kedaluwarsa/gagal di Midtrans menjadi `expired`/`cancelled` dan stok yang ditahan dilepas. *(Keputusan Claude: tahan stok saat pending agar tidak terjadi oversell.)*

## 9. Keamanan

- Aturan akses ditulis untuk setiap koleksi dan **diuji otomatis** (pelanggan hanya lihat pesanannya sendiri; hanya admin ubah harga/produk; tamu lihat pesanan hanya dengan token).
- Harga & total selalu dihitung di server.
- Status lunas hanya dari webhook Midtrans terverifikasi.
- Rahasia (Midtrans, database, email, Payload secret) di environment variable, tidak pernah di git.
- Rate limit + honeypot pada form publik (kontak, B2B, daftar akun).
- Password di-hash, lockout login, verifikasi email (bawaan Payload).

## 10. Keputusan teknis (dipilih oleh Claude, boleh dikoreksi)

- Next.js App Router + Payload CMS 3 dalam satu aplikasi; TypeScript.
- Database Postgres; media di object storage lewat adapter yang bisa diganti; deploy demo di Vercel. **Portabilitas** (keputusan pemilik: pindah hosting setelah demo): hindari fitur yang hanya ada di Vercel; aplikasi harus bisa jalan sebagai server Node biasa dengan Postgres dan storage S3-compatible mana pun.
- Email transaksional via Resend.
- i18n: URL berprefix bahasa (`/id/...`, `/en/...`), ID default; lokalisasi field Payload untuk konten.
- SEO: metadata per halaman, `hreflang`, sitemap, data terstruktur (LocalBusiness per cabang, Product).
- Google Maps lewat embed iframe per cabang (tanpa API key berbayar).
- WhatsApp lewat tautan `wa.me` dengan pesan terisi otomatis.
- Gambar via komponen gambar Next.js (AVIF/WebP, ukuran responsif).
- Kode diorganisir per fitur, rapi; README menjelaskan struktur.

## 11. Diserahkan ke builder

Struktur folder, pustaka animasi (CSS dulu; GSAP hanya bila perlu), detail komponen, bentuk keranjang, desain placeholder gambar, strategi tes selain aturan akses & webhook, dan urutan pengerjaan.
