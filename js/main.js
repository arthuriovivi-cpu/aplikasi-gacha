try {
  new Aplikasi().mulai();
} catch (error) {
  // Biasanya karena salah ketik di js/data.js. Tampilkan supaya mudah dicari.
  console.error(error);
  document.querySelector("main").innerHTML = '<p class="galat"></p>';
  document.querySelector(".galat").textContent = `Website gagal dimuat: ${error.message} Periksa js/data.js.`;
}
