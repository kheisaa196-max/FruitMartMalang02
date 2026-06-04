# 🍓 Fresh Fruit Premium Store

Website UMKM e-commerce profesional untuk penjualan buah segar, setara Shopify landing page.
Terhubung ke Google Spreadsheet sebagai sistem order backend.

---

## 📋 Deskripsi Project

Fresh Fruit Premium Store adalah website mini e-commerce untuk UMKM buah segar yang:
- Menampilkan produk secara dinamis dari file JSON
- Memiliki fitur search & filter kategori real-time
- Menerima order melalui form yang tersimpan otomatis ke Google Spreadsheet
- Tampil profesional di semua perangkat (mobile, tablet, desktop)

---

## ✨ Fitur Lengkap

| Fitur | Status |
|-------|--------|
| Navbar sticky + blur scroll effect | ✅ |
| Hero section premium dengan animasi | ✅ |
| Load produk dari produk.json | ✅ |
| Skeleton loading saat data dimuat | ✅ |
| Grid produk responsive (4→2→1 kolom) | ✅ |
| Card produk: gambar/emoji, nama, harga, stok, badge, rating | ✅ |
| Search produk real-time | ✅ |
| Filter kategori buah | ✅ |
| Modal detail produk | ✅ |
| Form order dengan validasi lengkap | ✅ |
| Estimasi total harga otomatis | ✅ |
| Submit order → Google Spreadsheet via Apps Script | ✅ |
| Fallback WhatsApp jika GAS belum dikonfigurasi | ✅ |
| Toast notification sukses/error | ✅ |
| Scroll reveal animation | ✅ |
| Floating WhatsApp button | ✅ |
| Back to top button | ✅ |
| Section About, Testimoni, Footer lengkap | ✅ |
| SEO meta tags | ✅ |
| 100% Mobile responsive | ✅ |

---

## 🛠️ Tech Stack

- **HTML5** — Semantic markup, SEO meta tags
- **CSS3** — Custom properties, Grid, Flexbox, animasi, responsive
- **Vanilla JavaScript (ES2020)** — Fetch API, IntersectionObserver, async/await
- **JSON** — Data produk
- **Google Apps Script** — Backend serverless untuk menyimpan order
- **Google Spreadsheet** — Database order
- **Font Awesome 6** — Icons
- **Google Fonts** — Inter + Poppins

---

## 📁 Struktur Project

```
fruitmart-malang/
│
├── index.html        ← Halaman utama
├── style.css         ← Semua CSS
├── app.js            ← Semua JavaScript
├── produk.json       ← Data produk (edit di sini)
├── README.md         ← Dokumentasi ini
│
├── images/           ← Foto produk (opsional, ada emoji fallback)
│   ├── apel.jpg
│   ├── jeruk.jpg
│   ├── mangga.jpg
│   ├── pisang.jpg
│   ├── semangka.jpg
│   ├── anggur.jpg
│   ├── strawberry.jpg
│   ├── melon.jpg
│   ├── apel-hijau.jpg
│   ├── lemon.jpg
│   ├── mangga2.jpg
│   └── pepaya.jpg
│
└── assets/           ← Aset tambahan (opsional)
```

---

## 🚀 Cara Menjalankan

### Lokal dengan Live Server (Direkomendasikan)
1. Install ekstensi **Live Server** di VS Code
2. Klik kanan `index.html` → **Open with Live Server**
3. Website buka di `http://127.0.0.1:5500`

> **⚠️ Penting:** Jangan buka `index.html` langsung di browser (double-click).
> `fetch()` untuk `produk.json` membutuhkan web server.

### Alternatif — Python
```bash
cd fruitmart-malang
python -m http.server 8080
# Buka: http://localhost:8080
```

### Alternatif — Node.js
```bash
npx serve fruitmart-malang
```

---

## 📊 Setup Google Spreadsheet

### Langkah 1 — Buat Spreadsheet Baru
1. Buka [Google Sheets](https://sheets.google.com)
2. Buat spreadsheet baru, beri nama: **Fresh Fruit Premium — Orders**
3. Rename tab pertama (Sheet1) menjadi: **`Orders`**

### Langkah 2 — Buat Header Kolom
Isi baris **1** dengan header berikut:

| A | B | C | D | E | F | G |
|---|---|---|---|---|---|---|
| **Tanggal** | **Nama** | **No.HP** | **Alamat** | **Produk** | **Jumlah** | **Catatan** |

### Langkah 3 — Format Kolom (Opsional tapi Direkomendasikan)
- Kolom A (Tanggal): Format → Tanggal dan Waktu
- Baris 1: Bold, background hijau (#22C55E), teks putih
- Freeze baris 1: View → Freeze → 1 row

---

## ☁️ Deploy Google Apps Script

### Langkah 1 — Buka Apps Script
Di spreadsheet, klik menu:
**Extensions → Apps Script**

### Langkah 2 — Hapus Kode Default
Hapus semua kode yang ada di editor.

### Langkah 3 — Tempel Kode Berikut

```javascript
function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet()
                    .getSheetByName("Orders");

    if (!sheet) {
      throw new Error('Sheet "Orders" tidak ditemukan. Buat sheet dengan nama "Orders".');
    }

    const data = JSON.parse(e.postData.contents);

    // Validasi field wajib
    if (!data.nama || !data.nohp || !data.produk) {
      throw new Error("Data tidak lengkap.");
    }

    sheet.appendRow([
      new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" }),
      data.nama    || "",
      data.nohp    || "",
      data.alamat  || "",
      data.produk  || "",
      data.jumlah  || "",
      data.catatan || "-",
    ]);

    // Auto-resize kolom
    sheet.autoResizeColumns(1, 7);

    return ContentService
      .createTextOutput(JSON.stringify({
        status:  "success",
        message: "Order berhasil disimpan!",
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    console.error("Error:", error.message);
    return ContentService
      .createTextOutput(JSON.stringify({
        status:  "error",
        message: error.message,
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// Jalankan fungsi ini untuk test tanpa form
function testInsert() {
  const fake = {
    postData: {
      contents: JSON.stringify({
        nama:    "Test User",
        nohp:    "081234567890",
        alamat:  "Jl. Test No. 1, Malang, Jawa Timur",
        produk:  "🍎 Apel Fuji Premium (Rp25.000/kg)",
        jumlah:  "2",
        catatan: "Test order dari Apps Script",
      })
    }
  };
  const result = doPost(fake);
  Logger.log(result.getContent());
}
```

### Langkah 4 — Deploy Sebagai Web App
1. Klik tombol **Deploy** → **New deployment**
2. Klik ikon ⚙️ di "Select type" → pilih **Web app**
3. Isi konfigurasi:
   - **Description:** `Fresh Fruit Premium Order API`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
4. Klik **Deploy**
5. **Copy URL** yang muncul (format: `https://script.google.com/macros/s/XXXXX/exec`)

### Langkah 5 — Pasang URL di app.js
Buka `app.js`, cari baris di bagian atas:

```javascript
const SCRIPT_URL = "https://script.google.com/macros/s/GANTI_DENGAN_URL_ANDA/exec";
```

Ganti `GANTI_DENGAN_URL_ANDA` dengan URL dari langkah 4.

### Langkah 6 — Test
1. Buka website
2. Isi form order dan klik "Send Order"
3. Cek spreadsheet — data baru harus muncul

---

## 📱 Konfigurasi WhatsApp

Ganti nomor WhatsApp di `app.js`:
```javascript
const WA_NUMBER = "6281234567890";
// Format: kode negara (62) + nomor tanpa 0 di depan
// Contoh: 0812-3456-7890 → 6281234567890
```

---

## 🎨 Kustomisasi

### Ubah Warna Tema
Di `style.css`, edit bagian `:root`:
```css
:root {
  --g:   #22C55E;  /* Hijau utama */
  --o:   #F97316;  /* Oranye aksen */
}
```

### Ubah Data Bisnis
Cari dan ganti di `index.html`:
- `FreshFruit Premium` → Nama toko Anda
- `Jl. Buah Segar No. 12, Malang` → Alamat Anda
- `+62 812-3456-7890` → Nomor WhatsApp Anda
- `freshfruit.premium@gmail.com` → Email Anda

### Tambah Produk Baru
Edit `produk.json`, tambahkan objek baru:
```json
{
  "id": 13,
  "nama": "Nama Buah Baru",
  "harga": 30000,
  "gambar": "images/nama-file.jpg",
  "stok": 40,
  "kategori": "apel",
  "satuan": "kg",
  "rating": 4.8,
  "terjual": 50,
  "deskripsi": "Deskripsi singkat produk ini.",
  "emoji": "🍎",
  "badge": "Terlaris"
}
```

**Kategori yang tersedia:** `apel` · `jeruk` · `mangga` · `pisang` · `anggur` · `stroberi` · `semangka` · `melon` · `pepaya`

**Badge yang tersedia:** `Terlaris` · `Best Seller` · `Premium` · `Lokal` · `Limited` · `Organik` · `Import` · `""` (kosong)

---

## 📸 Foto Produk

- Letakkan di folder `images/`
- Nama file harus sesuai field `"gambar"` di `produk.json`
- Jika foto tidak ada → tampil **emoji** otomatis sebagai fallback
- Format: `.jpg`, `.jpeg`, `.png`, `.webp`
- Ukuran ideal: **800×800px**, format `.jpg` untuk loading cepat

**Sumber foto gratis:** [Unsplash](https://unsplash.com) · [Pexels](https://pexels.com) · [Pixabay](https://pixabay.com)

---

## 🌐 Deploy ke Hosting

### GitHub Pages (Gratis)
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/username/fresh-fruit-store.git
git push -u origin main
# Aktifkan GitHub Pages di Settings → Pages → Branch: main
```

### Netlify (Gratis, Drag & Drop)
1. Buka [netlify.com](https://netlify.com)
2. Drag & drop folder `fruitmart-malang` ke dashboard
3. Website langsung live!

### Vercel (Gratis)
```bash
npx vercel
```

---

## 📞 Dukungan

- **WhatsApp:** +62 812-3456-7890
- **Email:** freshfruit.premium@gmail.com
- **Lokasi:** Jl. Buah Segar No. 12, Malang, Jawa Timur

---

*© 2024 Fresh Fruit Premium Store · Dibuat dengan ❤️ di Malang, Jawa Timur*
