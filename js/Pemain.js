/** Progres pemain: koleksi, kostum yang dipakai, pity, dan riwayat. Tersimpan di browser. */
class Pemain {
  static #KUNCI = "lumina-pemain-v3";
  static #MAKS_RIWAYAT = 1000;

  #katalog;
  #jumlah = {};
  #dipakai = {};
  #pity = {};
  #riwayat = [];
  #totalPull = 0;
  #totalSSR = 0;

  /** @param {Map<string, Item>} katalog */
  constructor(katalog) {
    this.#katalog = katalog;
    this.#muat();
  }

  get totalPull() { return this.#totalPull; }
  get totalSSR() { return this.#totalSSR; }
  get riwayat() { return [...this.#riwayat]; }

  jumlah(item) { return this.#jumlah[item.id] ?? 0; }
  punya(item) { return this.jumlah(item) > 0; }
  pity(banner) { return this.#pity[banner.id] ?? 0; }

  /** Tarik gacha lalu catat hasilnya. */
  tarik(banner, banyak, acak) {
    const waktu = Date.now();
    const hasil = banner.tarik(banyak, this.pity(banner), acak).map(h => ({ ...h, baru: !this.#catat(h, banner, waktu) }));
    this.#simpan();
    return hasil;
  }

  /** @returns {boolean} true kalau item sudah dimiliki sebelumnya */
  #catat({ item, pity }, banner, waktu) {
    const sudahPunya = this.punya(item);
    this.#jumlah[item.id] = this.jumlah(item) + 1;
    this.#pity[banner.id] = banner.adalahJaminan(item) ? 0 : pity;
    this.#totalPull++;
    if (item.rarity === "SSR") this.#totalSSR++;
    this.#riwayat.unshift({ item: item.id, banner: banner.id, pity, waktu });
    this.#riwayat.length = Math.min(this.#riwayat.length, Pemain.#MAKS_RIWAYAT);
    return sudahPunya;
  }

  /** Kostum yang sedang dipakai, atau null kalau memakai baju dasar. */
  kostumDipakai(karakter) { return this.#katalog.get(this.#dipakai[karakter.id]) ?? null; }

  /** Foto karakter mengikuti kostum yang dipakai. */
  tampilan(karakter) { return this.kostumDipakai(karakter) ?? karakter; }

  /** Pakaikan kostum. Isi null untuk kembali ke baju dasar. */
  pakai(karakter, kostum) {
    if (!this.punya(karakter)) return false;
    if (kostum && (kostum.karakter !== karakter || !this.punya(kostum))) return false;
    if (kostum) this.#dipakai[karakter.id] = kostum.id;
    else delete this.#dipakai[karakter.id];
    this.#simpan();
    return true;
  }

  hapusSemua() {
    this.#jumlah = {};
    this.#dipakai = {};
    this.#pity = {};
    this.#riwayat = [];
    this.#totalPull = 0;
    this.#totalSSR = 0;
    this.#simpan();
  }

  #simpan() {
    try {
      localStorage.setItem(Pemain.#KUNCI, JSON.stringify({
        jumlah: this.#jumlah, dipakai: this.#dipakai, pity: this.#pity,
        riwayat: this.#riwayat, totalPull: this.#totalPull, totalSSR: this.#totalSSR
      }));
    } catch (error) {
      console.error("Progres tidak bisa disimpan.", error);
    }
  }

  #muat() {
    try {
      const data = JSON.parse(localStorage.getItem(Pemain.#KUNCI));
      if (!data) return;
      this.#jumlah = data.jumlah ?? {};
      this.#dipakai = data.dipakai ?? {};
      this.#pity = data.pity ?? {};
      this.#riwayat = (data.riwayat ?? []).filter(r => this.#katalog.has(r.item));
      this.#totalPull = data.totalPull ?? 0;
      this.#totalSSR = data.totalSSR ?? 0;
    } catch (error) {
      console.error("Progres lama tidak bisa dibaca, mulai dari awal.", error);
    }
  }
}
