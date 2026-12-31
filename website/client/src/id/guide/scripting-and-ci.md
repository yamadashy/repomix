---
title: "Skrip dan CI"
description: "Jalankan Repomix dari skrip shell, hook Git, dan job CI: stdout dan stderr, kode keluar, output JSON dengan jq, versi yang dikunci, GitLab CI, dan batas token."
---

# Skrip dan CI

Perintah ini berjalan tanpa bertanya apa pun, hanya menampilkan error, dan selalu memakai versi Repomix yang sama:

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

Kode keluarnya 0 jika file berhasil ditulis dan 1 jika ada masalah, sehingga skrip atau job CI bisa berhenti di situ. Di GitHub, gunakan [halaman GitHub Actions](/id/guide/github-actions).

Agar ringkas, contoh lain di halaman ini hanya memakai `repomix`. Dalam skrip, gunakan bentuk lengkap dengan `npx` atau [instal versi tertentu](#mengunci-versi).

## Apa yang masuk ke stdout dan stderr

| Perintah | stdout | stderr | File output |
|----------|--------|--------|-------------|
| `repomix` | Progres dan ringkasan | Error | Ditulis |
| `repomix --quiet` | Tidak ada | Error | Ditulis |
| `repomix --stdout` atau `repomix -o -` | Output hasil pengemasan | Error | Tidak ditulis |

Dengan `--stdout`, Anda bisa langsung menyalurkan output ke perintah lain karena tidak ada baris log yang tercampur:

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Jika pengemasan gagal, hasil pengemasan tidak ditulis ke stdout dan pesannya masuk ke stderr. Shell biasanya hanya melaporkan kode keluar perintah terakhir dalam pipe, sehingga kegagalan mudah terlewat. Di Bash, aktifkan `pipefail`:

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Saat mengalihkan output dengan `>`, tulis di luar repositori atau pakai nama yang diawali `repomix-output.`, yang secara default diabaikan Repomix. Shell membuat file sebelum Repomix berjalan, jadi dengan nama lain file itu bisa ikut dikemas sebagai file kosong.

Untuk memilih file dari skrip Anda, berikan path-nya melalui [`--stdin`](/id/guide/usage#input-daftar-file-stdin). Opsi ini bisa digabungkan dengan `--stdout`:

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

File yang cocok dengan `include` di file konfigurasi Anda ikut ditambahkan ke daftar.

## Kode keluar

| Hasil | Kode | Output |
|-------|--------|--------|
| Berhasil dikemas | 0 | Ditulis |
| Gagal, misalnya karena direktori tidak ada, opsi tidak dikenal, atau file konfigurasi rusak | 1 | Tidak ditulis |
| Melebihi `--token-budget` | 1 | Ditulis ke file. Dengan `--stdout`, bagian akhirnya bisa hilang |
| Tidak ada file yang cocok | 0 | Ditulis, tanpa file apa pun |

Perintah mengembalikan kode 1 baik saat pengemasan gagal maupun saat batas token terlampaui. Pesan di stderr menunjukkan mana yang terjadi. Jika Anda tetap memerlukan output saat batas terlampaui, tulis ke file dengan `-o`.

Dengan `--stdin`, path yang tidak ada dilewati tanpa error. Daftar kosong dianggap error.

## Membaca output JSON dengan jq

Hasil tanpa file tetap dianggap berhasil. Untuk berhenti saat tidak ada yang dikemas, periksa output JSON dengan [jq](https://jqlang.org/):

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

`jq -e` keluar dengan kode 1 jika hasilnya `false`. Pemeriksaan ini membaca satu file saja, jadi jangan atur `output.splitOutput` di file konfigurasi.

Untuk menyerahkan file satu per satu ke program lain, ubah menjadi satu objek JSON per baris:

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

[Format Output](/id/guide/output#format-json) memuat daftar field JSON dan perintah `jq` lainnya.

## Mengunci versi

Rilis baru bisa mengubah output, jadi sebutkan versi yang sudah Anda uji:

- **npx**: `npx --yes repomix@1.20.0`
- **Proyek Node.js**: `npm install --save-dev --save-exact repomix@1.20.0`, lalu `npx repomix`
- **Docker**: `ghcr.io/yamadashy/repomix:1.20.0`, dipakai seperti di [Instalasi](/id/guide/installation#menggunakan-docker) tetapi tanpa `-it`, yang memerlukan terminal

## Melewati prompt interaktif

Di terminal, `npx` [bertanya sebelum mengunduh paket](https://docs.npmjs.com/cli/v11/commands/npx). `--yes` melewati pertanyaan itu.

Saat mengemas direktori, Repomix tidak menanyakan apa pun, kecuali dalam kasus berikut:

- `--init` selalu bertanya. Jalankan sekali di komputer Anda, lalu commit file konfigurasinya.
- `--skill-generate` menanyakan lokasi penyimpanan skill. [Tentukan `--skill-output`](/id/guide/agent-skills-generation#penggunaan-non-interaktif). Jika direktori itu sudah ada, perintah akan gagal kecuali Anda menambahkan `--force`, yang menghapus direktori tersebut terlebih dahulu.
- `--remote-trust-config` bisa meminta Anda mengonfirmasi konfigurasi. Lihat [kapan prompt dilewati](/id/guide/security#kapan-prompt-dilewati).
- Jika masih ada file dari Repopack, nama lama Repomix, Repomix menanyakan apakah file itu perlu dimigrasikan. Lakukan sekali di terminal.

## GitLab CI

Job ini mengemas repositori dan menyimpan hasilnya sebagai artifact yang kedaluwarsa setelah satu minggu. Tambahkan ke `.gitlab-ci.yml`:

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml
  artifacts:
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

Perintah ini tidak memakai `--quiet` agar ringkasannya tetap ada di log job. Format dan nama file disebutkan karena file konfigurasi di repositori juga berlaku dan bisa menetapkan nilai lain.

Repomix tidak menyertakan file yang menurut [pemeriksaan keamanan](/id/guide/security) berisi secret, tetapi tinjau output sebelum membagikan artifact.

Secara default, GitLab menyimpan artifact dari pipeline terbaru di setiap branch meskipun sudah kedaluwarsa. Halaman [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/) di dokumentasi GitLab menjelaskan hal ini dan pengaturan lainnya.

## Gagalkan jika output terlalu besar

Dengan `--token-budget`, perintah akan gagal jika output berisi lebih banyak token daripada yang Anda izinkan. Untuk memeriksa ukurannya tanpa menyimpan file, buang stdout:

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

Cara ini bekerja di job CI mana pun yang memakai shell Unix. Sebagai baris terakhir hook `pre-push` Git, perintah ini menghentikan push. Untuk pemeriksaan ini, jangan atur `output.splitOutput` di file konfigurasi karena Anda tidak bisa membagi output menjadi beberapa file saat menggunakan `--stdout`.

Untuk memeriksa ukuran di job GitLab di atas, tambahkan opsi itu di sana. Secara default GitLab hanya mengunggah artifact dari job yang berhasil, jadi tambahkan juga `when: always` jika Anda ingin melihat output yang terlalu besar:

```yaml
pack-repository:
  image: node:24
  script:
    - npx --yes repomix@1.20.0 --style xml -o repomix-output.xml --token-budget 100000
  artifacts:
    when: always
    paths:
      - repomix-output*.xml
    expire_in: 1 week
```

Token dihitung dengan `o200k_base` kecuali Anda [memilih encoding lain](/id/guide/command-line-options#opsi-jumlah-token). Untuk memperkecil output, lihat [FAQ](/id/guide/faq#mengurangi-penggunaan-token).

## Sumber Daya Terkait

- [Opsi Baris Perintah](/id/guide/command-line-options) - Semua opsi di satu tempat
- [Konfigurasi](/id/guide/configuration) - Simpan opsi dalam file yang dipakai bersama oleh komputer Anda dan CI
- [GitHub Actions](/id/guide/github-actions) - Action Repomix untuk GitHub
