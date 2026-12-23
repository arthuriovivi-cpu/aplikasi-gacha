/** Animasi dan daftar hadiah setelah pull. */
class PanggungHasil {
  #dialog;
  #daftar;
  #sorotan;
  #lewat = false;
  #percepat = null;
  #tutupSorotan = null;
  #selesai = null;

  constructor(dialog) {
    this.#dialog = dialog;
    this.#daftar = $(".hasil-kartu", dialog);
    this.#sorotan = $(".sorotan", dialog);
    $(".lewati", dialog).addEventListener("click", () => this.#lewati());
    this.#sorotan.addEventListener("click", () => this.#tutupSorotan?.());
    $(".hasil-aksi", dialog).addEventListener("click", ({ target }) => {
      if (target.value) this.#selesai?.(target.value);
    });
    dialog.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (this.#tutupSorotan) this.#tutupSorotan();
      else if (this.#selesai) this.#selesai("tutup");
      else this.#lewati();
    });
    // Jaga-jaga kalau browser menutup dialog sendiri di tengah animasi.
    dialog.addEventListener("close", () => {
      if (dialog.open) return; // sudah dibuka lagi oleh "Pull lagi"
      this.#lewati();
      this.#tutupSorotan?.();
      this.#selesai?.("tutup");
    });
  }

  /**
   * Tampilkan hasil satu kali pull.
   * @returns {Promise<"tutup" | "lagi">}
   */
  async tampilkan(hasil, keteranganJaminan) {
    const terbaik = RARITY.find(r => hasil.some(h => h.item.rarity === r));
    this.#lewat = matchMedia("(prefers-reduced-motion: reduce)").matches;
    this.#dialog.dataset.rarity = terbaik;
    this.#dialog.dataset.fase = "meteor";
    $("#hasil-judul").textContent = hasil.length === 1 ? "Kamu mendapat" : `${hasil.length} hadiah`;
    $(".hasil-jaminan", this.#dialog).textContent = keteranganJaminan;
    $('[value="lagi"]', this.#dialog).textContent = `Pull ${hasil.length}× lagi`;
    this.#daftar.classList.toggle("satu", hasil.length === 1);
    this.#daftar.innerHTML = hasil.map(({ item, baru }) => `
      <li class="balik ${item.rarity}">
        <div class="balik-dalam">
          <div class="muka">${kartu(item)}${baru ? '<span class="baru">Baru</span>' : ""}</div>
          <div class="punggung" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M16 1q2.4 12.6 15 15-12.6 2.4-15 15-2.4-12.6-15-15 12.6-2.4 15-15z"/></svg></div>
        </div>
      </li>`).join("");
    this.#dialog.showModal();
    this.#dialog.scrollTop = 0;

    await this.#tunggu(1500);
    this.#dialog.dataset.fase = "kartu";
    await this.#tunggu(350);
    for (const [i, h] of hasil.entries()) {
      const istimewa = h.item.rarity === "SSR";
      await this.#tunggu(istimewa ? 700 : 140);
      this.#daftar.children[i].classList.add("terbuka");
      if (istimewa) {
        await this.#tunggu(450);
        await this.#sorot(h);
      }
    }
    if (!this.#dialog.open) return "tutup";

    this.#dialog.dataset.fase = "selesai";
    const aksi = await new Promise(selesai => {
      this.#selesai = selesai;
      $('[value="lagi"]', this.#dialog).focus({ preventScroll: true });
    });
    this.#selesai = null;
    this.#dialog.close();
    return aksi;
  }

  /** Layar penuh khusus SSR. Tetap muncul walau animasi lain dilewati. */
  #sorot({ item, baru, dijamin }) {
    if (!this.#dialog.open) return Promise.resolve();
    this.#sorotan.innerHTML = `
      <div class="sinar" aria-hidden="true"></div>
      <div class="sorotan-foto">${foto(item)}</div>
      <div class="sorotan-teks">
        <p><span class="lencana">SSR</span> ${dijamin ? "Jaminan pull ke-100" : baru ? "Baru di koleksimu" : "Sudah kamu punya"}</p>
        <h2>${aman(item.nama)}</h2>
        <p>${aman(item.keterangan)}</p>
        <button class="tombol utama" type="button">Lanjut</button>
      </div>`;
    this.#sorotan.hidden = false;
    $("button", this.#sorotan).focus({ preventScroll: true });
    return new Promise(lanjut => {
      this.#tutupSorotan = () => {
        this.#tutupSorotan = null;
        this.#sorotan.hidden = true;
        lanjut();
      };
    });
  }

  #tunggu(ms) {
    if (this.#lewat) return Promise.resolve();
    return new Promise(lanjut => {
      const jam = setTimeout(lanjut, ms);
      this.#percepat = () => { clearTimeout(jam); lanjut(); };
    });
  }

  #lewati() {
    this.#lewat = true;
    this.#percepat?.();
  }
}
