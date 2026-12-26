'use strict';
/*
 * Generator dokumen Rayliziie Official: invoice, kwitansi, surat lamaran, CV.
 * CV & surat lamaran: pratinjau ber-watermark; PDF bersih dibuka dengan
 * donasi minimal Rp1.000 (QRIS/transfer) + kode buka kunci dari admin
 * setelah bukti pembayaran diverifikasi manual. Situs statis tanpa server:
 * bukti pembayaran tidak dikirim ke server mana pun dari halaman ini.
 */

var DONASI_MIN = 1000;

/* Ukuran kertas (mm, potret) + tipografi & margin profesional per jenis dokumen.
   Margin CV 15-18mm, surat lamaran 20mm sisi / 18mm atas-bawah, A5 12mm.
   Font cetak: CV 10-11pt, lamaran 11-12pt (A5 lebih kecil). */
var KERTAS = {
  'a4':     { label: 'A4', lebar: 210, tinggi: 297, marginCv: { x: 16, y: 15 }, marginLamaran: { x: 20, y: 18 }, marginUmum: { x: 18, y: 16 }, fontCv: 10.5, fontLamaran: 11.5, lhCv: 1.5, lhLamaran: 1.58, foto: { w: 30, h: 40, bulat: 32 } },
  'f4':     { label: 'F4 / Folio', lebar: 215, tinggi: 330, marginCv: { x: 16, y: 15 }, marginLamaran: { x: 20, y: 18 }, marginUmum: { x: 18, y: 16 }, fontCv: 10.5, fontLamaran: 11.5, lhCv: 1.5, lhLamaran: 1.58, foto: { w: 30, h: 40, bulat: 32 } },
  'legal':  { label: 'Legal', lebar: 216, tinggi: 356, marginCv: { x: 17, y: 16 }, marginLamaran: { x: 20, y: 18 }, marginUmum: { x: 18, y: 16 }, fontCv: 10.5, fontLamaran: 11.5, lhCv: 1.5, lhLamaran: 1.58, foto: { w: 30, h: 40, bulat: 32 } },
  'letter': { label: 'Letter', lebar: 216, tinggi: 279, marginCv: { x: 16, y: 15 }, marginLamaran: { x: 20, y: 18 }, marginUmum: { x: 18, y: 16 }, fontCv: 10.5, fontLamaran: 11.5, lhCv: 1.5, lhLamaran: 1.58, foto: { w: 30, h: 40, bulat: 32 } },
  'a5':     { label: 'A5', lebar: 148, tinggi: 210, marginCv: { x: 12, y: 12 }, marginLamaran: { x: 12, y: 12 }, marginUmum: { x: 12, y: 12 }, fontCv: 9.8, fontLamaran: 10.5, lhCv: 1.45, lhLamaran: 1.5, foto: { w: 24, h: 32, bulat: 26 } }
};
function marginKertas(kunci, jenis) {
  var k = KERTAS[kunci] || KERTAS.a4;
  if (jenis === 'cv') return k.marginCv;
  if (jenis === 'lamaran') return k.marginLamaran;
  return k.marginUmum;
}
function fontKertas(kunci, jenis) {
  var k = KERTAS[kunci] || KERTAS.a4;
  if (jenis === 'cv') return { pt: k.fontCv, lh: k.lhCv };
  if (jenis === 'lamaran') return { pt: k.fontLamaran, lh: k.lhLamaran };
  return { pt: 11, lh: 1.55 };
}
function bersihNamaFile(teks) {
  return String(teks || '').trim().replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}
function namaFileDokumen(jenis, nama, posisi) {
  var n = bersihNamaFile(nama) || 'Nama';
  var pos = bersihNamaFile(posisi);
  if (jenis === 'cv') return 'CV_' + n + (pos ? '_' + pos : '');
  if (jenis === 'lamaran') return 'SuratLamaran_' + n + (pos ? '_' + pos : '');
  return (jenis === 'invoice' ? 'Invoice' : 'Kwitansi') + '_' + n;
}
function buatPesanWA(d) {
  d = d || {};
  var perusahaan = String(d.perusahaan || '').split('\n')[0].trim();
  var baris = [];
  baris.push('Selamat pagi/siang Bapak/Ibu HRD' + (perusahaan ? ' ' + perusahaan : '') + ',');
  baris.push('Perkenalkan saya ' + (d.nama || '[Nama Lengkap]') + '. Saya melihat informasi lowongan untuk posisi ' +
    (d.posisi || '[Nama Posisi]') + (d.sumber ? ' di ' + d.sumber : '') + '.');
  baris.push('');
  var keahlian = d.keahlianUtama || '';
  baris.push('Saya memiliki pengalaman' + (d.bidang ? ' di bidang ' + d.bidang : '') +
    (keahlian ? ' dengan keahlian utama ' + keahlian : '') +
    '. Terlampir CV saya dalam format PDF untuk menjadi bahan pertimbangan.');
  baris.push('');
  baris.push('Terima kasih atas waktu dan kesempatannya, Bapak/Ibu.');
  return baris.join('\n');
}
var KATEGORI_TEMPLATE = [
  { id: 'semua', label: 'Semua' },
  { id: 'sederhana-ats', label: 'Sederhana & ATS' },
  { id: 'fresh-graduate', label: 'Fresh Graduate' },
  { id: 'kreatif', label: 'Kreatif' },
  { id: 'korporat', label: 'Korporat' },
  { id: 'eksekutif-tech', label: 'Eksekutif & Tech' }
];
function labelKategori(id) {
  var k = KATEGORI_TEMPLATE.filter(function (x) { return x.id === id; })[0];
  return k ? k.label : id;
}
var TEMPLATE_CV = [
  { id: 'klasik-ats', nama: 'Sederhana ATS Hitam-Putih', kategori: 'sederhana-ats', deskripsi: 'Satu kolom teks murni, paling aman untuk screening ATS HRD.' },
  { id: 'modern-minimal', nama: 'Modern Minimal', kategori: 'sederhana-ats', deskripsi: 'Bersih dan ringkas, tetap ramah ATS.' },
  { id: 'fresh-graduate', nama: 'Fresh Graduate Modern', kategori: 'fresh-graduate', deskripsi: 'Dua kolom biru-teal + foto, pendidikan dan magang di depan.' },
  { id: 'dua-kolom-foto', nama: 'Dua Kolom Foto', kategori: 'fresh-graduate', deskripsi: 'Sidebar navy dengan foto bulat, cocok entry-level.' },
  { id: 'kreatif-teal', nama: 'Kreatif & Desain', kategori: 'kreatif', deskripsi: 'Teal-coral, tautan portofolio dan software ditonjolkan.' },
  { id: 'hijau-segar', nama: 'Hijau Segar', kategori: 'kreatif', deskripsi: 'Aksen hijau segar dengan foto bulat.' },
  { id: 'korporat-navy', nama: 'Profesional Korporat Navy & Gold', kategori: 'korporat', deskripsi: 'Header navy garis emas, fokus metrik dan sertifikasi.' },
  { id: 'biru-korporat', nama: 'Biru Korporat', kategori: 'korporat', deskripsi: 'Header biru profesional untuk perusahaan formal.' },
  { id: 'eksekutif', nama: 'Eksekutif Senior / Director', kategori: 'eksekutif-tech', deskripsi: 'Prestisius, menonjolkan skala P&L, tim, dan transformasi.' },
  { id: 'teknologi-data', nama: 'Spesialis Teknologi / Data', kategori: 'eksekutif-tech', deskripsi: '4 kartu KPI di atas, fokus tech stack dan dampak terukur.' }
];
var TEMPLATE_LAMARAN = [
  { id: 'formal-klasik', nama: 'Formal Klasik', kategori: 'sederhana-ats', deskripsi: 'Format baku Indonesia: Perihal, Kepada Yth., daftar lampiran.' },
  { id: 'modern-ringkas', nama: 'Modern Ringkas', kategori: 'sederhana-ats', deskripsi: 'Singkat dan langsung ke inti, cocok portal karir.' },
  { id: 'via-email', nama: 'Via Email', kategori: 'sederhana-ats', deskripsi: 'Subjek email [Posisi] - [Nama] siap kirim.' },
  { id: 'fresh-graduate', nama: 'Fresh Graduate', kategori: 'fresh-graduate', deskripsi: 'Kop biru-teal senada CV Fresh Graduate, tonjolkan magang & IPK.' },
  { id: 'magang', nama: 'Magang / Internship', kategori: 'fresh-graduate', deskripsi: 'Permohonan magang untuk mahasiswa dan lulusan baru.' },
  { id: 'kreatif-agensi', nama: 'Kreatif / Agensi', kategori: 'kreatif', deskripsi: 'Monogram geometris teal-coral, pembukaan persuasif.' },
  { id: 'spg-retail', nama: 'Sales / Retail', kategori: 'kreatif', deskripsi: 'Penjualan, SPG, dan layanan pelanggan toko.' },
  { id: 'eksekutif-korporat', nama: 'Eksekutif / Korporat', kategori: 'korporat', deskripsi: 'Kop navy-gold senada CV Korporat, nada strategis.' },
  { id: 'admin', nama: 'Admin / Staff Kantor', kategori: 'korporat', deskripsi: 'Administrasi, data, dan perkantoran.' },
  { id: 'teknisi-operator', nama: 'Teknisi / Operator', kategori: 'eksekutif-tech', deskripsi: 'Lapangan, produksi, dan keselamatan kerja.' }
];
var DESAIN_CV = TEMPLATE_CV.map(function (t) { return t.id; });
var GAYA_LAMARAN = TEMPLATE_LAMARAN.map(function (t) { return t.id; });
function filterTemplate(daftarMeta, kategori) {
  if (!kategori || kategori === 'semua') return daftarMeta.slice();
  return daftarMeta.filter(function (t) { return t.kategori === kategori; });
}
var KPI_CONTOH = ['6+ Tahun Pengalaman', '15+ Proyek / Model', 'S2 Data Science', 'Tim 8+ Analis'];
function daftarKPI(nilai) {
  var isi = (nilai || []).map(function (v) { return String(v || '').trim(); }).filter(Boolean);
  if (isi.length) return { items: isi.slice(0, 4), contoh: false };
  return { items: KPI_CONTOH.slice(), contoh: true };
}
var FOTO_MAKS_BYTE = 5 * 1024 * 1024;

function validasiFoto(file) {
  if (!file) return { ok: false, pesan: 'Pilih berkas foto terlebih dahulu.' };
  var tipe = String(file.type || '').toLowerCase();
  if (tipe !== 'image/jpeg' && tipe !== 'image/png') {
    return { ok: false, pesan: 'Foto harus berformat JPG atau PNG.' };
  }
  if (!(Number(file.size) > 0)) return { ok: false, pesan: 'Berkas foto kosong atau tidak terbaca.' };
  if (Number(file.size) > FOTO_MAKS_BYTE) return { ok: false, pesan: 'Ukuran foto maksimal 5 MB. Kompres atau pilih foto lain.' };
  return { ok: true };
}

function validasiNominal(nominal) {
  var n = Number(nominal);
  if (!isFinite(n) || n < DONASI_MIN) return { ok: false, pesan: 'Nominal donasi minimal Rp1.000.' };
  return { ok: true, nominal: Math.round(n) };
}

function sha256Hex(teks) {
  if (typeof crypto !== 'undefined' && crypto.subtle && crypto.subtle.digest) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(teks)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) {
        return ('0' + b.toString(16)).slice(-2);
      }).join('');
    });
  }
  if (typeof require === 'function') {
    return Promise.resolve(require('crypto').createHash('sha256').update(teks).digest('hex'));
  }
  return Promise.reject(new Error('SHA-256 tidak tersedia di browser ini.'));
}

function cekKodeBuka(kode, hashTersimpan) {
  if (!hashTersimpan) return Promise.resolve(false);
  return sha256Hex(String(kode || '').trim()).then(function (h) {
    return h.toLowerCase() === String(hashTersimpan).trim().toLowerCase();
  });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { validasiNominal: validasiNominal, sha256Hex: sha256Hex, cekKodeBuka: cekKodeBuka, DONASI_MIN: DONASI_MIN, KERTAS: KERTAS, DESAIN_CV: DESAIN_CV, GAYA_LAMARAN: GAYA_LAMARAN, validasiFoto: validasiFoto, FOTO_MAKS_BYTE: FOTO_MAKS_BYTE, marginKertas: marginKertas, fontKertas: fontKertas, namaFileDokumen: namaFileDokumen, buatPesanWA: buatPesanWA, KATEGORI_TEMPLATE: KATEGORI_TEMPLATE, TEMPLATE_CV: TEMPLATE_CV, TEMPLATE_LAMARAN: TEMPLATE_LAMARAN, filterTemplate: filterTemplate, daftarKPI: daftarKPI, KPI_CONTOH: KPI_CONTOH, labelKategori: labelKategori };
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {
    var docTabs = document.querySelectorAll('[data-doc-tab]');
    if (!docTabs.length) return;
    var cfg = window.RAYLIZIIE_PAYMENT || {};
    var forms = document.querySelectorAll('[data-doc-form]');
    var unlocked = false;
    try { unlocked = sessionStorage.getItem('rayliziie-doc-unlocked') === '1'; } catch (e) { unlocked = false; }
    var fotoDataUrl = '';

    function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    function fv(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
    function baris(teks) { return esc(teks).replace(/\n/g, '<br>'); }
    function daftar(teks) {
      return String(teks || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    }
    function rupiah(n) { return 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID'); }
    function tglIndo(iso) {
      if (!iso) return '';
      var bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
      var d = new Date(iso + 'T00:00:00');
      return isNaN(d) ? iso : d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
    }
    function jenisAktif() {
      var aktif = document.querySelector('[data-doc-tab].on');
      return aktif ? aktif.getAttribute('data-doc-tab') : 'invoice';
    }
    function berbayar(jenis) { return jenis === 'cv' || jenis === 'lamaran'; }

    /* ---------- Isi dokumen ---------- */
    function isiInvoice() {
      var qty = parseFloat(fv('inv-qty')) || 0, harga = parseFloat(fv('inv-harga')) || 0;
      return '<h2>INVOICE</h2><p class="muted">No. ' + esc(fv('inv-nomor') || '-') + ' · ' + tglIndo(fv('inv-tanggal')) + '</p>' +
        '<p><b>Dari:</b><br>' + baris(fv('inv-dari') || 'Nama usaha Anda') + '</p>' +
        '<p><b>Tagihan kepada:</b><br>' + baris(fv('inv-kepada') || 'Nama klien') + '</p>' +
        '<table><tr><th>Deskripsi</th><th class="right">Qty</th><th class="right">Harga</th><th class="right">Subtotal</th></tr>' +
        '<tr><td>' + esc(fv('inv-item') || 'Jasa/produk') + '</td><td class="right">' + qty + '</td><td class="right">' + rupiah(harga) + '</td><td class="right">' + rupiah(qty * harga) + '</td></tr>' +
        '<tr><td colspan="3" class="right total">Total</td><td class="right total">' + rupiah(qty * harga) + '</td></tr></table>' +
        '<p class="muted">' + baris(fv('inv-catatan')) + '</p>' +
        '<div class="sig">Hormat kami,<br><br><br><b>' + esc(fv('inv-ttd') || 'Nama Anda') + '</b></div>';
    }
    function isiKwitansi() {
      return '<h2>KWITANSI</h2><p class="muted">No. ' + esc(fv('kwi-nomor') || '-') + '</p>' +
        '<table><tr><td style="width:38%">Telah terima dari</td><td>: <b>' + esc(fv('kwi-dari') || '-') + '</b></td></tr>' +
        '<tr><td>Uang sejumlah</td><td>: <b>' + rupiah(parseFloat(fv('kwi-jumlah')) || 0) + '</b></td></tr>' +
        '<tr><td>Untuk pembayaran</td><td>: ' + esc(fv('kwi-untuk') || '-') + '</td></tr></table>' +
        '<div class="sig">' + esc(fv('kwi-kota') || '') + ', ' + tglIndo(fv('kwi-tanggal')) + '<br><br><br><b>' + esc(fv('kwi-ttd') || 'Nama penerima') + '</b></div>';
    }

    function dataLamaran() {
      return {
        kota: fv('lam-kota'), tanggal: tglIndo(fv('lam-tanggal')),
        tujuan: fv('lam-tujuan') || 'Bapak/Ibu HRD', perusahaan: fv('lam-perusahaan'),
        nama: fv('lam-nama') || 'Nama Anda', pendidikan: fv('lam-pendidikan'),
        posisi: fv('lam-posisi') || 'posisi yang tersedia', telepon: fv('lam-telepon'),
        email: fv('lam-email'), isi: fv('lam-isi'), sumber: fv('lam-sumber'),
        alasan: fv('lam-alasan'), bidang: fv('lam-bidang'), keahlianUtama: fv('lam-keahlian'),
        pencapaian: daftar(fv('lam-pencapaian')), linkedin: fv('lam-linkedin'),
        portofolio: Boolean(document.getElementById('lam-portofolio') && document.getElementById('lam-portofolio').checked)
      };
    }
    function namaPerusahaan(d) { return String(d.perusahaan || '').split('\n')[0].trim(); }
    function kepalaLamaran(d) {
      return '<p class="lam-tanggal">' + esc(d.kota) + (d.kota && d.tanggal ? ', ' : '') + esc(d.tanggal) + '</p>' +
        '<p class="lam-tujuan">Kepada Yth.<br><b>' + esc(d.tujuan) + '</b>' +
        (d.perusahaan ? '<br>' + baris(d.perusahaan) : '') + '<br>di tempat</p>';
    }
    function identitasLamaran(d) {
      var rows = [['Nama', d.nama], ['Pendidikan terakhir', d.pendidikan], ['No. telepon', d.telepon], ['Email', d.email]]
        .filter(function (r) { return r[1]; })
        .map(function (r) { return '<tr><td style="width:34%">' + r[0] + '</td><td>: ' + esc(r[1]) + '</td></tr>'; }).join('');
      return '<table class="doc-plain">' + rows + '</table>';
    }
    function kalimatAlasan(d) {
      if (!d.alasan) return '';
      var p = namaPerusahaan(d);
      return ' Saya memiliki ketertarikan yang besar terhadap ' + (p ? esc(p) : 'perusahaan ini') +
        ' karena ' + esc(d.alasan) + ', dan yakin latar belakang saya dapat memberikan kontribusi nyata bagi tim Bapak/Ibu.';
    }
    function blokPencapaian(d) {
      if (!d.pencapaian || !d.pencapaian.length) return '';
      return '<p>Beberapa pencapaian dan keterampilan utama saya yang relevan dengan posisi ini meliputi:</p>' +
        '<ul class="doc-list">' + d.pencapaian.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>';
    }
    function blokLampiran(d, kata) {
      return '<p>' + (kata || 'Bersama surat ini') + ', saya lampirkan <b>CV</b>' +
        (d.portofolio ? ' dan <b>Portofolio</b>' : '') +
        ' untuk menjadi bahan pertimbangan Bapak/Ibu. Besar harapan saya untuk dapat berdiskusi lebih lanjut mengenai bagaimana saya dapat mendukung target ' +
        (namaPerusahaan(d) ? esc(namaPerusahaan(d)) : 'perusahaan') + ' melalui sesi wawancara.</p>';
    }
    function inisial(nama) {
      return String(nama || '').trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('') || 'A';
    }
    function kopLamaran(d, kelas) {
      var kontak = [d.telepon, d.email, d.linkedin].filter(Boolean).join(' | ');
      return '<div class="lam-kop ' + kelas + '"><div><p class="lam-kop-nama">' + esc(d.nama) + '</p>' +
        (kontak ? '<p class="lam-kop-kontak">' + esc(kontak) + '</p>' : '') + '</div></div>';
    }
    function daftarLampiran(d) {
      var items = ['Curriculum Vitae (CV)'];
      if (d.portofolio) items.push('Portofolio');
      items.push('Fotokopi ijazah dan transkrip nilai', 'Fotokopi KTP', 'Pas foto terbaru');
      return '<p class="lam-lampiran"><b>Lampiran:</b></p><ol class="doc-list lam-lampiran-list">' +
        items.map(function (i) { return '<li>' + i + '</li>'; }).join('') + '</ol>';
    }
    function tandaTangan(d) {
      var kontak = [];
      if (d.telepon) kontak.push('No. HP / WhatsApp: ' + esc(d.telepon));
      if (d.email) kontak.push('Email: ' + esc(d.email));
      if (d.linkedin) kontak.push('LinkedIn / Portofolio: ' + esc(d.linkedin));
      return '<div class="sig lam-sig">Hormat saya,<br><br><br><b>' + esc(d.nama) + '</b>' +
        (kontak.length ? '<br><span class="lam-sig-kontak">' + kontak.join('<br>') + '</span>' : '') + '</div>';
    }
    var LAMARAN = {
      'formal-klasik': function (d) {
        return '<p class="lam-tanggal">' + esc(d.kota) + (d.kota && d.tanggal ? ', ' : '') + esc(d.tanggal) + '</p>' +
          '<p class="lam-perihal">Perihal: Lamaran Pekerjaan — ' + esc(d.posisi) + '</p>' +
          '<p class="lam-tujuan">Kepada Yth.<br><b>' + esc(d.tujuan) + '</b>' +
          (d.perusahaan ? '<br>' + baris(d.perusahaan) : '') + '<br>di tempat</p>' + '<p>Dengan hormat,</p>' +
          '<p>Saya yang bertanda tangan di bawah ini:</p>' + identitasLamaran(d) +
          '<p>Dengan ini mengajukan lamaran untuk posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' berdasarkan informasi lowongan yang saya peroleh dari ' + esc(d.sumber) : '') + '.' + kalimatAlasan(d) + '</p>' +
          (d.isi ? '<p>' + esc(d.isi) + '</p>' : '') + blokPencapaian(d) +
          '<p>Saya bersedia mengikuti seluruh tahapan seleksi dan memberikan keterangan lebih lanjut apabila diperlukan.</p>' +
          blokLampiran(d) +
          '<p>Demikian surat lamaran ini saya sampaikan. Atas perhatian dan kesempatan yang diberikan, saya mengucapkan terima kasih.</p>' +
          daftarLampiran(d) + tandaTangan(d);
      },
      'modern-ringkas': function (d) {
        return kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Saya, <b>' + esc(d.nama) + '</b>' + (d.pendidikan ? ' (' + esc(d.pendidikan) + ')' : '') +
          ', bermaksud melamar posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' yang saya ketahui dari ' + esc(d.sumber) : '') + '.' + kalimatAlasan(d) + '</p>' +
          (d.isi ? '<p>' + esc(d.isi) + '</p>' : '') + blokPencapaian(d) +
          blokLampiran(d, 'CV terlampir') +
          '<p>Saya siap dihubungi' + (d.telepon ? ' di ' + esc(d.telepon) : '') + (d.email ? ' atau ' + esc(d.email) : '') + ' untuk proses seleksi berikutnya. Terima kasih atas waktu dan pertimbangan Bapak/Ibu.</p>' +
          tandaTangan(d);
      },
      'fresh-graduate': function (d) {
        return kopLamaran(d, 'lam-kop-teal') + kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Saya yang bertanda tangan di bawah ini:</p>' + identitasLamaran(d) +
          '<p>Sebagai lulusan baru' + (d.pendidikan ? ' dari ' + esc(d.pendidikan) : '') +
          ', saya mengajukan lamaran untuk posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' berdasarkan informasi dari ' + esc(d.sumber) : '') + '.' + kalimatAlasan(d) + '</p>' +
          (d.isi ? '<p>' + esc(d.isi) + '</p>' : '') + blokPencapaian(d) +
          '<p>Selama masa studi dan kegiatan yang saya ikuti, saya terbiasa belajar cepat, bekerja dalam tim, dan menyelesaikan tugas sesuai tenggat. Saya menyadari pengalaman kerja saya masih terbatas, namun saya berkomitmen untuk belajar dan bertumbuh bersama perusahaan.</p>' +
          blokLampiran(d) +
          '<p>Demikian surat lamaran ini saya buat dengan sebenar-benarnya. Atas perhatian Bapak/Ibu, saya mengucapkan terima kasih.</p>' +
          tandaTangan(d);
      },
      'via-email': function (d) {
        return '<p class="lam-subjek"><b>Subjek Email:</b> ' + esc(d.posisi) + ' - ' + esc(d.nama) + '</p>' +
          kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Melalui email ini, saya mengajukan lamaran untuk posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' yang saya lihat melalui ' + esc(d.sumber) : '') + '.' + kalimatAlasan(d) + '</p>' +
          (d.isi ? '<p>' + esc(d.isi) + '</p>' : '') + blokPencapaian(d) +
          blokLampiran(d, 'Bersama email ini') +
          '<p>Saya bersedia mengikuti tahapan seleksi, baik secara daring maupun luring, sesuai jadwal perusahaan. Terima kasih atas waktu dan perhatian Bapak/Ibu.</p>' +
          tandaTangan(d);
      },
      'magang': function (d) {
        return kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Saya yang bertanda tangan di bawah ini:</p>' + identitasLamaran(d) +
          '<p>Mengajukan permohonan magang untuk posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' berdasarkan informasi dari ' + esc(d.sumber) : '') + '.' + kalimatAlasan(d) + '</p>' +
          (d.isi ? '<p>' + esc(d.isi) + '</p>' : '') + blokPencapaian(d) +
          '<p>Saya ingin menerapkan ilmu yang saya pelajari, memahami proses kerja nyata, dan belajar dari tim yang berpengalaman. Saya bersedia mengikuti aturan, jadwal, dan penugasan selama masa magang, serta menjaga kerahasiaan data perusahaan.</p>' +
          blokLampiran(d) +
          '<p>Demikian permohonan ini saya sampaikan. Atas perhatian Bapak/Ibu, saya mengucapkan terima kasih.</p>' + tandaTangan(d);
      },
      'kreatif-agensi': function (d) {
        var kontak = [d.telepon, d.email, d.linkedin].filter(Boolean).join(' | ');
        return '<div class="lam-kop lam-kop-kreatif"><span class="lam-monogram" aria-hidden="true">' + esc(inisial(d.nama)) + '</span><div>' +
          '<p class="lam-kop-nama">' + esc(d.nama) + '</p>' +
          (kontak ? '<p class="lam-kop-kontak">' + esc(kontak) + '</p>' : '') + '</div></div>' +
          kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Saya, <b>' + esc(d.nama) + '</b>' + (d.pendidikan ? ' (' + esc(d.pendidikan) + ')' : '') +
          ', melamar posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' berdasarkan informasi dari ' + esc(d.sumber) : '') + '.' + kalimatAlasan(d) + '</p>' +
          (d.isi ? '<p>' + esc(d.isi) + '</p>' : '') + blokPencapaian(d) +
          (d.linkedin ? '<p>Karya dan portofolio saya dapat dilihat di <b>' + esc(d.linkedin) + '</b>. Saya terbiasa menerjemahkan brief menjadi karya visual yang rapi, tepat waktu, dan sesuai identitas brand.</p>' : '') +
          blokLampiran(d) +
          '<p>Terima kasih atas waktu dan pertimbangan Bapak/Ibu. Saya siap mempresentasikan portofolio pada sesi wawancara.</p>' + tandaTangan(d);
      },
      'spg-retail': function (d) {
        return kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Saya, <b>' + esc(d.nama) + '</b>' + (d.pendidikan ? ' (' + esc(d.pendidikan) + ')' : '') +
          ', melamar posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' berdasarkan informasi lowongan dari ' + esc(d.sumber) : '') + '.' + kalimatAlasan(d) + '</p>' +
          (d.isi ? '<p>' + esc(d.isi) + '</p>' : '') + blokPencapaian(d) +
          '<p>Saya terbiasa melayani pelanggan dengan ramah, menjelaskan produk dengan jujur, menjaga kerapian area pajang, dan bekerja dengan target penjualan. Saya bersedia bekerja dengan jadwal shift, termasuk akhir pekan dan hari libur, sesuai kebutuhan toko.</p>' +
          blokLampiran(d) +
          '<p>Atas perhatian Bapak/Ibu, saya mengucapkan terima kasih.</p>' + tandaTangan(d);
      },
      'eksekutif-korporat': function (d) {
        return kopLamaran(d, 'lam-kop-navy') + kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Saya, <b>' + esc(d.nama) + '</b>' + (d.pendidikan ? ' (' + esc(d.pendidikan) + ')' : '') +
          ', mengajukan lamaran untuk posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' berdasarkan informasi lowongan dari ' + esc(d.sumber) : '') + '.' + kalimatAlasan(d) + '</p>' +
          (d.isi ? '<p>' + esc(d.isi) + '</p>' : '') + blokPencapaian(d) +
          '<p>Fokus saya adalah nilai strategis: pertumbuhan yang terukur, efisiensi biaya, dan kepemimpinan tim yang akuntabel. Saya terbiasa bekerja dengan target, anggaran, dan indikator kinerja yang jelas, serta melaporkan hasil secara transparan kepada manajemen.</p>' +
          blokLampiran(d) +
          '<p>Atas perhatian dan kesempatan wawancara yang diberikan, saya mengucapkan terima kasih.</p>' + tandaTangan(d);
      },
      'admin': function (d) {
        return kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Saya, <b>' + esc(d.nama) + '</b>' + (d.pendidikan ? ' (' + esc(d.pendidikan) + ')' : '') +
          ', mengajukan lamaran untuk posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' berdasarkan informasi dari ' + esc(d.sumber) : '') + '.' + kalimatAlasan(d) + '</p>' +
          (d.isi ? '<p>' + esc(d.isi) + '</p>' : '') + blokPencapaian(d) +
          '<p>Saya terbiasa mengelola dokumen dan data secara rapi, teliti memeriksa angka dan berkas, menyusun laporan, serta berkoordinasi melalui email dan aplikasi perkantoran. Saya menjaga kerahasiaan data perusahaan dan menyelesaikan pekerjaan sesuai tenggat.</p>' +
          blokLampiran(d) +
          '<p>Atas perhatian Bapak/Ibu, saya mengucapkan terima kasih.</p>' + tandaTangan(d);
      },
      'teknisi-operator': function (d) {
        return kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Saya, <b>' + esc(d.nama) + '</b>' + (d.pendidikan ? ' (' + esc(d.pendidikan) + ')' : '') +
          ', melamar posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' berdasarkan informasi lowongan dari ' + esc(d.sumber) : '') + '.' + kalimatAlasan(d) + '</p>' +
          (d.isi ? '<p>' + esc(d.isi) + '</p>' : '') + blokPencapaian(d) +
          '<p>Saya memahami pentingnya keselamatan kerja, penggunaan alat pelindung diri, perawatan peralatan, dan pencatatan hasil kerja. Saya bersedia bekerja shift, mengikuti pelatihan, dan mematuhi standar operasional perusahaan.</p>' +
          blokLampiran(d) +
          '<p>Atas perhatian Bapak/Ibu, saya mengucapkan terima kasih.</p>' + tandaTangan(d);
      }
    };

    function dataCV() {
      var kontakBaris = [fv('cv-kota'), fv('cv-telepon'), fv('cv-email'), fv('cv-linkedin'), fv('cv-kontak')]
        .filter(Boolean).join(' | ');
      return {
        nama: fv('cv-nama') || 'Nama Anda', jabatan: fv('cv-jabatan'), kontak: kontakBaris,
        ringkasan: fv('cv-ringkasan'), pengalaman: daftar(fv('cv-pengalaman')),
        pendidikan: daftar(fv('cv-pendidikan')),
        hard: fv('cv-hard'), soft: fv('cv-soft'), bahasa: fv('cv-bahasa'),
        keahlian: daftar(fv('cv-keahlian').replace(/,/g, '\n')),
        sertifikasi: daftar(fv('cv-sertifikasi')),
        linkedin: fv('cv-linkedin'),
        kpi: daftarKPI([fv('cv-kpi1'), fv('cv-kpi2'), fv('cv-kpi3'), fv('cv-kpi4')])
      };
    }
    function seksiCV(judul, isiHtml) {
      return isiHtml ? '<section class="cv-sec"><h3>' + judul + '</h3>' + isiHtml + '</section>' : '';
    }
    function daftarHtml(items) {
      return items.length ? '<ul class="cv-list">' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' : '';
    }
    /* Baris tanpa tanda "-" = judul entri (Posisi | Perusahaan — Periode),
       baris diawali "-" = poin pencapaian di bawahnya. */
    function entriHtml(items) {
      if (!items.length) return '';
      var html = '', poin = [];
      function tutupPoin() {
        if (poin.length) { html += daftarHtml(poin); poin = []; }
      }
      items.forEach(function (barisItem) {
        if (/^[-\u2022]\s*/.test(barisItem)) poin.push(barisItem.replace(/^[-\u2022]\s*/, ''));
        else { tutupPoin(); html += '<p class="cv-entri"><b>' + esc(barisItem) + '</b></p>'; }
      });
      tutupPoin();
      return html;
    }
    function keahlianHtml(d) {
      var grup = [['Hard Skills', d.hard], ['Soft Skills', d.soft], ['Bahasa', d.bahasa]]
        .filter(function (g) { return g[1]; })
        .map(function (g) { return '<li><b>' + g[0] + ':</b> ' + esc(g[1]) + '</li>'; });
      var lain = d.keahlian.map(function (i) { return '<li>' + esc(i) + '</li>'; });
      var semua = grup.concat(lain);
      return semua.length ? '<ul class="cv-list">' + semua.join('') + '</ul>' : '';
    }
    function badanCV(d) {
      return seksiCV('Ringkasan Profesional', d.ringkasan ? '<p>' + baris(d.ringkasan) + '</p>' : '') +
        seksiCV('Pengalaman Kerja', entriHtml(d.pengalaman)) +
        seksiCV('Pendidikan', entriHtml(d.pendidikan)) +
        seksiCV('Keahlian', keahlianHtml(d)) +
        seksiCV('Sertifikasi / Pelatihan', daftarHtml(d.sertifikasi));
    }
    function tampilFoto() {
      var t = document.getElementById('cv-foto-tampil');
      return Boolean(fotoDataUrl) && (!t || t.checked);
    }
    function fotoHtml(bentuk) {
      return tampilFoto()
        ? '<img class="cv-photo cv-photo-' + bentuk + '" src="' + fotoDataUrl + '" alt="Foto ' + esc(fv('cv-nama') || 'pelamar') + '">'
        : '';
    }
    function kepalaFoto(d, bentuk, isiKepala) {
      return '<div class="cv-head-flex"><div class="cv-head-text">' + isiKepala + '</div>' + fotoHtml(bentuk) + '</div>';
    }
    var CV = {
      'klasik-ats': function (d) {
        return '<div class="cv cv-ats">' + kepalaFoto(d, 'kotak', '<h2>' + esc(d.nama) + '</h2>' +
          '<p class="cv-sub">' + esc(d.jabatan) + '</p><p class="muted">' + esc(d.kontak) + '</p>') + badanCV(d) + '</div>';
      },
      'modern-minimal': function (d) {
        return '<div class="cv cv-minimal">' + kepalaFoto(d, 'bulat', '<h2>' + esc(d.nama) + '</h2>' +
          '<p class="cv-sub">' + esc(d.jabatan) + (d.kontak ? ' — ' + esc(d.kontak) : '') + '</p>') + badanCV(d) + '</div>';
      },
      'fresh-graduate': function (d) {
        return '<div class="cv cv-fresh2"><aside class="cv-side">' + fotoHtml('bulat') +
          '<h2>' + esc(d.nama) + '</h2><p class="cv-sub">' + esc(d.jabatan || 'Lulusan Baru') + '</p>' +
          seksiCV('Profil', d.ringkasan ? '<p>' + baris(d.ringkasan) + '</p>' : '') +
          seksiCV('Kontak', d.kontak ? '<p class="cv-side-contact">' + baris(d.kontak) + '</p>' : '') +
          seksiCV('Keahlian', keahlianHtml(d)) +
          '</aside><div class="cv-main">' +
          seksiCV('Pendidikan', entriHtml(d.pendidikan)) +
          seksiCV('Magang & Pengalaman', entriHtml(d.pengalaman)) +
          seksiCV('Sertifikasi / Pelatihan', daftarHtml(d.sertifikasi)) + '</div></div>';
      },
      'dua-kolom-foto': function (d) {
        return '<div class="cv cv-duakolom"><aside class="cv-side">' + fotoHtml('bulat') +
          '<h2>' + esc(d.nama) + '</h2><p class="cv-sub">' + esc(d.jabatan) + '</p>' +
          '<p class="cv-side-contact">' + baris(d.kontak) + '</p>' +
          seksiCV('Keahlian', keahlianHtml(d)) +
          seksiCV('Pendidikan', entriHtml(d.pendidikan)) +
          '</aside><div class="cv-main">' +
          seksiCV('Ringkasan Profesional', d.ringkasan ? '<p>' + baris(d.ringkasan) + '</p>' : '') +
          seksiCV('Pengalaman Kerja', entriHtml(d.pengalaman)) + '</div></div>';
      },
      'kreatif-teal': function (d) {
        return '<div class="cv cv-teal"><aside class="cv-side">' + fotoHtml('bulat') + '<h2>' + esc(d.nama) + '</h2>' +
          '<p class="cv-sub">' + esc(d.jabatan) + '</p><p class="cv-side-contact">' + baris(d.kontak) + '</p>' +
          (d.linkedin ? '<p class="cv-portfolio">Portofolio: <b>' + esc(d.linkedin) + '</b></p>' : '') +
          seksiCV('Software & Keahlian', keahlianHtml(d)) + '</aside><div class="cv-main">' +
          seksiCV('Ringkasan Profesional', d.ringkasan ? '<p>' + baris(d.ringkasan) + '</p>' : '') +
          seksiCV('Pengalaman Kerja', entriHtml(d.pengalaman)) +
          seksiCV('Pendidikan', entriHtml(d.pendidikan)) + '</div></div>';
      },
      'hijau-segar': function (d) {
        return '<div class="cv cv-hijau">' + kepalaFoto(d, 'bulat', '<h2>' + esc(d.nama) + '</h2>' +
          '<p class="cv-sub">' + esc(d.jabatan) + '</p><p class="muted">' + esc(d.kontak) + '</p>') + badanCV(d) + '</div>';
      },
      'korporat-navy': function (d) {
        return '<div class="cv cv-navy"><div class="cv-head">' + kepalaFoto(d, 'kotak', '<h2>' + esc(d.nama) + '</h2>' +
          '<p>' + esc(d.jabatan) + '</p><p class="cv-head-contact">' + esc(d.kontak) + '</p>') +
          '<div class="cv-gold-line" aria-hidden="true"></div></div>' + badanCV(d) + '</div>';
      },
      'biru-korporat': function (d) {
        return '<div class="cv cv-biru"><div class="cv-head">' + kepalaFoto(d, 'kotak', '<h2>' + esc(d.nama) + '</h2>' +
          '<p>' + esc(d.jabatan) + '</p><p class="cv-head-contact">' + esc(d.kontak) + '</p>') + '</div>' + badanCV(d) + '</div>';
      },
      'eksekutif': function (d) {
        return '<div class="cv cv-exec">' + kepalaFoto(d, 'kotak', '<p class="cv-exec-kicker">Curriculum Vitae — Eksekutif</p><h2>' + esc(d.nama) + '</h2>' +
          '<p class="cv-sub">' + esc(d.jabatan) + '</p><p class="muted">' + esc(d.kontak) + '</p>') +
          seksiCV('Ringkasan Eksekutif — Skala & Dampak', d.ringkasan ? '<p>' + baris(d.ringkasan) + '</p><p class="cv-exec-hint">Tulis skala yang Anda kelola: nilai P&amp;L/anggaran, jumlah tim, dan tonggak transformasi.</p>' : '') +
          seksiCV('Pengalaman Kepemimpinan', entriHtml(d.pengalaman)) +
          seksiCV('Pendidikan', entriHtml(d.pendidikan)) +
          seksiCV('Keahlian', keahlianHtml(d)) +
          seksiCV('Sertifikasi Eksekutif / Pelatihan', daftarHtml(d.sertifikasi)) + '</div>';
      },
      'teknologi-data': function (d) {
        var kartu = d.kpi.items.map(function (i) {
          return '<div class="cv-kpi-card"><b>' + esc(i) + '</b></div>';
        }).join('');
        return '<div class="cv cv-tech"><aside class="cv-side">' + fotoHtml('bulat') +
          '<h2>' + esc(d.nama) + '</h2><p class="cv-sub">' + esc(d.jabatan) + '</p>' +
          '<p class="cv-side-contact">' + baris(d.kontak) + '</p>' +
          seksiCV('Tech Stack & Keahlian', keahlianHtml(d)) +
          seksiCV('Pendidikan', entriHtml(d.pendidikan)) +
          '</aside><div class="cv-main">' +
          '<div class="cv-kpi' + (d.kpi.contoh ? ' cv-kpi-contoh' : '') + '">' + kartu + '</div>' +
          (d.kpi.contoh ? '<p class="cv-kpi-note">Kartu KPI di atas masih contoh — isi kolom KPI pada formulir dengan angka Anda. Contoh ini tidak ikut tercetak.</p>' : '') +
          seksiCV('Ringkasan Profesional', d.ringkasan ? '<p>' + baris(d.ringkasan) + '</p>' : '') +
          seksiCV('Pengalaman Kerja', entriHtml(d.pengalaman)) +
          seksiCV('Sertifikasi / Pelatihan', daftarHtml(d.sertifikasi)) + '</div></div>';
      }
    };

    function kertasAktif() {
      var sel = document.getElementById('paper-size');
      var kunci = sel ? sel.value : 'a4';
      return KERTAS[kunci] ? kunci : 'a4';
    }
    function terapkanKertas() {
      var kunci = kertasAktif();
      var k = KERTAS[kunci];
      var jenis = jenisAktif();
      var m = marginKertas(kunci, jenis);
      var f = fontKertas(kunci, jenis);
      var out = document.getElementById('doc-preview');
      if (out) {
        out.style.aspectRatio = k.lebar + ' / ' + k.tinggi;
        out.setAttribute('data-paper', kunci);
        /* Pratinjau meniru proporsi cetak: padding % terhadap lebar kertas. */
        out.style.padding = (m.y / k.lebar * 100) + '% ' + (m.x / k.lebar * 100) + '%';
        var lebarPx = out.clientWidth || 640;
        var skala = lebarPx / (k.lebar / 25.4 * 96);
        var fontPx = Math.max(9, Math.min(16.5, f.pt * 96 / 72 * skala));
        out.style.fontSize = fontPx + 'px';
        out.style.lineHeight = f.lh;
        out.style.setProperty('--foto-w', (k.foto.w / 25.4 * 96 * skala) + 'px');
        out.style.setProperty('--foto-h', (k.foto.h / 25.4 * 96 * skala) + 'px');
        out.style.setProperty('--foto-bulat', (k.foto.bulat / 25.4 * 96 * skala) + 'px');
      }
      var gaya = document.getElementById('paper-print-style');
      if (!gaya) {
        gaya = document.createElement('style');
        gaya.id = 'paper-print-style';
        document.head.appendChild(gaya);
      }
      gaya.textContent = '@page{size:' + k.lebar + 'mm ' + k.tinggi + 'mm;margin:' + m.y + 'mm ' + m.x + 'mm}' +
        '@media print{.doc-preview{font-size:' + f.pt + 'pt!important;line-height:' + f.lh + '!important;padding:0!important}' +
        '.cv-photo{width:' + k.foto.w + 'mm;height:' + k.foto.h + 'mm}' +
        '.cv-photo-bulat{width:' + k.foto.bulat + 'mm;height:' + k.foto.bulat + 'mm}}';
      var info = document.getElementById('paper-info');
      if (info) info.textContent = 'Ukuran ' + k.label + ': ' + k.lebar + ' x ' + k.tinggi + ' mm · margin ' + m.x + 'mm sisi / ' + m.y + 'mm atas-bawah · font ' + f.pt + 'pt. Pratinjau mengikuti proporsi kertas; PDF mengikuti ukuran ini.';
    }

    function renderDoc() {
      terapkanKertas();
      var jenis = jenisAktif();
      var out = document.getElementById('doc-preview');
      if (!out) return;
      var html;
      if (jenis === 'invoice') html = isiInvoice();
      else if (jenis === 'kwitansi') html = isiKwitansi();
      else if (jenis === 'lamaran') {
        var gaya = fv('lam-gaya') || 'formal-klasik';
        html = '<div class="lamaran lamaran-' + esc(gaya) + '">' + (LAMARAN[gaya] || LAMARAN['formal-klasik'])(dataLamaran()) + '</div>';
      } else {
        var desain = fv('cv-desain') || 'klasik-ats';
        html = (CV[desain] || CV['klasik-ats'])(dataCV());
      }
      var wm = berbayar(jenis) && !unlocked;
      out.innerHTML = '<div class="doc-sheet">' + html +
        (wm ? '<div class="doc-watermark" aria-hidden="true"><span>PT RAYLIZIIE MEDIA DIGITAL — PRATINJAU</span></div>' : '') +
        '</div>';
      out.classList.toggle('is-watermarked', wm);
      var waBox = document.getElementById('lam-wa');
      if (waBox) waBox.value = buatPesanWA(dataLamaran());
      perbaruiTombol();
    }

    /* ---------- Tombol download & modal pembayaran ---------- */
    function perbaruiTombol() {
      var btn = document.getElementById('btn-print-doc');
      var btnWm = document.getElementById('btn-print-watermark');
      var status = document.getElementById('doc-pay-status');
      var jenis = jenisAktif();
      if (btn) btn.textContent = berbayar(jenis) && !unlocked
        ? 'Download PDF Bersih (Donasi min. Rp1.000)'
        : 'Cetak / Simpan PDF';
      if (btnWm) btnWm.style.display = berbayar(jenis) && !unlocked ? '' : 'none';
      if (status) {
        status.textContent = !berbayar(jenis)
          ? 'Invoice & kwitansi gratis tanpa watermark.'
          : unlocked
            ? 'Terbuka: PDF bersih tanpa watermark siap diunduh di sesi ini. Terima kasih atas donasinya.'
            : 'Pratinjau CV & surat lamaran ber-watermark. Donasi minimal Rp1.000 untuk PDF bersih, atau unduh versi watermark gratis.';
      }
    }
    var judulAsli = document.title;
    function cetak() {
      var jenis = jenisAktif();
      if (jenis === 'cv') document.title = namaFileDokumen('cv', fv('cv-nama'), fv('cv-jabatan'));
      else if (jenis === 'lamaran') document.title = namaFileDokumen('lamaran', fv('lam-nama'), fv('lam-posisi'));
      else if (jenis === 'invoice') document.title = namaFileDokumen('invoice', fv('inv-nomor'));
      else document.title = namaFileDokumen('kwitansi', fv('kwi-nomor'));
      window.print();
    }
    window.addEventListener('afterprint', function () { document.title = judulAsli; });
    window.addEventListener('resize', function () { terapkanKertas(); });

    var modal = document.getElementById('pay-modal');
    function bukaModal() {
      if (!modal) return;
      renderMetode();
      modal.hidden = false;
      document.body.classList.add('modal-open');
      var first = modal.querySelector('input, button');
      if (first) first.focus();
    }
    function tutupModal() {
      if (!modal) return;
      modal.hidden = true;
      document.body.classList.remove('modal-open');
    }
    function pembayaranAktif() {
      return Boolean(cfg.qrisImage) || (Array.isArray(cfg.transfers) && cfg.transfers.length > 0);
    }
    function renderMetode() {
      var box = document.getElementById('pay-methods');
      if (!box) return;
      if (!pembayaranAktif()) {
        box.innerHTML = '<p class="pay-note"><b>Pembayaran belum diaktifkan admin.</b> QRIS/rekening resmi belum dipasang di halaman ini, jadi donasi belum bisa diterima lewat sini. Hubungi admin untuk info pembayaran, atau unduh versi watermark gratis.</p>';
        return;
      }
      var html = '';
      if (cfg.qrisImage) {
        html += '<div class="pay-method"><h4>QRIS</h4><img class="pay-qris" src="' + esc(cfg.qrisImage) + '" alt="Kode QRIS pembayaran">' +
          (cfg.qrisName ? '<p>a.n. ' + esc(cfg.qrisName) + '</p>' : '') +
          '<p class="muted">Pindai dengan aplikasi bank/e-wallet apa pun, isi nominal sesuai pilihan Anda.</p></div>';
      }
      (cfg.transfers || []).forEach(function (t) {
        html += '<div class="pay-method"><h4>Transfer ' + esc(t.label) + '</h4>' +
          '<p class="pay-number">' + esc(t.number) + '</p><p>a.n. ' + esc(t.name) + '</p></div>';
      });
      box.innerHTML = html;
    }
    function nominalTerpilih() {
      var custom = fv('pay-custom');
      if (custom) return validasiNominal(custom);
      var aktif = document.querySelector('[data-nominal].on');
      return validasiNominal(aktif ? aktif.getAttribute('data-nominal') : 0);
    }
    function pesanModal(teks, ok) {
      var el = document.getElementById('pay-msg');
      if (el) { el.textContent = teks; el.className = 'pay-msg' + (ok ? ' ok' : ' err'); }
    }

    var kategoriAktif = 'semua';
    function buatKartu(meta, selectId, wadahId) {
      var wadah = document.getElementById(wadahId);
      var sel = document.getElementById(selectId);
      if (!wadah || !sel) return;
      wadah.innerHTML = filterTemplate(meta, kategoriAktif).map(function (t) {
        return '<button type="button" class="tpl-card' + (sel.value === t.id ? ' on' : '') + '" data-tpl="' + t.id + '" aria-pressed="' + (sel.value === t.id) + '">' +
          '<b>' + esc(t.nama) + '</b><span class="tpl-card-kat">' + esc(labelKategori(t.kategori)) + '</span>' +
          '<span class="tpl-card-desc">' + esc(t.deskripsi) + '</span></button>';
      }).join('');
      wadah.querySelectorAll('[data-tpl]').forEach(function (kartu) {
        kartu.addEventListener('click', function () {
          sel.value = kartu.getAttribute('data-tpl');
          buatSemuaKartu();
          renderDoc();
        });
      });
    }
    function buatSemuaKartu() {
      buatKartu(TEMPLATE_CV, 'cv-desain', 'cv-picker');
      buatKartu(TEMPLATE_LAMARAN, 'lam-gaya', 'lam-picker');
    }
    function terapkanKategori(kat) {
      kategoriAktif = kat;
      document.querySelectorAll('[data-kategori]').forEach(function (chip) {
        chip.classList.toggle('on', chip.getAttribute('data-kategori') === kat);
      });
      [['cv-desain', TEMPLATE_CV], ['lam-gaya', TEMPLATE_LAMARAN]].forEach(function (pasang) {
        var sel = document.getElementById(pasang[0]);
        var terlihat = filterTemplate(pasang[1], kat);
        if (sel && terlihat.length && !terlihat.some(function (t) { return t.id === sel.value; })) {
          sel.value = terlihat[0].id;
        }
      });
      buatSemuaKartu();
      renderDoc();
    }
    document.querySelectorAll('[data-kategori]').forEach(function (chip) {
      chip.addEventListener('click', function () { terapkanKategori(chip.getAttribute('data-kategori')); });
    });
    function perbaruiFilterBar() {
      var bar = document.getElementById('tpl-filter');
      if (bar) bar.style.display = berbayar(jenisAktif()) ? '' : 'none';
    }

    docTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        docTabs.forEach(function (t) { t.classList.remove('on'); });
        tab.classList.add('on');
        forms.forEach(function (f) { f.style.display = f.getAttribute('data-doc-form') === tab.getAttribute('data-doc-tab') ? '' : 'none'; });
        perbaruiFilterBar();
        renderDoc();
      });
    });
    document.querySelectorAll('[data-doc-form] input, [data-doc-form] textarea, [data-doc-form] select').forEach(function (el) {
      el.addEventListener('input', renderDoc);
      el.addEventListener('change', renderDoc);
    });

    var paperSel = document.getElementById('paper-size');
    if (paperSel) paperSel.addEventListener('change', renderDoc);

    var fotoInput = document.getElementById('cv-foto');
    var fotoStatus = document.getElementById('cv-foto-status');
    var fotoHapus = document.getElementById('cv-foto-hapus');
    function statusFoto(teks, ok) {
      if (fotoStatus) { fotoStatus.textContent = teks; fotoStatus.style.color = ok ? 'var(--teal-dark)' : '#C53030'; }
      if (fotoHapus) fotoHapus.style.display = fotoDataUrl ? '' : 'none';
    }
    if (fotoInput) fotoInput.addEventListener('change', function () {
      var file = fotoInput.files && fotoInput.files[0];
      var hasil = validasiFoto(file);
      if (!hasil.ok) {
        fotoDataUrl = '';
        fotoInput.value = '';
        statusFoto(hasil.pesan, false);
        renderDoc();
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        fotoDataUrl = String(reader.result || '');
        statusFoto('Foto terpasang di pratinjau CV. Foto hanya di browser Anda, tidak diunggah ke server.', true);
        renderDoc();
      };
      reader.onerror = function () {
        fotoDataUrl = '';
        statusFoto('Foto tidak dapat dibaca. Coba berkas JPG/PNG lain.', false);
        renderDoc();
      };
      reader.readAsDataURL(file);
    });
    if (fotoHapus) fotoHapus.addEventListener('click', function () {
      fotoDataUrl = '';
      if (fotoInput) fotoInput.value = '';
      statusFoto('Foto dihapus dari CV.', true);
      renderDoc();
    });
    var fotoToggle = document.getElementById('cv-foto-tampil');
    if (fotoToggle) fotoToggle.addEventListener('change', renderDoc);

    var btnPrint = document.getElementById('btn-print-doc');
    if (btnPrint) btnPrint.addEventListener('click', function () {
      if (berbayar(jenisAktif()) && !unlocked) bukaModal();
      else cetak();
    });
    var btnWm = document.getElementById('btn-print-watermark');
    if (btnWm) btnWm.addEventListener('click', cetak);

    if (modal) {
      modal.querySelectorAll('[data-pay-close]').forEach(function (el) {
        el.addEventListener('click', tutupModal);
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && !modal.hidden) tutupModal();
      });
      document.querySelectorAll('[data-nominal]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          document.querySelectorAll('[data-nominal]').forEach(function (c) { c.classList.remove('on'); });
          chip.classList.add('on');
          var custom = document.getElementById('pay-custom');
          if (custom) custom.value = '';
          pesanModal('', true);
        });
      });
      var proofInput = document.getElementById('pay-proof');
      if (proofInput) proofInput.addEventListener('change', function () {
        var file = proofInput.files && proofInput.files[0];
        var img = document.getElementById('pay-proof-preview');
        if (!file || !img) return;
        if (file.type.indexOf('image/') !== 0) { pesanModal('Berkas bukti harus berupa gambar.', false); return; }
        var reader = new FileReader();
        reader.onload = function () { img.src = reader.result; img.hidden = false; };
        reader.readAsDataURL(file);
      });
      var btnKirim = document.getElementById('pay-send-proof');
      if (btnKirim) btnKirim.addEventListener('click', function () {
        var nominal = nominalTerpilih();
        if (!nominal.ok) { pesanModal(nominal.pesan, false); return; }
        var nama = fv('pay-payer');
        if (!nama) { pesanModal('Isi nama pengirim sesuai bukti pembayaran.', false); return; }
        if (!proofInput || !proofInput.files || !proofInput.files.length) {
          pesanModal('Pilih dulu gambar bukti pembayaran Anda.', false); return;
        }
        pesanModal('Membuka kontak admin. Kirim gambar bukti pembayaran Anda di sana (halaman ini tidak mengirim berkas ke server), sebutkan nama ' + nama + ' dan nominal ' + rupiah(nominal.nominal) + ', lalu minta kode buka kunci.', true);
        window.open(cfg.adminContact || 'https://www.instagram.com/akar.tuntas', '_blank', 'noopener');
      });
      var btnUnlock = document.getElementById('pay-unlock');
      if (btnUnlock) btnUnlock.addEventListener('click', function () {
        var kode = fv('pay-code');
        if (!kode) { pesanModal('Masukkan kode buka kunci dari admin.', false); return; }
        if (!cfg.unlockCodeHash) {
          pesanModal('Kode buka kunci belum diaktifkan admin. Hubungi admin untuk penyelesaian manual.', false); return;
        }
        cekKodeBuka(kode, cfg.unlockCodeHash).then(function (ok) {
          if (!ok) { pesanModal('Kode tidak cocok. Periksa lagi kode dari admin.', false); return; }
          unlocked = true;
          try { sessionStorage.setItem('rayliziie-doc-unlocked', '1'); } catch (e) { /* sesi saja */ }
          tutupModal();
          renderDoc();
        }).catch(function () {
          pesanModal('Browser ini tidak mendukung pemeriksaan kode. Hubungi admin.', false);
        });
      });
    }

    var btnCopyWa = document.getElementById('btn-copy-wa');
    if (btnCopyWa) btnCopyWa.addEventListener('click', function () {
      var waBox = document.getElementById('lam-wa');
      var status = document.getElementById('wa-copy-status');
      if (!waBox) return;
      function selesai(ok) { if (status) status.textContent = ok ? 'Tersalin. Tempel di WhatsApp HRD dan lampirkan PDF CV Anda.' : 'Gagal menyalin otomatis — blok teksnya lalu salin manual.'; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(waBox.value).then(function () { selesai(true); }, function () { selesai(false); });
      } else {
        waBox.select();
        try { selesai(document.execCommand('copy')); } catch (e) { selesai(false); }
      }
    });

    buatSemuaKartu();
    perbaruiFilterBar();
    renderDoc();
  });
}
