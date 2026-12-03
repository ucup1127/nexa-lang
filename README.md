# Nexa (`.ngpk`)

[![npm version](https://img.shields.io/npm/v/nexa-lang?style=flat-square&color=18181b)](https://www.npmjs.com/package/nexa-lang)
[![GitHub release](https://img.shields.io/github/v/release/ucup1127/nexa-lang?style=flat-square&color=18181b)](https://github.com/ucup1127/nexa-lang/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-18181b?style=flat-square)](LICENSE)

Bahasa pemrograman modern berbasis JavaScript dengan sintaks dialek **Banyumasan / Ngapak Gen Z** (`.ngpk`). Dikompilasi langsung ke standar JavaScript/Node.js dan dilengkapi pesan error berbahasa Banyumasan.

- **Web & Dokumentasi:** [nexa-lang.vercel.app](https://nexa-lang.vercel.app)
- **Interactive Playground:** [nexa-lang.vercel.app/playground](https://nexa-lang.vercel.app/playground) (mendukung *Share Code via URL*)
- **Paket npm:** [`nexa-lang`](https://www.npmjs.com/package/nexa-lang)

---

## Contoh Kode (`nongkrong.ngpk`)

```javascript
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

spill("Lokasi:", tempat);
spill("Status:", cekStatus(duit));

muter (kiye i = 1; i <= 3; i++) {
  spill("Nyruput kopi ke-" + i);
}

```

---

## Instalasi & Penggunaan CLI

Pastikan **Node.js** (v18+) sudah terpasang di komputermu.

### 1. Jalankan Langsung Tanpa Instal Global (`npx`)

```bash
# Masuk ke mode interaktif (REPL)
npx nexa-lang@latest

# Menjalankan file .ngpk
npx nexa-lang@latest run nongkrong.ngpk

# Mengompilasi file .ngpk menjadi .js
npx nexa-lang@latest build nongkrong.ngpk

```

### 2. Instal Global

```bash
npm install -g nexa-lang

# Perintah singkat setelah instal global
nexa                    # Membuka Interactive REPL
nexa run file.ngpk      # Menjalankan file Nexa
nexa build file.ngpk    # Kompilasi ke JavaScript

```

---

## Kamus Sintaks Utama

| Nexa (`.ngpk`) | JavaScript | Keterangan |
| --- | --- | --- |
| `kiye` | `let` | Deklarasi variabel yang nilainya bisa diubah |
| `aja_diubah` | `const` | Deklarasi konstanta tetap |
| `mbok` / `mbok_maning` / `ya_wis` | `if` / `else if` / `else` | Percabangan logika |
| `muter` / `selagine` | `for` / `while` | Perulangan |
| `mandeg` / `gas_terus` | `break` / `continue` | Kontrol alur perulangan |
| `gasken` / `balikke` | `function` / `return` | Deklarasi fungsi & nilai balik |
| `spill(...)` | `console.log(...)` | Mencetak output ke terminal |
| `yoi` / `ora` | `true` / `false` | Nilai boolean |
| `zonk` / `mbuh` | `null` / `undefined` | Nilai kosong / belum terdefinisi |
| `jajal` / `ketangkep` | `try` / `catch` | Penanganan error |
| `sambi` / `enteni` | `async` / `await` | Pemrograman asinkron |

---

## Ekstensi Visual Studio Code

Mendukung *syntax highlighting*, *auto-closing brackets*, *code snippets*, dan ikon khusus untuk file `.ngpk`.

1. Unduh file **`.vsix`** terbaru dari halaman [GitHub Releases](https://www.google.com/url?sa=E&source=gmail&q=https://github.com/ucup1127/nexa-lang/releases/latest).
2. Buka **VS Code** -> masuk ke tab **Extensions** (`Ctrl + Shift + X`).
3. Klik ikon **`...`** (pojok kanan atas panel Extensions) -> pilih **Install from VSIX...**.
4. Pilih file `.vsix` yang sudah diunduh.

---

## Lisensi

Dirilis di bawah lisensi [MIT](https://www.google.com/search?q=LICENSE).

```

```