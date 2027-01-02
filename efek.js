// Dimuat SETELAH script.js: menambah efek tanpa mengubah kode lama
const tanpaGerak = matchMedia('(prefers-reduced-motion: reduce)').matches;

// 1. Coret judul dulu, baru kartunya memudar
const gantiStatusAsli = gantiStatus;
gantiStatus = function (t, kartu) {
  if (t.selesai || !kartu || tanpaGerak) return gantiStatusAsli(t, kartu);
  kartu.classList.add('dicoret');
  kartu.querySelectorAll('button').forEach((b) => (b.disabled = true));
  setTimeout(() => gantiStatusAsli(t, kartu), 450);
};

// 2. Progress bar dan persen naik pelan
let porsiLama = 0;
let bingkai;
const perbaruiProgresAsli = perbaruiProgres;
perbaruiProgres = function () {
  perbaruiProgresAsli();
  const bar = document.querySelector('#progresBar');
  const persen = document.querySelector('#persen');
  const dari = porsiLama;
  const ke = bar.value / bar.max;
  const adaTeks = persen && persen.textContent !== '';
  porsiLama = ke;
  cancelAnimationFrame(bingkai);
  if (tanpaGerak || dari === ke) return;

  let mulai;
  const gambar = (waktu) => {
    mulai = mulai || waktu;
    const maju = Math.min((waktu - mulai) / 600, 1);
    const kini = dari + (ke - dari) * maju;
    bar.value = kini * bar.max;
    if (adaTeks) persen.textContent = Math.round(kini * 100) + '%';
    if (maju < 1) bingkai = requestAnimationFrame(gambar);
  };
  bar.value = dari * bar.max;
  bingkai = requestAnimationFrame(gambar);
};

// 3. Hitung mundur di kartu
const buatKartuAsli = buatKartu;
buatKartu = function (t) {
  const item = buatKartuAsli(t);
  if (t.selesai) return item;
  const hariIni = new Date().setHours(0, 0, 0, 0);
  const sisa = Math.round((new Date(t.deadline + 'T00:00') - hariIni) / 86400000);
  if (sisa === 0 || sisa === 1) return item; // sudah ada label urgensi
  const label = document.createElement('div');
  label.className = 'mundur';
  label.textContent = sisa > 1 ? sisa + ' hari lagi' : 'Lewat ' + -sisa + ' hari';
  item.insertBefore(label, item.querySelector('button'));
  return item;
};

// 4. Ringkasan: hitungan di kiri, persen di kanan, sembunyi kalau tak ada deadline
const progresSebelumnya = perbaruiProgres;
perbaruiProgres = function () {
  progresSebelumnya();
  const teks = document.querySelector('#progresTeks');
  const hasil = teks.textContent.match(/(\d+) dari (\d+)/);
  teks.textContent = hasil
    ? 'Minggu ini\n' + hasil[1] + ' dari ' + hasil[2] + ' selesai'
    : 'Belum ada deadline minggu ini';
  document.querySelector('#progresBar').hidden = !hasil;
};

// 5. Kartu padat: badge di kanan atas, tombol ikon di kanan bawah
const ikonTombol = {
  Kalender: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 2v4M16 2v4M3 10h18"/><rect x="3" y="4" width="18" height="18" rx="2"/></svg>',
  Edit: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/><path d="m15 5 4 4"/></svg>',
};
const kartuSebelumnya = buatKartu;
buatKartu = function (t) {
  const item = kartuSebelumnya(t);

  const atas = document.createElement('div');
  atas.className = 'atas';
  const matkul = item.querySelector('.matkul');
  const badge = item.querySelector('.mundur, .notif');
  if (matkul) atas.appendChild(matkul);
  if (badge) {
    badge.className = 'mundur';
    atas.appendChild(badge);
  }
  if (atas.children.length) item.prepend(atas);

  const aksi = document.createElement('div');
  aksi.className = 'aksi';
  item.querySelectorAll('button').forEach((tombol) => {
    const nama = tombol.textContent;
    if (ikonTombol[nama]) {
      tombol.innerHTML = ikonTombol[nama];
      tombol.className = 'ikon-saja';
      tombol.title = nama;
      tombol.setAttribute('aria-label', nama);
    } else if (nama === 'Selesai') {
      tombol.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg> Selesai';
    }
    aksi.appendChild(tombol);
  });
  item.appendChild(aksi);
  return item;
};

tampilkan();
