// ============================================
// KONFIGURASI DATABASE
// ============================================
let db = null;
let useFirebase = false;

// Coba inisialisasi Firebase
(async () => {
  try {
    const { initializeApp } = await import("https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js");
    const { getFirestore } = await import("https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js");
    
    const firebaseConfig = {
      apiKey: "AIzaSyCp3bke1HDoL3q_e4Sx4titLM0GV_Oait4",
      authDomain: "aplikasi-kasir-faf4d.firebaseapp.com",
      projectId: "aplikasi-kasir-faf4d",
      storageBucket: "aplikasi-kasir-faf4d.firebasestorage.app",
      messagingSenderId: "1080824843696",
      appId: "1:1080824843696:web:33b9fad1ac1ffe92735a75",
      measurementId: "G-JJRD5D1YQS"
    };
    
    const firebaseApp = initializeApp(firebaseConfig);
    db = getFirestore(firebaseApp);
    useFirebase = true;
    console.log("✓ Firebase berhasil diinisialisasi");
  } catch (error) {
    console.warn("⚠️ Firebase tidak tersedia, menggunakan localStorage", error);
    useFirebase = false;
  }
})();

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
// DATABASE MANAGER
// ============================================
class DatabaseManager {
  constructor(db) {
    this.db = db;
    this.collection = "produk";
  }

  async simpan(barang) {
    try {
      const info = barang.getInfo();
      
      if (useFirebase && this.db) {
        const { collection, addDoc } = await import("https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js");
        await addDoc(collection(this.db, this.collection), info);
      } else {
        this._saveToLocalStorage(info);
      }
      return { status: true, message: "Berhasil disimpan" };
    } catch (error) {
      console.error("Error simpan:", error);
      return { status: false, message: error.message };
    }
  }

  async baca() {
    try {
      let data = [];
      
      if (useFirebase && this.db) {
        const { collection, getDocs } = await import("https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js");
        const snapshot = await getDocs(collection(this.db, this.collection));
        snapshot.forEach((doc) => {
          data.push({ id: doc.id, ...doc.data() });
        });
      } else {
        data = this._loadFromLocalStorage();
      }
      return { status: true, data: data };
    } catch (error) {
      console.error("Error baca:", error);
      return { status: false, message: error.message };
    }
  }

  async ubah(id, barang) {
    try {
      const info = barang.getInfo();
      
      if (useFirebase && this.db) {
        const { doc, updateDoc } = await import("https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js");
        await updateDoc(doc(this.db, this.collection, id), info);
      } else {
        this._updateLocalStorage(id, info);
      }
      return { status: true, message: "Berhasil diupdate" };
    } catch (error) {
      console.error("Error ubah:", error);
      return { status: false, message: error.message };
    }
  }

  async hapus(id) {
    try {
      if (useFirebase && this.db) {
        const { doc, deleteDoc } = await import("https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js");
        await deleteDoc(doc(this.db, this.collection, id));
      } else {
        this._deleteFromLocalStorage(id);
      }
      return { status: true, message: "Berhasil dihapus" };
    } catch (error) {
      console.error("Error hapus:", error);
      return { status: false, message: error.message };
    }
  }

  // localStorage helper methods
  _saveToLocalStorage(info) {
    const data = this._loadFromLocalStorage();
    const id = Date.now().toString();
    data.push({ id, ...info });
    localStorage.setItem(this.collection, JSON.stringify(data));
  }

  _loadFromLocalStorage() {
    const data = localStorage.getItem(this.collection);
    return data ? JSON.parse(data) : [];
  }

  _updateLocalStorage(id, info) {
    const data = this._loadFromLocalStorage();
    const index = data.findIndex(item => item.id === id);
    if (index !== -1) {
      data[index] = { id, ...info };
      localStorage.setItem(this.collection, JSON.stringify(data));
    }
  }

  _deleteFromLocalStorage(id) {
    const data = this._loadFromLocalStorage();
    const filtered = data.filter(item => item.id !== id);
    localStorage.setItem(this.collection, JSON.stringify(filtered));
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
        alert("✓ " + result.message);
        this.produkAktif = null;
      } else {
        alert("✗ " + result.message);
      }
      return result.status;
    } catch (error) {
      alert("✗ Error: " + error.message);
      return false;
    }
  }

  async tampilkanProduk(elementId) {
    try {
      const result = await this.dbManager.baca();
      if (!result.status) {
        alert("✗ " + result.message);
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
      alert("✗ Error: " + error.message);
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
  }

  async updateProduk() {
    try {
      const id = document.getElementById("editId").value;
      const nama = document.getElementById("nama").value.trim();
      const harga = parseFloat(document.getElementById("harga").value);
      const stok = parseInt(document.getElementById("stok").value);
      const kategori = document.getElementById("kategori").value;

      if (!nama || isNaN(harga) || isNaN(stok) || harga <= 0 || stok < 0) {
        alert("✗ Semua field harus diisi dengan benar (Harga dan Stok harus angka positif)");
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
        alert("✓ " + result.message);
        this.resetForm();
        this.tampilkanProduk("dataProduk");
      } else {
        alert("✗ " + result.message);
      }
    } catch (error) {
      alert("✗ Error: " + error.message);
    }
  }

  async hapusProduk(id) {
    if (confirm("Yakin ingin menghapus produk ini?")) {
      const result = await this.dbManager.hapus(id);
      if (result.status) {
        alert("✓ " + result.message);
        this.tampilkanProduk("dataProduk");
      } else {
        alert("✗ " + result.message);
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
// INISIALISASI APLIKASI
// ============================================
let app;
window.addEventListener('load', function() {
  setTimeout(() => {
    app = new AplikasiKasir(db);
    app.tampilkanProduk("dataProduk");
    const dbType = useFirebase ? "Firebase Firestore" : "localStorage";
    console.log(`✓ Aplikasi siap. Database: ${dbType}`);
  }, 500);
});

// ============================================
// FUNGSI GLOBAL
// ============================================
window.tambahProduk = async function() {
  if (!app) {
    alert("Aplikasi belum siap. Tunggu sebentar...");
    return;
  }
  
  const editId = document.getElementById("editId").value;
  const nama = document.getElementById("nama").value.trim();
  const harga = parseFloat(document.getElementById("harga").value);
  const stok = parseInt(document.getElementById("stok").value);
  const kategori = document.getElementById("kategori").value;

  if (!nama || isNaN(harga) || isNaN(stok) || harga <= 0 || stok < 0) {
    alert("✗ Semua field harus diisi dengan benar (Harga dan Stok harus angka positif)");
    return;
  }

  if (editId) {
    await app.updateProduk();
  } else {
    if (await app.tambahProduk(nama, harga, stok, kategori)) {
      document.getElementById("nama").value = "";
      document.getElementById("harga").value = "";
      document.getElementById("stok").value = "";
      app.tampilkanProduk("dataProduk");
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
