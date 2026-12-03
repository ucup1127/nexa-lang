# NEXA (`.ngpk`)

[![npm version](https://img.shields.io/npm/v/nexa-lang?style=flat-square&color=09090b)](https://www.npmjs.com/package/nexa-lang)
[![license](https://img.shields.io/github/license/ucup1127/nexa-lang?style=flat-square&color=09090b)](./LICENSE)

**Bahasa pemrograman modern berbasis JavaScript dengan sintaks Ngapak Gen Z.**  
Lugas, blak-blakan, *zero runtime overhead*, dan dilengkapi penerjemah pesan error khas Banyumasan.

> **Coba Langsung di Browser:**  
> Buka **Web Playground** (`playground/index.html`) atau baca **Dokumentasi Lengkap** (`docs/index.html`).

---

## Fitur Utama

- **Sintaks Ngapak Gen Z:** Menulis variabel, kondisi, perulangan, hingga fungsi terasa seakrab obrolan tongkrongan (`kiye`, `aja_diubah`, `mbok`, `ya_wis`, `muter`, `gasken`, `spill`).
- **AST-Powered Compiler:** Dibangun di atas Babel AST sehingga aman dari tabrakan nama properti objek maupun teks di dalam *string literal*.
- **100% Kompatibel dengan Ekosistem JS/Node.js:** Bisa dipakai untuk logika *frontend* web, REST API backend, bot chat, hingga skrip otomasi terminal.
- **Pesan Error Ramah & Nylekit:** Kesalahan sintaks dan *runtime* otomatis diterjemahkan ke bahasa Ngapak yang mudah dipahami.

---

## Instalasi & Penggunaan Cepat

### 1. Jalankan Tanpa Instalasi Global (`npx`)

    npx nexa-lang@latest run halo.ngpk

### 2. Instalasi Global via npm

    npm install -g nexa-lang
    nexa run halo.ngpk

### 3. Instalasi Lokal dari Source

    git clone https://github.com/ucup1127/nexa-lang.git
    cd nexa-lang
    npm install
    npm run build
    npm link

### 4. Daftar Perintah CLI

| Perintah | Fungsi |
| :--- | :--- |
| `nexa run <file.ngpk>` | Menjalankan file kode Nexa secara langsung |
| `nexa build <file.ngpk>` | Mengompilasi file `.ngpk` menjadi file `.js` standar |
| `nexa --help` | Menampilkan panduan penggunaan CLI |

---

## Kamus Sintaks Nexa v0.1

| Konsep | Sintaks Nexa | Padanan JS | Keterangan |
| :--- | :--- | :--- | :--- |
| Variabel | `kiye` | `let` | Nilai dapat diubah |
| Konstanta | `aja_diubah` | `const` | Nilai tetap, tidak bisa diubah |
| Kondisi *If* | `mbok` | `if` | Percabangan utama |
| Kondisi *Else If* | `mbok_maning` | `else if` | Percabangan alternatif |
| Kondisi *Else* | `ya_wis` | `else` | Kondisi bawaan jika semua salah |
| Perulangan *For* | `muter` | `for` | Perulangan terhitung |
| Perulangan *While* | `selagine` | `while` | Perulangan selama kondisi terpenuhi |
| Berhenti / Lanjut | `mandeg` / `gas_terus` | `break` / `continue` | Kontrol alur perulangan |
| Deklarasi Fungsi | `gasken` | `function` | Mendefinisikan fungsi baru |
| Kembalikan Nilai | `balikke` | `return` | Mengembalikan hasil dari fungsi |
| Cetak Output | `spill` | `console.log` | Menampilkan hasil ke konsol |
| Boolean | `yoi` / `ora` | `true` / `false` | Nilai kebenaran logika |
| Kosong | `zonk` / `mbuh` | `null` / `undefined` | Nilai kosong atau belum terdefinisi |
| Error Handling | `jajal` / `ketangkep` | `try` / `catch` | Menangani potensi error saat eksekusi |
| Asynchronous | `sambi` / `enteni` | `async` / `await` | Menangani proses asinkronus |

---

## Contoh Kode (`nongkrong.ngpk`)

    aja_diubah tempat = "Warkop Sumringah";
    kiye duit = 25000;

    gasken cekStatus(saldo) {
      mbok (saldo >= 20000) {
        balikke "Aman pol, gas pesen kopi karo mendoan!";
      } mbok_maning (saldo >= 10000) {
        balikke "Cukup nggo es kopi tok, aja kemaruk.";
      } ya_wis {
        balikke "Zonk bre, balik bae wis!";
      }
    }

    spill("Lokasi: " + tempat);
    spill("Status: " + cekStatus(duit));

    muter (kiye i = 1; i <= 3; i++) {
      spill("Nyruput kopi ke-" + i);
    }

---

## Kontribusi

Ingin menambah kosakata Ngapak baru, memperbaiki *bug* compiler, atau menambah contoh program di folder `examples/`?

1. *Fork* repositori ini.
2. Buat *branch* fitur baru (`git checkout -b fitur-baru`).
3. *Commit* perubahanmu (`git commit -m "feat: tambah fitur baru"`).
4. *Push* ke *branch* tersebut (`git push origin fitur-baru`) dan buat **Pull Request**.

---

## Lisensi

Dirilis di bawah lisensi **MIT**. Bebas digunakan, dimodifikasi, dan dikembangkan bersama.