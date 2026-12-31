---
title: Menggunakan Repomix sebagai Library
description: Gunakan Repomix dalam aplikasi Node.js untuk mengemas direktori lokal atau repositori remote menjadi satu file untuk AI. Gunakan API inti untuk menghitung token tiap file.
---

# Menggunakan Repomix sebagai Library

Selain menjalankan Repomix dari baris perintah, Anda bisa mengintegrasikannya langsung ke dalam aplikasi Node.js yang ditulis dengan JavaScript atau TypeScript. Contoh di bawah ini menggunakan TypeScript.

## Instalasi

Instal Repomix sebagai dependensi proyek Anda.

```bash
npm install repomix
```

## Penggunaan Dasar

Cara termudah untuk memulai adalah dengan memanggil fungsi `runCli`. Berikan daftar direktori yang akan diproses, direktori kerja, dan opsi yang sesuai dengan [opsi baris perintah](../command-line-options.md). Dalam contoh ini, `packProject()` mengompresi kode di direktori saat ini dan menulis hasilnya ke `output.xml`.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Proses direktori saat ini dengan opsi khusus
async function packProject() {
  const options: CliOptions = {
    output: 'output.xml',
    style: 'xml',
    compress: true,
    quiet: true
  };

  const result = await runCli(['.'], process.cwd(), options);
  return result?.packResult;
}
```

Contoh di atas menggunakan operator `?.` karena `runCli` tidak mengembalikan nilai untuk opsi tertentu seperti `version: true`. Setelah pengemasan selesai, `result.packResult` berisi informasi berikut.

- `totalFiles` - Jumlah file yang diproses
- `totalCharacters` - Jumlah karakter dalam seluruh output
- `totalTokens` - Jumlah token dalam seluruh output, berguna untuk memeriksa apakah output melebihi batas konteks model bahasa besar (LLM)
- `fileCharCounts` - Jumlah karakter per file berdasarkan jalur file
- `fileTokenCounts` - Jumlah token per file berdasarkan jalur file

Untuk direktori lokal, `runCli` juga memuat file konfigurasi seperti CLI: secara default file di direktori kerja, atau file global jika tidak ada. Lihat [Konfigurasi](/id/guide/configuration) untuk mengetahui cara file tersebut digabungkan dengan opsi yang Anda berikan.

Dalam `CliOptions`, gunakan `removeComments` untuk menghapus komentar, `outputShowLineNumbers` untuk menambahkan nomor baris, `topFilesLen` untuk menentukan jumlah file terbesar dalam ringkasan, dan `copy` untuk menyalin output ke clipboard. Secara default, Repomix mengikuti aturan `.gitignore` dan menjalankan pemeriksaan keamanan. Anda bisa mengecualikan file lain dengan mencantumkan pola yang dipisahkan koma dalam opsi `ignore`.

Untuk mengemas beberapa direktori sekaligus, berikan semua jalurnya dalam argumen pertama `runCli`. Jika setiap proyek memerlukan file terpisah, panggil `runCli` untuk tiap proyek secara berurutan dan tentukan nama file yang berbeda pada opsi `output`. Untuk mengolah hasilnya dengan alat analisis AI, baca file tersebut setelah pengemasan selesai.

## Pemrosesan Repositori Remote

Masukkan URL repositori ke opsi `remote` agar Repomix mengunduh dan mengemas kode sumbernya.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Unduh dan proses repositori GitHub
async function processRemoteRepo(repoUrl: string) {
  const options: CliOptions = {
    remote: repoUrl,
    output: 'output.xml',
    compress: true
  };

  return await runCli(['.'], process.cwd(), options);
}
```

> [!NOTE]
> Demi keamanan, Repomix tidak memuat file konfigurasi dari repositori remote secara default. Jika Anda memercayai konfigurasi repositori tersebut, tambahkan `remoteTrustConfig: true` ke opsi atau atur variabel lingkungan `REPOMIX_REMOTE_TRUST_CONFIG=true`.

## Menggunakan Komponen Inti

Untuk mengontrol setiap tahap pemrosesan, Anda bisa langsung menggunakan API tingkat rendah Repomix. Dalam contoh ini, `mergeConfigs` membuat konfigurasi dari nilai default. Panggil `await tokenCounter.init()` sebelum menghitung token.

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // Cari file dan baca isinya
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // Hitung token
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // Kembalikan hasil analisis
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

Anda bisa melihat daftar fungsi dan tipe yang diekspor di [kode sumber Repomix](https://github.com/yamadashy/repomix/blob/main/src/index.ts).

## Bundling

Saat menggunakan Rolldown atau esbuild untuk membuat bundle aplikasi yang memakai Repomix, tandai `tinypool` sebagai dependensi eksternal (`external`). Library ini menggunakan jalur file untuk menjalankan worker thread.

Salin juga file WASM berikut.

- Letakkan `web-tree-sitter.wasm` di direktori yang sama dengan file JavaScript hasil bundling agar fitur kompresi kode dapat digunakan.
- Letakkan file WASM Tree-sitter untuk tiap bahasa di direktori yang ditentukan oleh variabel lingkungan `REPOMIX_WASM_DIR`.

Lihat contohnya di [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs).

## Contoh Penggunaan di Situs Repomix

Situs [repomix.com](https://repomix.com/id/) menggunakan library Repomix di server untuk memproses repositori remote. Anda bisa melihat implementasinya di [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts).
