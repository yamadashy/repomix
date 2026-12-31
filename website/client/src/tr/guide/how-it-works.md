---
title: "Repomix Nasıl Çalışır?"
description: "Komuttan çıktı dosyasına kadar Repomix kodunuzla ne yapar: dosya seçimi, gizli bilgi kontrolü, sıkıştırma, token sayımı ve çıktıyı bölme."
---

# Repomix Nasıl Çalışır?

Repomix projenizdeki metin dosyalarını bulur, çıktıda olmaması gerekenleri ayıklar, isterseniz kalanları kısaltır ve hepsini tek bir dosyaya yazar. İçeriğin kopyaları üzerinde çalıştığı için paketlediğiniz dosyalar değişmez.

Yerel bir klasörü paketlediğinizde bunların tamamı kendi bilgisayarınızda gerçekleşir. Repomix'in kendisi kodunuzu hiçbir yere göndermez ve bir AI modeli çağırmaz.

## Adımlar

1. **[Ayarları yükleme](#load-settings)**: varsayılan değerler, yapılandırma dosyanız ve komut satırı.
2. **[Dosyaları bulma](#find-files)** ve yok sayma kurallarını uygulama.
3. **[Dosyaları okuma](#read-files)**: ikili ve çok büyük dosyaların içeriği dışarıda bırakılır.
4. **[Gizli bilgileri kontrol etme](#check-secrets)**: gizli bilgi bulunan dosyaların içeriği dışarıda bırakılır.
5. **[İçeriği işleme](#process-contents)**: örneğin yorumları kaldırma veya kodu sıkıştırma.
6. **[Çıktıyı yazma](#write-output)**: tek dosya olarak ya da bölünmesini isterseniz birden fazla dosya olarak.
7. **[Token'ları sayma](#count-tokens)** ve özeti gösterme.

Bazı adımlar iç içe geçer. Örneğin token sayımı, çıktı yazılırken başlar; toplam ise yazma bittikten sonra belli olur.

## Örnek

Bu küçük projede her durum için bir dosya var:

```text
shop/
├── .gitignore            "debug.log" satırını içerir
├── README.md
├── debug.log
├── assets/logo.png
├── config/deploy.pem     özel anahtar içerir
├── node_modules/
└── src/
    ├── cart.ts
    └── item.ts
```

`src/cart.ts` şöyle:

```typescript
import { Item } from './item';

// Fiyatlar sent cinsinden
export function total(items: Item[]): number {
  let sum = 0;
  for (const item of items) {
    sum += item.price * item.quantity;
  }
  return sum;
}
```

Repomix'i `shop` klasöründe, kodu kısaltan iki seçenekle çalıştırın:

```bash
repomix --remove-comments --compress
```

Baştaki özet dışında `repomix-output.xml` şöyle görünür:

```xml
<directory_structure>
assets/
  logo.png
config/
  deploy.pem
src/
  cart.ts
  item.ts
.gitignore
README.md
</directory_structure>

<files>
This section contains the contents of the repository's files.

<file path="src/cart.ts">
import { Item } from './item';
⋮----
export function total(items: Item[]): number
</file>

<file path="src/item.ts">
export interface Item {
  name: string;
  price: number;
  quantity: number;
}
</file>

<file path=".gitignore">
debug.log
</file>

<file path="README.md">
# Shop

A small cart example.
</file>

</files>
```

| Dosya | Ne oldu? | Adım |
|---|---|---|
| `node_modules/`, `debug.log` | Yok sayıldı, bu yüzden hiçbir yerde görünmez | 2 |
| `assets/logo.png` | İkili dosya, bu yüzden yalnızca yolu listelenir | 3 |
| `config/deploy.pem` | Özel anahtar içerdiği için içeriği dışarıda bırakıldı | 4 |
| `src/cart.ts` | Yorum ve fonksiyon gövdesi çıkarıldı | 5 |
| `src/item.ts` | Değişmedi, çünkü sıkıştırma tipleri korur | 5 |

Bu iki seçenek olmasaydı `src/cart.ts` eksiksiz görünürdü.

## Her Adımın Ayrıntıları

### 1. Ayarları yükleme {#load-settings}

Repomix varsayılan değerlerden başlar, ardından yapılandırma dosyanızı, sonra da komut satırı seçeneklerini uygular. Geçerli dizindeki yapılandırma dosyasını, yoksa genel yapılandırma dosyanızı kullanır. Aynı ayar için komut satırında verilen değer, yapılandırma dosyasındaki değerin yerine geçer. `--include` ve `--ignore` kalıpları, yapılandırma dosyasındakilere eklenir.

Bkz. [Yapılandırma](/tr/guide/configuration) ve [Komut Satırı Seçenekleri](/tr/guide/command-line-options).

### 2. Dosyaları bulma {#find-files}

Repomix klasörü tarar. `--include` ile veya yapılandırma dosyasında dahil etme kalıpları belirlerseniz yalnızca bunlardan en az biriyle eşleşen dosyaları alır. Ardından şunlarla eşleşen her şeyi ayıklar:

- `node_modules` ve kilit dosyaları gibi öğeleri içeren yerleşik liste
- `.gitignore`, `.ignore` ve `.repomixignore`
- kendi yok sayma kalıplarınız

Yok sayma kuralları, dahil etme kalıplarıyla eşleşen dosyalar için de geçerlidir. Bir dosyanın paketlenmesi için Git'e commit edilmiş olması gerekmez. Repomix kendi çıktı dosyasını da dışarıda bırakır. `--include-diffs` ile diff'ler, hariç tutulan dosyalardaki değişiklikleri yine de gösterebilir.

Bkz. [Dahil Etme Kalıpları](/tr/guide/configuration#dahil-etme-kalıpları) ve [Yok Sayma Kalıpları](/tr/guide/configuration#yoksayma-kalıpları).

### 3. Dosyaları okuma {#read-files}

Repomix şu dosyaların içeriğini dışarıda bırakır:

- resimler ve arşivler gibi ikili dosyalar
- 50 MB'tan büyük dosyalar (bu sınırı `input.maxFileSize` ile değiştirebilirsiniz)
- metin olarak çözümlenemeyen dosyalar

Yerel bir klasörde bu dosyaların yolları dizin yapısında kalır.

Yapılandırma dosyanızda [dosya işlemcileri](/tr/guide/configuration#dosya-islemcileri) tanımlıysa eşleşen dosyalar bu noktada, gizli bilgi kontrolünden önce, kendi komutlarınızla dönüştürülür. `--include-diffs` veya `--include-logs` kullandığınızda Repomix değişiklikleri veya commit geçmişini de Git'ten okur.

Bkz. [İkili Dosya İşleme](/tr/guide/configuration#ikili-dosya-isleme).

### 4. Gizli bilgileri kontrol etme {#check-secrets}

Repomix; API anahtarları, erişim token'ları ve özel anahtarlar gibi gizli bilgileri bulmak için [Secretlint](https://github.com/secretlint/secretlint) kullanır. Bir tane bulursa o dosyanın içeriğini dışarıda bırakır ve dosyanın adını terminalde gösterir. Git diff'leri ve log'ları için yalnızca uyarı gösterir ve bunları çıktıda tutar.

Kontrol varsayılan olarak açıktır. Yine de çıktıyı paylaşmadan önce gözden geçirin.

Bkz. [Güvenlik](/tr/guide/security).

### 5. İçeriği işleme {#process-contents}

Repomix varsayılan olarak her dosyanın metnini korur, yalnızca başındaki ve sonundaki boşlukları kırpar. Aşağıdaki seçenekler dosya içeriğinde ek değişiklikler yapar ve şu sırayla uygulanır:

1. `--remove-comments`, desteklenen dillerdeki [yorumları kaldırır](/tr/guide/comment-removal).
2. `--compress`, kodu Tree-sitter ile ayrıştırır, yapıyı korur ve fonksiyon gövdelerinin çoğunu çıkarır. Kodunuzun token sayısını %70'e varan oranda azaltabilir. Desteklenmeyen dillerdeki dosyalar sıkıştırılmaz. Bkz. [Kod Sıkıştırma](/tr/guide/code-compress).
3. `--truncate-base64`, uzun Base64 verilerini kısaltır.
4. `--remove-empty-lines`, boş satırları kaldırır.
5. `--output-show-line-numbers`, satır numaraları ekler; sıkıştırmayı seçtiğiniz dosyalara eklemez.

Yalnızca bazı klasörleri sıkıştırmak veya bir klasörü içeriği olmadan listelemek için [dosya bazında dahil etme düzeylerini](/tr/guide/configuration#dosya-bazında-dahil-etme-duzeyleri) kullanın.

### 6. Çıktıyı yazma {#write-output}

Çıktıda kısa bir özet, dizin yapısı ve ardından her dosyanın içeriği kendi yolunun altında yer alır. İstediyseniz Git diff'leri ve log'ları dosyalardan sonra gelir. Git geçmişi varsa en sık değişen dosyalar en sona yerleştirilir.

Varsayılan olarak çıktı, `repomix-output.xml` dosyasına XML biçiminde yazılır. Başka bir [çıktı formatı](/tr/guide/output) seçebilir, `--stdout` ile terminale yazdırabilir veya `--copy` ile sonucu ayrıca panoya kopyalayabilirsiniz.

`--split-output 1mb` ile Repomix, her biri bu boyutu aşmayan numaralı dosyalar yazar. Klasörleri mümkün olduğunca bir arada tutar ve bir dosyayı asla ikiye bölmez. Tek bir dosya bile bir parçaya sığmayacak kadar büyükse Repomix hata vererek durur. Her parçanın kendi özeti vardır ve yalnızca o parçadaki dosyalar listelenir. Bkz. [Çıktıyı Birden Fazla Dosyaya Bölme](/tr/guide/usage#cıktıyı-birden-fazla-dosyaya-bolme).

### 7. Token'ları sayma {#count-tokens}

Repomix token'ları bilgisayarınızda, varsayılan olarak OpenAI'nin `o200k_base` kodlamasıyla sayar. Claude veya Gemini gibi diğer modeller için bu sayı bir tahmindir. Toplam, özet ve dizin yapısı dahil çıktının tamamını kapsar.

`--token-budget`, çıktı yazıldıktan sonra kontrol edilir. Toplam sınırı aşarsa komut hatayla sonlanır, ancak çıktı dosyası yerinde kalır.

Bkz. [Token Sayısı Optimizasyonu](/tr/guide/usage#token-sayısı-optimizasyonu) ve [dosya çok büyük olduğunda ne yapmalı](/tr/guide/faq#uretilen-dosya-cok-buyuk-ne-yapmalıyım).

## Uzak Depoda Neler Farklı?

`--remote` ile Repomix önce depoyu bilgisayarınızdaki geçici bir klasöre indirir, sonra aynı adımları orada çalıştırır. Farklar şunlardır:

- **Ağ**: Repomix mümkünse GitHub'dan bir arşiv indirir, değilse depoyu Git ile klonlar. Sonraki adımlar bilgisayarınızda çalışır.
- **Ayarlar**: Deponun kendi `repomix.config.*` dosyası, siz [ona güvenmeyi seçmedikçe](/tr/guide/security#remote-repository-config-trust) yüklenmez. Komut satırı seçenekleri geçerli olmaya devam eder; genel yapılandırmanız ise yalnızca deponun yapılandırması yüklenmediğinde kullanılır.
- **Dosya işlemcileri**: [Dosya işlemcileri](/tr/guide/configuration#dosya-islemcileri), genel yapılandırmanızda tanımlı olsalar bile yalnızca deponun yapılandırmasına güvendiğinizde çalışır.
- **Git bilgileri**: Diff'ler, log'lar ve değişiklik sıklığına göre sıralama kullanılamaz.
- **İkili dosyalar**: GitHub arşivinde `.png` gibi ikili uzantılı dosyalar dizin yapısında da yer almaz.
- **Çıktı**: Sonuç geçerli dizininize kaydedilir ve geçici klasör silinir.

Bkz. [GitHub Deposunu Tek Bir Metin Dosyasına Dönüştürme](/tr/guide/remote-repository-processing).

[repomix.com](https://repomix.com/tr/) farklıdır: Paketleme orada bir sunucuda yapılır. Dosyalarınızın nasıl işlendiğini [Gizlilik Politikası](/tr/guide/privacy) sayfasında bulabilirsiniz.

## İlgili Kaynaklar

- [Temel Kullanım](/tr/guide/usage) - Sık yapılan işler için komutlar
- [SSS ve sorun giderme](/tr/guide/faq) - Dosyalar neden eksik ve çıktı nasıl küçültülür
- [Repomix'i Kütüphane Olarak Kullanma](/tr/guide/development/using-repomix-as-a-library) - Repomix'i kendi kodunuzdan çalıştırma
