---
title: Contoh Prompt Code Review untuk Seluruh Codebase
description: Salin prompt code review untuk seluruh codebase, mulai dari review umum, perubahan yang belum di-commit, keamanan, performa, hingga arsitektur. Ada juga prompt untuk dokumentasi dan test.
---

# Contoh Prompt Code Review untuk Seluruh Codebase

Halaman ini berisi prompt untuk me-review seluruh repositori dengan chat AI seperti ChatGPT, Claude, atau Gemini, ditambah beberapa prompt untuk dokumentasi, dependensi, dan test. Kemas kode Anda menjadi satu file, lampirkan file itu ke chat baru, lalu tempelkan salah satu prompt dari halaman ini:

```bash
npx repomix@latest
```

Perintah ini menghasilkan `repomix-output.xml`, yang berisi struktur direktori dan isi file Anda beserta path-nya. Jika prompt di bawah disertai perintahnya sendiri, gunakan perintah itu sebagai gantinya. Prompt review di sini meminta path dan kutipan kode untuk setiap temuan, sehingga Anda bisa mencocokkannya dengan kode Anda. Jika Anda belum pernah melampirkan file hasil kemasan, lihat [Berikan basis kode Anda ke ChatGPT, Claude, atau Gemini](/id/guide/#give-your-codebase-to-an-ai).

## Code Review {#analisis-kode}

### Code Review Umum

Mulailah dari sini jika tidak ada hal khusus yang Anda khawatirkan. Tambahkan `--output-show-line-numbers` agar jawabannya bisa menunjuk ke baris yang tepat:

```bash
npx repomix@latest --output-show-line-numbers
```

```text
File terlampir berisi repositori saya, dikemas menjadi satu file. Setelah ringkasan singkat, ada struktur direktori dan isi setiap file beserta path-nya.

Review kodenya dan cari masalah yang berpengaruh dalam pemakaian nyata: bug, error yang tidak ditangani, edge case, race condition, dan kode yang bertentangan dengan tipe, komentar, atau test-nya sendiri.

Mulai dengan dua atau tiga kalimat tentang apa yang dilakukan proyek ini dan bagaimana susunannya.
Lalu tuliskan temuan Anda, dari yang paling parah. Untuk setiap temuan, sebutkan:
- Tingkat keparahan: tinggi, sedang, atau rendah
- Path file dan nomor baris
- Kode yang dimaksud, dikutip persis
- Apa yang salah, dan input atau situasi yang memicunya
- Perubahan terkecil yang bisa memperbaikinya

Sebelum melaporkan temuan, periksa kode yang memanggil bagian yang bermasalah serta kode yang dipanggil oleh bagian tersebut. Jangan masukkan jika kasusnya sudah ditangani di file lain.
Abaikan format, penamaan, dan preferensi pribadi soal gaya penulisan kode.
Jika tidak ada masalah serius, katakan saja. Jangan mengada-adakan temuan sekadar untuk mengisi daftar.

Akhiri dengan bagian "Tidak dapat dipastikan": semua hal yang bergantung pada kode, pengaturan, atau perilaku runtime yang tidak ada di file ini.
```

### Review Perubahan yang Belum Di-commit

Gunakan prompt ini sebelum commit. Model melihat perubahan Anda bersama seluruh isi repositori lainnya, jadi model juga bisa mencari kode yang lupa Anda perbarui:

```bash
npx repomix@latest --include-diffs
```

`--include-diffs` menambahkan perubahan yang belum di-stage dan yang sudah di-stage sebagai dua diff terpisah. Commit yang sudah Anda buat tidak termasuk di dalamnya, dan file baru tidak muncul di diff sampai Anda menjalankan `git add` untuk file tersebut.

```text
File terlampir berisi repositori saya, dikemas menjadi satu file. Bagian <git_diffs> memuat perubahan saya yang belum di-commit: <git_diff_work_tree> untuk yang belum di-stage, <git_diff_staged> untuk yang sudah di-stage. Isi file menunjukkan kode setelah perubahan ini.

Review hanya perubahan ini. Gunakan bagian repositori lainnya untuk menilai dampaknya.

1. Jelaskan dalam beberapa kalimat apa yang dilakukan perubahan ini.
2. Tuliskan masalah yang ditimbulkannya, dari yang paling parah. Untuk setiap masalah, sebutkan tingkat keparahan (tinggi, sedang, atau rendah), path file, baris yang berubah sebagai kutipan dari diff, apa yang rusak dan kapan, serta perbaikannya.
3. Tuliskan pemanggil, tipe, test, pengaturan, dan dokumentasi yang terdampak perubahan ini tetapi belum diperbarui. Sebutkan path-nya dan kutip baris yang kini sudah tidak sesuai.

Jika Anda menemukan masalah yang memang sudah ada sebelumnya, pisahkan ke daftar tersendiri.
Jika suatu perubahan tampak benar, jangan mengada-adakan masalah.

Akhiri dengan bagian "Tidak dapat dipastikan": semua hal yang baru bisa dijawab dengan menjalankan kode atau melihat sesuatu di luar file ini.
```

Untuk me-review sebuah branch atau beberapa file, bukan perubahan yang belum di-commit, lihat [Mengemas Perubahan Anda Saja](/id/guide/usage#mengemas-perubahan-anda-saja).

### Review Keamanan

Kemas kode secara utuh, tanpa `--compress`, karena model harus menelusuri aliran data sampai ke dalam isi fungsi. Jika repositorinya besar, lakukan review per bagian dan pertahankan seluruh pohon direktori sebagai konteks:

```bash
npx repomix@latest --include "src/auth/**,src/api/**" --include-full-directory-structure
```

`src/auth` dan `src/api` hanya contoh. Ganti dengan path dari repositori Anda sendiri.

```text
File terlampir berisi kode dari repositori saya, dikemas menjadi satu file. Lakukan review keamanan terhadapnya.

Pertama, tuliskan tempat masuknya input yang tidak tepercaya: request HTTP, argumen command line, file yang diunggah, environment variable, pesan dari layanan lain. Sebutkan path file untuk masing-masing.
Lalu telusuri input itu sampai ke tempat pemakaiannya, dan cari:
- injection ke SQL, perintah shell, HTML, path file, atau URL
- pemeriksaan autentikasi dan izin yang tidak ada atau tidak konsisten
- secret di dalam kode, log, atau pesan error
- deserialisasi yang tidak aman, kriptografi yang lemah, dan nilai default yang tidak aman

Untuk setiap temuan, sebutkan:
- Tingkat keparahan (tinggi, sedang, atau rendah), dan apa yang dibutuhkan penyerang untuk memanfaatkannya
- Jalur dari input sampai pemakaiannya, dengan path file dan kutipan kode di setiap langkah
- Perbaikannya

Pisahkan masalah yang sudah terkonfirmasi dari dugaan. Jika sebagian jalurnya tidak ada di file, anggap temuan itu sebagai dugaan dan sebutkan apa yang kurang.
Jangan melaporkan kerentanan dependensi yang sudah diketahui hanya berdasarkan ingatan.

Akhiri dengan bagian "Tidak dapat dipastikan", termasuk file yang Anda perlukan tetapi isinya tidak ada di sini.
```

Repomix tidak menyertakan isi file yang di dalamnya [terdeteksi secret](/id/guide/security), jadi hasil review yang bersih tidak berarti repositori Anda bebas dari secret.

### Review Performa

Model tidak bisa mengukur apa pun hanya dengan membaca kode. Gunakan prompt ini untuk menentukan bagian mana yang perlu di-profiling. Test dan dokumentasi jarang diperlukan untuk ini:

```bash
npx repomix@latest --ignore "**/*.test.*,docs/**"
```

```text
File terlampir berisi repositori saya, dikemas menjadi satu file. Cari kode yang kemungkinan akan lambat atau memakai terlalu banyak memori ketika datanya bertambah.

Cari operasi yang dilakukan berulang kali di dalam loop, query atau request yang dikirim satu per satu, file atau tabel yang dimuat utuh ke memori, pemanggilan blocking di hot path, dan cache yang tidak pernah menyusut.

Untuk setiap temuan, sebutkan:
- Perkiraan dampak (tinggi, sedang, atau rendah), dan bagaimana bebannya bertambah seiring membesarnya input
- Path file dan kodenya, dikutip persis
- Alur eksekusi dari entry point sampai ke kode tersebut
- Usulan perubahan, dan tambahan kompleksitas yang ditimbulkannya
- Apa yang perlu diukur untuk memastikan masalahnya sebelum mengubah apa pun

Jangan mencantumkan angka waktu eksekusi atau peningkatan kecepatan, karena Anda belum menjalankan kodenya.
Abaikan optimasi mikro.

Akhiri dengan bagian "Tidak dapat dipastikan": misalnya ukuran data, trafik, atau indeks database yang tidak ada di file.
```

### Review Arsitektur

Di sini struktur lebih penting daripada isi fungsi. [`--compress`](/id/guide/code-compress) terutama mempertahankan import, signature, dan tipe, dan dapat mengurangi token hingga 70%. `--include-logs` menambahkan 50 commit terakhir beserta file yang diubah oleh masing-masing commit:

```bash
npx repomix@latest --compress --include-logs
```

```text
File terlampir berisi struktur repositori saya. Sebagian besar isi fungsi sudah dihilangkan. Bagian <git_logs> memuat commit terbaru dan file yang diubah oleh masing-masing commit.

1. Jelaskan modul-modul utama, tanggung jawab masing-masing, dan ketergantungan antarmodulnya. Dasarkan penjelasan Anda pada struktur direktori dan import.
2. Cari masalah struktural: dependensi melingkar, modul dengan beberapa tanggung jawab yang tidak berkaitan, lapisan yang dilewati begitu saja, dan konsep yang sama tetapi didefinisikan di lebih dari satu tempat.
3. Gunakan riwayat commit untuk menemukan file di modul berbeda yang sering berubah bersamaan.

Untuk setiap masalah, sebutkan tingkat keparahan (tinggi, sedang, atau rendah), path file, kutipan import atau signature yang menunjukkannya, dan apa yang menjadi lebih sulit diubah karenanya. Untuk file yang berubah bersamaan, sebutkan commit-nya sebagai ganti kutipan.
Sarankan langkah terkecil yang berguna untuk masing-masing, bukan penulisan ulang. Sebutkan juga apa yang sudah berjalan baik dan sebaiknya dipertahankan.

Jangan menilai logika di dalam fungsi, karena sebagian besarnya sudah dihilangkan.
Akhiri dengan bagian "Tidak dapat dipastikan" yang menyebutkan file mana yang perlu saya kirim secara utuh.
```

## Pembuatan Dokumentasi {#dokumentasi}

### Dokumentasi API

```text
File terlampir berisi repositori saya, dikemas menjadi satu file. Tulis dokumentasi referensi untuk API publiknya: endpoint HTTP, fungsi yang diekspor, atau perintah CLI, mana pun yang berlaku.

Untuk setiap item, sebutkan path file tempat item itu didefinisikan, parameter beserta tipenya, nilai yang dikembalikan, error yang bisa muncul, dan contoh singkat. Ambil contohnya dari test jika ada.

Dokumentasikan hanya yang terlihat di kode. Jika suatu perilaku tidak jelas, tulis "Tidak jelas" dan kutip kodenya, jangan menebak.
Jika dokumentasi yang ada bertentangan dengan kode, tuliskan perbedaannya di bagian akhir.
```

### Panduan Developer

```text
File terlampir berisi repositori saya, dikemas menjadi satu file. Tulis panduan untuk developer yang bergabung dengan proyek ini hari ini.

Bahas hal-hal berikut:
1. Setup, serta perintah untuk build, test, dan menjalankan proyek, yang diambil dari skrip, konfigurasi, dan file CI
2. Kegunaan direktori-direktori utama
3. Alur pemrosesan satu request atau perintah yang umum di dalam kode, langkah demi langkah, beserta path file
4. Konvensi yang diikuti kode ini, masing-masing dengan satu file contoh
5. Di mana melakukan tiga jenis perubahan yang umum

Sebutkan file sumber untuk setiap perintah. Jangan mengarang langkah. Tuliskan hal yang tidak ada di repositori sebagai pertanyaan untuk tim.
```

## Analisis dan Peningkatan

### Analisis Dependensi

File hasil kemasan tidak menunjukkan versi mana yang terbaru atau advisory keamanan mana yang berlaku. Untuk itu, gunakan `npm outdated` dan `npm audit`, atau padanannya di bahasa yang Anda pakai. Yang bisa dilihat model adalah bagaimana kode Anda memakai setiap dependensi:

```bash
npx repomix@latest --include "**/package.json,**/src/**"
```

Perintah ini cocok untuk proyek Node.js yang kodenya ada di `src`. Untuk proyek lain, sesuaikan polanya dengan file manifest dan folder kode sumber Anda.

```text
File terlampir berisi manifest paket dan source code saya. Bandingkan dependensi yang dideklarasikan dengan cara kode memakainya.

Tuliskan:
- dependensi yang dideklarasikan tetapi tidak pernah di-import di file yang bisa Anda lihat
- paket yang di-import tetapi tidak dideklarasikan
- paket yang fungsinya sama dengan paket lain
- paket yang hanya dipakai di satu atau dua tempat dan bisa digantikan oleh beberapa baris kode

Sebutkan path manifest, dan kutip deklarasi atau import-nya beserta path file. Sebuah paket juga bisa dipakai oleh skrip, file konfigurasi, atau plugin, jadi tandai "tidak pernah di-import" sebagai hal yang perlu diperiksa, bukan sebagai tanda bahwa paket itu aman untuk dihapus.
Jangan menyatakan apakah suatu versi sudah usang atau rentan.
```

### Test yang Belum Ada

Membaca kode tidak menghasilkan persentase coverage. Gunakan alat coverage untuk itu, dan prompt ini untuk menemukan perilaku yang tidak diperiksa oleh test mana pun:

```text
File terlampir berisi repositori saya, termasuk test-nya. Temukan perilaku penting yang tidak diperiksa oleh test mana pun.

1. Cocokkan setiap file test dengan file sumber yang diujinya.
2. Tuliskan perilaku yang belum diuji, mulai dari yang paling merugikan jika rusak: penanganan error, pemeriksaan izin, perubahan data, dan edge case. Untuk masing-masing, sebutkan path file sumber dan kutip cabang kode atau fungsinya.
3. Tunjukkan test yang akan tetap lolos meskipun kodenya salah, misalnya karena hanya memeriksa mock. Kutip assertion-nya.
4. Tulis maksimal tiga test paling bernilai yang belum ada, dengan framework dan gaya test yang sudah dipakai di repositori.

Jangan memperkirakan persentase coverage.
```

## Tips untuk Hasil yang Lebih Baik {#praktik-terbaik}

- **Sebutkan apa yang Anda khawatirkan.** Tambahkan kalimat seperti "Kami akan membuka API ini untuk publik" atau "Kode pembayaran ditulis ulang bulan lalu". Review dengan tujuan yang jelas lebih mudah ditindaklanjuti daripada review tentang segala hal.
- **Periksa kutipannya.** Cari baris yang dikutip di kode Anda atau di diff. Jika tidak ada, abaikan temuan itu.
- **Minta satu jenis review per chat.** Mulai chat baru untuk jenis berikutnya.
- **Pakai ulang prompt Anda.** Simpan ke file dan tambahkan ke output dengan `--instruction-file-path`. Lihat [Instruksi Khusus](/id/guide/custom-instructions).
- **Jika file terlalu besar**, kemas hanya folder yang ingin Anda review. [File yang dihasilkan terlalu besar](/id/guide/faq#file-yang-dihasilkan-terlalu-besar-apa-yang-harus-dilakukan) mencantumkan opsi lainnya.

## Catatan untuk Model Tertentu

Prompt di halaman ini sama untuk semua model. Poin-poin berikut berasal dari dokumentasi masing-masing vendor:

### Claude

Anthropic menyarankan agar dokumen panjang diletakkan di atas pertanyaan Anda, dan agar Claude diminta mengutip bagian yang relevan sebelum mulai mengerjakan tugasnya. Lihat [Long context prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting).

### ChatGPT

ChatGPT menerima file `.xml`, jadi Anda bisa langsung melampirkan output default apa adanya. Lihat [Uploading files to ChatGPT](https://help.openai.com/en/articles/8555545-file-uploads-faq).

### Gemini

Google juga menyarankan agar seluruh konteks diberikan lebih dulu, lalu instruksi atau pertanyaan Anda diletakkan di bagian paling akhir. Lihat [Prompt design strategies](https://aistudio.google.com/docs/prompting-strategies).

## Sumber Daya Terkait

- [Format Output](/id/guide/output) - Detail tentang setiap format output
- [Instruksi Khusus](/id/guide/custom-instructions) - Tambahkan konteks dan pedoman ke output Anda
- [Kasus Penggunaan](/id/guide/use-cases) - Contoh nyata workflow dengan bantuan AI
- [Kompresi Kode](/id/guide/code-compress) - Kurangi jumlah token untuk codebase besar
- [FAQ dan Pemecahan Masalah](/id/guide/faq) - Jawaban atas pertanyaan umum tentang penyiapan, privasi, dan penggunaan token
