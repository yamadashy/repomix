---
title: Ubah Repositori GitHub Menjadi Satu File Teks
description: Ubah repositori GitHub menjadi satu file untuk dilampirkan ke ChatGPT, Claude, atau Gemini. Tempel URL di repomix.com; repo privat cukup satu perintah.
---

# Ubah Repositori GitHub Menjadi Satu File Teks

Repomix menggabungkan kode dan file teks lain dari sebuah repositori GitHub ke dalam satu file yang dapat Anda lampirkan ke ChatGPT, Claude, Gemini, atau alat AI lainnya. File tersebut diawali ringkasan singkat dan pohon direktori, diikuti isi setiap file di bawah path-nya.

Ada dua cara untuk mendapatkannya:

- **Di browser**: buka [repomix.com](https://repomix.com/id/), tempel URL repositori, klik **Pack**, lalu **Download**. Cara ini berlaku untuk repositori publik.
- **Di komputer Anda**: jalankan perintah ini. Perintah ini memerlukan Node.js, dan juga berfungsi untuk repositori privat yang dapat Anda akses. Jika Anda hanya memiliki akses SSH, gunakan [alamat SSH](#repositori-privat).

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  Hasilnya adalah `repomix-output.xml` di direktori saat ini.

## Di repomix.com, tanpa instalasi

Tiga tombol di sebelah kolom input menentukan apa yang Anda kemas:

| Input | Yang perlu diberikan | Batas |
|---|---|---|
| URL repositori | `https://github.com/owner/repo`, atau cukup `owner/repo` | Hanya repositori publik |
| Folder | Sebuah folder di komputer Anda | 10 MB setelah kompresi |
| File ZIP | Sebuah file `.zip` | 10 MB |

- **Branch atau tag**: tempel alamat halaman branch, seperti `https://github.com/owner/repo/tree/develop`. Untuk commit, atau branch maupun tag dengan `/` pada namanya, gunakan [baris perintah](#pemilihan-branch-dan-commit).
- **Sebagian repositori**: masukkan pola seperti `src/**` di **Include Patterns**. Folder di URL diabaikan, dan seluruh repositori dikemas.
- **Setelah mengemas URL**: buka tab **File Selection**, hapus centang pada file yang tidak Anda perlukan, lalu klik **Re-pack Selected**.
- **Ukuran folder**: browser Anda mengompresi folder sebelum mengirimnya, dan batas berlaku untuk ukuran setelah kompresi. Semua isi folder dihitung, termasuk `node_modules`. Jika terlalu besar, pilih folder yang lebih kecil atau gunakan baris perintah.
- **Isi folder dan file ZIP**: maksimal 10.000 file dan folder, dan 100 MB sebelum kompresi.
- **Repositori besar**: pengemasan bisa melampaui batas waktu. Persempit dengan **Include Patterns**. Jika batas waktu masih terlampaui, gunakan baris perintah.

Folder dan file ZIP diunggah ke server Repomix dan dihapus setelah diproses. Jika kode tidak boleh keluar dari komputer Anda, gunakan baris perintah. Lihat [Kebijakan Privasi](/id/guide/privacy).

repomix.com menjalankan [pemeriksaan secret](/id/guide/security) untuk folder dan file ZIP, tetapi tidak untuk URL repositori, karena repositori tersebut sudah publik.

### Tautan yang langsung membuka repositori

Tambahkan `?repo=` ke alamat. Halaman mulai mengemas begitu dibuka:

```text
https://repomix.com/id/?repo=owner/repo
```

Anda dapat menambahkan opsi dengan `&`:

```text
https://repomix.com/id/?repo=owner/repo&format=markdown&include=src/**
```

| Parameter | Nilai |
|---|---|
| `repo` | `owner/repo` atau URL lengkap |
| `format` | `xml` (default), `markdown`, atau `plain` |
| `include` | File yang disertakan, dipisahkan dengan koma |
| `ignore` | File yang tidak disertakan, dipisahkan dengan koma |
| `compress` | `true` untuk mempertahankan terutama struktur kode, lihat [Kompresi Kode](/id/guide/code-compress) |
| `removeComments` | `true` untuk menghapus komentar |

Untuk opsi lainnya, atur di halaman tersebut dan salin alamat dari browser Anda. Alamat berubah saat Anda mengedit. File yang Anda hapus centangnya di **File Selection** tidak disimpan di alamat.

## Dengan satu perintah

```bash
# Menggunakan singkatan GitHub
npx repomix@latest --remote owner/repo

# Menggunakan URL lengkap
npx repomix@latest --remote https://github.com/owner/repo
```

Jika Anda sudah [menginstal Repomix](/id/guide/installation), tulis `repomix` sebagai ganti `npx repomix@latest`, seperti pada contoh di bawah.

Anda juga dapat memberikan singkatan `owner/repo` secara langsung, tanpa `--remote`:

```bash
repomix yamadashy/repomix
```

Karena `owner/repo` juga terlihat seperti path lokal relatif, Repomix hanya memperlakukannya sebagai repositori remote ketika tidak ada file atau direktori lokal dengan nama tersebut dan repositori dapat dijangkau di GitHub. Path lokal yang cocok selalu diutamakan; untuk memaksa penanganan lokal pada path berbentuk `owner/repo`, awali dengan `./` (misalnya, `repomix ./owner/repo`). Jika argumen cocok dengan pola tetapi repositori tidak dapat dijangkau (misalnya, repositori privat atau salah ketik), Repomix kembali menanganinya sebagai path lokal.

## Apa yang dilakukan dengan file ini

Lampirkan file ke chat baru dan sampaikan apa yang ingin Anda ketahui. [Berikan basis kode Anda ke ChatGPT, Claude, atau Gemini](/id/guide/#give-your-codebase-to-an-ai) menunjukkan apa yang perlu ditulis di pesan pertama, dan [Contoh Prompt](/id/guide/prompt-examples) berisi prompt yang bisa disalin.

## Jika file terlalu besar

Kemas hanya folder yang berkaitan dengan pertanyaan Anda, seperti ditunjukkan di bagian berikutnya. Untuk cara lain memperkecil file, lihat [File yang dihasilkan terlalu besar](/id/guide/faq#file-yang-dihasilkan-terlalu-besar-apa-yang-harus-dilakukan).

## Mengemas sebagian repositori saja

Gunakan `--include`, dengan tanda kutip di sekitar pola:

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

Folder di URL, seperti `/tree/main/src`, tidak mempersempit hasil. Repomix mengambil branch darinya dan mengemas seluruh repositori.

## Pemilihan Branch dan Commit

```bash
# Branch tertentu
repomix --remote user/repo --remote-branch main

# Tag
repomix --remote user/repo --remote-branch v1.0.0

# Hash commit
repomix --remote user/repo --remote-branch 935b695
```

Repomix menggunakan arsip GitHub jika tersedia. Jika tidak, Repomix mengkloning repositori (biasanya dengan kedalaman 1) lalu menghapus `.git`. Dalam kedua kasus, file berisi satu versi repositori, tanpa riwayat Git. Pengurutan berdasarkan frekuensi perubahan, `--include-diffs`, dan `--include-logs` tidak berpengaruh dengan `--remote`, bahkan dengan `--remote-trust-config`. Untuk menggunakannya, klon repositori dan jalankan `repomix` di dalamnya. Secara default, file yang paling sering berubah dalam 100 commit terakhir kemudian muncul di akhir. Untuk menyertakan diff dan log, tambahkan `--include-diffs` dan `--include-logs`. Lakukan ini hanya dengan repositori yang Anda percayai: di dalam klon, Repomix memuat file `repomix.config.*` milik repositori tersebut, yang dapat menjalankan kode di komputer Anda.

## Repositori privat

Baris perintah dapat mengemas repositori privat jika Git di komputer Anda sudah dapat mengaksesnya, melalui SSH atau kredensial tersimpan:

```bash
repomix --remote git@github.com:owner/private-repo.git
```

`owner/repo` juga berfungsi jika Git sudah dapat mengkloning repositori melalui HTTPS. Jika tidak, gunakan alamat SSH seperti di atas. Repomix tidak meminta kata sandi. Jika Anda sudah memiliki salinan repositori, jalankan `repomix` di dalam folder tersebut.

## Repositori di luar GitHub

`--remote` juga berfungsi dengan GitLab, Bitbucket, dan Codeberg, serta GitLab yang di-host sendiri. Gunakan URL lengkap, karena `owner/repo` selalu berarti GitHub:

```bash
repomix --remote https://gitlab.com/owner/repo

# Branch, tag, atau commit
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

Untuk GitLab dan Bitbucket, Anda juga dapat menempelkan alamat daftar file dari sebuah branch atau tag:

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

Repomix mengkloning repositori ini, jadi Git harus terinstal.

repomix.com juga menerima URL `https://` repositori publik di host-host ini.

## Kontrol Output

```bash
# Lokasi output kustom
repomix --remote user/repo -o custom-output.xml

# Dengan format Markdown
repomix --remote user/repo --style markdown

# Hapus komentar
repomix --remote user/repo --remove-comments
```

## Penggunaan Docker

```bash
# Memproses dan menghasilkan output ke direktori saat ini
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo

# Menghasilkan output ke direktori tertentu
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
```

## Persyaratan

- Node.js, lihat [Instalasi](/id/guide/installation)
- Koneksi internet
- Git, untuk repositori privat, untuk host selain GitHub, untuk `owner/repo` tanpa `--remote`, dan saat unduhan langsung dari GitHub gagal

## Keamanan

Demi keamanan, file konfigurasi (`repomix.config.*`) di repositori remote tidak dimuat secara default. Ini mencegah repositori yang tidak tepercaya menjalankan kode melalui file konfigurasi seperti `repomix.config.ts`.

Konfigurasi global dan opsi CLI Anda tetap diterapkan.

Untuk mempercayai konfigurasi repositori remote:

```bash
# Menggunakan flag CLI
repomix --remote user/repo --remote-trust-config

# Menggunakan variabel lingkungan
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

::: warning
`--remote-trust-config` memberikan konfigurasi repositori remote tingkat kepercayaan yang sama dengan mesin Anda sendiri. Konfigurasi yang dipercaya dapat **menjalankan perintah apa pun** (melalui `input.processors`) dan **membaca file lokal di luar repositori** (misalnya melalui `output.instructionFilePath` atau pola include yang menggunakan `../`). Gunakan opsi ini hanya untuk repositori yang sepenuhnya Anda percayai dan telah Anda periksa, dengan tingkat kehati-hatian yang sama seperti sebelum menjalankan `npm install` atau `Makefile` dari sumber yang tidak dikenal.
:::

### Prompt konfirmasi

Saat Anda mempercayai konfigurasi repositori di terminal interaktif, repomix menampilkan konfigurasi yang akan dijalankan dan meminta Anda mengonfirmasi sebelum memuatnya:

- **Ya, sekali ini saja**: hanya mempercayai proses ini.
- **Ya, dan jangan tanya lagi untuk repositori ini**: diingat hingga file sementara Anda dihapus, dan hanya selama file konfigurasi tersebut tidak berubah (file konfigurasi yang diedit akan meminta konfirmasi lagi). Perlu diperhatikan, ini hanya mencakup file konfigurasi itu sendiri: konfigurasi `.ts` / `.js` dapat mengimpor file lain, dan file tersebut tidak termasuk dalam pemeriksaan ini.
- **Tidak**: batalkan tanpa menjalankan konfigurasi.

Prompt ini dilewati saat Anda menyertakan `--force`, di shell non-interaktif seperti CI (konfigurasi tetap dipercaya seperti sebelumnya, sehingga otomatisasi yang ada tetap berjalan), atau setelah Anda memilih untuk selalu mempercayai repositori tersebut.

Untuk model kepercayaan lengkap — apa yang dapat dilakukan konfigurasi tepercaya, bagaimana konfigurasi yang ditampilkan dilindungi dari manipulasi, dan di mana keputusan "jangan tanya lagi" disimpan — lihat [Keamanan](/id/guide/security#remote-repository-config-trust).

Saat menggunakan `--config` dengan `--remote`, path absolut diperlukan:

```bash
repomix --remote user/repo --config /home/user/repomix.config.json
```

## Masalah Umum

### Masalah Akses

- Periksa ejaan nama pemilik dan repositori
- Di repomix.com, pastikan repositori bersifat publik
- Untuk repositori privat, pastikan `git ls-remote <URL repositori>` berfungsi di komputer Anda

## Sumber Daya Terkait

- [Memulai dengan Repomix](/id/guide/) - Kemas proyek lokal dan berikan ke alat AI
- [Contoh Prompt](/id/guide/prompt-examples) - Prompt untuk digunakan bersama file
- [Opsi Baris Perintah](/id/guide/command-line-options) - Referensi CLI lengkap termasuk opsi `--remote`
- [Konfigurasi](/id/guide/configuration) - Atur opsi default untuk pemrosesan remote
- [Kompresi Kode](/id/guide/code-compress) - Kurangi ukuran output untuk repositori besar
- [Keamanan](/id/guide/security) - Bagaimana Repomix menangani deteksi data sensitif
