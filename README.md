# Form Ajuan Vendor (Pelatihan & Sertifikasi)

Aplikasi berbasis **Google Apps Script** untuk manajemen pengajuan pelatihan dan sertifikasi dari vendor. Data akan otomatis tersimpan ke Google Spreadsheet dan lampiran akan diunggah ke Google Drive.

## Fitur Utama

- **UI Modern & Responsif**: Menggunakan Plus Jakarta Sans, animasi halus, dan desain premium.
- **Multi-Spreadsheet Storage**: Menyimpan data ke beberapa spreadsheet sekaligus untuk redundansi.
- **Otomatisasi Google Drive**: Mengunggah brosur/proposal ke folder Drive tertentu secara otomatis.
- **Smart Formatting**: Format mata uang (Rupiah) otomatis di spreadsheet.
- **Akses Kontrol File**: Lampiran diatur agar bisa dilihat oleh siapa saja yang memiliki link (Anyone with the link can view).

## Struktur Proyek

- `code.gs`: Logika backend (Google Apps Script).
- `Index.html`: Interface frontend (HTML, CSS, JS).

## Cara Penggunaan

1. Buat Google Spreadsheet baru.
2. Buka **Extensions > Apps Script**.
3. Salin kode dari `code.gs` dan `Index.html`.
4. Sesuaikan `sheetUrls` di `code.gs` dengan URL Spreadsheet Anda.
5. Deploy sebagai **Web App**.

---
*Dibuat dengan ❤️ menggunakan Google Apps Script.*
