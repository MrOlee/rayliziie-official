'use strict';
/* Google Analytics 4 — Rayliziie Official */
if (typeof document !== 'undefined') {
  var gaScript = document.createElement('script');
  gaScript.async = true;
  gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-LHZZPLHGFB';
  document.head.appendChild(gaScript);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', 'G-LHZZPLHGFB');
}
/* Rayliziie Official — logika kalkulator & generator dokumen.
   Fungsi hitung murni dipisah agar bisa diuji dengan Node. */

function cicilanBulanan(pokok, bungaPersenTahun, tenorBulan) {
  if (!(pokok > 0) || !(tenorBulan > 0) || bungaPersenTahun < 0) return null;
  var r = bungaPersenTahun / 100 / 12;
  var angsuran = r === 0 ? pokok / tenorBulan
    : pokok * r / (1 - Math.pow(1 + r, -tenorBulan));
  return { angsuran: angsuran, totalBayar: angsuran * tenorBulan, totalBunga: angsuran * tenorBulan - pokok };
}

function zakatMal(harta, hargaEmasPerGram) {
  var nisab = 85 * hargaEmasPerGram;
  return { nisab: nisab, wajib: harta >= nisab && nisab > 0, zakat: harta >= nisab && nisab > 0 ? harta * 0.025 : 0 };
}

function imt(beratKg, tinggiCm) {
  if (!(beratKg > 0) || !(tinggiCm > 0)) return null;
  var m = tinggiCm / 100;
  var nilai = beratKg / (m * m);
  var kategori = nilai < 18.5 ? 'Berat badan kurang (underweight)'
    : nilai < 25 ? 'Normal'
    : nilai < 30 ? 'Berat badan berlebih (overweight)' : 'Obesitas';
  return { nilai: nilai, kategori: kategori };
}

function tdee(sex, usia, beratKg, tinggiCm, faktorAktivitas) {
  if (!(usia > 0) || !(beratKg > 0) || !(tinggiCm > 0) || !(faktorAktivitas > 0)) return null;
  var bmr = sex === 'wanita'
    ? 10 * beratKg + 6.25 * tinggiCm - 5 * usia - 161
    : 10 * beratKg + 6.25 * tinggiCm - 5 * usia + 5;
  return { bmr: bmr, tdee: bmr * faktorAktivitas };
}

/* Perkiraan sederhana: BPJS Kesehatan karyawan 1% gaji (maks. dasar Rp12 jt),
   BPJS Ketenagakerjaan bagian karyawan: JHT 2% + JP 1% (maks. dasar JP berubah
   berkala; di sini memakai batas perkiraan). BUKAN hitungan pajak resmi. */
function gajiBersih(gajiPokok, tunjangan, potonganLain) {
  var bruto = gajiPokok + tunjangan;
  var bpjsKes = Math.min(bruto, 12000000) * 0.01;
  var jht = bruto * 0.02;
  var jp = Math.min(bruto, 10547400) * 0.01;
  var totalPotongan = bpjsKes + jht + jp + (potonganLain || 0);
  return { bruto: bruto, bpjsKes: bpjsKes, jht: jht, jp: jp, totalPotongan: totalPotongan, bersih: bruto - totalPotongan };
}

var KONVERSI = {
  panjang: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mil: 1609.344, inci: 0.0254, kaki: 0.3048 },
  berat: { kg: 1, g: 0.001, ton: 1000, pon: 0.453592, ons: 0.1 }
};
function konversi(jenis, nilai, dari, ke) {
  if (jenis === 'suhu') {
    var c = dari === 'C' ? nilai : dari === 'F' ? (nilai - 32) * 5 / 9 : nilai - 273.15;
    return ke === 'C' ? c : ke === 'F' ? c * 9 / 5 + 32 : c + 273.15;
  }
  var tabel = KONVERSI[jenis];
  if (!tabel || !(dari in tabel) || !(ke in tabel)) return null;
  return nilai * tabel[dari] / tabel[ke];
}

function selisihTanggal(tglA, tglB) {
  var a = new Date(tglA + 'T00:00:00'), b = new Date(tglB + 'T00:00:00');
  if (isNaN(a) || isNaN(b)) return null;
  var hari = Math.round(Math.abs(b - a) / 86400000);
  return { hari: hari, minggu: Math.floor(hari / 7), sisaHari: hari % 7 };
}

function umurDari(tglLahir, hariIni) {
  var lahir = new Date(tglLahir + 'T00:00:00');
  var kini = hariIni ? new Date(hariIni + 'T00:00:00') : new Date();
  if (isNaN(lahir) || lahir > kini) return null;
  var tahun = kini.getFullYear() - lahir.getFullYear();
  var bulan = kini.getMonth() - lahir.getMonth();
  var hari = kini.getDate() - lahir.getDate();
  if (hari < 0) { bulan -= 1; hari += new Date(kini.getFullYear(), kini.getMonth(), 0).getDate(); }
  if (bulan < 0) { tahun -= 1; bulan += 12; }
  return { tahun: tahun, bulan: bulan, hari: hari };
}

function formatRupiah(n) {
  if (n === null || n === undefined || isNaN(n)) return '—';
  return 'Rp' + Math.round(n).toLocaleString('id-ID');
}
function formatAngka(n, desimal) {
  if (n === null || n === undefined || isNaN(n)) return '—';
  return n.toLocaleString('id-ID', { maximumFractionDigits: desimal || 0, minimumFractionDigits: desimal || 0 });
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { cicilanBulanan, zakatMal, imt, tdee, gajiBersih, konversi, selisihTanggal, umurDari, formatRupiah, formatAngka };
}

/* ---------- Bagian browser ---------- */
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {
    /* Menu mobile */
    var menuBtn = document.querySelector('.menu-btn');
    var nav = document.querySelector('nav.main');
    if (menuBtn && nav) menuBtn.addEventListener('click', function () { nav.classList.toggle('open'); });

    function val(id) { var el = document.getElementById(id); return el ? parseFloat(el.value) : NaN; }
    function show(id, html) {
      var el = document.getElementById(id);
      if (el) { el.innerHTML = html; el.classList.add('show'); }
    }
    function on(id, fn) { var el = document.getElementById(id); if (el) el.addEventListener('click', fn); }
    /* Kelompok tombol pilihan (chip) */
    document.querySelectorAll('[data-chip-group]').forEach(function (group) {
      group.querySelectorAll('.chip').forEach(function (chip) {
        chip.addEventListener('click', function () {
          group.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); c.setAttribute('aria-pressed', 'false'); });
          chip.classList.add('on'); chip.setAttribute('aria-pressed', 'true');
          group.setAttribute('data-value', chip.getAttribute('data-value'));
          var target = group.getAttribute('data-onchange');
          if (target && window[target]) window[target]();
        });
      });
    });
    function chipValue(id) { var g = document.getElementById(id); return g ? g.getAttribute('data-value') : null; }

    /* Cicilan */
    on('btn-cicilan', function () {
      var r = cicilanBulanan(val('cic-pokok'), val('cic-bunga'), val('cic-tenor'));
      if (!r) return show('res-cicilan', '<p>Isi pokok pinjaman dan tenor dengan angka yang valid.</p>');
      show('res-cicilan', '<div class="big">' + formatRupiah(r.angsuran) + ' <small>/bulan</small></div>' +
        '<p>Total bayar: <b>' + formatRupiah(r.totalBayar) + '</b> · Total bunga: <b>' + formatRupiah(r.totalBunga) + '</b></p>' +
        '<p>Perkiraan angsuran tetap (anuitas). Biaya admin, asuransi, dan provisi bank belum termasuk.</p>');
    });

    /* Zakat mal */
    on('btn-zakat', function () {
      var harta = val('zak-harta'), emas = val('zak-emas');
      if (!(harta >= 0) || !(emas > 0)) return show('res-zakat', '<p>Isi total harta dan harga emas per gram saat ini.</p>');
      var r = zakatMal(harta, emas);
      show('res-zakat', r.wajib
        ? '<div class="big">' + formatRupiah(r.zakat) + '</div><p>Harta Anda melewati nisab (' + formatRupiah(r.nisab) + ' = 85 gram emas). Zakat mal 2,5% dari harta yang telah mencapai haul (1 tahun).</p>'
        : '<div class="big">Belum wajib zakat mal</div><p>Nisab saat ini sekitar ' + formatRupiah(r.nisab) + ' (85 gram emas). Harta Anda masih di bawah nisab.</p>');
    });

    /* IMT */
    on('btn-imt', function () {
      var r = imt(val('imt-berat'), val('imt-tinggi'));
      if (!r) return show('res-imt', '<p>Isi berat dan tinggi badan dengan angka yang valid.</p>');
      show('res-imt', '<div class="big">' + formatAngka(r.nilai, 1) + '</div><p>Kategori: <b>' + r.kategori + '</b>. Rentang normal dewasa 18,5–24,9. IMT adalah skrining awal, bukan diagnosis.</p>');
    });

    /* TDEE — dihitung ulang tiap tombol aktivitas/jenis kelamin diklik */
    window.hitungTdee = function () {
      var r = tdee(chipValue('tdee-sex'), val('tdee-usia'), val('tdee-berat'), val('tdee-tinggi'), parseFloat(chipValue('tdee-aktivitas')));
      if (!r) return show('res-tdee', '<p>Isi usia, berat, dan tinggi badan dengan angka yang valid.</p>');
      show('res-tdee', '<div class="big">' + formatAngka(r.tdee) + ' <small>kkal/hari</small></div>' +
        '<p>BMR (Mifflin-St Jeor): ' + formatAngka(r.bmr) + ' kkal/hari. Untuk turun berat badan, defisit moderat umumnya 300–500 kkal/hari dari angka ini.</p>');
    };
    on('btn-tdee', window.hitungTdee);
    ['tdee-usia', 'tdee-berat', 'tdee-tinggi'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('input', window.hitungTdee);
    });
    if (document.getElementById('res-tdee')) window.hitungTdee();

    /* Gaji bersih */
    on('btn-gaji', function () {
      var r = gajiBersih(val('gaji-pokok') || 0, val('gaji-tunjangan') || 0, val('gaji-potongan') || 0);
      if (!(r.bruto > 0)) return show('res-gaji', '<p>Isi gaji pokok terlebih dahulu.</p>');
      show('res-gaji', '<div class="big">' + formatRupiah(r.bersih) + ' <small>/bulan</small></div>' +
        '<p>Gaji bruto ' + formatRupiah(r.bruto) + ' − BPJS Kesehatan ' + formatRupiah(r.bpjsKes) +
        ' − JHT ' + formatRupiah(r.jht) + ' − JP ' + formatRupiah(r.jp) + ' − potongan lain.</p>' +
        '<p>Perkiraan sederhana bagian karyawan, <b>bukan</b> hitungan PPh 21 resmi. Angka akhir mengikuti slip gaji perusahaan Anda.</p>');
    });

    /* Konversi satuan */
    var satuan = {
      panjang: [['m', 'Meter (m)'], ['km', 'Kilometer (km)'], ['cm', 'Sentimeter (cm)'], ['mm', 'Milimeter (mm)'], ['mil', 'Mil'], ['inci', 'Inci'], ['kaki', 'Kaki (feet)']],
      berat: [['kg', 'Kilogram (kg)'], ['g', 'Gram (g)'], ['ton', 'Ton'], ['pon', 'Pon (lb)'], ['ons', 'Ons']],
      suhu: [['C', 'Celsius (°C)'], ['F', 'Fahrenheit (°F)'], ['K', 'Kelvin (K)']]
    };
    function isiSatuan() {
      var jenis = document.getElementById('konv-jenis').value;
      ['konv-dari', 'konv-ke'].forEach(function (id, idx) {
        var sel = document.getElementById(id);
        sel.innerHTML = satuan[jenis].map(function (s) { return '<option value="' + s[0] + '">' + s[1] + '</option>'; }).join('');
        sel.selectedIndex = idx === 0 ? 0 : Math.min(1, satuan[jenis].length - 1);
      });
    }
    var konvJenis = document.getElementById('konv-jenis');
    if (konvJenis) { isiSatuan(); konvJenis.addEventListener('change', isiSatuan); }
    on('btn-konversi', function () {
      var jenis = document.getElementById('konv-jenis').value;
      var dari = document.getElementById('konv-dari').value;
      var ke = document.getElementById('konv-ke').value;
      var hasil = konversi(jenis, val('konv-nilai'), dari, ke);
      if (hasil === null || isNaN(hasil)) return show('res-konversi', '<p>Isi nilai yang akan dikonversi.</p>');
      show('res-konversi', '<div class="big">' + formatAngka(val('konv-nilai'), 4) + ' ' + dari + ' = ' + formatAngka(hasil, 4) + ' ' + ke + '</div>');
    });

    /* Umur & selisih tanggal */
    on('btn-umur', function () {
      var lahir = document.getElementById('umur-lahir').value;
      var r = umurDari(lahir);
      if (!r) return show('res-umur', '<p>Pilih tanggal lahir yang valid (tidak di masa depan).</p>');
      show('res-umur', '<div class="big">' + r.tahun + ' tahun ' + r.bulan + ' bulan ' + r.hari + ' hari</div>');
    });
    on('btn-selisih', function () {
      var r = selisihTanggal(document.getElementById('sel-a').value, document.getElementById('sel-b').value);
      if (!r) return show('res-selisih', '<p>Pilih kedua tanggal terlebih dahulu.</p>');
      show('res-selisih', '<div class="big">' + formatAngka(r.hari) + ' hari</div><p>Setara ' + formatAngka(r.minggu) + ' minggu ' + r.sisaHari + ' hari.</p>');
    });

    /* ---------- Generator dokumen ---------- */
    var docTabs = document.querySelectorAll('[data-doc-tab]');
    if (docTabs.length) {
      var forms = document.querySelectorAll('[data-doc-form]');
      docTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          docTabs.forEach(function (t) { t.classList.remove('on'); });
          tab.classList.add('on');
          forms.forEach(function (f) { f.style.display = f.getAttribute('data-doc-form') === tab.getAttribute('data-doc-tab') ? '' : 'none'; });
          renderDoc();
        });
      });
      function esc(s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
      function fv(id) { var el = document.getElementById(id); return el ? el.value.trim() : ''; }
      function baris(teks) { return esc(teks).replace(/\n/g, '<br>'); }
      function tglIndo(iso) {
        if (!iso) return '';
        var bulan = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
        var d = new Date(iso + 'T00:00:00');
        return isNaN(d) ? iso : d.getDate() + ' ' + bulan[d.getMonth()] + ' ' + d.getFullYear();
      }
      function renderDoc() {
        var aktif = document.querySelector('[data-doc-tab].on');
        var jenis = aktif ? aktif.getAttribute('data-doc-tab') : 'invoice';
        var out = document.getElementById('doc-preview');
        if (!out) return;
        if (jenis === 'invoice') {
          var qty = parseFloat(fv('inv-qty')) || 0, harga = parseFloat(fv('inv-harga')) || 0;
          out.innerHTML = '<h2>INVOICE</h2><p class="muted">No. ' + esc(fv('inv-nomor') || '-') + ' · ' + tglIndo(fv('inv-tanggal')) + '</p>' +
            '<p><b>Dari:</b><br>' + baris(fv('inv-dari') || 'Nama usaha Anda') + '</p>' +
            '<p><b>Tagihan kepada:</b><br>' + baris(fv('inv-kepada') || 'Nama klien') + '</p>' +
            '<table><tr><th>Deskripsi</th><th class="right">Qty</th><th class="right">Harga</th><th class="right">Subtotal</th></tr>' +
            '<tr><td>' + esc(fv('inv-item') || 'Jasa/produk') + '</td><td class="right">' + qty + '</td><td class="right">' + formatRupiah(harga) + '</td><td class="right">' + formatRupiah(qty * harga) + '</td></tr>' +
            '<tr><td colspan="3" class="right total">Total</td><td class="right total">' + formatRupiah(qty * harga) + '</td></tr></table>' +
            '<p class="muted">' + baris(fv('inv-catatan')) + '</p>' +
            '<div class="sig">Hormat kami,<br><br><br><b>' + esc(fv('inv-ttd') || 'Nama Anda') + '</b></div>';
        } else if (jenis === 'kwitansi') {
          out.innerHTML = '<h2>KWITANSI</h2><p class="muted">No. ' + esc(fv('kwi-nomor') || '-') + '</p>' +
            '<table><tr><td style="width:38%">Telah terima dari</td><td>: <b>' + esc(fv('kwi-dari') || '-') + '</b></td></tr>' +
            '<tr><td>Uang sejumlah</td><td>: <b>' + formatRupiah(parseFloat(fv('kwi-jumlah')) || 0) + '</b></td></tr>' +
            '<tr><td>Untuk pembayaran</td><td>: ' + esc(fv('kwi-untuk') || '-') + '</td></tr></table>' +
            '<div class="sig">' + esc(fv('kwi-kota') || '') + ', ' + tglIndo(fv('kwi-tanggal')) + '<br><br><br><b>' + esc(fv('kwi-ttd') || 'Nama penerima') + '</b></div>';
        } else if (jenis === 'lamaran') {
          out.innerHTML = '<p>' + esc(fv('lam-kota') || '') + ', ' + tglIndo(fv('lam-tanggal')) + '</p>' +
            '<p>Kepada Yth.<br><b>' + esc(fv('lam-tujuan') || 'Bapak/Ibu HRD') + '</b><br>' + baris(fv('lam-perusahaan')) + '<br>di tempat</p>' +
            '<p>Dengan hormat,</p><p>Saya yang bertanda tangan di bawah ini:</p>' +
            '<table><tr><td style="width:32%">Nama</td><td>: ' + esc(fv('lam-nama') || '-') + '</td></tr>' +
            '<tr><td>Pendidikan terakhir</td><td>: ' + esc(fv('lam-pendidikan') || '-') + '</td></tr>' +
            '<tr><td>No. telepon</td><td>: ' + esc(fv('lam-telepon') || '-') + '</td></tr>' +
            '<tr><td>Email</td><td>: ' + esc(fv('lam-email') || '-') + '</td></tr></table>' +
            '<p>Bermaksud mengajukan lamaran untuk posisi <b>' + esc(fv('lam-posisi') || '-') + '</b>. ' + esc(fv('lam-isi')) + '</p>' +
            '<p>Demikian surat lamaran ini saya buat. Atas perhatian Bapak/Ibu, saya ucapkan terima kasih.</p>' +
            '<div class="sig">Hormat saya,<br><br><br><b>' + esc(fv('lam-nama') || 'Nama Anda') + '</b></div>';
        } else {
          out.innerHTML = '<h2>' + esc(fv('cv-nama') || 'Nama Anda') + '</h2>' +
            '<p class="muted">' + esc(fv('cv-jabatan') || '') + ' · ' + esc(fv('cv-kontak') || '') + '</p>' +
            '<h3>Ringkasan</h3><p>' + baris(fv('cv-ringkasan')) + '</p>' +
            '<h3>Pengalaman</h3><p>' + baris(fv('cv-pengalaman')) + '</p>' +
            '<h3>Pendidikan</h3><p>' + baris(fv('cv-pendidikan')) + '</p>' +
            '<h3>Keahlian</h3><p>' + baris(fv('cv-keahlian')) + '</p>';
        }
      }
      document.querySelectorAll('[data-doc-form] input, [data-doc-form] textarea').forEach(function (el) {
        el.addEventListener('input', renderDoc);
      });
      renderDoc();
      on('btn-print-doc', function () { window.print(); });
    }
  });
}
