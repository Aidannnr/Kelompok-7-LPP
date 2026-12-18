# 🏭 Gudang Quest

**Game Manajemen Stok dengan Prediksi Permintaan (Simple Moving Average), Safety Stock & Reorder Point (ROP), serta Skoring Akurasi Restock**

Mata kuliah: Supply Chain & Management (PPIC / Inventory Control)

Gudang Quest adalah game *tycoon* pabrik berbasis web. Pemain mengelola beberapa pabrik (Roti, Mainan, Baterai, atau pabrik buatan sendiri). Setiap **hari** pemain membaca riwayat permintaan, menentukan service level dan lead time, lalu memutuskan **berapa unit yang dipesan**. Pasar lalu disimulasikan (ada event acak: lonjakan atau pasar sepi). Keputusan dinilai dengan **akurasi (100% − APE)** dan **penalti stockout/overstock**. Skor menjadi koin, dan koin menaikkan **level pabrik**. Permintaan aktual otomatis masuk ke jendela SMA hari berikutnya, jadi permainan terus berlanjut.

## Fitur
- 8 input per hari: D₁, D₂, D₃, lead time (L), service level (faktor Z), stok saat ini, jumlah pesanan pemain, bobot penalti
- Perhitungan: SMA, standar deviasi, Safety Stock `SS = Z × σ × √L`, ROP `= D̄ × L + SS`, Q ideal, APE, akurasi, penalti, skor
- Pembanding: Weighted Moving Average (polymorphism)
- Grafik Chart.js: permintaan vs prediksi vs ROP, skor & akurasi per hari
- Tombol **Analisis dengan AI** (Claude API, dengan fallback AI lokal berbasis aturan)
- Export riwayat ke CSV/JSON dan import data permintaan dari file (fs.promises)
- CRUD Pabrik (Produk) dan Ronde

## Kebutuhan
- Node.js 26 atau 27 (memakai `fetch`, `process.loadEnvFile`, `node --test` bawaan)

## Instalasi
```bash
npm install
npm install-scripts approve sqlite3   # hanya bila npm memblokir install script sqlite3
cp .env.example .env                  # opsional: isi ANTHROPIC_API_KEY
npm start
```
Buka http://localhost:3000. Database SQLite dibuat otomatis di `data/gudang-quest.sqlite` dan diisi 3 pabrik contoh.

Perintah lain: `npm run dev` (auto-reload), `npm run seed` (reset database), `npm test` (uji rumus).

## Struktur folder
```
app.js                 entry point Express
config/database.js     koneksi Sequelize (SQLite)
models/                Produk, Ronde, Kejadian + relasi
classes/               Prediksi (parent), SimpleMovingAverage, WeightedMovingAverage,
                       KalkulatorStok, SkorRestock, SimulasiHari
utils/                 statistik.js (rumus), fileIO.js (fs.promises), ai.js (API AI), seed.js
routes/                index, produk, ronde, ai
views/                 layout.ejs, home.ejs, produk/form.ejs, ronde/main.ejs, ronde/hasil.ejs, ronde/edit.ejs, error.ejs
public/                css, js (Chart.js & tombol AI)
tests/                 unit test rumus
docs/LAPORAN.md        kerangka laporan 8 bagian
```

## Pemenuhan rubrik
| Kriteria | Implementasi |
|---|---|
| A. OOP | `Prediksi` (parent abstrak: `data`, `namaProduk`, `hitung()`, `hitungSigma()`, `cekLonjakan()`) → child `SimpleMovingAverage` & `WeightedMovingAverage` meng-override `hitung()`. Class mandiri: `KalkulatorStok`, `SkorRestock`, `SimulasiHari` |
| B. Algoritma (CPMK-1) | rata-rata, standar deviasi sampel, tabel Z + invers normal (Acklam), SS, ROP, Q ideal, APE, akurasi, penalti, skor, MAPE |
| C. Async (3 proses) | (1) query Sequelize + transaksi, (2) export CSV/JSON & import file dengan `fs.promises`, (3) `fetch` ke API AI |
| D. EJS | `layout.ejs` via express-ejs-layouts; halaman home, form (main), results (hasil) + form pabrik & edit |
| E. Sequelize | `Produk` 1–N `Ronde`, `Kejadian` N–1 `Ronde`; CRUD lengkap Produk & Ronde |
| CPMK-2 (AI) | tombol "Analisis dengan AI" di halaman hasil → `POST /ai/analisis/:id` → Claude Messages API |

## Rumus
```
SMA      F = (D₁ + D₂ + D₃) / 3
σ        = √[ Σ(Dᵢ − D̄)² / (n − 1) ]
SS       = Z × σ × √L
ROP      = D̄ × L + SS
Q*       = max(0, ROP + D̄ − stok saat ini)
APE      = |Q − Q*| / Q* × 100%
Akurasi  = 100% − APE           (dibatasi 0–100)
Penalti  = bobot penalti × (2 × unit stockout + unit overstock)
Skor     = Akurasi × bobot skor pabrik − Penalti
```


## Pembaruan v3 (Interactive Isometric Tycoon)
- **Dunia isometrik lebih luas & ceria**: Lobi & resepsionis mint-hijau, area packing & kasir bergaya restoran dengan **progress ring hijau**, jalan raya dengan zebra cross & mobil, truk pengiriman, dan 4 **zona ekspansi** (`Kantin`, `Cold Storage`, `VIP Lounge`, `Kantor Eksekutif`).
- **Kontrol kamera bebas**: Drag untuk geser peta, scroll untuk zoom, tombol `Reset`, `x1 / x2`, siklus `Siang / Sore / Malam`, `Mute`, dan `Fullscreen`.
- **Multi-User & Tambah Staf**:
  - Model & route `Pemain` (`/pemain`): ganti profil aktif & tambah akun pemain baru.
  - Model & route `Staf` (`/staf`): tambah pekerja/karakter (Picker, Admin, Operator, Kurir, Supervisor, VIP Buyer) langsung ke lantai game atau via mode *Pilih Posisi di Peta*.
  - Model & route `Zona` (`/zona`): buka ekspansi ruangan & panen koin dari popup uang hijau di peta (`POST /zona/collect`).
- **Tetap 100% kompatibel** dengan perhitungan PPIC (`SMA`, `σ`, `SS`, `ROP`, `APE`, `Akurasi`, `Skor`), grafik Chart.js, analisis AI, dan `npm test`.
