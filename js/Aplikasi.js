/** Menghubungkan mesin gacha dengan halaman. */
class Aplikasi {
  static #PER_HALAMAN = 50;

  #katalog;
  #banner;
  #pemain;
  #panggung;
  #aktif;
  #saring = "semua";
  #batasRiwayat = Aplikasi.#PER_HALAMAN;
  #sedangPull = false;

  constructor() {
    this.#katalog = Aplikasi.#buatKatalog();
    const semua = [...this.#katalog.values()];
    this.#banner = DATA_BANNER.map(data => data.unggulan ? new BannerUnggulan(data, semua) : new BannerReguler(data, semua));
    this.#pemain = new Pemain(this.#katalog);
    this.#panggung = new PanggungHasil($("#hasil"));
    this.#aktif = this.#banner[0];
  }

  static #buatKatalog() {
    const katalog = new Map();
    const tambah = item => {
      if (katalog.has(item.id)) throw new Error(`Id "${item.id}" dipakai lebih dari sekali.`);
      katalog.set(item.id, item);
    };
    DATA_KARAKTER.forEach(data => tambah(new Karakter(data)));
    DATA_KOSTUM.forEach(data => tambah(new Kostum(data, katalog.get(data.karakter))));
    return katalog;
  }

  mulai() {
    $("#pilih-banner").innerHTML = this.#banner.map(b => `
      <button type="button" data-banner="${aman(b.id)}">
        <span class="pilih-foto">${foto(b.sampul)}</span>
        <span><b>${aman(b.nama)}</b><small>${aman(b.label)}</small></span>
      </button>`).join("");
    $("#riwayat-banner").insertAdjacentHTML("beforeend",
      this.#banner.map(b => `<option value="${aman(b.id)}">${aman(b.nama)}</option>`).join(""));

    this.#pasangAksi();
    this.#gantiBanner(this.#aktif);
    this.#gantiHalaman();
  }

  #pasangAksi() {
    addEventListener("hashchange", () => this.#gantiHalaman());
    $("#pilih-banner").addEventListener("click", ({ target }) => {
      const tombol = target.closest("[data-banner]");
      if (tombol) this.#gantiBanner(this.#cariBanner(tombol.dataset.banner));
    });
    $("#summon .aksi").addEventListener("click", ({ target }) => {
      if (target.dataset.pull) this.#pull(Number(target.dataset.pull));
    });
    $("#buka-peluang").addEventListener("click", () => this.#bukaPeluang());
    $("#saring").addEventListener("click", ({ target }) => {
      if (!target.dataset.saring) return;
      this.#saring = target.dataset.saring;
      this.#tampilkanKoleksi();
    });
    $("#isi-koleksi").addEventListener("click", ({ target }) => {
      const tombol = target.closest("[data-item]");
      if (tombol) this.#bukaDetail(this.#katalog.get(tombol.dataset.item).karakter);
    });
    $("#detail-isi").addEventListener("click", ({ target }) => {
      const pakai = target.closest("[data-pakai]");
      const cari = target.closest("[data-cari]");
      if (pakai) this.#pakaiKostum(this.#katalog.get(pakai.dataset.pakai));
      if (cari) {
        $("#detail").close();
        this.#gantiBanner(this.#cariBanner(cari.dataset.cari));
        location.hash = "summon";
      }
    });
    $("#riwayat-banner").addEventListener("change", () => {
      this.#batasRiwayat = Aplikasi.#PER_HALAMAN;
      this.#tampilkanRiwayat();
    });
    $("#riwayat-lagi").addEventListener("click", () => {
      this.#batasRiwayat += Aplikasi.#PER_HALAMAN;
      this.#tampilkanRiwayat();
    });
    $("#hapus-progres").addEventListener("click", () => {
      if (!confirm("Hapus semua koleksi, hitungan jaminan, dan riwayat? Ini tidak bisa dibatalkan.")) return;
      this.#pemain.hapusSemua();
      this.#segarkan();
    });
    // Tombol tutup dan klik di luar jendela.
    for (const dialog of document.querySelectorAll("dialog.jendela")) {
      dialog.addEventListener("click", ({ target }) => {
        if (target === dialog || target.closest("[data-tutup]")) dialog.close();
      });
    }
  }

  #cariBanner(id) { return this.#banner.find(b => b.id === id); }

  #gantiHalaman() {
    const nama = ["koleksi", "riwayat"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "summon";
    for (const halaman of document.querySelectorAll(".halaman")) halaman.hidden = halaman.id !== nama;
    for (const tautan of document.querySelectorAll(".atas nav a")) {
      if (tautan.hash === `#${nama}`) tautan.setAttribute("aria-current", "page");
      else tautan.removeAttribute("aria-current");
    }
    document.body.dataset.halaman = nama;
    this.#segarkan();
    this.#geserKeBanner();
    scrollTo(0, 0);
  }

  /** Gambar ulang semua yang bergantung pada progres pemain. */
  #segarkan() {
    $("#total-pull").textContent = this.#pemain.totalPull.toLocaleString("id-ID");
    this.#tampilkanJaminan();
    if (!$("#koleksi").hidden) this.#tampilkanKoleksi();
    if (!$("#riwayat").hidden) this.#tampilkanRiwayat();
  }

  // ---------- Summon ----------

  #gantiBanner(banner) {
    this.#aktif = banner;
    const { latar, tinta, aksen, diAksen } = banner.tema;
    const gaya = document.documentElement.style;
    gaya.setProperty("--banner-latar", latar);
    gaya.setProperty("--banner-tinta", tinta);
    gaya.setProperty("--banner-aksen", aksen);
    gaya.setProperty("--banner-di-aksen", diAksen);

    for (const tombol of $("#pilih-banner").children) {
      tombol.setAttribute("aria-pressed", tombol.dataset.banner === banner.id);
    }
    $("#sampul").innerHTML = foto(banner.sampul);
    $("#pendar").innerHTML = foto(banner.sampul);
    $("#banner-nama").textContent = banner.nama;
    $("#banner-deskripsi").textContent = banner.deskripsi;
    $("#banner-peluang").innerHTML = RARITY.map(r =>
      `<li><span class="lencana ${r}">${r}</span> ${persen(banner.peluang[r])}</li>`).join("");
    this.#tampilkanJaminan();
    this.#geserKeBanner();
  }

  /** Di HP deretan banner bisa digeser, jadi banner yang terpilih harus kelihatan. */
  #geserKeBanner() {
    const deret = $("#pilih-banner");
    const tombol = $('[aria-pressed="true"]', deret);
    const luar = deret.getBoundingClientRect();
    const dalam = tombol.getBoundingClientRect();
    deret.scrollLeft += dalam.left + dalam.width / 2 - (luar.left + luar.width / 2);
  }

  #kalimatJaminan(banner) {
    const sisa = Banner.BATAS_JAMINAN - this.#pemain.pity(banner);
    return sisa === 1
      ? `Pull berikutnya pasti ${banner.namaJaminan}!`
      : `Paling lambat ${sisa} pull lagi pasti dapat ${banner.namaJaminan}.`;
  }

  #tampilkanJaminan() {
    const pity = this.#pemain.pity(this.#aktif);
    $("#jaminan-nama").textContent = `Jaminan ${this.#aktif.namaJaminan}`;
    $("#jaminan-angka").textContent = `${pity} / ${Banner.BATAS_JAMINAN}`;
    $("#jaminan-ukur").setAttribute("aria-valuenow", pity);
    $("#jaminan-ukur").style.setProperty("--isi", `${pity / Banner.BATAS_JAMINAN * 100}%`);
    $("#jaminan-sisa").textContent = this.#kalimatJaminan(this.#aktif);
  }

  async #pull(banyak) {
    if (this.#sedangPull) return;
    this.#sedangPull = true;
    try {
      let aksi = "lagi";
      while (aksi === "lagi") {
        const hasil = this.#pemain.tarik(this.#aktif, banyak);
        this.#segarkan();
        aksi = await this.#panggung.tampilkan(hasil, this.#kalimatJaminan(this.#aktif));
      }
    } finally {
      this.#sedangPull = false;
    }
  }

  #bukaPeluang() {
    const banner = this.#aktif;
    $("#peluang-isi").innerHTML = `
      <h2 id="peluang-judul">Isi ${aman(banner.nama)}</h2>
      <ul class="aturan">
        <li>Kalau belum keluar, ${aman(banner.namaJaminan)} pasti didapat di pull ke-${Banner.BATAS_JAMINAN}. Setelah didapat, hitungan mulai lagi dari nol.</li>
        <li>Setiap pull 10× pasti berisi minimal satu SR.</li>
        <li>Hitungan jaminan setiap banner terpisah.</li>
      </ul>
      ${RARITY.map(r => `
        <section>
          <h3><span class="lencana ${r}">${r}</span> ${persen(banner.peluang[r])}</h3>
          <ul class="isi-banner">
            ${banner.daftar(r).map(item => `
              <li><span class="mini">${foto(item)}</span><span><b>${aman(item.nama)}</b><small>${aman(item.keterangan)}</small></span><span class="angka">${persen(banner.peluangItem(item))}</span></li>`).join("")}
          </ul>
        </section>`).join("")}`;
    $("#peluang").showModal();
    $("#peluang").scrollTop = 0;
  }

  // ---------- Koleksi ----------

  #tampilkanKoleksi() {
    const semua = [...this.#katalog.values()].sort((a, b) => RARITY.indexOf(a.rarity) - RARITY.indexOf(b.rarity));
    const hitung = daftar => `${daftar.filter(i => this.#pemain.punya(i)).length} dari ${daftar.length}`;
    $("#koleksi-ringkas").textContent = `${hitung(semua.filter(i => i.jenis === "karakter"))} karakter, ${hitung(semua.filter(i => i.jenis === "kostum"))} kostum`;
    for (const tombol of $("#saring").children) tombol.setAttribute("aria-pressed", tombol.dataset.saring === this.#saring);

    $("#isi-koleksi").innerHTML = semua
      .filter(item => this.#saring === "semua" || item.jenis === this.#saring)
      .map(item => {
        const jumlah = this.#pemain.jumlah(item);
        const tampil = item.jenis === "karakter" ? this.#pemain.tampilan(item) : item;
        return `
          <button type="button" class="slot${jumlah ? "" : " terkunci"}" data-item="${aman(item.id)}">
            ${kartu(item, tampil)}
            <span class="slot-ket">${jumlah ? (jumlah > 1 ? `Punya ×${jumlah}` : "Punya") : "Belum punya"}</span>
          </button>`;
      }).join("");
  }

  #bukaDetail(karakter) {
    const punya = this.#pemain.punya(karakter);
    const dipakai = this.#pemain.tampilan(karakter);
    const pilihan = [karakter, ...karakter.kostum];
    const incaran = pilihan.find(item => !this.#pemain.punya(item));

    $("#detail-isi").innerHTML = `
      <div class="detail-foto${punya ? "" : " terkunci"}">${foto(dipakai)}</div>
      <div class="detail-teks">
        <p><span class="lencana ${karakter.rarity}">${karakter.rarity}</span> ${aman(karakter.keterangan)}</p>
        <h2 id="detail-nama">${aman(karakter.nama)}</h2>
        <p>${aman(karakter.cerita)}</p>
        <h3>Kostum</h3>
        <div class="lemari" role="group" aria-label="Pilih kostum">
          ${pilihan.map(item => {
            const milik = this.#pemain.punya(item);
            const aktif = punya && item === dipakai;
            const status = aktif ? "Dipakai" : !milik ? "Belum punya" : punya ? "Pakai" : `Butuh ${karakter.nama}`;
            return `
              <button type="button" class="${milik ? "" : "terkunci"}" data-pakai="${aman(item.id)}" aria-pressed="${aktif}" ${punya && milik ? "" : "disabled"}>
                <span class="lemari-foto">${foto(item)}</span>
                <b>${item === karakter ? "Baju awal" : aman(item.nama)}</b>
                <small>${aman(status)}</small>
              </button>`;
          }).join("")}
        </div>
        ${incaran ? this.#tombolCari(incaran) : ""}
      </div>`;
    if (!$("#detail").open) $("#detail").showModal();
  }

  /** Arahkan ke banner dengan peluang terbesar untuk item ini. */
  #tombolCari(item) {
    const [banner] = this.#banner
      .filter(b => b.daftar().includes(item))
      .sort((a, b) => b.peluangItem(item) - a.peluangItem(item));
    return `<button type="button" class="tombol utama" data-cari="${aman(banner.id)}">Cari ${aman(item.nama)} di ${aman(banner.nama)}</button>`;
  }

  /** Ganti kostum berarti mengganti foto karakternya. */
  #pakaiKostum(item) {
    const { karakter } = item;
    if (!this.#pemain.pakai(karakter, item === karakter ? null : item)) return;
    const bingkai = $(".detail-foto");
    bingkai.insertAdjacentHTML("beforeend", foto(item));
    setTimeout(() => { while (bingkai.children.length > 1) bingkai.firstElementChild.remove(); }, 450);

    for (const tombol of $(".lemari").children) {
      const aktif = tombol.dataset.pakai === item.id;
      tombol.setAttribute("aria-pressed", aktif);
      if (!tombol.disabled) $("small", tombol).textContent = aktif ? "Dipakai" : "Pakai";
    }
    this.#tampilkanKoleksi();
  }

  // ---------- Riwayat ----------

  #tampilkanRiwayat() {
    const idBanner = $("#riwayat-banner").value;
    const catatan = this.#pemain.riwayat.filter(r => !idBanner || r.banner === idBanner);
    const { totalPull, totalSSR } = this.#pemain;
    $("#statistik").innerHTML = [
      ["Total pull", totalPull.toLocaleString("id-ID")],
      ["SSR didapat", totalSSR.toLocaleString("id-ID")],
      ["Rata-rata per SSR", totalSSR ? `${Math.round(totalPull / totalSSR)} pull` : "Belum ada"]
    ].map(([nama, nilai]) => `<div><dt>${nama}</dt><dd>${nilai}</dd></div>`).join("");

    $("#isi-riwayat").innerHTML = catatan.slice(0, this.#batasRiwayat).map(r => {
      const item = this.#katalog.get(r.item);
      const waktu = new Date(r.waktu);
      return `
        <li class="${item.rarity}">
          <span class="mini">${foto(item)}</span>
          <span class="riwayat-nama"><b>${aman(item.nama)}</b><small>${aman(item.keterangan)}</small></span>
          <span class="lencana ${item.rarity}">${item.rarity}</span>
          <span class="riwayat-asal"><span>${aman(this.#cariBanner(r.banner)?.nama ?? "Banner lama")}</span><small>Jaminan ke-${r.pity},<time datetime="${waktu.toISOString()}">${waktu.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</time></small></span>
        </li>`;
    }).join("") || `<li class="kosong">${idBanner ? "Belum ada pull di banner ini." : "Belum ada pull. Riwayatmu akan muncul di sini."}</li>`;
    $("#riwayat-lagi").hidden = catatan.length <= this.#batasRiwayat;
    $("#hapus-progres").hidden = totalPull === 0;
  }
}
