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

tampilkan();
