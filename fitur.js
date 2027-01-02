// Dimuat SETELAH efek.js
const dua2 = (n) => String(n).padStart(2, '0');
const kunci = (d) => d.getFullYear() + '-' + dua2(d.getMonth() + 1) + '-' + dua2(d.getDate());
function el(tag, kelas, teks) {
  const e = document.createElement(tag);
  if (kelas) e.className = kelas;
  if (teks) e.textContent = teks;
  return e;
}

// ===== Kolom tambahan di form =====
const barisCatatan = el('p', '', 'Catatan (boleh kosong)');
const catatan = el('textarea');
catatan.rows = 2;
barisCatatan.append(catatan);
form.querySelector('button').before(barisCatatan);

// Ambil isian sebelum form direset oleh script.js
let titipan = null;
document.addEventListener('submit', () => {
  titipan = {
    edit: yangDiedit,
    lama: new Set(tugas),
    data: { catatan: catatan.value.trim() },
  };
}, true);

const editAsli = editTugas;
editTugas = function (t) {
  editAsli(t);
  catatan.value = t.catatan || '';
};

// ===== Kartu: catatan =====
const kartuDasar = buatKartu;
buatKartu = function (t) {
  const item = kartuDasar(t);
  item.dataset.deadline = t.deadline;
  if (t.catatan) item.querySelector('.aksi').before(el('div', 'info catatan', 'Catatan: ' + t.catatan));
  return item;
};

// ===== Filter cepat & kalender =====
let saring = 'semua';
let lihatKalender = false;
let bulan = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let dipilih = kunci(new Date());

const tabKalender = el('button', '', 'Kalender');
tabKalender.type = 'button';
$('#tabSelesai').after(tabKalender);
tabKalender.onclick = () => { lihatKalender = true; tampilkan(); };
['#tabAktif', '#tabSelesai'].forEach((id) => {
  const asli = $(id).onclick;
  $(id).onclick = () => { lihatKalender = false; asli(); };
});

const chip = el('div', 'chip');
[['semua', 'Semua'], ['hari', 'Hari ini'], ['minggu', 'Minggu ini']].forEach(([nilai, teks]) => {
  const b = el('button', '', teks);
  b.type = 'button'; b.dataset.nilai = nilai;
  b.onclick = () => { saring = nilai; tampilkan(); };
  chip.append(b);
});
$('#cari').after(chip);
$('#cari').oninput = () => tampilkan();

const kalender = el('div', 'kalender');
daftar.before(kalender);

function cocok(deadline) {
  const hari = kunci(new Date());
  if (saring === 'hari') return deadline === hari;
  if (saring !== 'minggu') return true;
  const senin = new Date();
  senin.setDate(senin.getDate() - ((senin.getDay() + 6) % 7));
  const minggu = new Date(senin);
  minggu.setDate(senin.getDate() + 6);
  return deadline >= kunci(senin) && deadline <= kunci(minggu);
}

function gambarKalender() {
  kalender.textContent = '';
  const kepala = el('div', 'nav');
  const geser = (n, simbol) => {
    const b = el('button', '', simbol);
    b.setAttribute('aria-label', n < 0 ? 'Bulan sebelumnya' : 'Bulan berikutnya');
    b.onclick = () => { bulan.setMonth(bulan.getMonth() + n); gambarKalender(); };
    return b;
  };
  kepala.append(geser(-1, '‹'), el('b', '', bulan.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })), geser(1, '›'));

  const kisi = el('div', 'kisi');
  ['Sn', 'Sl', 'Rb', 'Km', 'Jm', 'Sb', 'Mg'].forEach((h) => kisi.append(el('small', '', h)));
  for (let i = 0; i < (bulan.getDay() + 6) % 7; i++) kisi.append(el('span'));
  const akhir = new Date(bulan.getFullYear(), bulan.getMonth() + 1, 0).getDate();
  for (let n = 1; n <= akhir; n++) {
    const k = kunci(new Date(bulan.getFullYear(), bulan.getMonth(), n));
    const b = el('button', '', String(n));
    if (k === dipilih) b.classList.add('terpilih');
    if (k === kunci(new Date())) b.classList.add('hari-ini');
    if (tugas.some((t) => !t.selesai && t.deadline === k)) b.classList.add('ada');
    b.onclick = () => { dipilih = k; tampilkan(); };
    kisi.append(b);
  }
  kalender.append(kepala, kisi);
}

// ===== Gabungkan ke tampilan =====
const tampilkanDasar = tampilkan;
tampilkan = function () {
  if (titipan) {
    const sasaran = titipan.edit || tugas.find((t) => !titipan.lama.has(t));
    if (sasaran) Object.assign(sasaran, titipan.data);
    titipan = null;
  }
  tampilkanDasar();

  kalender.hidden = !lihatKalender;
  chip.hidden = $('#cari').hidden = lihatKalender;
  tabKalender.classList.toggle('dipilih', lihatKalender);
  chip.querySelectorAll('button').forEach((b) => b.classList.toggle('dipilih', b.dataset.nilai === saring));
  const kosong = (pesan) => daftar.append(el('li', 'kosong', pesan));

  if (lihatKalender) {
    $('#tabAktif').classList.remove('dipilih');
    $('#tabSelesai').classList.remove('dipilih');
    $('#hapusSemua').hidden = true;
    gambarKalender();
    daftar.textContent = '';
    tugas.filter((t) => t.deadline === dipilih).forEach((t) => daftar.append(buatKartu(t)));
    if (!daftar.children.length) kosong('Tidak ada deadline di tanggal ini.');
    return;
  }

  const kartu = [...daftar.querySelectorAll('li[data-deadline]')];
  kartu.filter((k) => !cocok(k.dataset.deadline)).forEach((k) => k.remove());
  if (!daftar.children.length) kosong('Tidak ada tugas untuk filter ini.');
};

tampilkan();
