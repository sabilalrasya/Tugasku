// ========== 1. ELEMEN & DATA ==========
const $ = (pilih) => document.querySelector(pilih);

const form = $('form');
const daftar = $('ul');
const lipatForm = $('#lipatForm');
const berkas = $('#berkas');
const tombolGelap = $('#tombolGelap');

const tugas = JSON.parse(localStorage.getItem('tugas')) || [];
const format = { day: 'numeric', month: 'short', year: 'numeric' };

let lihatSelesai = false;
let yangDiedit = null;

// ========== 2. FUNGSI BANTU ==========
const keTanggal = (teks) => new Date(teks + 'T00:00');

function buatTombol(item, teks, aksi) {
  const tombol = document.createElement('button');
  tombol.textContent = teks;
  tombol.onclick = aksi;
  item.appendChild(tombol);
  return tombol;
}

function buatBaris(item, isi, kelas) {
  const el = document.createElement('div');
  el.textContent = isi;
  el.className = kelas;
  item.appendChild(el);
}

function unduh(isi, tipe, nama) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([isi], { type: tipe }));
  link.download = nama;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// ========== 3. RINGKASAN & PROGRES ==========
function perbaruiRingkasan() {
  const jam = new Date().getHours();
  const sapa = jam < 11 ? 'Pagi' : jam < 15 ? 'Siang' : jam < 18 ? 'Sore' : 'Malam';
  const jumlah = tugas.filter((t) => !t.selesai).length;

  let pesan;
  if (jumlah === 0) pesan = 'Bersih total! Kamu keren banget';
  else if (jumlah <= 2) pesan = 'Cuma ' + jumlah + ' tugas, sikat sekarang!';
  else if (jumlah <= 5) pesan = 'Ada ' + jumlah + ' tugas, cicil yuk!';
  else pesan = 'Waduh, ' + jumlah + ' tugas! Mode serius ON';
  $('#ringkasan').textContent = sapa + ', Pejuang Deadline! ' + pesan;
}

function perbaruiProgres() {
  const senin = new Date();
  senin.setHours(0, 0, 0, 0);
  senin.setDate(senin.getDate() - ((senin.getDay() + 6) % 7));
  const seninDepan = new Date(senin);
  seninDepan.setDate(seninDepan.getDate() + 7);

  const mingguIni = tugas.filter((t) => {
    const d = keTanggal(t.deadline);
    return d >= senin && d < seninDepan;
  });
  const beres = mingguIni.filter((t) => t.selesai).length;

  $('#progresTeks').textContent = mingguIni.length
    ? 'Minggu ini: ' + beres + ' dari ' + mingguIni.length + ' tugas beres'
    : 'Belum ada deadline minggu ini';
  $('#persen').textContent = mingguIni.length ? Math.round((beres / mingguIni.length) * 100) + '%' : '';
  $('#progresBar').max = mingguIni.length || 1;
  $('#progresBar').value = beres;
}

// ========== 4. DAFTAR TUGAS ==========
function tandaiUrgensi(item, t) {
  const hariIni = new Date().setHours(0, 0, 0, 0);
  const sisa = Math.round((keTanggal(t.deadline) - hariIni) / 86400000);
  let warna = '#22c55e';

  if (sisa < 0) {
    warna = '#ef4444';
    buatBaris(item, 'Telat nih!', 'notif');
  } else if (sisa === 0) {
    warna = '#f97316';
    buatBaris(item, 'Gas hari ini!', 'notif');
  } else if (sisa === 1) {
    warna = '#eab308';
    buatBaris(item, 'Besok lho!', 'notif');
  }
  item.style.borderLeft = '8px solid ' + warna;
}



function gantiStatus(t, kartu) {
  if (!t.selesai && window.confetti) {
    confetti({ particleCount: 80, colors: ['#2f5d46', '#8fb39c', '#e0c068'], origin: { y: 0.7 } });
  }
  kartu.classList.add('pergi');
  kartu.querySelectorAll('button').forEach((b) => (b.disabled = true));
  setTimeout(() => {
    t.selesai = !t.selesai;
    tampilkan();
  }, 250);
}




function hapusTugas(t) {
  if (!confirm('Hapus permanen "' + t.nama + '"?')) return;
  tugas.splice(tugas.indexOf(t), 1);
  tampilkan();
}

function buatKartu(t) {
  const item = document.createElement('li');

  if (!t.selesai) tandaiUrgensi(item, t);

  if (t.matkul) buatBaris(item, t.matkul, 'matkul');
  buatBaris(item, t.nama, 'judul');
  buatBaris(item, 'Deadline: ' + keTanggal(t.deadline).toLocaleDateString('id-ID', format), 'info deadline');
  if (t.jadwal) {
    const jadwal = new Date(t.jadwal).toLocaleString('id-ID', { ...format, hour: '2-digit', minute: '2-digit' });
    buatBaris(item, 'Dikerjakan: ' + jadwal, 'info jadwal');
  }
    buatTombol(item, t.selesai ? 'Kembalikan' : 'Selesai', () => gantiStatus(t, item));
  if (t.selesai) {
    buatTombol(item, 'Hapus', () => hapusTugas(t)).className = 'hapus';
  } else {
    buatTombol(item, 'Kalender', () => keKalender(t));
    buatTombol(item, 'Edit', () => editTugas(t));
  }
  return item;
}

function tampilkanKosong() {
  let pesan = lihatSelesai ? 'Belum ada yang beres. Yuk, cicil satu!' : 'Kosong melompong! Waktunya rebahan';
  if ($('#cari').value) pesan = 'Nggak ketemu, coba kata lain.';
  let ikon = lihatSelesai ? '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.500-6.900A2 2 0 0 0 16.700 4H7.300a2 2 0 0 0-1.800 1.100z"/></svg>' : '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v2M14 2v2M6 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/></svg>';
  if ($('#cari').value) ikon = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.300-4.300"/></svg>';
  daftar.innerHTML = '<li class="kosong"><span class="ikon">' + ikon + '</span><br>' + pesan + '</li>';
}

function tampilkan() {
  $('#tabAktif').textContent = 'Aktif ' + tugas.filter((t) => !t.selesai).length;
  $('#tabSelesai').textContent = 'Selesai ' + tugas.filter((t) => t.selesai).length;
  tugas.sort((a, b) => a.deadline.localeCompare(b.deadline));
  localStorage.setItem('tugas', JSON.stringify(tugas));

  perbaruiRingkasan();
  perbaruiProgres();
  $('#tabAktif').classList.toggle('dipilih', !lihatSelesai);
  $('#tabSelesai').classList.toggle('dipilih', lihatSelesai);
  $('#hapusSemua').hidden = !(lihatSelesai && tugas.some((t) => t.selesai));

  const kata = $('#cari').value.toLowerCase();
  daftar.innerHTML = '';
  tugas
    .filter((t) => Boolean(t.selesai) === lihatSelesai)
    .filter((t) => (t.nama + ' ' + (t.matkul || '')).toLowerCase().includes(kata))
    .forEach((t) => daftar.appendChild(buatKartu(t)));

  if (daftar.children.length === 0) tampilkanKosong();
}

// ========== 5. FORM TAMBAH & EDIT ==========
function resetForm() {
  yangDiedit = null;
  form.reset();
  form.querySelector('button').textContent = '+ Tambahkan Tugasmu';
}

function editTugas(t) {
  lipatForm.open = true;
  yangDiedit = t;
  ['nama', 'matkul', 'deadline', 'jadwal'].forEach((id) => {
    $('#' + id).value = t[id] || '';
  });
  form.querySelector('button').textContent = 'Simpan Perubahan';
  form.scrollIntoView({ behavior: 'smooth' });
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const data = {
    nama: $('#nama').value,
    matkul: $('#matkul').value,
    deadline: $('#deadline').value,
    jadwal: $('#jadwal').value,
  };
  if (yangDiedit) Object.assign(yangDiedit, data);
  else tugas.push(data);

  resetForm();
  lipatForm.open = false;
  tampilkan();
});

lipatForm.addEventListener('toggle', () => {
  if (!lipatForm.open) resetForm();
});

// ========== 6. KALENDER ==========
function keKalender(t) {
  const besok = keTanggal(t.deadline);
  besok.setDate(besok.getDate() + 1);
  const dua = (n) => String(n).padStart(2, '0');
  const mulai = t.deadline.replaceAll('-', '');
  const akhir = besok.getFullYear() + dua(besok.getMonth() + 1) + dua(besok.getDate());
  const judul = 'Deadline: ' + t.nama;

  if (!/iPhone|iPad/.test(navigator.userAgent)) {
    window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' +
      encodeURIComponent(judul) + '&dates=' + mulai + '/' + akhir);
    return;
  }

  const isi = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TugasKu//ID', 'BEGIN:VEVENT',
    'UID:' + Date.now() + '@tugasku',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ''),
    'DTSTART;VALUE=DATE:' + mulai, 'DTEND;VALUE=DATE:' + akhir,
    'SUMMARY:' + judul.replace(/[\\;,]/g, '\\$&'),
    'BEGIN:VALARM', 'TRIGGER:-PT15H', 'ACTION:DISPLAY', 'DESCRIPTION:Besok deadline', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n');
  unduh(isi, 'text/calendar', 'tugas.ics');
}

// ========== 7. CADANGAN DATA ==========
function pulihkanData(teks) {
  try {
    const data = JSON.parse(teks);
    const sah = Array.isArray(data) && data.every((t) =>
      typeof t.nama === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.deadline));
    if (!sah) throw new Error('bukan cadangan');
    if (confirm('Ganti semua tugas sekarang dengan ' + data.length + ' tugas dari cadangan?')) {
      tugas.length = 0;
      tugas.push(...data);
      tampilkan();
    }
  } catch (e) {
    alert('Ini bukan cadangan TugasKu, atau teksnya terpotong.');
  }
}

$('#cadangkan').onclick = () =>
  unduh(JSON.stringify(tugas), 'application/octet-stream', 'cadangan-tugasku.txt');

$('#pulihkan').onclick = () => berkas.click();

berkas.onchange = async () => {
  if (berkas.files[0]) pulihkanData(await berkas.files[0].text());
  berkas.value = '';
};

// ========== 8. TOMBOL LAIN & TEMA ==========
$('#tabAktif').onclick = () => { lihatSelesai = false; tampilkan(); };
$('#tabSelesai').onclick = () => { lihatSelesai = true; tampilkan(); };
$('#cari').oninput = tampilkan;

$('#hapusSemua').onclick = () => {
  const jumlah = tugas.filter((t) => t.selesai).length;
  if (!confirm('Hapus permanen ' + jumlah + ' tugas yang sudah selesai?')) return;
  for (let i = tugas.length - 1; i >= 0; i--) {
    if (tugas[i].selesai) tugas.splice(i, 1);
  }
  tampilkan();
};

function pasangTema(gelap) {
  document.body.classList.toggle('gelap', gelap);
}

tombolGelap.onclick = () => {
  const gelap = !document.body.classList.contains('gelap');
  localStorage.setItem('tema', gelap ? 'gelap' : 'terang');
  pasangTema(gelap);
};

// ========== 9. MULAI APLIKASI ==========
pasangTema(localStorage.getItem('tema') === 'gelap');
tampilkan();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
