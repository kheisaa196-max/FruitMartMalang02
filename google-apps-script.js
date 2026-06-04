/**
 * ═══════════════════════════════════════════════════════
 *  FRESH FRUIT PREMIUM STORE — Google Apps Script
 *  
 *  CARA DEPLOY:
 *  1. Buka Google Spreadsheet Anda
 *  2. Klik Extensions → Apps Script
 *  3. Hapus semua kode yang ada
 *  4. Copy-paste SELURUH kode di file ini
 *  5. Klik Deploy → New Deployment
 *     - Type: Web App
 *     - Execute as: Me
 *     - Who has access: Anyone
 *  6. Klik Deploy → Copy URL deployment
 *  7. Paste URL ke app.js baris: const SCRIPT_URL = "..."
 * ═══════════════════════════════════════════════════════
 */

// ── KONFIGURASI ─────────────────────────────────────────
const SHEET_NAME = "Orders"; // Nama sheet/tab spreadsheet

// ── HEADER KOLOM (baris 1 otomatis dibuat jika kosong) ──
const HEADERS = [
  "Tanggal", "Nama", "No.HP", "Alamat", "Produk", "Jumlah", "Catatan", "Status"
];

// ────────────────────────────────────────────────────────
//  doGet — untuk test koneksi via browser
// ────────────────────────────────────────────────────────
function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({
      status:  "ok",
      message: "Fresh Fruit Premium Store — API aktif ✅",
      time:    new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })
    }))
    .setMimeType(ContentService.MimeType.JSON);
}

// ────────────────────────────────────────────────────────
//  doPost — terima data order dari website
// ────────────────────────────────────────────────────────
function doPost(e) {
  try {
    // ── 1. Parse data dari request ──
    // Mendukung KEDUA format: JSON body dan URLSearchParams
    let data = {};

    // Format 1: application/x-www-form-urlencoded → e.parameter.data
    if (e.parameter && e.parameter.data) {
      try {
        data = JSON.parse(decodeURIComponent(e.parameter.data));
      } catch (parseErr) {
        Logger.log("Parse error (parameter.data): " + parseErr.message);
      }
    }

    // Format 2: application/json → e.postData.contents
    if (Object.keys(data).length === 0 && e.postData && e.postData.contents) {
      try {
        data = JSON.parse(e.postData.contents);
      } catch (parseErr) {
        Logger.log("Parse error (postData): " + parseErr.message);
      }
    }

    Logger.log("Data diterima: " + JSON.stringify(data));

    // Validasi data wajib
    if (!data.nama || !data.nohp || !data.produk) {
      return jsonResponse("error", "Data tidak lengkap. Field nama, nohp, dan produk wajib diisi.");
    }

    // ── 2. Ambil / buat sheet ──
    const ss    = SpreadsheetApp.getActiveSpreadsheet();
    let sheet   = ss.getSheetByName(SHEET_NAME);

    // Buat sheet baru jika belum ada
    if (!sheet) {
      sheet = ss.insertSheet(SHEET_NAME);
    }

    // ── 3. Buat header jika sheet masih kosong ──
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);

      // Style header
      const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
      headerRange.setBackground("#22C55E");
      headerRange.setFontColor("#FFFFFF");
      headerRange.setFontWeight("bold");
      headerRange.setHorizontalAlignment("center");
      sheet.setFrozenRows(1);
    }

    // ── 4. Tambahkan baris data baru ──
    const now = new Date().toLocaleString("id-ID", {
      timeZone:   "Asia/Jakarta",
      year:       "numeric",
      month:      "2-digit",
      day:        "2-digit",
      hour:       "2-digit",
      minute:     "2-digit",
      second:     "2-digit",
    });

    sheet.appendRow([
      now,                          // Tanggal
      data.nama    || "",           // Nama
      data.nohp    || "",           // No.HP
      data.alamat  || "",           // Alamat
      data.produk  || "",           // Produk
      data.jumlah  || "",           // Jumlah
      data.catatan || "-",          // Catatan
      "Pending",                    // Status (default)
    ]);

    // ── 5. Auto-resize kolom ──
    sheet.autoResizeColumns(1, HEADERS.length);

    // ── 6. Kirim notifikasi email (opsional — hapus komentar jika ingin aktif) ──
    // sendEmailNotification(data);

    // ── 7. Return sukses ──
    return jsonResponse("success", `Order dari ${data.nama} berhasil disimpan.`);

  } catch (err) {
    Logger.log("ERROR doPost: " + err.message);
    return jsonResponse("error", "Terjadi kesalahan server: " + err.message);
  }
}

// ────────────────────────────────────────────────────────
//  Helper: buat JSON response dengan CORS header
// ────────────────────────────────────────────────────────
function jsonResponse(status, message) {
  const output = ContentService
    .createTextOutput(JSON.stringify({ status, message }))
    .setMimeType(ContentService.MimeType.JSON);

  return output;
}

// ────────────────────────────────────────────────────────
//  Helper (opsional): kirim email notifikasi order baru
// ────────────────────────────────────────────────────────
function sendEmailNotification(data) {
  const email   = Session.getActiveUser().getEmail(); // email pemilik spreadsheet
  const subject = `🛒 Order Baru — ${data.nama}`;
  const body    =
    `Order baru masuk!\n\n` +
    `Nama    : ${data.nama}\n` +
    `No. HP  : ${data.nohp}\n` +
    `Alamat  : ${data.alamat}\n` +
    `Produk  : ${data.produk}\n` +
    `Jumlah  : ${data.jumlah} kg\n` +
    `Catatan : ${data.catatan}\n\n` +
    `Waktu   : ${new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}`;

  MailApp.sendEmail(email, subject, body);
}

// ────────────────────────────────────────────────────────
//  TEST — Jalankan fungsi ini manual untuk verifikasi
//  Caranya: pilih fungsi "testInsert" lalu klik Run ▶
// ────────────────────────────────────────────────────────
function testInsert() {
  const fakeEvent = {
    postData: {
      contents: JSON.stringify({
        nama:    "Budi Santoso (Test)",
        nohp:    "081234567890",
        alamat:  "Jl. Merdeka No. 10, Malang, Jawa Timur 65111",
        produk:  "🍎 Apel Fuji Premium (Rp25.000/kg)",
        jumlah:  "3",
        catatan: "Test order — tolong abaikan",
      })
    },
    parameter: {}
  };

  const result = doPost(fakeEvent);
  Logger.log("Test result: " + result.getContent());

  // Verifikasi baris terakhir
  const sheet    = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const lastRow  = sheet.getLastRow();
  const lastData = sheet.getRange(lastRow, 1, 1, HEADERS.length).getValues()[0];
  Logger.log("Baris baru: " + JSON.stringify(lastData));
}

// ────────────────────────────────────────────────────────
//  TEST KONEKSI — Panggil URL deployment + /exec?test=1
// ────────────────────────────────────────────────────────
function testConnection() {
  Logger.log("✅ Apps Script aktif dan terhubung ke spreadsheet.");
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  Logger.log("Spreadsheet: " + ss.getName());
  Logger.log("Sheet: " + (ss.getSheetByName(SHEET_NAME) ? "✅ Ditemukan" : "❌ Tidak ditemukan — akan dibuat otomatis saat pertama order"));
}
