'use strict';
/*
 * Konfigurasi pembayaran donasi download CV & Surat Lamaran.
 * Diisi oleh Owner/admin. Selama kosong, pembayaran belum aktif dan
 * download bersih tidak bisa dibuka (pratinjau tetap ber-watermark).
 *
 * Cara mengaktifkan:
 * 1. qrisImage: path/URL gambar QRIS resmi, mis. "qris-rayliziie.png"
 *    (upload gambarnya ke repo yang sama). qrisName: nama penerima di QRIS.
 * 2. transfers: daftar rekening/e-wallet, contoh format:
 *    { label: "BCA", number: "NOMOR-REKENING", name: "Nama Penerima" }
 *    { label: "DANA", number: "08xxxxxxxxxx", name: "Nama Penerima" }
 * 3. unlockCodeHash: hash SHA-256 (hex) dari kode buka kunci yang admin
 *    berikan ke pembayar setelah bukti pembayaran diverifikasi manual.
 *    Kode aslinya JANGAN ditulis di sini. Buat hash-nya, misalnya:
 *    printf %s "KODE-RAHASIA" | sha256sum
 *    Ganti kode berkala; siapa pun yang tahu kode bisa membuka download.
 *
 * Catatan jujur: situs ini statis tanpa server, jadi verifikasi pembayaran
 * dilakukan manual oleh admin lewat bukti yang dikirim pembayar. Kode buka
 * kunci adalah gerbang sederhana, bukan sistem pembayaran otomatis.
 */
window.RAYLIZIIE_PAYMENT = {
  qrisImage: '',
  qrisName: '',
  transfers: [],
  adminContact: 'https://www.instagram.com/akar.tuntas',
  unlockCodeHash: ''
};
