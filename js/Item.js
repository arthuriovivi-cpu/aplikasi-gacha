/** Urutan dari yang paling langka. */
const RARITY = ["SSR", "SR", "R", "N"];

/** Satu hadiah gacha. Kelas abstrak, induk dari Karakter dan Kostum. */
class Item {
  #id;
  #nama;
  #rarity;
  #foto;
  #fokus;
  #warna;
  #hanyaDi;

  constructor({ id, nama, rarity, foto = `images/${id}.jpg`, fokus = "50% 12%", warna = "#5a4bb0", hanyaDi = null }) {
    if (new.target === Item) throw new TypeError("Item abstrak. Pakai Karakter atau Kostum.");
    if (!RARITY.includes(rarity)) throw new Error(`Rarity "${rarity}" pada "${id}" tidak dikenal.`);
    this.#id = id;
    this.#nama = nama;
    this.#rarity = rarity;
    this.#foto = foto;
    this.#fokus = fokus;
    this.#warna = warna;
    this.#hanyaDi = hanyaDi;
  }

  get id() { return this.#id; }
  get nama() { return this.#nama; }
  get rarity() { return this.#rarity; }
  get foto() { return this.#foto; }
  get fokus() { return this.#fokus; }
  /** Warna tempat foto selama fotonya belum ada. */
  get warna() { return this.#warna; }
  get hanyaDi() { return this.#hanyaDi; }

  /** "karakter" atau "kostum". Wajib diisi kelas turunan. */
  get jenis() { throw new Error("jenis belum diisi kelas turunan."); }

  /** Teks pendek di bawah nama. Wajib diisi kelas turunan. */
  get keterangan() { throw new Error("keterangan belum diisi kelas turunan."); }

  /** Karakter yang tampil di foto item ini. Wajib diisi kelas turunan. */
  get karakter() { throw new Error("karakter belum diisi kelas turunan."); }
}

class Karakter extends Item {
  #game;
  #cerita;
  #kostum = [];

  constructor(data) {
    super(data);
    this.#game = data.game;
    this.#cerita = data.cerita ?? "";
  }

  get jenis() { return "karakter"; }
  get keterangan() { return this.#game; }
  get karakter() { return this; }
  get cerita() { return this.#cerita; }
  get kostum() { return [...this.#kostum]; }

  tambahKostum(kostum) { this.#kostum.push(kostum); }
}

class Kostum extends Item {
  #karakter;

  constructor(data, karakter) {
    super({ warna: karakter?.warna, ...data });
    if (!(karakter instanceof Karakter)) {
      throw new Error(`Kostum "${data.id}" butuh karakter "${data.karakter}", tapi id itu tidak ada.`);
    }
    this.#karakter = karakter;
    karakter.tambahKostum(this);
  }

  get jenis() { return "kostum"; }
  get keterangan() { return `Kostum ${this.#karakter.nama}`; }
  get karakter() { return this.#karakter; }
}
