'use strict';
/*
 * Generator dokumen Rayliziie Official: invoice, kwitansi, surat lamaran, CV.
 * CV & surat lamaran: pratinjau ber-watermark; PDF bersih dibuka dengan
 * donasi minimal Rp1.000 (QRIS/transfer) + kode buka kunci dari admin
 * setelah bukti pembayaran diverifikasi manual. Situs statis tanpa server:
 * bukti pembayaran tidak dikirim ke server mana pun dari halaman ini.
 */

var DONASI_MIN = 1000;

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
  module.exports = { validasiNominal: validasiNominal, sha256Hex: sha256Hex, cekKodeBuka: cekKodeBuka, DONASI_MIN: DONASI_MIN };
}

if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', function () {
    var docTabs = document.querySelectorAll('[data-doc-tab]');
    if (!docTabs.length) return;
    var cfg = window.RAYLIZIIE_PAYMENT || {};
    var forms = document.querySelectorAll('[data-doc-form]');
    var unlocked = false;
    try { unlocked = sessionStorage.getItem('rayliziie-doc-unlocked') === '1'; } catch (e) { unlocked = false; }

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
        email: fv('lam-email'), isi: fv('lam-isi'), sumber: fv('lam-sumber')
      };
    }
    function kepalaLamaran(d) {
      return '<p>' + esc(d.kota) + (d.kota && d.tanggal ? ', ' : '') + esc(d.tanggal) + '</p>' +
        '<p>Kepada Yth.<br><b>' + esc(d.tujuan) + '</b>' +
        (d.perusahaan ? '<br>' + baris(d.perusahaan) : '') + '<br>di tempat</p>';
    }
    function identitasLamaran(d) {
      var rows = [['Nama', d.nama], ['Pendidikan terakhir', d.pendidikan], ['No. telepon', d.telepon], ['Email', d.email]]
        .filter(function (r) { return r[1]; })
        .map(function (r) { return '<tr><td style="width:34%">' + r[0] + '</td><td>: ' + esc(r[1]) + '</td></tr>'; }).join('');
      return '<table class="doc-plain">' + rows + '</table>';
    }
    function tandaTangan(nama) {
      return '<div class="sig">Hormat saya,<br><br><br><b>' + esc(nama) + '</b></div>';
    }
    var LAMARAN = {
      'formal-klasik': function (d) {
        return kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Saya yang bertanda tangan di bawah ini:</p>' + identitasLamaran(d) +
          '<p>Dengan ini mengajukan lamaran untuk posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' berdasarkan informasi lowongan yang saya peroleh dari ' + esc(d.sumber) : '') + '. ' +
          (d.isi ? esc(d.isi) + ' ' : '') +
          'Saya bersedia mengikuti seluruh tahapan seleksi dan memberikan keterangan lebih lanjut apabila diperlukan.</p>' +
          '<p>Sebagai bahan pertimbangan, saya lampirkan CV beserta dokumen pendukung. Besar harapan saya untuk dapat bergabung dan berkontribusi bagi perusahaan yang Bapak/Ibu pimpin.</p>' +
          '<p>Demikian surat lamaran ini saya sampaikan. Atas perhatian dan kesempatan yang diberikan, saya mengucapkan terima kasih.</p>' +
          tandaTangan(d.nama);
      },
      'modern-ringkas': function (d) {
        return kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Saya, <b>' + esc(d.nama) + '</b>' + (d.pendidikan ? ' (' + esc(d.pendidikan) + ')' : '') +
          ', bermaksud melamar posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' yang saya ketahui dari ' + esc(d.sumber) : '') + '.</p>' +
          (d.isi ? '<p>' + esc(d.isi) + '</p>' : '') +
          '<p>CV terlampir memuat rincian pengalaman dan keahlian saya. Saya siap dihubungi di ' +
          esc(d.telepon || '-') + (d.email ? ' atau ' + esc(d.email) : '') + ' untuk proses seleksi berikutnya.</p>' +
          '<p>Terima kasih atas waktu dan pertimbangan Bapak/Ibu.</p>' + tandaTangan(d.nama);
      },
      'fresh-graduate': function (d) {
        return kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Saya yang bertanda tangan di bawah ini:</p>' + identitasLamaran(d) +
          '<p>Sebagai lulusan baru' + (d.pendidikan ? ' dari ' + esc(d.pendidikan) : '') +
          ', saya mengajukan lamaran untuk posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' berdasarkan informasi dari ' + esc(d.sumber) : '') + '. ' +
          (d.isi ? esc(d.isi) + ' ' : '') +
          'Selama masa studi dan kegiatan yang saya ikuti, saya terbiasa belajar cepat, bekerja dalam tim, dan menyelesaikan tugas sesuai tenggat.</p>' +
          '<p>Saya menyadari pengalaman kerja saya masih terbatas, namun saya memiliki komitmen untuk belajar dan bertumbuh bersama perusahaan. CV dan dokumen pendukung saya lampirkan sebagai bahan pertimbangan.</p>' +
          '<p>Demikian surat lamaran ini saya buat dengan sebenar-benarnya. Atas perhatian Bapak/Ibu, saya mengucapkan terima kasih.</p>' +
          tandaTangan(d.nama);
      },
      'berpengalaman': function (d) {
        return kepalaLamaran(d) + '<p>Dengan hormat,</p>' +
          '<p>Saya, <b>' + esc(d.nama) + '</b>' + (d.pendidikan ? ', ' + esc(d.pendidikan) + ',' : '') +
          ' mengajukan lamaran untuk posisi <b>' + esc(d.posisi) + '</b>' +
          (d.sumber ? ' berdasarkan informasi lowongan dari ' + esc(d.sumber) : '') + '.</p>' +
          (d.isi ? '<p>' + esc(d.isi) + '</p>' : '') +
          '<p>Pengalaman tersebut membekali saya dengan pemahaman proses kerja, ketelitian, dan kemampuan berkoordinasi dengan berbagai pihak. Saya terbiasa bekerja dengan target dan menjaga kualitas hasil kerja.</p>' +
          '<p>Saya berharap dapat mendiskusikan lebih lanjut bagaimana pengalaman saya dapat mendukung kebutuhan perusahaan. CV terlampir untuk Bapak/Ibu tinjau; saya dapat dihubungi di ' +
          esc(d.telepon || '-') + (d.email ? ' atau ' + esc(d.email) : '') + '.</p>' +
          '<p>Atas perhatian Bapak/Ibu, saya mengucapkan terima kasih.</p>' + tandaTangan(d.nama);
      }
    };

    function dataCV() {
      return {
        nama: fv('cv-nama') || 'Nama Anda', jabatan: fv('cv-jabatan'), kontak: fv('cv-kontak'),
        ringkasan: fv('cv-ringkasan'), pengalaman: daftar(fv('cv-pengalaman')),
        pendidikan: daftar(fv('cv-pendidikan')), keahlian: daftar(fv('cv-keahlian').replace(/,/g, '\n'))
      };
    }
    function seksiCV(judul, isiHtml) {
      return isiHtml ? '<section class="cv-sec"><h3>' + judul + '</h3>' + isiHtml + '</section>' : '';
    }
    function daftarHtml(items) {
      return items.length ? '<ul class="cv-list">' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>' : '';
    }
    function badanCV(d) {
      return seksiCV('Ringkasan', d.ringkasan ? '<p>' + baris(d.ringkasan) + '</p>' : '') +
        seksiCV('Pengalaman', daftarHtml(d.pengalaman)) +
        seksiCV('Pendidikan', daftarHtml(d.pendidikan)) +
        seksiCV('Keahlian', daftarHtml(d.keahlian));
    }
    var CV = {
      'klasik-ats': function (d) {
        return '<div class="cv cv-ats"><h2>' + esc(d.nama) + '</h2>' +
          '<p class="cv-sub">' + esc(d.jabatan) + '</p><p class="muted">' + esc(d.kontak) + '</p>' + badanCV(d) + '</div>';
      },
      'modern-minimal': function (d) {
        return '<div class="cv cv-minimal"><h2>' + esc(d.nama) + '</h2>' +
          '<p class="cv-sub">' + esc(d.jabatan) + (d.kontak ? ' — ' + esc(d.kontak) : '') + '</p>' + badanCV(d) + '</div>';
      },
      'korporat-navy': function (d) {
        return '<div class="cv cv-navy"><div class="cv-head"><h2>' + esc(d.nama) + '</h2>' +
          '<p>' + esc(d.jabatan) + '</p><p class="cv-head-contact">' + esc(d.kontak) + '</p></div>' + badanCV(d) + '</div>';
      },
      'kreatif-teal': function (d) {
        return '<div class="cv cv-teal"><aside class="cv-side"><h2>' + esc(d.nama) + '</h2>' +
          '<p class="cv-sub">' + esc(d.jabatan) + '</p><p class="cv-side-contact">' + baris(d.kontak) + '</p>' +
          seksiCV('Keahlian', daftarHtml(d.keahlian)) + '</aside><div class="cv-main">' +
          seksiCV('Ringkasan', d.ringkasan ? '<p>' + baris(d.ringkasan) + '</p>' : '') +
          seksiCV('Pengalaman', daftarHtml(d.pengalaman)) +
          seksiCV('Pendidikan', daftarHtml(d.pendidikan)) + '</div></div>';
      },
      'fresh-graduate': function (d) {
        return '<div class="cv cv-fresh"><h2>' + esc(d.nama) + '</h2>' +
          '<p class="cv-sub">' + esc(d.jabatan || 'Lulusan Baru') + '</p><p class="muted">' + esc(d.kontak) + '</p>' +
          seksiCV('Profil', d.ringkasan ? '<p>' + baris(d.ringkasan) + '</p>' : '') +
          seksiCV('Pendidikan', daftarHtml(d.pendidikan)) +
          seksiCV('Pengalaman & Kegiatan', daftarHtml(d.pengalaman)) +
          seksiCV('Keahlian', daftarHtml(d.keahlian)) + '</div>';
      },
      'eksekutif': function (d) {
        return '<div class="cv cv-exec"><p class="cv-exec-kicker">Curriculum Vitae</p><h2>' + esc(d.nama) + '</h2>' +
          '<p class="cv-sub">' + esc(d.jabatan) + '</p><p class="muted">' + esc(d.kontak) + '</p>' + badanCV(d) + '</div>';
      }
    };

    function renderDoc() {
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
    function cetak() { window.print(); }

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

    docTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        docTabs.forEach(function (t) { t.classList.remove('on'); });
        tab.classList.add('on');
        forms.forEach(function (f) { f.style.display = f.getAttribute('data-doc-form') === tab.getAttribute('data-doc-tab') ? '' : 'none'; });
        renderDoc();
      });
    });
    document.querySelectorAll('[data-doc-form] input, [data-doc-form] textarea, [data-doc-form] select').forEach(function (el) {
      el.addEventListener('input', renderDoc);
      el.addEventListener('change', renderDoc);
    });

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

    renderDoc();
  });
}
