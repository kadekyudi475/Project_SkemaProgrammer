// ============================================
// KONFIGURASI FIREBASE
// ============================================
const firebaseConfig = {
  apiKey: "AIzaSyCp3bke1HDoL3q_e4Sx4titLM0GV_Oait4",
  authDomain: "aplikasi-kasir-faf4d.firebaseapp.com",
  projectId: "aplikasi-kasir-faf4d",
  storageBucket: "aplikasi-kasir-faf4d.firebasestorage.app",
  messagingSenderId: "1080824843696",
  appId: "1:1080824843696:web:33b9fad1ac1ffe92735a75",
  measurementId: "G-JJRD5D1YQS"
};

// Inisialisasi Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

console.log("✓ Firebase berhasil diinisialisasi");

// ============================================
// INTERFACE (Abstract Class)
// ============================================
class Barang {
  #nama;
  #harga;
  #stok;
  #tanggalBuat;

  constructor(nama, harga, stok) {
    if (new.target === Barang) {
      throw new TypeError("Barang adalah abstract class dan tidak boleh di-instantiate langsung");
    }
    
    this.#nama = nama;
    this.#harga = harga;
    this.#stok = stok;
    this.#tanggalBuat = new Date();
  }

  get nama() {
    return this.#nama;
  }

  get harga() {
    return this.#harga;
  }

  get stok() {
    return this.#stok;
  }

  get tanggalBuat() {
    return this.#tanggalBuat;
  }

  set nama(value) {
    if (typeof value !== 'string' || value.trim() === '') {
      throw new Error("Nama harus berupa string dan tidak boleh kosong");
    }
    this.#nama = value;
  }

  set harga(value) {
    if (typeof value !== 'number' || value < 0) {
      throw new Error("Harga harus berupa angka positif");
    }
    this.#harga = value;
  }

  set stok(value) {
    if (typeof value !== 'number' || value < 0) {
      throw new Error("Stok harus berupa angka positif");
    }
    this.#stok = value;
  }

  getInfo() {
    throw new Error("Method getInfo() harus di-override di child class");
  }

  hitungHargaTotal(jumlah) {
    throw new Error("Method hitungHargaTotal() harus di-override di child class");
  }

  kurangiStok(jumlah, alasan = "Penjualan") {
    if (typeof jumlah !== 'number' || jumlah <= 0) {
      throw new Error("Jumlah harus berupa angka positif");
    }
    if (this.#stok < jumlah) {
      throw new Error("Stok tidak cukup");
    }
    this.#stok -= jumlah;
    console.log(`${alasan}: ${jumlah} unit ${this.#nama}`);
  }

  tambahStok(jumlah, alasan = "Restok") {
    if (typeof jumlah !== 'number' || jumlah <= 0) {
      throw new Error("Jumlah harus berupa angka positif");
    }
    this.#stok += jumlah;
    console.log(`${alasan}: ${jumlah} unit ${this.#nama}`);
  }
}

// ============================================
// INHERITANCE - Child Classes
// ============================================
class ProdukUmum extends Barang {
  constructor(nama, harga, stok) {
    super(nama, harga, stok);
    this.kategori = "Umum";
  }

  getInfo() {
    return {
      nama: this.nama,
      harga: this.harga,
      stok: this.stok,
      kategori: this.kategori,
      tanggalBuat: this.tanggalBuat
    };
  }

  hitungHargaTotal(jumlah) {
    if (typeof jumlah !== 'number' || jumlah <= 0) {
      throw new Error("Jumlah harus berupa angka positif");
    }
    return this.harga * jumlah;
  }

  getDiskon(jumlah) {
    if (jumlah >= 10) {
      return 0.1;
    } else if (jumlah >= 5) {
      return 0.05;
    }
    return 0;
  }
}

class ProdukPremium extends Barang {
  constructor(nama, harga, stok, garansi = 12) {
    super(nama, harga, stok);
    this.kategori = "Premium";
    this.garansi = garansi;
  }

  getInfo() {
    return {
      nama: this.nama,
      harga: this.harga,
      stok: this.stok,
      kategori: this.kategori,
      garansi: `${this.garansi} bulan`,
      tanggalBuat: this.tanggalBuat
    };
  }

  hitungHargaTotal(jumlah) {
    if (typeof jumlah !== 'number' || jumlah <= 0) {
      throw new Error("Jumlah harus berupa angka positif");
    }
    return this.harga * jumlah;
  }

  getDiskon(jumlah) {
    if (jumlah >= 5) {
      return 0.15;
    } else if (jumlah >= 3) {
      return 0.1;
    }
    return 0.05;
  }

  validasiGaransi() {
    return `Produk ini dilengkapi garansi ${this.garansi} bulan`;
  }
}

class ProdukMakanan extends Barang {
  constructor(nama, harga, stok, tanggalExpired) {
    super(nama, harga, stok);
    this.kategori = "Makanan";
    this.tanggalExpired = new Date(tanggalExpired);
  }

  getInfo() {
    return {
      nama: this.nama,
      harga: this.harga,
      stok: this.stok,
      kategori: this.kategori,
      tanggalExpired: this.tanggalExpired.toLocaleDateString('id-ID'),
      tanggalBuat: this.tanggalBuat
    };
  }

  hitungHargaTotal(jumlah) {
    if (typeof jumlah !== 'number' || jumlah <= 0) {
      throw new Error("Jumlah harus berupa angka positif");
    }
    const hariSisa = this.hitungHariSisaExpired();
    if (hariSisa <= 3 && hariSisa > 0) {
      return this.harga * 0.5 * jumlah;
    } else if (hariSisa <= 0) {
      throw new Error("Produk sudah expired");
    }
    return this.harga * jumlah;
  }

  hitungHariSisaExpired() {
    const today = new Date();
    const diff = this.tanggalExpired - today;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  cekExpired() {
    const hariSisa = this.hitungHariSisaExpired();
    if (hariSisa <= 0) {
      return "PRODUK SUDAH EXPIRED";
    } else if (hariSisa <= 3) {
      return `PERINGATAN: Hanya ${hariSisa} hari lagi expired`;
    }
    return "Produk masih aman";
  }
}

// ============================================
// DATABASE MANAGER (Firebase Firestore)
// ============================================
class DatabaseManager {
  constructor(db) {
    this.db = db;
    this.collectionName = "produk";
  }

  async simpan(barang) {
    try {
      const info = barang.getInfo();
      await this.db.collection(this.collectionName).add(info);
      return { status: true, message: "Berhasil disimpan" };
    } catch (error) {
      console.error("Error simpan:", error);
      return { status: false, message: error.message };
    }
  }

  async baca() {
    try {
      const data = [];
      const snapshot = await this.db.collection(this.collectionName).get();
      snapshot.forEach((doc) => {
        data.push({ id: doc.id, ...doc.data() });
      });
      return { status: true, data: data };
    } catch (error) {
      console.error("Error baca:", error);
      return { status: false, message: error.message };
    }
  }

  async ubah(id, barang) {
    try {
      const info = barang.getInfo();
      await this.db.collection(this.collectionName).doc(id).update(info);
      return { status: true, message: "Berhasil diupdate" };
    } catch (error) {
      console.error("Error ubah:", error);
      return { status: false, message: error.message };
    }
  }

  async hapus(id) {
    try {
      await this.db.collection(this.collectionName).doc(id).delete();
      return { status: true, message: "Berhasil dihapus" };
    } catch (error) {
      console.error("Error hapus:", error);
      return { status: false, message: error.message };
    }
  }
}

// ============================================
// APLIKASI KASIR
// ============================================
class AplikasiKasir {
  constructor(db) {
    this.dbManager = new DatabaseManager(db);
    this.produkAktif = null;
  }

  async tambahProduk(nama, harga, stok, kategori = "umum", dataEkstra = null) {
    try {
      let barang;
      
      switch(kategori.toLowerCase()) {
        case "premium":
          barang = new ProdukPremium(nama, harga, stok, dataEkstra?.garansi || 12);
          break;
        case "makanan":
          const tanggalExpired = new Date();
          tanggalExpired.setDate(tanggalExpired.getDate() + 30);
          barang = new ProdukMakanan(nama, harga, stok, tanggalExpired);
          break;
        default:
          barang = new ProdukUmum(nama, harga, stok);
      }

      const result = await this.dbManager.simpan(barang);
      if (result.status) {
        showStatus("✓ " + result.message, "success");
        this.produkAktif = null;
      } else {
        showStatus("✗ " + result.message, "error");
      }
      return result.status;
    } catch (error) {
      showStatus("✗ Error: " + error.message, "error");
      return false;
    }
  }

  async tampilkanProduk(elementId) {
    try {
      const result = await this.dbManager.baca();
      if (!result.status) {
        showStatus("✗ " + result.message, "error");
        return;
      }

      let html = "";
      result.data.forEach((item) => {
        html += `
          <tr>
            <td>${item.nama}</td>
            <td>${item.kategori || "Umum"}</td>
            <td>Rp ${item.harga.toLocaleString('id-ID')}</td>
            <td>${item.stok}</td>
            <td>
              <button onclick="editProduk('${item.id}', '${item.nama}', ${item.harga}, ${item.stok}, '${item.kategori || "umum"}')">Edit</button>
              <button onclick="hapusProduk('${item.id}')">Hapus</button>
            </td>
          </tr>
        `;
      });

      if (html === "") {
        html = "<tr><td colspan='5' style='text-align: center;'>Tidak ada produk</td></tr>";
      }
      document.getElementById(elementId).innerHTML = html;
    } catch (error) {
      showStatus("✗ Error: " + error.message, "error");
    }
  }

  editProduk(id, nama, harga, stok, kategori) {
    this.produkAktif = { id, nama, harga, stok, kategori };
    document.getElementById("editId").value = id;
    document.getElementById("nama").value = nama;
    document.getElementById("harga").value = harga;
    document.getElementById("stok").value = stok;
    document.getElementById("kategori").value = kategori;
    document.getElementById("btnBatal").style.display = "inline-block";
    window.scrollTo(0, 0);
  }

  async updateProduk() {
    try {
      const id = document.getElementById("editId").value;
      const nama = document.getElementById("nama").value.trim();
      const harga = parseFloat(document.getElementById("harga").value);
      const stok = parseInt(document.getElementById("stok").value);
      const kategori = document.getElementById("kategori").value;

      if (!nama || isNaN(harga) || isNaN(stok) || harga <= 0 || stok < 0) {
        showStatus("✗ Semua field harus diisi dengan benar (Harga dan Stok harus angka positif)", "error");
        return;
      }

      let barang;
      switch(kategori.toLowerCase()) {
        case "premium":
          barang = new ProdukPremium(nama, harga, stok);
          break;
        case "makanan":
          const tanggalExpired = new Date();
          tanggalExpired.setDate(tanggalExpired.getDate() + 30);
          barang = new ProdukMakanan(nama, harga, stok, tanggalExpired);
          break;
        default:
          barang = new ProdukUmum(nama, harga, stok);
      }

      const result = await this.dbManager.ubah(id, barang);
      if (result.status) {
        showStatus("✓ " + result.message, "success");
        this.resetForm();
        await this.tampilkanProduk("dataProduk");
      } else {
        showStatus("✗ " + result.message, "error");
      }
    } catch (error) {
      showStatus("✗ Error: " + error.message, "error");
    }
  }

  async hapusProduk(id) {
    if (confirm("Yakin ingin menghapus produk ini?")) {
      const result = await this.dbManager.hapus(id);
      if (result.status) {
        showStatus("✓ " + result.message, "success");
        await this.tampilkanProduk("dataProduk");
      } else {
        showStatus("✗ " + result.message, "error");
      }
    }
  }

  resetForm() {
    document.getElementById("editId").value = "";
    document.getElementById("nama").value = "";
    document.getElementById("harga").value = "";
    document.getElementById("stok").value = "";
    document.getElementById("kategori").value = "umum";
    document.getElementById("btnBatal").style.display = "none";
    this.produkAktif = null;
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================
function showStatus(message, type) {
  const statusDiv = document.getElementById("statusDiv");
  statusDiv.textContent = message;
  statusDiv.className = `status ${type}`;
  statusDiv.style.display = "block";
  
  if (type !== "loading") {
    setTimeout(() => {
      statusDiv.style.display = "none";
    }, 3000);
  }
}

// ============================================
// INISIALISASI APLIKASI
// ============================================
let app;
window.addEventListener('load', function() {
  showStatus("📊 Memuat data dari Firebase...", "loading");
  app = new AplikasiKasir(db);
  app.tampilkanProduk("dataProduk");
  console.log("✓ Aplikasi siap. Database: Firebase Firestore");
});

// ============================================
// FUNGSI GLOBAL
// ============================================
window.tambahProduk = async function() {
  if (!app) {
    showStatus("Aplikasi belum siap. Tunggu sebentar...", "error");
    return;
  }
  
  const editId = document.getElementById("editId").value;
  const nama = document.getElementById("nama").value.trim();
  const harga = parseFloat(document.getElementById("harga").value);
  const stok = parseInt(document.getElementById("stok").value);
  const kategori = document.getElementById("kategori").value;

  if (!nama || isNaN(harga) || isNaN(stok) || harga <= 0 || stok < 0) {
    showStatus("✗ Semua field harus diisi dengan benar (Harga dan Stok harus angka positif)", "error");
    return;
  }

  if (editId) {
    await app.updateProduk();
  } else {
    if (await app.tambahProduk(nama, harga, stok, kategori)) {
      document.getElementById("nama").value = "";
      document.getElementById("harga").value = "";
      document.getElementById("stok").value = "";
      await app.tampilkanProduk("dataProduk");
    }
  }
};

window.hapusProduk = function(id) {
  if (app) app.hapusProduk(id);
};

window.editProduk = function(id, nama, harga, stok, kategori) {
  if (app) app.editProduk(id, nama, harga, stok, kategori);
};

window.resetForm = function() {
  if (app) app.resetForm();
};
