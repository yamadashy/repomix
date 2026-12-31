---
title: Monorepo dan Repositori Besar
description: Kemas satu paket dari monorepo dengan Repomix, tambahkan paket internal yang dibutuhkannya, atur konfigurasi dan file ignore, kurangi token, dan jalankan di CI.
---

# Monorepo dan Repositori Besar

Jalankan Repomix dari root monorepo dan pilih paket dengan `--include`:

```bash
repomix --include "packages/client/**"
```

Contoh di halaman ini memakai nama folder dari [tRPC](https://github.com/trpc/trpc), sebuah pnpm workspace. Ganti dengan nama folder Anda sendiri.

## Mengemas Satu Paket

Tambahkan `--include-full-directory-structure` untuk menunjukkan kepada AI di mana letak paket itu dalam repositori:

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

Hanya file di `packages/client` yang dikemas, tetapi pohon direktorinya menampilkan seluruh repositori. Di repositori besar, pohon direktori itu sendiri memakan banyak token, jadi jangan gunakan opsi ini jika pertanyaan Anda hanya menyangkut paket tersebut.

`repomix packages/client` juga mengemas satu paket, tetapi folder itu diperlakukan sebagai root. Path file menjadi relatif terhadap folder tersebut (`src/index.ts`), dan pohon direktorinya tidak dapat menampilkan bagian lain dari repositori.

Untuk repositori GitHub yang belum Anda kloning, tambahkan `--remote owner/repo` ke perintah yang memakai `--include`. Lihat [Ubah Repositori GitHub Menjadi Satu File Teks](/id/guide/remote-repository-processing).

## Menambahkan Paket Internal yang Menjadi Dependensinya

Repomix tidak menelusuri dependensi antarpaket, jadi sebutkan setiap foldernya:

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

Untuk menemukannya, cari nama paket Anda sendiri di `package.json` milik paket tersebut. Di pnpm workspace, perintah ini menampilkan folder paket itu beserta folder setiap paket workspace yang menjadi dependensinya, baik langsung maupun tidak langsung ([filtering di pnpm](https://pnpm.io/filtering)):

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### Meringkas Dependensi

AI sering kali membutuhkan kode lengkap dari satu paket saja, sedangkan untuk paket lainnya cukup strukturnya. Simpan pilihan itu sebagai file konfigurasi di root, misalnya `repomix.tanstack.json`:

```json
{
  "include": [
    "packages/tanstack-react-query/**",
    "packages/client/**",
    "packages/server/**"
  ],
  "output": {
    "filePath": "tanstack-react-query.xml",
    "patterns": [
      { "pattern": "packages/client/**", "compress": true },
      { "pattern": "packages/server/**", "compress": true }
    ]
  }
}
```

```bash
repomix --config repomix.tanstack.json
```

Untuk menampilkan paket di pohon direktori tanpa isinya, gunakan `"directoryStructureOnly": true` sebagai pengganti `"compress": true`. Lihat [Level Penyertaan Per-file](/id/guide/configuration#level-penyertaan-per-file).

## Memilih Tempat Menyimpan Konfigurasi

Repomix hanya mencari `repomix.config.*` di folder tempat Anda menjalankannya, lalu mencari konfigurasi global Anda. Repomix tidak mencari di folder induk atau di folder yang Anda berikan sebagai argumen, dan tidak menggabungkan konfigurasi di root dengan konfigurasi paket.

| Susunan | Cara menjalankan |
|---------|------------------|
| Satu file konfigurasi per paket di root, seperti di atas | Dari root: `repomix --config repomix.tanstack.json` |
| `repomix.config.json` di setiap paket | Dari dalam paket: `cd packages/client && repomix` |

Simpan konfigurasi di root jika Anda membutuhkan beberapa paket atau pohon direktori lengkap.

`--config` hanya memilih file konfigurasi. Folder yang dikemas tidak berubah:

- `include`, `ignore.customPatterns`, dan `output.patterns` relatif terhadap folder yang dikemas. Konfigurasi dengan `"include": ["src/**"]` berfungsi di dalam `packages/client`, tetapi jika dipakai di root, yang dicari adalah folder `src` di root.
- `output.filePath` relatif terhadap folder tempat Anda menjalankan Repomix.

Pola dari `--include` ditambahkan ke pola `include` di konfigurasi, bukan menggantikannya. Jika Anda ingin memilih paket lewat baris perintah, jangan cantumkan `include` di `repomix.config.json` yang ada di root.

### File Ignore Mana yang Berlaku

| File ignore | Dijalankan dari root dengan `--include` | Dijalankan di dalam paket, atau `repomix packages/client` |
|-------------|-----------------------------------------|-----------------------------------------------------------|
| `.gitignore` di root | Berlaku | Berlaku |
| `.repomixignore` atau `.ignore` di root | Berlaku | **Tidak berlaku** |
| Salah satu file di atas yang ada di dalam paket | Berlaku untuk paket itu | Berlaku |

Jika Anda menjalankan Repomix di dalam paket, tulis aturan yang diperlukan setiap paket di file `.repomixignore` miliknya sendiri.

## Menemukan dan Mengurangi Bagian yang Memakan Token

Ukur paketnya lebih dulu, lalu tinggalkan yang tidak diperlukan untuk pertanyaan Anda:

```bash
# Folder dan file dengan 3.000 token atau lebih
repomix --include "packages/client/**" --token-count-tree 3000

# Tinggalkan test, dan gagal jika hasilnya masih di atas 60.000 token
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

Jika masih terlalu besar, kompres dulu dependensinya seperti contoh di atas, sebelum mengompresi paket yang Anda tanyakan. [File yang dihasilkan terlalu besar](/id/guide/faq#file-yang-dihasilkan-terlalu-besar-apa-yang-harus-dilakukan) menjelaskan langkah lainnya, termasuk kapan `--compress` dan `--split-output` membantu.

## Mengemas Hanya File yang Berubah dalam Satu Paket

Jika dijalankan dari root, perintah ini mengemas isi lengkap setiap file di satu paket yang isinya berbeda dari branch `main`:

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

Jika tidak ada file yang berubah untuk dikemas, Repomix berakhir dengan error. Untuk file baru dan konfigurasi yang memakai `include`, lihat [Mengemas Perubahan Anda Saja](/id/guide/usage#mengemas-perubahan-anda-saja).

`--include-diffs` dan `--include-logs` mencakup seluruh repositori, meskipun Anda hanya mengemas satu paket.

## Mengemas Satu Paket di CI

Workflow GitHub Actions ini berjalan ketika pull request mengubah paket tersebut, dan gagal jika output melebihi batas token:

```yaml
name: Pack the client package

on:
  pull_request:
    paths:
      - 'packages/client/**'

permissions:
  contents: read

jobs:
  pack:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
      - name: Pack the package
        run: npx --yes repomix@latest --include "packages/client/**" --token-budget 100000 --output client.xml
      - uses: actions/upload-artifact@v7
        with:
          name: client
          path: client*.xml
```

Workflow ini memakai `npx` karena [action Repomix](/id/guide/github-actions) menjalankan `npm install` di root terlebih dahulu. Langkah itu gagal jika `package.json` di root memiliki dependensi `workspace:` atau `catalog:`, seperti pada banyak pnpm workspace. Di repositori lain, Anda dapat memakai action tersebut dengan nilai `include` yang sama. Action ini mengompresi kode secara default, jadi atur `compress: false` jika Anda menginginkan kode lengkap.

## Sumber Daya Terkait

- [Konfigurasi](/id/guide/configuration) - Semua opsi konfigurasi dan aturan ignore
- [Opsi Baris Perintah](/id/guide/command-line-options) - Referensi CLI lengkap
- [Kompresi Kode](/id/guide/code-compress) - Apa yang dipertahankan dan dihilangkan oleh `--compress`
