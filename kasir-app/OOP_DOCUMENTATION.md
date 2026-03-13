# 📚 DOKUMENTASI OOP - APLIKASI KASIR

## 🎯 Ringkasan OOP Principles yang Diterapkan

Aplikasi kasir ini menerapkan 5 prinsip OOP utama dalam JavaScript:

---

## 1. ✅ ENCAPSULATION (Hak Akses & Data Hiding)

### Definisi
Menyembunyikan data internal dan hanya membuka akses yang diperlukan melalui getter/setter.

### Implementasi dalam Kode

```javascript
class Barang {
  #nama;        // Private - hanya bisa diakses dalam class
  #harga;       // Private
  #stok;        // Private
  
  constructor(nama, harga, stok) {
    this.#nama = nama;
    this.#harga = harga;
    this.#stok = stok;
  }

  // Getter - Public Read-Only (Hanya baca)
  get nama() {
    return this.#nama;
  }

  // Setter - Public Write dengan Validasi
  set harga(value) {
    if (typeof value !== 'number' || value < 0) {
      throw new Error("Harga harus berupa angka positif");
    }
    this.#harga = value;  // Hanya bisa diset jika valid
  }
}
```

### Keuntungan
- ✅ Data tidak bisa diubah secara sembarangan
- ✅ Validasi otomatis saat setter dipanggil
- ✅ Kontroler perubahan data

---

## 2. ✅ INHERITANCE (Pewarisan)

### Definisi
Child class mewarisi properties dan methods dari parent class, serta bisa menambahkan fitur tambahan.

### Implementasi dalam Kode

**Parent Class (Interface/Abstract Class):**
```javascript
class Barang {  // Parent class
  #nama;
  #harga;
  #stok;
  
  // Abstract methods - harus di-override di child class
  getInfo() {
    throw new Error("Method getInfo() harus di-override");
  }
}
```

**Child Class 1:**
```javascript
class ProdukUmum extends Barang {  // Mewarisi dari Barang
  constructor(nama, harga, stok) {
    super(nama, harga, stok);  // Panggil constructor parent
    this.kategori = "Umum";
  }
}
```

**Child Class 2:**
```javascript
class ProdukPremium extends Barang {  // Mewarisi dari Barang
  constructor(nama, harga, stok, garansi = 12) {
    super(nama, harga, stok);
    this.kategori = "Premium";
    this.garansi = garansi;  // Property tambahan
  }
}
```

**Child Class 3:**
```javascript
class ProdukMakanan extends Barang {  // Mewarisi dari Barang
  constructor(nama, harga, stok, tanggalExpired) {
    super(nama, harga, stok);
    this.kategori = "Makanan";
    this.tanggalExpired = new Date(tanggalExpired);  // Property tambahan
  }
}
```

### Keuntungan
- ✅ Reusable code - tidak perlu menulis ulang
- ✅ Shared behavior di parent class
- ✅ Mudah menambah tipe produk baru

---

## 3. ✅ POLYMORPHISM (Banyak Bentuk)

### Definisi
Method yang sama di parent class bisa memiliki implementasi berbeda di setiap child class.

### Implementasi dalam Kode

**Abstract Method di Parent:**
```javascript
class Barang {
  // Abstract - implementasi berbeda di setiap child
  getInfo() {
    throw new Error("Harus di-override di child class");
  }

  hitungHargaTotal(jumlah) {
    throw new Error("Harus di-override di child class");
  }
}
```

**Override di Child Class 1:**
```javascript
class ProdukUmum extends Barang {
  // Implementasi untuk produk umum
  getInfo() {
    return {
      nama: this.nama,
      kategori: this.kategori,
      harga: this.harga
    };
  }

  hitungHargaTotal(jumlah) {
    return this.harga * jumlah;  // Harga normal
  }

  getDiskon(jumlah) {
    if (jumlah >= 10) return 0.1;  // 10% diskon
    return 0;
  }
}
```

**Override di Child Class 2 (Berbeda):**
```javascript
class ProdukMakanan extends Barang {
  // Implementasi berbeda untuk makanan
  hitungHargaTotal(jumlah) {
    const hariSisa = this.hitungHariSisaExpired();
    if (hariSisa <= 3 && hariSisa > 0) {
      return this.harga * 0.5 * jumlah;  // 50% off jika mau expired
    }
    return this.harga * jumlah;
  }
}
```

### Keuntungan
- ✅ Satu interface, banyak implementasi
- ✅ Behavior yang sesuai dengan tipe produk
- ✅ Mudah di-extend tanpa mengubah logic lama

---

## 4. ✅ METHOD OVERLOADING (Multiple Parameters)

### Definisi
Satu method dengan parameter yang fleksibel/berbeda untuk kasus penggunaan berbeda.

### Implementasi dalam Kode

```javascript
class Barang {
  // Method Overloading - Parameter fleksibel dengan default value
  
  kurangiStok(jumlah, alasan = "Penjualan") {
    if (this.#stok < jumlah) {
      throw new Error("Stok tidak cukup");
    }
    this.#stok -= jumlah;
    console.log(`${alasan}: ${jumlah} unit`);
  }

  tambahStok(jumlah, alasan = "Restok") {
    this.#stok += jumlah;
    console.log(`${alasan}: ${jumlah} unit`);
  }
}
```

### Penggunaan
```javascript
produk.kurangiStok(5);  // Gunakan alasan default: "Penjualan"
produk.kurangiStok(3, "Return Pelanggan");  // Alasan custom
produk.tambahStok(10);  // Gunakan alasan default: "Restok"
produk.tambahStok(5, "Pembelian dari Supplier");  // Alasan custom
```

### Keuntungan
- ✅ Satu method untuk banyak kasus
- ✅ Default value membuat parameter opsional
- ✅ Lebih fleksibel

---

## 5. ✅ INTERFACE (Abstract Class)

### Definisi
Mendefinisikan "kontrak" atau template yang harus diimplementasikan oleh child class.

### Implementasi dalam Kode

```javascript
class Barang {  // Ini adalah INTERFACE/Abstract Class
  constructor(nama, harga, stok) {
    // Cek agar class ini tidak bisa di-instantiate langsung
    if (new.target === Barang) {
      throw new TypeError(
        "Barang adalah abstract class dan tidak boleh di-instantiate langsung"
      );
    }
    // ... properties
  }

  // Abstract Methods - HARUS di-override di child class
  getInfo() {
    throw new Error("Method getInfo() harus di-override");
  }

  hitungHargaTotal(jumlah) {
    throw new Error("Method hitungHargaTotal() harus di-override");
  }
}
```

### Penggunaan Error

```javascript
// ❌ TIDAK BOLEH - akan throw error
const barang = new Barang("Produk", 10000, 5);
// Error: Barang adalah abstract class dan tidak boleh di-instantiate langsung

// ✅ BOLEH - mewarisi dari Barang
const produk = new ProdukUmum("Produk", 10000, 5);
// Berhasil karena ProdukUmum sudah implement method abstract
```

### Keuntungan
- ✅ Memastikan semua child class implement method yang diperlukan
- ✅ Standardisasi struktur
- ✅ Mencegah instantiasi langsung

---

## 📊 Class Diagram

```
┌─────────────────────────────┐
│      <<Abstract>>           │
│        BARANG               │
├─────────────────────────────┤
│ Properties:                 │
│ - #nama: String             │
│ - #harga: Number            │
│ - #stok: Number             │
│ - #tanggalBuat: Date        │
├─────────────────────────────┤
│ Methods:                    │
│ + getInfo()                 │
│ + hitungHargaTotal()        │
│ + kurangiStok()             │
│ + tambahStok()              │
└─────────────────────────────┘
           △  △  △
           │  │  │
    ┌──────┘  │  └──────┐
    │         │         │
    ▼         ▼         ▼
┌────────┐┌────────┐┌────────────┐
│ProdukUmum│ProdukPremium│ProdukMakanan│
├────────┤├────────┤├────────────┤
│kategori││kategori││kategori    │
│        ││garansi ││expired     │
├────────┤├────────┤├────────────┤
│getInfo()││getInfo()││getInfo()   │
│hitungHarga││hitungHarga││hitungHarga│
│getDiskon()││getDiskon()││cekExpired()│
└────────┘└────────┘└────────────┘
```

---

## 🔄 Alur Operasi CRUD dengan OOP

```javascript
// CREATE
const produk = new ProdukPremium("Laptop", 5000000, 10, 24);
await dbManager.simpan(produk);  // Simpan ke Firebase

// READ
const data = await dbManager.baca();  // Ambil dari Firebase
const produk = new ProdukUmum(data.nama, data.harga, data.stok);
console.log(produk.getInfo());

// UPDATE
produk.nama = "Laptop Baru";  // Setter dengan validasi
produk.harga = 6000000;
await dbManager.ubah(id, produk);

// DELETE
await dbManager.hapus(id);
```

---

## 📝 Checklist OOP Principles

✅ **Encapsulation**
- Private properties dengan # 
- Getter untuk read-only
- Setter dengan validasi

✅ **Inheritance**
- Parent class: Barang
- Child classes: ProdukUmum, ProdukPremium, ProdukMakanan
- Mewarisi dengan `extends` dan `super()`

✅ **Polymorphism**
- Method `getInfo()` override di setiap child
- Method `hitungHargaTotal()` implementasi berbeda
- Method `getDiskon()` berbeda untuk setiap tipe

✅ **Method Overloading**
- `kurangiStok(jumlah, alasan = "default")`
- `tambahStok(jumlah, alasan = "default")`
- Parameter dengan default value

✅ **Interface**
- Abstract class `Barang`
- Cannot instantiate langsung
- Abstract methods harus di-override

---

## 💡 Best Practices yang Diterapkan

1. **Single Responsibility Principle**
   - `Barang`: Model data
   - `DatabaseManager`: Operasi Firestore
   - `AplikasiKasir`: Logic aplikasi

2. **DRY (Don't Repeat Yourself)**
   - Logic umum di parent class
   - Spesifik di child class

3. **Open/Closed Principle**
   - Open untuk extension (tambah produk baru)
   - Closed untuk modification

4. **Error Handling**
   - Validasi input di setter
   - Try-catch di method CRUD
   - User feedback dengan alert

---

## 🚀 Cara Menggunakan

1. Buka `index-oop.html` di browser
2. Pilih kategori produk:
   - **Umum**: Produk biasa
   - **Premium**: Dengan garansi
   - **Makanan**: Dengan tanggal expired
3. Isi form dan klik "Tambah Produk"
4. Edit atau hapus produk sesuai kebutuhan

---

## 📚 Referensi File

- `app-oop.js` - Implementasi OOP classes
- `index-oop.html` - UI dengan style CSS
- Struktur folder:
  ```
  kasir-app/
  ├── index.html (versi lama)
  ├── index-oop.html (versi OOP)
  ├── app.js (versi lama)
  ├── app-oop.js (versi OOP)
  └── style.css (optional)
  ```

---

**Dibuat oleh:** GitHub Copilot
**Tanggal:** 10 Maret 2026
**Versi:** 2.0 (OOP)
