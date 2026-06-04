# 📊 Panduan Lengkap — Setup Google Spreadsheet

Ikuti langkah-langkah ini **TEPAT** agar data order masuk ke spreadsheet.

---

## ✅ LANGKAH 1 — Buat Google Spreadsheet

1. Buka [https://sheets.google.com](https://sheets.google.com)
2. Klik tombol **+** (Blank spreadsheet)
3. Beri nama spreadsheet: **Fresh Fruit Premium Orders**
4. Di tab bawah, klik kanan **Sheet1** → **Rename** → ketik: **`Orders`**
5. Biarkan sheet kosong — header akan dibuat otomatis oleh script

---

## ✅ LANGKAH 2 — Buka Apps Script

Di spreadsheet yang sudah dibuat:

1. Klik menu **Extensions** (atas)
2. Pilih **Apps Script**
3. Tab baru akan terbuka — ini editor kode Anda

---

## ✅ LANGKAH 3 — Paste Kode Apps Script

1. **Hapus semua** kode default yang ada (biasanya `function myFunction() {}`)
2. **Copy semua isi** file `google-apps-script.js` yang ada di folder project
3. **Paste** ke editor Apps Script
4. Tekan **Ctrl+S** untuk simpan, beri nama project: `FreshFruitOrders`

---

## ✅ LANGKAH 4 — Test Manual (WAJIB sebelum deploy)

1. Di dropdown fungsi (atas), pilih **`testInsert`**
2. Klik tombol **▶ Run**
3. Jika muncul popup "Authorization required" → klik **Review permissions** → pilih akun Gmail → klik **Advanced** → **Go to FreshFruitOrders (unsafe)** → **Allow**
4. Setelah selesai, buka kembali spreadsheet — harus ada **1 baris data test** muncul
5. Kalau data muncul ✅ — lanjut ke Langkah 5

---

## ✅ LANGKAH 5 — Deploy Sebagai Web App

1. Klik tombol **Deploy** (kanan atas) → **New deployment**
2. Klik ikon ⚙️ di sebelah "Select type" → pilih **Web app**
3. Isi konfigurasi:
   ```
   Description    : Fresh Fruit Premium API v1
   Execute as     : Me (your.email@gmail.com)
   Who has access : Anyone
   ```
   > ⚠️ **"Anyone"** wajib dipilih — jika pilih "Anyone with Google account" form tidak akan bisa kirim dari website
4. Klik **Deploy**
5. Klik **Authorize access** jika diminta
6. **Copy URL** yang muncul — formatnya:
   ```
   https://script.google.com/macros/s/AKfycbxxxxxxxxxx/exec
   ```

---

## ✅ LANGKAH 6 — Test URL Deployment

Sebelum pasang ke website, test URL dulu:

1. Buka tab browser baru
2. Paste URL deployment Anda
3. Harus muncul response seperti ini:
   ```json
   {
     "status": "ok",
     "message": "Fresh Fruit Premium Store — API aktif ✅",
     "time": "04/06/2024, 10:30:00"
   }
   ```
4. Kalau muncul response itu ✅ — URL sudah benar dan aktif

---

## ✅ LANGKAH 7 — Pasang URL ke Website

Buka file `app.js`, cari baris ini di bagian atas:

```javascript
const SCRIPT_URL = "https://script.google.com/macros/s/GANTI_DENGAN_URL_ANDA/exec";
```

Ganti dengan URL Anda:

```javascript
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxxxxxxxxxx/exec";
```

Simpan file `app.js`.

---

## ✅ LANGKAH 8 — Test Form Website

1. Buka website (via Live Server)
2. Isi form order lengkap
3. Klik **Send Order**
4. Harus muncul toast notifikasi hijau: **"✅ Order Terkirim!"**
5. Cek spreadsheet — data baru harus muncul dalam beberapa detik

---

## ❌ TROUBLESHOOTING — Masalah Umum

### Masalah: Data tidak masuk ke spreadsheet, malah buka WhatsApp

**Penyebab:** SCRIPT_URL salah atau Apps Script belum di-deploy dengan benar

**Solusi:**
1. Pastikan URL di `app.js` sudah benar (bukan placeholder `GANTI_DENGAN_URL_ANDA`)
2. Test URL di browser — harus muncul response JSON `"status": "ok"`
3. Jika URL benar tapi masih gagal → lakukan **re-deploy** (lihat di bawah)

---

### Masalah: URL sudah benar tapi masih tidak bisa

**Penyebab:** Versi deployment lama — setiap edit kode harus deploy ulang

**Solusi — Re-deploy:**
1. Di Apps Script, klik **Deploy** → **Manage deployments**
2. Klik ikon ✏️ (edit) di deployment yang aktif
3. Di "Version" pilih **New version**
4. Klik **Deploy**
5. URL sama, tidak perlu ganti di `app.js`

---

### Masalah: Error CORS di browser console

**Penyebab:** Apps Script tidak dikonfigurasi untuk menerima request dari domain lain

**Solusi:**
1. Pastikan di deployment: **Who has access = Anyone** (bukan "Anyone with Google account")
2. Lakukan re-deploy jika sudah pernah deploy dengan setting yang salah

---

### Masalah: `Authorization required` saat jalankan fungsi

**Solusi:**
1. Klik **Review permissions**
2. Pilih akun Gmail yang punya spreadsheet
3. Klik **Advanced** → **Go to FreshFruitOrders (unsafe)**
4. Klik **Allow**

---

### Masalah: Sheet "Orders" tidak ditemukan

**Solusi:** Script akan **membuat sheet "Orders" secara otomatis** saat order pertama masuk.
Tapi kalau mau dibuat manual: klik kanan tab sheet → Rename → ketik `Orders` (kapital O)

---

## 📋 Struktur Kolom Spreadsheet

| Kolom | Header | Isi | Contoh |
|-------|--------|-----|--------|
| A | Tanggal | Waktu order masuk (otomatis) | 04/06/2024, 10:30:00 |
| B | Nama | Nama pemesan | Budi Santoso |
| C | No.HP | Nomor WhatsApp | 081234567890 |
| D | Alamat | Alamat pengiriman lengkap | Jl. Merdeka No. 10, Malang |
| E | Produk | Nama produk + harga | 🍎 Apel Fuji Premium (Rp25.000/kg) |
| F | Jumlah | Jumlah pesanan | 3 |
| G | Catatan | Catatan tambahan | Tolong kirim pagi |
| H | Status | Status order (default: Pending) | Pending / Proses / Selesai |

---

## 💡 Tips Penggunaan Spreadsheet

- **Filter order**: Klik icon filter di header → filter kolom H (Status) untuk lihat order Pending
- **Update status**: Ganti isi kolom H dari "Pending" ke "Proses" atau "Selesai"
- **Export**: File → Download → Microsoft Excel (.xlsx) untuk laporan
- **Notifikasi email**: Hapus komentar di kode Apps Script untuk aktifkan fitur email otomatis

---

*Butuh bantuan? Hubungi via WhatsApp: +62 812-3456-7890*
