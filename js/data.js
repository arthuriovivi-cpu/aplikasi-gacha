/*
 * ISI GACHA. Semua karakter, kostum, dan banner diatur dari file ini.
 *
 * Foto
 *   Simpan foto di folder images/ dengan nama yang sama seperti id itemnya.
 *   Contoh: images/hsin.jpg untuk "hsin", images/hsin-kostum.jpg untuk "hsin-kostum".
 *   Boleh jpg, jpeg, png, webp, jfif, atau avif. File ini tidak perlu diubah.
 *   Foto tegak dengan rasio 5:7 paling pas, tapi rasio lain tetap bisa.
 *   Kalau wajah terpotong, tambahkan "fokus". Contoh: fokus: "50% 0%" menahan bagian atas foto.
 *
 * Rarity
 *   Mengikuti game aslinya: SSR dan SR untuk karakter 5★ atau S-Rank, R dan N untuk 4★ atau A-Rank.
 *
 * Menambah karakter
 *   Salin satu blok di DATA_KARAKTER, lalu beri id yang belum dipakai.
 *
 * Menambah kostum
 *   Salin satu baris di DATA_KOSTUM, lalu isi "karakter" dengan id pemiliknya.
 *
 * Membuat item terbatas
 *   Isi "hanyaDi" dengan id banner. Tanpa itu, item masuk ke semua banner yang jenisnya cocok.
 */

const DATA_KARAKTER = [
  {
    id: "hsin", nama: "Hsin", game: "Wuthering Waves", rarity: "SSR",
    warna: "#7d55e8", hanyaDi: "starlight",
    cerita: "Sentinel pertama yang bisa dimainkan di Wuthering Waves. Elemennya Electro, senjatanya Rectifier."
  },
  {
    id: "raiden", nama: "Raiden Shogun", game: "Genshin Impact", rarity: "SSR",
    warna: "#6a3fc4", hanyaDi: "eclipse",
    cerita: "Penguasa Inazuma yang mengejar keabadian. Elemennya Electro, senjatanya polearm."
  },
  {
    id: "miyabi", nama: "Miyabi", game: "Zenless Zone Zero", rarity: "SSR",
    warna: "#3a7fc6",
    cerita: "Ketua Hollow Special Operations Section 6. Atributnya Frost, spesialisasinya Anomaly."
  },
  {
    id: "kafka", nama: "Kafka", game: "Honkai: Star Rail", rarity: "SR",
    warna: "#9a2f6b",
    cerita: "Anggota Stellaron Hunters. Elemennya Lightning, Path-nya Nihility."
  },
  {
    id: "changli", nama: "Changli", game: "Wuthering Waves", rarity: "SR",
    warna: "#c9502b",
    cerita: "Penasihat magistrat Jinzhou. Elemennya Fusion, senjatanya pedang."
  },
  {
    id: "red-rose", nama: "Red Rose", game: "Silver Palace", rarity: "SR",
    warna: "#b8233f",
    cerita: "Penari yang menguasai Midsummer Night's Ballroom. Elemennya Ignis, perannya Support."
  },
  {
    id: "ningguang", nama: "Ningguang", game: "Genshin Impact", rarity: "R",
    warna: "#a06f22",
    cerita: "Tianquan dari Liyue Qixing sekaligus pemilik Jade Chamber. Elemennya Geo, senjatanya catalyst."
  },
  {
    id: "serval", nama: "Serval", game: "Honkai: Star Rail", rarity: "R",
    warna: "#3f63cc",
    cerita: "Mekanik sekaligus musisi rock dari Belobog. Elemennya Lightning, Path-nya Erudition."
  },
  {
    id: "nicole", nama: "Nicole", game: "Zenless Zone Zero", rarity: "N",
    warna: "#c94a83",
    cerita: "Pemimpin Cunning Hares. Atributnya Ether, spesialisasinya Support."
  },
  {
    id: "firtho", nama: "Firtho", game: "Silver Palace", rarity: "N",
    warna: "#25807c",
    cerita: "Dokter yang dingin dan tidak mau dikasihani. Elemennya Radiatio, perannya Healer."
  }
];

/*
 * Kostum mengganti foto karakternya.
 * Kostum Miyabi, Changli, Ningguang, dan Nicole memakai nama kostum resmi di gamenya. Yang lain karangan sendiri.
 */
const DATA_KOSTUM = [
  { id: "hsin-kostum", nama: "Moonlit Storm", karakter: "hsin", rarity: "SSR", hanyaDi: "wardrobe" },
  { id: "raiden-kostum", nama: "Last Eclipse", karakter: "raiden", rarity: "SSR", hanyaDi: "eclipse" },
  { id: "miyabi-kostum", nama: "Dignified Blossom", karakter: "miyabi", rarity: "SSR" },
  { id: "kafka-kostum", nama: "Midnight Encore", karakter: "kafka", rarity: "SR" },
  { id: "changli-kostum", nama: "Laurel Nymph", karakter: "changli", rarity: "SR" },
  { id: "red-rose-kostum", nama: "Velvet Thorn", karakter: "red-rose", rarity: "SR" },
  { id: "ningguang-kostum", nama: "Orchid's Evening Gown", karakter: "ningguang", rarity: "R" },
  { id: "serval-kostum", nama: "Neon Overdrive", karakter: "serval", rarity: "R" },
  { id: "nicole-kostum", nama: "Cunning Cutie", karakter: "nicole", rarity: "N" },
  { id: "firtho-kostum", nama: "Quiet Hour", karakter: "firtho", rarity: "N" }
];

/*
 * peluang  : dalam persen, jumlahnya harus 100.
 * isi      : "semua", "karakter", atau "kostum".
 * unggulan : id item yang dijamin di pull ke-100. Kosongkan untuk banner reguler
 *            (jaminannya jadi SSR apa saja), lalu isi "sampul" untuk gambarnya.
 */
const DATA_BANNER = [
  {
    id: "starlight", nama: "Whispers of Starlight", label: "Karakter terbatas",
    isi: "semua", unggulan: "hsin",
    deskripsi: "Hsin dari Wuthering Waves hanya ada di banner ini. Setiap kali SSR muncul, 50% kemungkinannya Hsin.",
    peluang: { SSR: 0.6, SR: 8.4, R: 31, N: 60 },
    tema: { latar: "#1f1a57", tinta: "#fdf9ff", aksen: "#f8d083", diAksen: "#2a1d4f" }
  },
  {
    id: "wardrobe", nama: "Moonlit Wardrobe", label: "Kostum terbatas",
    isi: "kostum", unggulan: "hsin-kostum",
    deskripsi: "Isinya kostum semua. Moonlit Storm untuk Hsin hanya bisa didapat di sini.",
    peluang: { SSR: 0.8, SR: 9.2, R: 30, N: 60 },
    tema: { latar: "#cfe0fb", tinta: "#13235a", aksen: "#2c4aa0", diAksen: "#ffffff" }
  },
  {
    id: "eclipse", nama: "Eternal Eclipse", label: "Paling sulit",
    isi: "semua", unggulan: "raiden",
    deskripsi: "Peluang SSR cuma 0,3%. Raiden Shogun dan kostumnya, Last Eclipse, tidak ada di banner lain.",
    peluang: { SSR: 0.3, SR: 6.7, R: 33, N: 60 },
    tema: { latar: "#330a35", tinta: "#fff1fb", aksen: "#ff9fc4", diAksen: "#3d0a2c" }
  },
  {
    id: "everyday", nama: "Everyday Portal", label: "Reguler",
    isi: "semua", sampul: "miyabi",
    deskripsi: "Selalu buka, dengan peluang SSR paling besar. Cocok untuk mulai mengisi koleksi.",
    peluang: { SSR: 1.2, SR: 10.8, R: 33, N: 55 },
    tema: { latar: "#0b3b50", tinta: "#f1fffb", aksen: "#8ff0cd", diAksen: "#0a3040" }
  }
];
