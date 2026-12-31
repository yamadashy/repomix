---
title: "Cara Kerja Repomix"
description: "Apa yang dilakukan Repomix pada kode Anda dari perintah hingga file output: memilih file, memeriksa secret, mengompresi, menghitung token, dan membagi output."
---

# Cara Kerja Repomix

Repomix mencari file teks di proyek Anda, menyisihkan yang tidak perlu, mempersingkat sisanya jika diminta, lalu menulis semuanya ke satu file. Repomix bekerja pada salinan isinya, jadi file yang Anda kemas tidak berubah.

Saat Anda mengemas folder lokal, semua ini terjadi di komputer Anda. Repomix sendiri tidak mengirim kode Anda ke mana pun dan tidak memanggil model AI.

## Langkah-Langkahnya

1. **[Memuat pengaturan](#load-settings)** dari nilai default, file konfigurasi, dan baris perintah.
2. **[Mencari file](#find-files)** dan menerapkan aturan ignore.
3. **[Membaca file](#read-files)**, tanpa menyertakan isi file biner dan file yang sangat besar.
4. **[Memeriksa secret](#check-secrets)** dan tidak menyertakan isi file yang ditemukan mengandung secret.
5. **[Memproses isi file](#process-contents)**, misalnya menghapus komentar atau mengompresi kode.
6. **[Menulis output](#write-output)** ke satu file, atau beberapa file jika Anda memintanya dibagi.
7. **[Menghitung token](#count-tokens)** dan menampilkan ringkasan.

Beberapa langkah berjalan bersamaan. Misalnya, penghitungan token dimulai saat output sedang ditulis, dan totalnya baru tersedia setelah itu.

## Contoh

Proyek kecil ini memiliki satu file untuk setiap kasus:

```text
shop/
├── .gitignore            berisi baris "debug.log"
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     berisi private key
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

Isi `src/cart.ts` seperti ini:

```typescript
import { Item } from './item';

// Harga dalam sen
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

Jalankan Repomix di folder `shop` dengan dua opsi yang mempersingkat kode:

```bash
repomix --remove-comments --compress
```

Ini adalah `repomix-output.xml`, tanpa ringkasan di bagian atas:

```xml
<directory_structure>
assets/
  logo.png
config/
  deploy.pem
src/
  cart.ts
  item.ts
.gitignore
README.md
</directory_structure>

<files>
This section contains the contents of the repository's files.

<file path="src/cart.ts">
import { Item } from './item';
⋮----
export function total(items: Item[]): number
</file>

<file path="src/item.ts">
export interface Item {
  name: string;
  price: number;
  quantity: number;
}
</file>

<file path=".gitignore">
debug.log
</file>

<file path="README.md">
# Shop

A small cart example.
</file>

</files>
```

| File | Yang terjadi | Langkah |
|---|---|---|
| `node_modules/`, `debug.log` | Diabaikan, jadi tidak muncul sama sekali | 2 |
| `assets/logo.png` | File biner, jadi hanya path-nya yang tercantum | 3 |
| `config/deploy.pem` | Berisi private key, jadi isinya tidak disertakan | 4 |
| `src/cart.ts` | Komentar dan isi fungsi dihilangkan | 5 |
| `src/item.ts` | Tidak berubah, karena kompresi mempertahankan tipe | 5 |

Tanpa kedua opsi itu, `src/cart.ts` akan muncul secara lengkap.

## Penjelasan Setiap Langkah

### 1. Memuat pengaturan {#load-settings}

Repomix mulai dari nilai default, lalu menerapkan file konfigurasi Anda, kemudian opsi baris perintah. File konfigurasi yang dipakai adalah yang ada di direktori saat ini, atau yang global jika tidak ada. Untuk pengaturan yang sama, nilai dari baris perintah menggantikan nilai dalam file konfigurasi. Pola dari `--include` dan `--ignore` ditambahkan ke pola di file konfigurasi.

Lihat [Konfigurasi](/id/guide/configuration) dan [Opsi Baris Perintah](/id/guide/command-line-options).

### 2. Mencari file {#find-files}

Repomix menelusuri folder. Jika Anda menetapkan pola include, dengan `--include` atau di file konfigurasi, hanya file yang cocok dengan salah satunya yang diambil. Setelah itu, Repomix menyisihkan semua yang cocok dengan:

- daftar bawaan, seperti `node_modules` dan file lock
- `.gitignore`, `.ignore`, dan `.repomixignore`
- pola ignore Anda sendiri

Aturan ignore juga berlaku untuk file yang cocok dengan pola include. File tidak harus sudah di-commit ke Git agar bisa dikemas. Repomix juga menyisihkan file output-nya sendiri. Dengan `--include-diffs`, diff tetap dapat memuat perubahan pada file yang dikecualikan.

Lihat [Menyertakan file tertentu](/id/guide/usage#menyertakan-file-tertentu) dan [Pola Ignore](/id/guide/configuration#pola-ignore).

### 3. Membaca file {#read-files}

Repomix tidak menyertakan isi dari:

- file biner, seperti gambar dan arsip
- file di atas 50 MB, batas yang bisa Anda ubah dengan `input.maxFileSize`
- file yang tidak bisa dibaca sebagai teks

Pada folder lokal, path file-file ini tetap tercantum di struktur direktori.

Jika file konfigurasi Anda mengatur [prosesor file](/id/guide/configuration#prosesor-file), perintah Anda sendiri mengonversi file yang cocok pada tahap ini, sebelum pemeriksaan secret. Dengan `--include-diffs` atau `--include-logs`, Repomix juga membaca perubahan atau riwayat commit dari Git.

Lihat [Langkah-Langkah Keamanan](/id/guide/security#langkah-langkah-keamanan).

### 4. Memeriksa secret {#check-secrets}

Repomix memakai [Secretlint](https://github.com/secretlint/secretlint) untuk mencari secret seperti API key, token akses, dan private key. Jika ditemukan, isi file tersebut tidak disertakan dan nama file-nya ditampilkan di terminal. Untuk diff dan log Git, Repomix hanya menampilkan peringatan dan tetap menyertakannya dalam output.

Pemeriksaan ini aktif secara default. Meski begitu, tinjau output sebelum Anda membagikannya.

Lihat [Keamanan](/id/guide/security).

### 5. Memproses isi file {#process-contents}

Secara default, Repomix mempertahankan teks setiap file dan hanya menghapus karakter whitespace di awal dan akhir. Opsi berikut mengubah isi file lebih lanjut dan dijalankan dengan urutan ini:

1. `--remove-comments` [menghapus komentar](/id/guide/comment-removal) pada bahasa yang didukung.
2. `--compress` mengurai kode dengan Tree-sitter, mempertahankan strukturnya, dan menghilangkan sebagian besar isi fungsi. Token kode Anda bisa berkurang hingga 70%. File dalam bahasa yang tidak didukung tidak dikompresi. Lihat [Kompresi Kode](/id/guide/code-compress).
3. `--truncate-base64` memendekkan data Base64 yang panjang.
4. `--remove-empty-lines` menghapus baris kosong.
5. `--output-show-line-numbers` menambahkan nomor baris, kecuali pada file yang Anda pilih untuk dikompresi.

Untuk mengompresi beberapa folder saja, atau mencantumkan folder tanpa isinya, gunakan [level penyertaan per file](/id/guide/configuration#level-penyertaan-per-file).

### 6. Menulis output {#write-output}

Output berisi ringkasan singkat, struktur direktori, lalu isi setiap file di bawah path-nya. Diff dan log Git muncul setelah file jika Anda memintanya. Jika riwayat Git tersedia, file yang paling sering berubah ditempatkan paling akhir.

Default-nya adalah XML di `repomix-output.xml`. Anda bisa memilih [format output](/id/guide/output) lain, menampilkannya di terminal dengan `--stdout`, atau sekaligus menyalin hasilnya ke clipboard dengan `--copy`.

Dengan `--split-output 1mb`, Repomix menulis beberapa file bernomor yang masing-masing tidak melebihi ukuran itu. Isi folder sebisa mungkin tetap disatukan, dan satu file tidak pernah dipotong. Jika satu file saja sudah terlalu besar untuk satu bagian, Repomix berhenti dengan error. Setiap bagian punya ringkasan sendiri dan hanya mencantumkan file di bagian itu. Lihat [Membagi Output Menjadi Beberapa File](/id/guide/usage#membagi-output-menjadi-beberapa-file).

### 7. Menghitung token {#count-tokens}

Repomix menghitung token di komputer Anda, secara default dengan encoding OpenAI `o200k_base`. Untuk model lain, seperti Claude atau Gemini, angkanya adalah perkiraan. Totalnya mencakup seluruh output, termasuk ringkasan dan struktur direktori.

`--token-budget` diperiksa setelah output ditulis. Jika totalnya melewati batas, perintah berakhir dengan error, tetapi file output tetap ada.

Lihat [Optimasi Jumlah Token](/id/guide/usage#optimasi-jumlah-token) dan [apa yang harus dilakukan jika file terlalu besar](/id/guide/faq#file-yang-dihasilkan-terlalu-besar-apa-yang-harus-dilakukan).

## Yang Berbeda pada Repositori Remote

Dengan `--remote`, Repomix lebih dulu mengunduh repositori ke folder sementara di komputer Anda, lalu menjalankan langkah yang sama di sana. Perbedaannya:

- **Jaringan**: Repomix mengunduh arsip dari GitHub jika bisa, dan jika tidak, meng-clone repositori dengan Git. Langkah selanjutnya berjalan di komputer Anda.
- **Pengaturan**: `repomix.config.*` milik repositori itu tidak dimuat kecuali Anda [memilih untuk memercayainya](/id/guide/security#remote-repository-config-trust). Opsi baris perintah tetap berlaku, dan konfigurasi global Anda hanya dipakai jika konfigurasi repositori tidak dimuat.
- **Prosesor file**: [prosesor file](/id/guide/configuration#prosesor-file) hanya berjalan jika Anda memercayai konfigurasi repositori, meskipun diatur di konfigurasi global Anda.
- **Informasi Git**: diff, log, dan pengurutan berdasarkan frekuensi perubahan tidak tersedia.
- **File biner**: pada arsip GitHub, file dengan ekstensi biner seperti `.png` juga tidak tercantum di struktur direktori.
- **Output**: hasilnya disimpan di direktori Anda saat ini, dan folder sementara dihapus.

Lihat [Ubah Repositori GitHub Menjadi Satu File Teks](/id/guide/remote-repository-processing).

[repomix.com](https://repomix.com/id/) berbeda: di sana pengemasan dilakukan di server. Lihat [Kebijakan Privasi](/id/guide/privacy) untuk mengetahui bagaimana file Anda ditangani.

## Sumber Daya Terkait

- [Penggunaan Dasar](/id/guide/usage) - Perintah untuk tugas umum
- [FAQ dan Pemecahan Masalah](/id/guide/faq) - Mengapa ada file yang hilang dan cara memperkecil output
- [Menggunakan Repomix sebagai Library](/id/guide/development/using-repomix-as-a-library) - Menjalankan Repomix dari kode Anda sendiri
