---
title: "Kod Sıkıştırma: AI'ye Gönderilen Token'ları Azaltın"
description: "AI'ye gönderdiğiniz kodun token sayısını %70'e varan oranda azaltın. Repomix kod sıkıştırması import'lar, imzalar ve tipler gibi yapıyı korur, fonksiyon gövdelerinin çoğunu atlar."
---

# Kod Sıkıştırma

Kod sıkıştırma, kodunuzun yapısını koruyup gerçekleme kodunun büyük bölümünü atlayarak AI'ye gönderdiğiniz token sayısını azaltır. Bir modelin kod tabanının nasıl düzenlendiğini görmesi gerektiğinde, ancak her satıra ihtiyaç duymadığında kullanın. Hata bulmak veya bir fonksiyonu yeniden yazmak gibi, modelin mantığı okuması gereken işler için uygun değildir.

> [!NOTE]
> Bu, kullanıcı geri bildirimleri ve gerçek dünya kullanımına göre aktif olarak geliştireceğimiz deneysel bir özelliktir.

## Temel Kullanım

`--compress` bayrağını kullanarak kod sıkıştırmayı etkinleştirin:

```bash
repomix --compress
```

Uzak depolarla da kullanabilirsiniz:

```bash
repomix --remote user/repo --compress
```

## Nasıl Çalışır

Repomix her dosyayı Tree-sitter ile ayrıştırır, bildirimleri korur ve fonksiyonların içindeki kodun büyük bölümünü çıkarır.

Korunanlar:
- Import ifadeleri
- Fonksiyon ve metot imzaları
- Alanlarıyla birlikte sınıflar, arayüzler ve türler
- Sabitler ve enum değerleri
- Diziler ve nesneler gibi uzun değerlerin ilk satırı
- Fonksiyonların içindekilerin çoğu dahil olmak üzere yorumlar

Çıkarılanlar:
- Fonksiyon ve metot gövdeleri
- Döngüler ve koşullar
- Yerel değişkenlerin çoğu
- Uzun değerlerin kalan satırları

`⋮----`, korunan kod parçalarını birbirinden ayırır.

### Diller Arasındaki Farklar

Yukarıdaki listeler olağan sonucu açıklar. Örneğin tek satırda yazılmış bir fonksiyon bütünüyle korunabilir.

- **JavaScript ve TypeScript**: Üst düzey sabitler yalnızca dışa aktarılıyorsa korunur. Adlandırılmış fonksiyon bildirimleri ve ok fonksiyonları her durumda korunur.
- **Python**: Yerel değişkenlere yapılan atamaların çoğu da korunur, ancak yalnızca ilk satırları.
- **Go ve Elixir**: Paket değişkenlerinin ve modül özniteliklerinin uzun değerleri genellikle eksiksiz korunur.
- **Kotlin**: Sabitler ve özellikler, değerleri olmadan korunur.
- **Lua**: Sayılar ve dizeler gibi basit yerel sabitler atlanır.
- **CSS**: Seçiciler korunur. Kendi satırında yazılan bildirimler çıkarılır.

### Örnek

Orijinal TypeScript kodu:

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

Sıkıştırma sonrası:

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

## Token Tasarrufu

Sıkıştırma, dile ve kod stiline bağlı olarak kodunuzun token sayısını %70'e varan oranda azaltabilir. Bu kesin bir sınır değil, kabaca bir göstergedir ve bütün olarak paketlenen depoların çoğu daha az tasarruf sağlar.

On açık kaynaklı depoyu `--compress` ile ve `--compress` olmadan bütün olarak paketledik; dokuzu %35 ila %65 tasarruf sağladı. Onuncu depo olan LocalSend'de tasarruf %23 oldu, çünkü Dart kodunun büyük bölümü otomatik oluşturulan çeviri dosyalarından oluşuyor.

Test dosyaları çoğu zaman diğer kodlardan daha fazla küçülür. Desteklenmeyen dillerdeki dosyalar küçülmez. Kendi projenizdeki sonucu görmek için toplam token sayısını `--compress` ile ve `--compress` olmadan karşılaştırın.

## Desteklenen Diller

C, C++, C#, CSS, Dart, Elixir, Go, Java, JavaScript, Kotlin, Lua, PHP, Python, Ruby, Rust, Solidity, Swift, TSX, TypeScript, Vue

Repomix dili dosya uzantısına göre belirler.

Repomix, Vue dosyalarındaki `script`, `style` ve `template` bloklarını ayrı ayrı işler. Diğer dillerde yazılmış dosyaların tamamı çıktıya dahil edilir.

## Yapılandırma

Sıkıştırmayı yapılandırma dosyasında etkinleştirebilirsiniz:

```json
{
  "output": {
    "compress": true
  }
}
```

[GitHub Actions için Repomix action'ı](/tr/guide/github-actions) kodu varsayılan olarak sıkıştırır. Sıkıştırmayı kapatmak için `compress: false` ayarlayın ve yapılandırma dosyanızdaki `output.compress` ile `output.patterns` ayarlarının onu yeniden açmadığından emin olun.

## Kullanım Senaryoları

Kod sıkıştırma özellikle şu durumlarda işe yarar:
- Kod yapısı ve mimarisini analiz ederken
- LLM işleme için token sayısını azaltırken
- Üst düzey dokümantasyon oluştururken
- Kod kalıplarını ve imzaları anlamaya çalışırken
- API ve arayüz tasarımlarını paylaşırken

## İlgili Seçenekler

Sıkıştırmayı diğer seçeneklerle birleştirebilirsiniz:
- `--remove-comments`: Kod yorumlarını kaldırır (bkz. [Yorum Kaldırma](/tr/guide/comment-removal))
- `--remove-empty-lines`: Boş satırları kaldırır
- `--output-show-line-numbers`: Çıktıya satır numaraları ekler

## İlgili Kaynaklar

- [Yorum Kaldırma](/tr/guide/comment-removal) - Token sayısını daha da azaltmak için yorumları kaldırın
- [Yapılandırma](/tr/guide/configuration) - Yapılandırma dosyanızda `output.compress` ayarlayın
- [Komut Satırı Seçenekleri](/tr/guide/command-line-options) - Tam CLI referansı
