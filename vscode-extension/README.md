# Nexa (`.ngpk`) — VS Code Extension

Dukungan bahasa resmi untuk **Nexa (`.ngpk`)**, bahasa pemrograman modern berbasis JavaScript dengan sintaks dialek Ngapak Gen Z.

## Fitur Utama

- **Syntax Highlighting:** Pewarnaan otomatis untuk kata kunci Nexa (`kiye`, `aja_diubah`, `mbok`, `mbok_maning`, `ya_wis`, `muter`, `selagine`, `gasken`, `balikke`, `spill`, `yoi`, `ora`, `zonk`, `mbuh`, `jajal`, `ketangkep`, `sambi`, `enteni`).
- **Auto-Closing & Folding:** Penutup kurung otomatis (`{}`, `[]`, `()`, tanda kutip) dan pintasan komentar cepat (`Ctrl + /`).
- **Code Snippets:** Ketik awalan kata kunci lalu tekan `Tab` untuk membuat kerangka blok kode secara instan.
- **Custom File Icon:** Ikon khusus untuk file berekstensi `.ngpk` di panel Explorer.

## Daftar Snippets

| Prefix | Fungsi |
| :--- | :--- |
| `kiye` | Deklarasi variabel (`let`) |
| `aja` | Deklarasi konstanta (`const`) |
| `mbok` | Blok percabangan `if / else` |
| `muter` | Perulangan `for` |
| `selagine` | Perulangan `while` |
| `gasken` | Deklarasi fungsi baru |
| `spill` | Cetak output ke konsol (`console.log`) |
| `jajal` | Penanganan error `try / catch` |

## Menjalankan File `.ngpk`

Pastikan Node.js sudah terpasang, lalu jalankan file `.ngpk` lewat terminal:

```bash
npx nexa-lang@latest run namafile.ngpk