/**
 * Mesin gacha satu banner. Kelas abstrak: aturan umum ada di sini,
 * sedangkan arti "jaminan" ditentukan oleh kelas turunannya.
 */
class Banner {
  /** Pull ke berapa hadiah jaminan pasti keluar. */
  static BATAS_JAMINAN = 100;

  #data;
  #isi;

  constructor(data, katalog) {
    if (new.target === Banner) throw new TypeError("Banner abstrak. Pakai BannerUnggulan atau BannerReguler.");
    this.#data = data;
    this.#isi = katalog.filter(item =>
      (data.isi === "semua" || data.isi === item.jenis) && (!item.hanyaDi || item.hanyaDi === data.id));

    const total = RARITY.reduce((jumlah, r) => jumlah + data.peluang[r], 0);
    if (Math.abs(total - 100) > 1e-6) throw new Error(`Peluang banner "${data.nama}" berjumlah ${total}, harusnya 100.`);
    for (const r of RARITY) {
      if (data.peluang[r] > 0 && !this.daftar(r).length) throw new Error(`Banner "${data.nama}" tidak punya item ${r}.`);
    }
  }

  get id() { return this.#data.id; }
  get nama() { return this.#data.nama; }
  get label() { return this.#data.label; }
  get deskripsi() { return this.#data.deskripsi; }
  get peluang() { return { ...this.#data.peluang }; }
  get tema() { return { ...this.#data.tema }; }

  /** Item di banner ini, bisa disaring per rarity. */
  daftar(rarity) { return rarity ? this.#isi.filter(item => item.rarity === rarity) : [...this.#isi]; }

  /**
   * Tarik gacha beberapa kali.
   * @param {number} banyak jumlah tarikan
   * @param {number} pity   tarikan sejak hadiah jaminan terakhir didapat
   * @param {() => number} acak sumber angka acak 0..1, bisa diganti saat pengujian
   * @returns {{item: Item, dijamin: boolean, pity: number}[]}
   */
  tarik(banyak, pity, acak = Math.random) {
    const hasil = [];
    for (let i = 0; i < banyak; i++) {
      pity++;
      const dijamin = pity >= Banner.BATAS_JAMINAN;
      const perluSR = i % 10 === 9 && hasil.slice(-9).every(h => h.item.rarity === "R" || h.item.rarity === "N");
      const item = dijamin ? this.itemJaminan(acak) : this.pilihItem(this.#undiRarity(acak, perluSR), acak);
      hasil.push({ item, dijamin, pity });
      if (this.adalahJaminan(item)) pity = 0;
    }
    return hasil;
  }

  #undiRarity(acak, perluSR) {
    let angka = acak() * 100;
    for (const rarity of RARITY) {
      angka -= this.#data.peluang[rarity];
      if (angka < 0) return perluSR && (rarity === "R" || rarity === "N") ? "SR" : rarity;
    }
    return perluSR ? "SR" : "N";
  }

  /** Pilih satu item dari rarity yang sudah keluar. Semua item punya peluang sama. */
  pilihItem(rarity, acak) {
    const daftar = this.daftar(rarity);
    return daftar[Math.floor(acak() * daftar.length)];
  }

  /** Peluang dasar satu item dalam persen. */
  peluangItem(item) { return this.#data.peluang[item.rarity] / this.daftar(item.rarity).length; }

  /** Gambar utama banner. */
  get sampul() { throw new Error("sampul belum diisi kelas turunan."); }
  /** Nama hadiah jaminan untuk ditampilkan. */
  get namaJaminan() { throw new Error("namaJaminan belum diisi kelas turunan."); }
  /** Apakah item ini mengulang hitungan jaminan ke nol? */
  adalahJaminan(item) { throw new Error("adalahJaminan belum diisi kelas turunan."); }
  /** Item yang diberikan pada pull ke-100. */
  itemJaminan(acak) { throw new Error("itemJaminan belum diisi kelas turunan."); }
}

/** Banner dengan satu item unggulan: jaminannya selalu item itu. */
class BannerUnggulan extends Banner {
  /** Bagian SSR yang jatuh ke item unggulan. */
  static BAGIAN_UNGGULAN = 0.5;

  #unggulan;

  constructor(data, katalog) {
    super(data, katalog);
    this.#unggulan = this.daftar("SSR").find(item => item.id === data.unggulan);
    if (!this.#unggulan) throw new Error(`Unggulan "${data.unggulan}" tidak ada di daftar SSR banner "${data.nama}".`);
  }

  get unggulan() { return this.#unggulan; }
  get sampul() { return this.#unggulan; }
  get namaJaminan() { return this.#unggulan.nama; }
  adalahJaminan(item) { return item === this.#unggulan; }
  itemJaminan() { return this.#unggulan; }

  pilihItem(rarity, acak) {
    if (rarity !== "SSR") return super.pilihItem(rarity, acak);
    const lainnya = this.daftar("SSR").filter(item => item !== this.#unggulan);
    if (!lainnya.length || acak() < BannerUnggulan.BAGIAN_UNGGULAN) return this.#unggulan;
    return lainnya[Math.floor(acak() * lainnya.length)];
  }

  peluangItem(item) {
    if (item.rarity !== "SSR") return super.peluangItem(item);
    const lainnya = this.daftar("SSR").length - 1;
    if (!lainnya) return this.peluang.SSR;
    const bagian = BannerUnggulan.BAGIAN_UNGGULAN;
    return this.peluang.SSR * (item === this.#unggulan ? bagian : (1 - bagian) / lainnya);
  }
}

/** Banner tanpa unggulan: jaminannya SSR apa saja. */
class BannerReguler extends Banner {
  #sampul;

  constructor(data, katalog) {
    super(data, katalog);
    this.#sampul = katalog.find(item => item.id === data.sampul) ?? this.daftar("SSR")[0];
  }

  get sampul() { return this.#sampul; }
  get namaJaminan() { return "SSR"; }
  adalahJaminan(item) { return item.rarity === "SSR"; }
  itemJaminan(acak) { return this.pilihItem("SSR", acak); }
}
