/** Fungsi kecil yang dipakai bersama oleh kelas-kelas tampilan. */
const $ = (selektor, induk = document) => induk.querySelector(selektor);

/** Teks dari data harus lewat sini sebelum masuk ke HTML. */
const aman = teks => String(teks).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

const persen = angka => `${angka.toLocaleString("id-ID", { maximumFractionDigits: 3 })}%`;

/** Ekstensi foto yang dicari, berurutan. Windows kadang menyimpan JPG sebagai jfif. */
const EKSTENSI = ["jpg", "jpeg", "png", "webp", "jfif", "avif"];

/** Per id item: alamat foto yang belum terbukti gagal. Kalau habis, fotonya memang belum ada. */
const calonFoto = new Map();

/** Foto item, atau tempat kosong bertuliskan nama filenya kalau foto itu belum ada. */
const foto = item => {
  const tanpaEkstensi = item.foto.replace(/\.\w+$/, "");
  if (!calonFoto.has(item.id)) {
    calonFoto.set(item.id, { item, alamat: [...new Set([item.foto, ...EKSTENSI.map(e => `${tanpaEkstensi}.${e}`)])] });
  }
  const [alamat] = calonFoto.get(item.id).alamat;
  const teks = `${item.nama}, ${item.keterangan}`;
  return alamat
    ? `<img src="${aman(alamat)}" alt="${aman(teks)}" style="object-position:${aman(item.fokus)}" decoding="async" data-foto="${aman(item.id)}">`
    : `<span class="tanpa-foto" role="img" aria-label="${aman(`${teks}, foto belum ada`)}" style="--warna-foto:${aman(item.warna)}"><span class="huruf">${aman(item.nama[0])}</span><span class="berkas">${aman(tanpaEkstensi)}</span></span>`;
};

/** Foto gagal dimuat: coba ekstensi berikutnya. */
document.addEventListener("error", ({ target }) => {
  const calon = target instanceof HTMLImageElement && calonFoto.get(target.dataset.foto);
  if (!calon) return;
  calon.alamat = calon.alamat.filter(alamat => alamat !== target.getAttribute("src"));
  target.outerHTML = foto(calon.item);
}, true);

const kartu = (item, tampil = item) =>
  `<span class="kartu ${item.rarity}">${foto(tampil)}<span class="lencana">${item.rarity}</span><span class="kartu-nama"><b>${aman(item.nama)}</b><small>${aman(item.keterangan)}</small></span></span>`;
