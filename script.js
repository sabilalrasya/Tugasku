const form = document.querySelector('form');
const daftar = document.querySelector('ul');
const tugas = JSON.parse(localStorage.getItem('tugas')) || [];
const format = { day: 'numeric', month: 'short', year: 'numeric' };
let lihatSelesai = false;
document.querySelector('#tabAktif').onclick = function () { lihatSelesai = false; tampilkan(); };
document.querySelector('#tabSelesai').onclick = function () { lihatSelesai = true; tampilkan(); };

function buatTombol(item, teks, aksi) {
    const tombol = document.createElement('button');
    tombol.textContent = teks;
    tombol.onclick = aksi;
    item.appendChild(tombol);
    return tombol;
}

function keKalender(t) {
  const besok = new Date(t.deadline + 'T00:00');
  besok.setDate(besok.getDate() + 1);
  const dua = n => String(n).padStart(2, '0');
  const mulai = t.deadline.replaceAll('-', '');
  const akhir = besok.getFullYear() + dua(besok.getMonth() + 1) + dua(besok.getDate());
  const judul = 'Deadline: ' + t.nama;

  if (!/iPhone|iPad/.test(navigator.userAgent)) {
    window.open('https://calendar.google.com/calendar/render?action=TEMPLATE&text=' +
      encodeURIComponent(judul) + '&dates=' + mulai + '/' + akhir);
    return;
  }

  const isi = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TugasKu//ID', 'BEGIN:VEVENT',
    'UID:' + Date.now() + '@tugasku',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ''),
    'DTSTART;VALUE=DATE:' + mulai, 'DTEND;VALUE=DATE:' + akhir,
    'SUMMARY:' + judul.replace(/[\\;,]/g, '\\$&'),
    'BEGIN:VALARM', 'TRIGGER:-PT15H', 'ACTION:DISPLAY', 'DESCRIPTION:Besok deadline', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([isi], { type: 'text/calendar' }));
  link.download = 'tugas.ics';
  link.click();
}

let yangDiedit = null;

function editTugas(t) {
  document.querySelector('#lipatForm').open = true; 
  yangDiedit = t;
  ['nama', 'matkul', 'deadline', 'jadwal'].forEach(function (id) {
    document.querySelector('#' + id).value = t[id] || '';
  });
  form.querySelector('button').textContent = 'Simpan Perubahan';
  form.scrollIntoView({ behavior: 'smooth' });
}

function tampilkan() {
document.querySelector('#hapusSemua').hidden = !(lihatSelesai && tugas.some(t => t.selesai));
const senin = new Date();
senin.setHours(0, 0, 0, 0);
senin.setDate(senin.getDate() - ((senin.getDay() + 6) % 7));
const seninDepan = new Date(senin);
seninDepan.setDate(seninDepan.getDate() + 7);

const mingguIni = tugas.filter(function (t) {
  const d = new Date(t.deadline + 'T00:00');
  return d >= senin && d < seninDepan;
});
const beres = mingguIni.filter(t => t.selesai).length;

document.querySelector('#progresTeks').textContent = mingguIni.length
  ? '📊 Minggu ini: ' + beres + ' dari ' + mingguIni.length + ' tugas beres'
  : '📊 Belum ada deadline minggu ini';
document.querySelector('#progresBar').max = mingguIni.length || 1;
document.querySelector('#progresBar').value = beres;

    document.querySelector('#tabAktif').classList.toggle('dipilih', !lihatSelesai);
    document.querySelector('#tabSelesai').classList.toggle('dipilih', lihatSelesai);

    const jam = new Date().getHours();
    const sapa = jam < 11 ? '🌤️ Pagi' : jam < 15 ? '☀️ Siang' : jam < 18 ? '🌇 Sore' : '🌙 Malam';
    const jumlah = tugas.filter(t => !t.selesai).length;
    let pesan;
    if (jumlah === 0) pesan = 'Bersih total! Kamu keren banget 🏆';
    else if (jumlah <= 2) pesan = 'Cuma ' + jumlah + ' tugas, sikat sekarang! ⚡';
    else if (jumlah <= 5) pesan = 'Ada ' + jumlah + ' tugas, cicil yuk! 💪';
    else pesan = 'Waduh, ' + jumlah + ' tugas! Mode serius ON 🔥';
    document.querySelector('#ringkasan').textContent = sapa + ', Pejuang Deadline! ' + pesan;

    tugas.sort((a, b) => a.deadline.localeCompare(b.deadline));
    localStorage.setItem('tugas', JSON.stringify(tugas));
    daftar.innerHTML = '';

    tugas.forEach(function (t) {
        const kata = document.querySelector('#cari').value.toLowerCase();
        if (!(t.nama + ' ' + (t.matkul || '')).toLowerCase().includes(kata)) return;
        if (Boolean(t.selesai) !== lihatSelesai) return;
        const item = document.createElement('li');

        function baris(isi, kelas) {
            const el = document.createElement('div');
            el.textContent = isi;
            el.className = kelas;
            item.appendChild(el);
        }

        if (!t.selesai) {
            const hariIni = new Date().setHours(0, 0, 0, 0);
            const sisa = Math.round((new Date(t.deadline + 'T00:00') - hariIni) / 86400000);
            let warna = '#22c55e';
            if (sisa < 0) { warna = '#ef4444'; baris('😱 Telat nih!', 'notif'); }
            else if (sisa === 0) { warna = '#f97316'; baris('🏃 Gas hari ini!', 'notif'); }
            else if (sisa === 1) { warna = '#eab308'; baris('👀 Besok lho!', 'notif'); }
            item.style.borderLeft = '8px solid ' + warna;
        }

        baris(t.nama, 'judul');
        if (t.matkul) baris('📚 ' + t.matkul, 'info');
        baris('📅 Deadline: ' + new Date(t.deadline + 'T00:00').toLocaleDateString('id-ID', format), 'info');
        if (t.jadwal) baris('⏰ Dikerjakan: ' + new Date(t.jadwal).toLocaleString('id-ID',
            { ...format, hour: '2-digit', minute: '2-digit' }), 'info');

        buatTombol(item, t.selesai ? 'Kembalikan' : 'Selesai', function () {
            t.selesai = !t.selesai;
            if (t.selesai && window.confetti) {
                confetti({ particleCount: 120, spread: 80, origin: { y: 0.7 } });
            }
            tampilkan();
        });
        if (!t.selesai) buatTombol(item, '📅 Kalender', () => keKalender(t));
        if (!t.selesai) buatTombol(item, '✏️ Edit', () => editTugas(t));
        if (t.selesai) {
            buatTombol(item, 'Hapus', function () {
                if (confirm('Hapus permanen "' + t.nama + '"?')) {
                    tugas.splice(tugas.indexOf(t), 1);
                    tampilkan();
                }
            }).className = 'hapus';
        }
        daftar.appendChild(item);
    });

    if (document.querySelector('#cari').value && daftar.children.length === 0) {
        daftar.innerHTML = '<p style="text-align:center">🕵️ Nggak ketemu, coba kata lain.</p>';
    }
    if (daftar.children.length === 0) {
        daftar.innerHTML = '<p style="text-align:center; padding:24px; color:#64748b;">' +
            (lihatSelesai
                ? '<span style="font-size:48px">📭</span><br>Belum ada yang beres. Yuk, cicil satu!'
                : '<span style="font-size:48px">🛌</span><br>Kosong melompong! Waktunya rebahan') +
            '</p>';
    }
}

form.addEventListener('submit', function (event) {
    event.preventDefault();
    const data = {
        nama: document.querySelector('#nama').value,
        matkul: document.querySelector('#matkul').value,
        deadline: document.querySelector('#deadline').value,
        jadwal: document.querySelector('#jadwal').value
    };
    if (yangDiedit) Object.assign(yangDiedit, data);
    else tugas.push(data);
    yangDiedit = null;
    form.querySelector('button').textContent = '+ Tambahkan Tugasmu';
    tampilkan();
    form.reset();
});

tampilkan();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');

const tombolGelap = document.querySelector('#tombolGelap');

function pasangTema(gelap) {
  document.body.classList.toggle('gelap', gelap);
  tombolGelap.textContent = gelap ? '☀️' : '🌙';
}

pasangTema(localStorage.getItem('tema') === 'gelap');

tombolGelap.onclick = function () {
  const gelap = !document.body.classList.contains('gelap');
  localStorage.setItem('tema', gelap ? 'gelap' : 'terang');
  pasangTema(gelap);
};

document.querySelector('#cari').oninput = tampilkan;

const berkas = document.querySelector('#berkas');

function pulihkanData(teks) {
  try {
    const data = JSON.parse(teks);
    const sah = Array.isArray(data) && data.every(t =>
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

document.querySelector('#cadangkan').onclick = function () {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([JSON.stringify(tugas)], { type: 'application/octet-stream' }));
  link.download = 'cadangan-tugasku.txt';
  document.body.appendChild(link);
  link.click();
  link.remove();
};

document.querySelector('#pulihkan').onclick = () => berkas.click();
berkas.onchange = async function () {
  if (berkas.files[0]) pulihkanData(await berkas.files[0].text());
  berkas.value = '';
};

document.querySelector('#hapusSemua').onclick = function () {
  const jumlah = tugas.filter(t => t.selesai).length;
  if (!confirm('Hapus permanen ' + jumlah + ' tugas yang sudah selesai?')) return;
  for (let i = tugas.length - 1; i >= 0; i--) {
    if (tugas[i].selesai) tugas.splice(i, 1);
  }
  tampilkan();
};

const lipatForm = document.querySelector('#lipatForm');
form.addEventListener('submit', () => { lipatForm.open = false; });
lipatForm.addEventListener('toggle', function () {
  if (lipatForm.open) return;
  yangDiedit = null;
  form.reset();
  form.querySelector('button').textContent = '+ Tambahkan Tugasmu';
});