---
title: Keamanan
description: Pelajari cara Repomix memakai Secretlint dan pemeriksaan keamanan untuk mendeteksi secret, API key, token, kredensial, dan konten repositori yang sensitif sebelum pengemasan.
---

# Keamanan

## Fitur Pemeriksaan Keamanan

Repomix menggunakan [Secretlint](https://github.com/secretlint/secretlint) untuk mendeteksi informasi sensitif dalam file Anda:
- API key
- Token akses
- Kredensial AWS
- Private key
- String koneksi database yang berisi kredensial

## Konfigurasi

Pemeriksaan keamanan aktif secara default. Pemeriksaan ini juga berjalan di [action Repomix untuk GitHub Actions](/id/guide/github-actions).

Nonaktifkan melalui CLI:
```bash
repomix --no-security-check
```

Atau di `repomix.config.json`:
```json
{
  "security": {
    "enableSecurityCheck": false
  }
}
```

## Langkah-Langkah Keamanan

1. **Penanganan File Biner**: Isi file biner tidak disertakan dalam output. Saat Anda mengemas folder lokal, path-nya tetap tercantum dalam struktur direktori agar gambaran repositori tetap lengkap
2. **Mengikuti Git**: Mematuhi pola `.gitignore`
3. **Deteksi Otomatis**: Memindai masalah keamanan yang umum:
  - Kredensial AWS
  - String koneksi database
  - Token autentikasi
  - Private key

## Kepercayaan Konfigurasi Repositori Remote {#remote-repository-config-trust}

Saat Anda mengemas repositori remote dengan `--remote`, Repomix memperlakukan konfigurasi repositori tersebut sebagai kode yang tidak tepercaya.

### Mengapa file konfigurasi adalah kode

File `repomix.config.*` bukan sekadar data:

- `repomix.config.ts` / `.js` / `.mjs` **dieksekusi** saat dimuat.
- `input.processors` menjalankan perintah eksternal pada file yang cocok.
- `output.instructionFilePath` dan pola include yang menggunakan `../` membaca file di luar repositori.

Karena itu, memuat konfigurasi yang belum ditinjau dari repositori yang tidak Anda kenal setara dengan menjalankan `Makefile`-nya, atau menjalankan `npm install` pada paket yang memiliki lifecycle script.

### Default: konfigurasi remote tidak pernah dimuat

Repomix mengabaikan konfigurasi repositori yang di-clone, kecuali jika Anda memintanya secara eksplisit. Konfigurasi global dan opsi CLI Anda tetap berlaku. Jika Anda tidak pernah menggunakan flag di bawah ini, tidak ada hal di bagian ini yang dapat memengaruhi Anda.

### Mengaktifkan kepercayaan

```bash
# Menggunakan flag CLI
repomix --remote user/repo --remote-trust-config

# Menggunakan variabel lingkungan
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

Dengan ini, konfigurasi remote mendapat kepercayaan yang sama seperti konfigurasi yang Anda tulis sendiri. Gunakan hanya untuk repositori yang Anda percayai dan sudah Anda tinjau.

### Prompt konfirmasi

Di terminal interaktif, Repomix menampilkan konfigurasi yang akan dijalankan dan meminta konfirmasi sebelum memuatnya:

| Pilihan | Efek |
| --- | --- |
| **Ya, sekali ini saja** | Hanya memercayai eksekusi kali ini. |
| **Ya, dan jangan tanya lagi untuk repositori ini** | Mengingat keputusan ini (lihat di bawah). |
| **Tidak** (pilihan default) | Membatalkan tanpa memuat konfigurasi. |

Konfigurasi yang ditampilkan kepada Anda ditulis oleh pembuat repositori, sehingga Repomix memastikan tampilannya tidak dapat dimanipulasi:

- **Karakter kontrol dan urutan ANSI di-escape**, sehingga konfigurasi tidak dapat menggambar ulang terminal atau menggulir peringatan hingga tidak terlihat.
- **Karakter dua arah (bidirectional) dan karakter tak terlihat di-escape**, sehingga teks yang Anda baca adalah teks yang dijalankan ([Trojan Source](https://trojansource.codes/)).
- **Output dibatasi** berdasarkan jumlah baris dan ukuran byte, sehingga konfigurasi yang sengaja dipanjangkan tidak dapat mendorong peringatan keluar dari layar.
- **Setiap baris konfigurasi diberi prefiks**, sehingga konfigurasi tidak dapat memalsukan pemisah atau pesan milik Repomix.
- **Symlink ditolak.** Git mempertahankan symlink, sehingga sebuah repositori dapat menyertakan `repomix.config.json` yang menunjuk ke luar hasil clone. Repomix mengharuskan konfigurasi berupa file biasa di dalam direktori hasil clone. Jika tidak, byte yang Anda tinjau bukanlah byte yang dijalankan.

### Mengingat keputusan

Jika Anda memilih "jangan tanya lagi", Repomix menyimpan penanda di direktori sementara Anda (`$TMPDIR/repomix/trusted-remotes/`), yang hanya dapat dibaca dan ditulis oleh akun pengguna Anda.

Penanda ini **terikat pada isi konfigurasi**: penanda mencatat hash dari konfigurasi yang Anda setujui. Jika repositori tersebut kemudian menyertakan konfigurasi yang berbeda, hash-nya tidak lagi cocok dan **Anda akan ditanya lagi**, sama seperti model `direnv allow`.

::: warning Cakupan hash
Hash hanya mencakup file konfigurasi utama. Konfigurasi `.ts` / `.js` dapat meng-`import` file lain, dan `input.processors` dapat memanggil skrip eksternal; keduanya tidak di-hash. Repositori yang sudah Anda percayai dapat mengubah file-file itu sementara file utamanya tetap sama. Itulah sebabnya konfigurasi yang dapat dieksekusi diberi label demikian di prompt. Anggap "jangan tanya lagi" sebagai kepercayaan terhadap repositori, bukan hanya terhadap file yang Anda baca.
:::

Penanda berada di direktori sementara, sehingga keputusan Anda hilang saat sistem operasi membersihkan direktori tersebut. Ini disengaja: kembali ke "tanya lagi" adalah arah yang aman.

### Kapan prompt dilewati

| Situasi | Perilaku |
| --- | --- |
| `--force` digunakan | Dipercaya tanpa bertanya. Flag ini berarti Anda menerima konsekuensinya; pemberitahuan dicetak ke stderr. |
| Shell non-interaktif (CI, pipe) | Dipercaya tanpa bertanya, agar otomatisasi yang sudah ada tetap berjalan. Pemberitahuan dicetak ke stderr. |
| Repositori sudah dipercaya | Dimuat tanpa bertanya, selama konfigurasinya tidak berubah. |
| `--config` dengan path absolut digunakan | Konfigurasi milik repositori yang di-clone tidak pernah dimuat, sehingga tidak ada yang perlu dikonfirmasi. |
| Hasil clone tidak memiliki file konfigurasi | Tidak ada yang perlu dipercaya. |

Dengan `--stdout`, atau saat stdout dialihkan, prompt tidak dapat ditampilkan. Repomix menampilkan error beserta panduan, alih-alih memercayai konfigurasi secara diam-diam.

### Rekomendasi

1. Jangan aktifkan `--remote-trust-config` kecuali Anda memerlukan konfigurasi milik repositori tersebut.
2. Baca konfigurasi di prompt sebelum menjawab, terutama `input.processors` dan path `../` apa pun.
3. Utamakan "Ya, sekali ini saja" untuk repositori yang tidak Anda kendalikan.
4. Di CI, ingat bahwa prompt tidak dapat melindungi Anda. Kunci revisi yang Anda kemas dan tinjau terlebih dahulu.

## Saat Pemeriksaan Keamanan Menemukan Masalah

Contoh output:
```bash
🔎 Security Check:
──────────────────
2 suspicious file(s) detected and excluded from the output:
1. config/credentials.json
   - 1 security issue detected
2. config/secrets.yml
   - 1 security issue detected

These files have been excluded from the output for security reasons.
Please review these files for potential sensitive information.
```

Repomix tidak menyertakan isi file seperti ini. Untuk diff (`--include-diffs`) dan log commit (`--include-logs`), Repomix hanya menampilkan peringatan dan tetap menyertakannya dalam output, jadi periksa file output sebelum membagikannya.

## Praktik Terbaik

1. Selalu tinjau output sebelum membagikannya
2. Gunakan `.repomixignore` untuk path yang sensitif
3. Biarkan pemeriksaan keamanan tetap aktif
4. Hapus file sensitif dari repositori

## Melaporkan Masalah Keamanan

Menemukan kerentanan keamanan? Mohon:
1. Jangan membuka issue publik
2. Kirim email ke: koukun0120@gmail.com
3. Atau gunakan [GitHub Security Advisories](https://github.com/yamadashy/repomix/security/advisories/new)

## Sumber Daya Terkait

- [Pemrosesan Repositori GitHub](/id/guide/remote-repository-processing) - Kemas repositori yang belum Anda clone sendiri
- [Konfigurasi](/id/guide/configuration) - Atur pemeriksaan keamanan melalui `security.enableSecurityCheck`
- [Opsi Baris Perintah](/id/guide/command-line-options) - Gunakan flag `--no-security-check`
- [Kebijakan Privasi](/id/guide/privacy) - Pelajari cara Repomix menangani data
