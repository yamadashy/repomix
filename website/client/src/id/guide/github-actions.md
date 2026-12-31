---
title: GitHub Actions
description: Otomatiskan Repomix di GitHub Actions untuk mengemas repositori bagi analisis AI, workflow CI, artifact, code review, dan output terkompresi.
---

# GitHub Actions

Anda dapat mengotomatiskan proses pengemasan basis kode untuk analisis AI dengan mengintegrasikan Repomix ke dalam alur kerja GitHub Actions. Ini berguna untuk continuous integration (CI), code review, atau menyiapkan repositori untuk alat berbasis LLM.

Untuk GitLab CI, sistem CI lain, dan skrip shell, lihat [Skrip dan CI](/id/guide/scripting-and-ci).

## Penggunaan Dasar

Tambahkan langkah berikut ke YAML alur kerja Anda untuk mengemas repositori:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.xml
```

## Menggunakan Format Output Lain

Anda dapat menentukan format output lain dengan parameter `style` (default-nya `xml`). [Format Output](/id/guide/output) menjelaskan format mana yang sebaiknya dipilih.

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.md
    style: markdown
```

```yaml
- name: Pack repository with Repomix (JSON format)
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.json
    style: json
```

## Mengemas Beberapa Direktori dengan Kompresi

Anda dapat menentukan beberapa direktori serta pola include/exclude, dan mengaktifkan kompresi cerdas:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    directories: src tests
    include: "**/*.ts,**/*.md"
    ignore: "**/*.test.ts"
    output: repomix-output.xml
    compress: true
```

Action ini mengompresi kode secara default, sehingga [sebagian besar isi fungsi dihilangkan](/id/guide/code-compress). Untuk menonaktifkan kompresi, atur `compress: false` dan pastikan `output.compress` dan `output.patterns` di file konfigurasi Anda tidak mengaktifkannya lagi.

## Mengunggah Output sebagai Artifact

Agar file hasil pengemasan tersedia untuk langkah alur kerja berikutnya atau untuk diunduh, unggah sebagai artifact:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    directories: src
    output: repomix-output.xml
    compress: true

- name: Upload Repomix output
  uses: actions/upload-artifact@v7
  with:
    name: repomix-output
    path: repomix-output.xml
```

Repomix tidak menyertakan file yang menurut [pemeriksaan keamanan](/id/guide/security) berisi secret, tetapi tinjau output sebelum membagikan artifact.

## Input Action

| Nama              | Deskripsi                                   | Default           |
|-------------------|---------------------------------------------|-------------------|
| `directories`     | Daftar direktori yang akan dikemas, dipisahkan spasi | `.`               |
| `include`         | Pola glob untuk file yang disertakan, dipisahkan koma | `""`             |
| `ignore`          | Pola `.gitignore` untuk file yang diabaikan, dipisahkan koma | `""`             |
| `output`          | Path file output | `repomix-output.xml`     |
| `compress`        | Mengaktifkan kompresi cerdas | `true`            |
| `style`           | Format output (xml, markdown, json, plain) | `xml`             |
| `additional-args` | Argumen CLI tambahan untuk repomix | `""`             |
| `repomix-version` | Versi paket npm yang akan diinstal | `latest`          |
| `node-version`    | Versi Node.js yang digunakan | `26`              |

## Output Action

| Nama          | Deskripsi                          |
|---------------|------------------------------------|
| `output_file` | Path ke file output yang dihasilkan |

## Contoh: Alur Kerja Lengkap

Berikut contoh lengkap alur kerja GitHub Actions yang menggunakan Repomix:

```yaml
name: Pack repository with Repomix

on:
  workflow_dispatch:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  pack-repo:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v7

      - name: Pack repository with Repomix
        uses: yamadashy/repomix/.github/actions/repomix@main
        with:
          output: repomix-output.xml

      - name: Upload Repomix output
        uses: actions/upload-artifact@v7
        with:
          name: repomix-output.xml
          path: repomix-output.xml
          retention-days: 30
```

Lihat [contoh alur kerja lengkap](https://github.com/yamadashy/repomix/blob/main/.github/workflows/pack-repository.yml).
