---
title: "Kompresi Kode: Kurangi Token yang Dikirim ke AI"
description: "Kurangi token kode yang Anda kirim ke AI hingga 70%. Kompresi kode Repomix mempertahankan struktur seperti import, signature, dan tipe, serta menghilangkan sebagian besar isi fungsi."
---

# Kompresi Kode


Kompresi kode mengurangi token yang Anda kirim ke AI dengan mempertahankan struktur kode dan menghilangkan sebagian besar implementasinya. Gunakan fitur ini ketika model perlu memahami susunan basis kode, tetapi tidak perlu melihat setiap baris. Fitur ini tidak cocok ketika model harus membaca logikanya, misalnya untuk menemukan bug atau menulis ulang fungsi.

> [!NOTE]  
> Ini adalah fitur eksperimental yang akan kami tingkatkan secara aktif berdasarkan umpan balik pengguna dan penggunaan dunia nyata

## Penggunaan Dasar

Aktifkan kompresi kode menggunakan flag `--compress`:

```bash
repomix --compress
```

Anda juga dapat menggunakannya dengan repositori jarak jauh:

```bash
repomix --remote user/repo --compress
```

## Cara Kerjanya

Repomix mengurai setiap file dengan Tree-sitter, mempertahankan deklarasi, dan menghilangkan sebagian besar kode di dalam fungsi.

Yang dipertahankan:
- Import
- Tanda tangan fungsi dan metode
- Kelas, antarmuka, dan tipe, beserta field-nya
- Konstanta dan nilai enum
- Baris pertama dari nilai yang lebih panjang, seperti array dan objek
- Komentar, termasuk sebagian besar komentar di dalam fungsi

Yang dihapus:
- Isi fungsi dan metode
- Perulangan dan kondisi
- Sebagian besar variabel lokal
- Baris selebihnya dari nilai yang lebih panjang

`⋮----` memisahkan bagian-bagian yang diekstrak.

### Perbedaan Antarbahasa

Daftar di atas menggambarkan hasil yang umum. Misalnya, fungsi yang ditulis dalam satu baris bisa dipertahankan secara utuh.

- **JavaScript dan TypeScript**: konstanta di tingkat teratas hanya dipertahankan jika diekspor. Deklarasi fungsi dan arrow function yang bernama tetap dipertahankan, baik diekspor maupun tidak.
- **Python**: sebagian besar penetapan nilai ke variabel lokal juga dipertahankan, tetapi hanya baris pertamanya.
- **Go dan Elixir**: nilai panjang pada variabel paket dan atribut modul biasanya dipertahankan secara utuh.
- **Kotlin**: konstanta dan properti dipertahankan tanpa nilainya.
- **Lua**: konstanta lokal sederhana, seperti angka dan string, dihilangkan.
- **CSS**: selektor dipertahankan. Deklarasi yang ditulis di baris tersendiri dihilangkan.

### Contoh

Kode TypeScript asli:

```typescript
import { ShoppingItem } from './shopping-item';

export const TAX_RATE = 0.1;

export const SHIPPING_FEES = {
  standard: 5,
  express: 15,
};

export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}

/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) => {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

Setelah kompresi:

```typescript
import { ShoppingItem } from './shopping-item';
⋮----
export const TAX_RATE = 0.1;
⋮----
export const SHIPPING_FEES = {
⋮----
export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}
⋮----
/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) =>
⋮----
// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

## Penghematan Token

Kompresi dapat mengurangi token kode Anda hingga 70%, tergantung bahasa dan gaya kodenya. Angka ini adalah perkiraan kasar, bukan batas pasti, dan kebanyakan repositori yang dikemas secara utuh menghemat lebih sedikit.

Kami mengemas sepuluh repositori open source secara utuh, dengan dan tanpa `--compress`, dan sembilan di antaranya menghemat 35 hingga 65%. Repositori kesepuluh, LocalSend, menghemat 23% karena sebagian besar kode Dart-nya adalah file terjemahan yang dibuat secara otomatis.

File pengujian sering menyusut lebih banyak daripada kode lainnya. File dalam bahasa yang tidak didukung tidak menyusut. Untuk melihat hasilnya pada proyek Anda, bandingkan total token dengan dan tanpa `--compress`.

## Bahasa yang Didukung

C, C++, C#, CSS, Dart, Elixir, Go, Java, JavaScript, Kotlin, Lua, PHP, Python, Ruby, Rust, Solidity, Swift, TSX, TypeScript, Vue

Repomix mengenali bahasa berdasarkan ekstensi file.

Dalam file Vue, Repomix memproses blok `script`, `style`, dan `template` secara terpisah. File dalam bahasa lain disertakan secara utuh.

## Konfigurasi

Anda dapat mengaktifkan kompresi dalam file konfigurasi Anda:

```json
{
  "output": {
    "compress": true
  }
}
```

[Action Repomix untuk GitHub Actions](/id/guide/github-actions) mengompresi kode secara default. Untuk menonaktifkan kompresi, atur `compress: false` dan pastikan `output.compress` dan `output.patterns` di file konfigurasi Anda tidak mengaktifkannya lagi.

## Kasus Penggunaan

Kompresi kode sangat berguna ketika:
- Menganalisis struktur dan arsitektur kode
- Mengurangi jumlah token untuk pemrosesan LLM
- Membuat dokumentasi tingkat tinggi
- Memahami pola dan tanda tangan kode
- Berbagi desain API dan antarmuka

## Opsi Terkait

Anda dapat menggabungkan kompresi dengan opsi lain:
- `--remove-comments`: Menghapus komentar kode (lihat [Penghapusan Komentar](/id/guide/comment-removal))
- `--remove-empty-lines`: Menghapus baris kosong
- `--output-show-line-numbers`: Menambahkan nomor baris ke output

## Sumber Daya Terkait

- [Penghapusan Komentar](/id/guide/comment-removal) - Hapus komentar untuk mengurangi jumlah token lebih lanjut
- [Konfigurasi](/id/guide/configuration) - Atur `output.compress` di file konfigurasi Anda
- [Opsi Baris Perintah](/id/guide/command-line-options) - Referensi CLI lengkap
