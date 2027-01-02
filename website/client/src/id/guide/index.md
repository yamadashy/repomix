---
title: Memulai dengan Repomix
description: Kemas basis kode menjadi satu file dengan Repomix, lampirkan ke ChatGPT, Claude, atau Gemini, lalu ajukan pertanyaan pertama. Termasuk jika file terlalu besar.
---

# Memulai dengan Repomix

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

Repomix adalah alat yang mengemas seluruh repositori Anda menjadi satu file yang ramah AI. Ini dirancang untuk membantu Anda menyediakan basis kode Anda ke Model Bahasa Besar (LLM) seperti ChatGPT, Claude, Gemini, Grok, DeepSeek, Perplexity, Gemma, Llama, dan lainnya.

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## Mulai Cepat

Jalankan perintah ini di direktori proyek Anda:

```bash
npx repomix@latest
```

Itu saja! Anda akan menemukan file `repomix-output.xml` yang berisi seluruh repositori Anda dalam format yang ramah AI.

## Berikan basis kode Anda ke ChatGPT, Claude, atau Gemini {#give-your-codebase-to-an-ai}

Langkahnya sama untuk semua chat AI yang menerima file.

1. **Kemas kode.** Jalankan `npx repomix@latest` di proyek Anda. Untuk repositori di GitHub, Anda juga bisa [menggunakan repomix.com atau URL repositori](/id/guide/remote-repository-processing).
2. **Lampirkan file.** Mulai chat baru dan lampirkan file yang Anda unduh dari repomix.com, atau `repomix-output.xml`. Jangan menempelkan isinya, karena seluruh basis kode biasanya terlalu panjang untuk kotak pesan.
3. **Sampaikan yang Anda inginkan.** Sebutkan tugasnya, dan minta path file agar Anda bisa memeriksa jawabannya:

   ```text
   File terlampir berisi seluruh repositori saya, dikemas menjadi satu file.
   Saya ingin menambahkan reset kata sandi melalui email.
   File mana yang perlu diubah, dan mengapa? Berikan path file-nya.
   Jangan tulis kode dulu.
   ```

Jika alat tersebut tidak menerima file `.xml`, gunakan `--style plain -o repomix-output.txt` untuk file `.txt` atau `--style markdown -o repomix-output.md` untuk file `.md`.

**Untuk beberapa file kecil**, Anda bisa menempelkan isinya saja. `--copy` juga menyalin hasilnya ke clipboard:

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**Jika file terlalu besar**, kemas hanya folder yang berkaitan dengan pertanyaan Anda menggunakan `--include`. [File yang dihasilkan terlalu besar](/id/guide/faq#file-yang-dihasilkan-terlalu-besar-apa-yang-harus-dilakukan) mencantumkan opsi lainnya.

Jenis file dan batas ukuran bergantung pada alat dan paket Anda. Lihat bantuan resmi [ChatGPT](https://help.openai.com/id-id/articles/8555545-uploading-files-audio-and-videos-to-chatgpt), [Claude](https://support.claude.com/id/articles/8241126), dan [Gemini](https://support.google.com/gemini/answer/14903178?hl=id).

Melampirkan file berarti mengirim isinya ke layanan tersebut. Perintah `repomix` tidak menyertakan file yang di dalamnya ditemukan jenis secret yang dikenal, tetapi tidak dapat menemukan semuanya, jadi periksa file sebelum membagikan kode privat. Lihat [Keamanan](/id/guide/security).

AI akan menganalisis seluruh basis kode Anda dan memberikan wawasan komprehensif:

![Penggunaan File Repomix 1](/images/docs/repomix-file-usage-1.png)

Ketika mendiskusikan perubahan spesifik, AI dapat membantu menghasilkan kode. Dengan fitur seperti Artifacts dari Claude, Anda bahkan dapat menerima beberapa file yang saling bergantung:

![Penggunaan File Repomix 2](/images/docs/repomix-file-usage-2.png)

## Mengapa Repomix?

Kekuatan Repomix terletak pada kemampuannya untuk bekerja dengan layanan berlangganan seperti ChatGPT, Claude, Gemini, Grok tanpa khawatir tentang biaya, sambil menyediakan konteks codebase lengkap yang menghilangkan kebutuhan eksplorasi file—membuat analisis lebih cepat dan seringkali lebih akurat.

Dengan seluruh codebase tersedia sebagai konteks, Repomix memungkinkan berbagai aplikasi termasuk perencanaan implementasi, investigasi bug, pemeriksaan keamanan pustaka pihak ketiga, generasi dokumentasi, dan banyak lagi.

## Fitur Utama

- **Output Dioptimalkan untuk AI**: Memformat basis kode Anda untuk pemrosesan AI yang mudah
- **Penghitungan Token**: Melacak penggunaan token untuk batas konteks LLM
- **Mengenali Git**: Menghormati file `.gitignore` dan `.git/info/exclude` Anda
- **Fokus pada Keamanan**: Mendeteksi informasi sensitif
- **Beberapa Format Output**: Pilih antara teks biasa, XML, atau Markdown

## Langkah Selanjutnya

- [Panduan Instalasi](/id/guide/installation): Berbagai cara untuk menginstal Repomix
- [Panduan Penggunaan](/id/guide/usage): Pelajari tentang fitur dasar dan lanjutan
- [Konfigurasi](/id/guide/configuration): Kustomisasi Repomix untuk kebutuhan Anda
- [Fitur Keamanan](/id/guide/security): Pelajari tentang pemeriksaan keamanan
- [Format Output](/id/guide/output): Pilih format terbaik untuk model AI Anda
- [Server MCP](/id/guide/mcp-server): Integrasikan Repomix dengan asisten AI secara langsung

## Komunitas

Bergabunglah dengan [komunitas Discord](https://discord.gg/wNYzTwZFku) kami untuk:
- Mendapatkan bantuan dengan Repomix
- Berbagi pengalaman Anda
- Menyarankan fitur baru
- Terhubung dengan pengguna lain

## Dukungan

Menemukan bug atau butuh bantuan?
- [Buka masalah di GitHub](https://github.com/yamadashy/repomix/issues)
- Bergabunglah dengan server Discord kami
- Periksa [dokumentasi](https://repomix.com)
