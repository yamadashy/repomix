---
title: Instalasi
description: Instal Repomix dengan npx, npm, Yarn, Bun, Homebrew, Docker, ekstensi VS Code, atau ekstensi browser, lalu verifikasi setup CLI.
---

# Instalasi


Repomix dapat diinstal dengan berbagai cara, tergantung pada kebutuhan dan preferensi Anda.

Repomix CLI memerlukan Node.js 22.18.0 atau lebih baru.

## Menggunakan npx (Tanpa Instalasi)

Cara tercepat untuk mencoba Repomix adalah dengan menggunakan `npx` tanpa instalasi:

```bash
npx repomix@latest
```

Ini akan mengunduh dan menjalankan Repomix secara langsung di direktori proyek Anda.

## Instalasi Global

Untuk penggunaan berulang, Anda dapat menginstal Repomix secara global:

::: code-group
```bash [npm]
npm install -g repomix
```
```bash [yarn]
yarn global add repomix
```
```bash [pnpm]
pnpm add -g repomix
```
```bash [bun]
bun add -g repomix
```
```bash [Homebrew]
brew install repomix
```
:::

## Menggunakan Docker

Anda juga dapat menjalankan Repomix menggunakan Docker:

```bash
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix
```

## Ekstensi Browser

Dapatkan akses instan ke Repomix langsung dari repositori GitHub mana pun! Ekstensi browser kami menambahkan tombol "Repomix" yang nyaman ke halaman repositori GitHub.

![Repomix Browser Extension](/images/docs/browser-extension.png)

### Instalasi
- Ekstensi Chrome: [Repomix - Chrome Web Store](https://chromewebstore.google.com/detail/repomix/fimfamikepjgchehkohedilpdigcpkoa)
- Add-on Firefox: [Repomix - Firefox Add-ons](https://addons.mozilla.org/firefox/addon/repomix/)

### Fitur
- Akses satu klik ke Repomix untuk repositori GitHub mana pun
- Fitur menarik lainnya akan segera hadir!

Untuk aplikasi desktop dan alat lain buatan komunitas, lihat [Proyek Komunitas](/id/guide/community-projects).

## Verifikasi Instalasi

Setelah instalasi, Anda dapat memverifikasi bahwa Repomix telah diinstal dengan benar dengan menjalankan:

```bash
repomix --version
```

## Sumber Daya Terkait

- [Penggunaan Dasar](/id/guide/usage) - Pelajari cara menggunakan Repomix
- [Konfigurasi](/id/guide/configuration) - Kustomisasi Repomix untuk kebutuhan Anda
- [Opsi Baris Perintah](/id/guide/command-line-options) - Referensi CLI lengkap
