---
title: FAQ dan Pemecahan Masalah
description: Jawaban untuk pertanyaan umum tentang Repomix, repositori privat, repositori GitHub jarak jauh, dukungan C# dan Python, agent kompatibel MCP, format output, pengurangan token, keamanan, dan workflow AI.
---

# FAQ dan Pemecahan Masalah

Halaman ini membantu memilih workflow Repomix yang tepat, mengurangi output besar, dan menyiapkan konteks codebase untuk asisten AI.

## Pertanyaan umum

### Untuk apa Repomix digunakan?

Repomix mengemas repositori menjadi satu file yang mudah dibaca AI agar asisten AI mendapat gambaran luas tentang basis kode tanpa Anda harus menyalin file satu per satu. Ini berguna untuk meninjau kode dan arsitektur, menyelidiki bug, merencanakan refactoring, mengenalkan proyek kepada anggota baru, membuat dokumentasi, dan menganalisis keamanan.

### Apakah saya masih memerlukan Repomix jika memakai Claude Code, Grok Build (sebelumnya Cursor), atau konektor GitHub?

Sering kali tidak. Agen coding seperti Claude Code dan Grok Build (sebelumnya Cursor) mencari dan membaca sendiri file proyek Anda saat bekerja, jadi Anda tidak perlu mengemasnya lebih dulu untuk penyuntingan dan debugging sehari-hari. Jika kode Anda ada di GitHub dan chat AI Anda dapat terhubung ke sana, konektornya mungkin juga sudah cukup.

Repomix berguna ketika:

- **AI tidak dapat menjangkau kode.** Misalnya, Anda memakai chat tanpa konektor atau model lokal, atau kodenya tidak ada di GitHub.
- **Anda ingin menentukan dengan tepat apa yang dibaca model**, atau memberikan input yang sama kepada beberapa model atau orang.
- **Pertanyaannya menyangkut seluruh basis kode**, misalnya arsitekturnya, dan file hasil pengemasan muat dalam jendela konteks.

File hasil pengemasan berisi kode pada saat dibuat, jadi kemas ulang setelah kode berubah.

Anda juga dapat memakai keduanya: dengan [server MCP](/id/guide/mcp-server) atau [plugin Claude Code](/id/guide/claude-code-plugins), agen dapat menjalankan Repomix sendiri, misalnya untuk membaca repositori GitHub yang belum Anda clone.

### Apa bedanya Repomix dengan gitingest?

Keduanya mengubah repositori atau folder lokal menjadi teks untuk LLM. Perbedaannya ada pada cara menjalankannya dan hal lain yang dapat dilakukan. Untuk melihat sekilas repositori GitHub publik, keduanya bisa dipakai.

[Gitingest](https://github.com/coderamp-labs/gitingest) adalah pilihan yang lebih baik jika Anda ingin:

- membuka repositori dengan mengganti `hub` menjadi `ingest` di URL GitHub-nya
- mengemas satu folder dengan memberikan URL GitHub-nya (Repomix mengabaikan folder di URL dan memerlukan `--include`)
- membaca repositori privat di browser dengan token GitHub (repomix.com hanya menerima URL repositori publik)
- memanggilnya dari Python atau notebook Jupyter

Repomix adalah pilihan yang lebih baik jika Anda ingin:

- meringkas kode menjadi strukturnya dengan [`--compress`](/id/guide/code-compress), atau membagi output menjadi beberapa file
- memeriksa apakah file berisi [secret](/id/guide/security) saat menjalankan perintah
- memilih antara XML, Markdown, JSON, dan teks biasa
- membiarkan agen AI mengemas dan mencari kode melalui [server MCP](/id/guide/mcp-server)

### Apakah Repomix bekerja dengan repository privat?

Ya. Jalankan Repomix secara lokal di checkout yang sudah dapat diakses mesin Anda:

```bash
repomix
```

Repomix menggunakan sistem file dan konfigurasi Git lokal Anda. Tinjau file yang dihasilkan sebelum membagikannya ke layanan AI eksternal.

### Bisakah memproses repository GitHub publik tanpa clone?

Ya. Gunakan `--remote` dengan bentuk singkat `owner/repo` atau URL lengkap:

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

URL GitHub dapat menentukan branch, tag, atau commit. Jika URL berisi path subfolder, CLI menampilkan peringatan, mengabaikan path itu, dan mengemas seluruh repositori. Gunakan `--include "path/**"` untuk memilih folder.

### Format output mana yang sebaiknya dipilih?

Jika ragu, mulailah dengan format default, yaitu XML.

```bash
repomix
```

XML cocok untuk Claude dan model lain yang dapat memahami konteks terstruktur dengan tag. Gunakan Markdown jika seseorang akan membaca atau menyunting file, JSON jika program lain akan memprosesnya, dan teks biasa jika Anda membutuhkan format paling sederhana.

### Bagaimana cara mengubah format output?

Gunakan opsi `--style`:

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

Lihat [Format Output](/id/guide/output) untuk perbandingan lengkap.

### Bisakah saya menambahkan instruksi khusus untuk asisten AI?

Ya. Gunakan `output.instructionFilePath` di `repomix.config.json` atau berikan teks header agar output memuat panduan khusus proyek. Ini berguna untuk standar penulisan kode, catatan arsitektur, tujuan review, dan persyaratan jawaban.

Lihat [Instruksi Khusus](/id/guide/custom-instructions) untuk contohnya.

## Mengurangi penggunaan token

### File yang dihasilkan terlalu besar. Apa yang harus dilakukan?

Kemas hanya folder yang berkaitan dengan pertanyaan Anda, lalu perkecil sisanya. Jika alat AI Anda melaporkan terlalu banyak token atau file tidak muat dalam jendela konteks, ikuti langkah-langkah ini secara berurutan dan berhenti begitu filenya muat.

1. **Ukur.** `repomix --token-count-tree 1000` menampilkan folder dan file dengan 1.000 token atau lebih. Totalnya ada di bawah **Pack Summary**. Secara default, Repomix menghitung token dengan encoding OpenAI (`o200k_base`). Untuk Claude, Gemini, dan model lain, angka itu adalah perkiraan, jadi sisakan ruang.
2. **Persempit.** Pertahankan yang diperlukan untuk pertanyaan Anda, dan tinggalkan test, file hasil generate, dan data: `repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`.
3. **Kompres.** `--compress` mempertahankan struktur kode dan menghilangkan sebagian besar isi fungsi. Opsi ini dapat mengurangi token kode Anda hingga 70%, tetapi kebanyakan repositori yang dikemas secara utuh menghemat lebih sedikit. File dalam bahasa yang tidak didukung tidak dikompresi. Jangan gunakan ketika model harus membaca logikanya, misalnya untuk mencari bug atau menulis ulang fungsi. Anda juga dapat [mengompresi beberapa folder saja](/id/guide/configuration#level-penyertaan-per-file).
4. **Hapus komentar.** Tambahkan `--remove-comments` jika komentar tidak memuat hal yang diperlukan model.
5. **Bagi.** `--split-output 1mb` membantu ketika alat menolak file karena ukurannya dalam MB. Mengirim semua bagian sekaligus tidak menghemat token.
6. **Tetapkan batas.** Dengan `--token-budget 100000`, Repomix menulis output, lalu berakhir dengan error jika totalnya melebihi 100.000 token. Gunakan di skrip dan CI agar Anda tahu ketika output menjadi terlalu besar.

### Apa fungsi `--compress`?

`--compress` menggunakan Tree-sitter untuk mempertahankan struktur penting seperti import, export, kelas, fungsi, antarmuka, dan tanda tangan metode sambil menghapus detail implementasi. Ini berguna untuk memahami arsitektur.

### Apakah komentar sebaiknya dihapus?

Gunakan `--remove-comments` ketika komentar mengganggu atau memakan terlalu banyak token. Pertahankan komentar yang berisi pengetahuan domain, kontrak API, peringatan, atau alasan implementasi yang penting.

Lihat [Penghapusan Komentar](/id/guide/comment-removal) untuk perilaku yang didukung.

## Keamanan dan privasi

### Apakah CLI mengunggah kode saya?

Repomix CLI berjalan lokal dan menulis file output di mesin Anda. Website dan ekstensi browser memiliki workflow berbeda; lihat [Kebijakan Privasi](/id/guide/privacy).

### Bagaimana Repomix mencegah secret ikut masuk?

Repomix menggunakan Secretlint untuk mendeteksi nilai sensitif sebelum mengemas file. Ini merupakan perlindungan tambahan. Selalu periksa sendiri hasilnya sebelum mengirim kode privat ke penyedia AI.

### Apakah saya sebaiknya mengirim seluruh basis kode privat ke asisten AI?

Kirim hanya kode yang boleh Anda bagikan kepada penyedia AI tersebut menurut organisasi Anda. Untuk proyek sensitif, persempit pola include, hapus file yang tidak perlu, dan tinjau output yang dihasilkan. Jika memungkinkan, gunakan kontrol enterprise atau model lokal yang disetujui tim Anda.

## Pemecahan masalah

### Mengapa ada file yang hilang dari output?

Repomix mengikuti `.gitignore`, aturan ignore default, dan pola custom. Periksa `repomix.config.json`, `--ignore`, dan aturan git ignore. File lock yang umum diabaikan secara default. Repomix juga tidak menyertakan isi file biner, file di atas 50 MB (batas default, diatur dengan `input.maxFileSize`), dan file yang menurut pemeriksaan keamanan berisi secret.

Dengan pengaturan default Git, `git ls-files | repomix --stdin` melewatkan file yang namanya memuat karakter non-ASCII, seperti `café.ts`, tanpa peringatan. Gunakan `git -c core.quotePath=false ls-files | repomix --stdin` sebagai gantinya.

### Mengapa Repomix menyertakan file yang tidak saya inginkan?

Tambahkan pola ignore:

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

Agar selalu diterapkan, simpan pola ignore di `repomix.config.json`.

### Repomix gagal dengan `toSorted is not a function` atau `No such built-in module`

Versi Node.js Anda terlalu lama. Periksa dengan `node --version`, lalu instal versi yang memenuhi persyaratan di halaman [Instalasi](/id/guide/installation). Ikuti halaman tersebut meskipun peringatan di terminal menyebut Node.js 20.

### Mengapa `npx repomix` menjalankan versi lama atau gagal dengan `Cannot find module`?

- **Versi lama**: `npx repomix` memakai Repomix yang terinstal di proyek atau secara global, jika ada. Jalankan `npx repomix@latest`, atau perbarui instalasi tersebut.
- **`Cannot find module` dengan `_npx` di path**: salinan yang disimpan npx kemungkinan tidak lengkap. Jalankan `npm config get cache`, hapus folder `_npx` di dalam folder yang ditampilkan, lalu coba lagi. `npm cache clean --force` tidak menghapus `_npx`.

### `--remote` gagal dengan `Failed to clone repository`

Lihat baris di bawah pesan error:

- **`not found` atau `could not read Username`**: URL salah, atau Git di komputer Anda tidak bisa mengakses repositori. Pastikan `git ls-remote <URL repositori>` berhasil tanpa meminta nama pengguna atau kata sandi. Lihat [Repositori privat](/id/guide/remote-repository-processing#repositori-privat).
- **Tidak ada apa pun setelah `Cloning into '...'`**: Repomix kemungkinan menghentikan Git karena melewati batas 30 detik. Ini terjadi jika repositori besar, koneksi lambat, server tidak merespons, atau SSH menunggu jawaban, misalnya apakah host baru boleh dipercaya. Clone sendiri repositorinya, lalu jalankan Repomix di dalamnya:

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  Untuk mengemas branch atau tag tertentu, tambahkan `--branch <nama>` ke `git clone`.

  Lakukan ini hanya pada repositori yang Anda percayai, karena Repomix [memuat file konfigurasi](/id/guide/remote-repository-processing#keamanan) dari folder tempatnya dijalankan.

### `Output size exceeds JavaScript string limit`

Output terlalu besar untuk dibuat sebagai satu file. Pesan error menampilkan file-file terbesar. Kecualikan yang tidak Anda perlukan dengan `--ignore`. Jika semuanya diperlukan, coba `--split-output 50mb` yang menulis beberapa file. Jika error masih muncul, kemas folder satu per satu. Untuk chat AI, [ukuran output perlu dikurangi jauh lebih banyak](#file-yang-dihasilkan-terlalu-besar-apa-yang-harus-dilakukan).

### Repomix sangat lambat, tampak macet, atau berakhir dengan `Killed`

Jalankan `npx repomix@latest` terlebih dahulu, karena beberapa versi lama bisa macet pada file tertentu. Jika tidak membantu:

- **File terlalu banyak atau terlalu besar**: penyebabnya biasanya data dan file hasil generate. Kecualikan dengan `--ignore`, atau kemas satu folder saja, misalnya dengan `repomix src`.
- **Lambat dengan `--compress`**: file besar butuh waktu jauh lebih lama untuk dikompresi. Kecualikan file tersebut, atau jalankan tanpa `--compress`.
- **`Killed` atau exit code 137**: proses dihentikan dari luar, biasanya karena memakai terlalu banyak memori. Ini sering terjadi di Docker dan CI. Kemas lebih sedikit file, atau naikkan batas memori.

File yang muncul di baris progres belum tentu menjadi penyebab masalah. Jika Anda menemukan file penyebabnya, kecualikan file itu dan [laporkan masalahnya](https://github.com/yamadashy/repomix/issues).

### Bagaimana membuat output reproducible untuk tim?

Buat file `repomix.config.json` berisi pengaturan output, pola include dan ignore, serta instruksi khusus untuk tim, lalu commit file tersebut.

```bash
repomix --init
```

Kemudian jalankan `repomix` dari direktori root proyek yang sama, baik saat pengembangan lokal maupun di CI.

### Bagaimana cara menggunakan Repomix di CI?

Gunakan integrasi GitHub Actions untuk menghasilkan output yang dikemas sebagai bagian dari workflow. Ini berguna untuk review otomatis, pembuatan artifact, atau analisis AI di pipeline yang terkontrol. Action resmi mengompresi kode secara default, sehingga sebagian besar isi fungsi dihilangkan. Untuk menonaktifkan kompresi, atur `compress: false` dan pastikan `output.compress` dan `output.patterns` di file konfigurasi Anda tidak mengaktifkannya lagi.

Lihat [GitHub Actions](/id/guide/github-actions).

## Pertanyaan umum tambahan

### Apakah Repomix bekerja dengan C#, Python, Java, Go, Rust, atau bahasa lain?

Ya. Repomix membaca file proyek Anda dan memformatnya untuk alat AI, sehingga dapat mengemas repositori dalam bahasa pemrograman apa pun. CLI membutuhkan Node.js 22.18.0 atau lebih baru. Beberapa fitur lanjutan, seperti kompresi kode berbasis Tree-sitter, bergantung pada dukungan parser untuk setiap bahasa. Lihat persyaratan sistem di halaman [Instalasi](/id/guide/installation).

### Bisakah saya menggunakan Repomix dengan Hermes Agent, OpenClaw, atau agent lain yang kompatibel dengan MCP?

Ya. Jika Repomix berjalan sebagai server MCP, agen dapat memanggil alat Repomix selama sesi berlangsung untuk meminta kode yang sudah dikemas.

```bash
npx -y repomix --mcp
```

Untuk Hermes Agent, tambahkan Repomix sebagai server MCP melalui stdio di `~/.hermes/config.yaml`:

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

Untuk OpenClaw dan agen lain yang kompatibel dengan MCP, gunakan perintah dan argumen yang sama saat mengatur server MCP eksternal melalui stdio. Periksa formatnya di dokumentasi MCP agen tersebut.

Jika asisten Anda mendukung Agent Skills, Anda dapat memasang [Repomix Explorer Skill](/id/guide/repomix-explorer-skill) sebagai alternatif konfigurasi MCP untuk menjelajahi repositori lokal atau jarak jauh dengan bahasa alami.

```bash
npx skills add yamadashy/repomix --skill repomix-explorer
```

Panduan tersebut juga memuat perintah `hermes skills install` untuk Hermes Agent.

Untuk Claude Code, gunakan plugin khusus Repomix Explorer sebagai gantinya:

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

Plugin ini menyediakan slash command seperti `/repomix-explorer:explore-local`. Lihat [Plugin Claude Code](/id/guide/claude-code-plugins).

### Bagaimana memakai Repomix agar AI assistant memahami library atau framework baru?

Kemas repositori pustaka atau dokumentasinya, lalu berikan hasilnya kepada asisten AI sebagai referensi:

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

Agar referensi ini dapat digunakan berulang kali dengan Claude, Anda dapat membuat direktori [Agent Skills](/id/guide/agent-skills-generation).

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### Bagaimana mengecualikan CSS, test, build output, atau file noisy lainnya?

Gunakan `--ignore` untuk perintah sekali jalan:

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

Gunakan `--include` jika hanya ingin mempertahankan jalur tertentu untuk kode sumber atau dokumentasi:

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

Simpan pola ini di `repomix.config.json` agar semua anggota tim menghasilkan output yang sama. Repomix menggabungkan pola dari `--include` dengan pola dalam daftar `include` di file konfigurasi. Jika ingin membatasi pilihan file setiap kali menjalankan Repomix, jangan cantumkan `include` dalam konfigurasi bersama.

### Apakah ada batas ukuran repository?

CLI tidak memiliki batas ukuran repository tetap, tetapi repository sangat besar dapat dibatasi oleh memori, ukuran file, atau batas upload dan context dari tool AI. Untuk project besar, mulai dari include pattern yang terarah, periksa file dengan jumlah token yang besar, dan pisahkan output jika diperlukan:

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

Situs web lebih praktis untuk memeriksa repositori publik secara cepat atau mengunggah file kecil. Gunakan CLI lokal untuk repositori besar atau privat dan alur kerja tim yang perlu diulang.

### Mengapa `--include` tidak menyertakan file dari `node_modules`, direktori build, atau path yang di-ignore?

`--include` membatasi pilihan file yang akan dikemas Repomix, tetapi aturan ignore tetap berlaku. File masih dapat dikecualikan oleh `.gitignore`, `.ignore`, `.repomixignore`, pola default bawaan, atau `repomix.config.json`. Periksa dahulu aturan mana yang mengecualikan file yang Anda butuhkan. Untuk kasus lanjutan, opsi seperti `--no-gitignore` atau `--no-default-patterns` dapat membantu, tetapi gunakan dengan hati-hati karena dapat menyertakan dependencies, artefak build, atau file noisy lainnya.

## Referensi terkait

- [Penggunaan Dasar](/id/guide/usage)
- [Opsi Baris Perintah](/id/guide/command-line-options)
- [Contoh Prompt](/id/guide/prompt-examples)
- [Kasus Penggunaan](/id/guide/use-cases)
- [Kompresi Kode](/id/guide/code-compress)
- [Keamanan](/id/guide/security)
