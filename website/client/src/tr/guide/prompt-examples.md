---
title: "Tüm Kod Tabanı İçin Kod İnceleme Prompt Örnekleri"
description: "Kod tabanının tamamında kullanabileceğiniz kod inceleme prompt'larını kopyalayın: genel inceleme, commit edilmemiş değişiklikler, güvenlik, performans ve mimari. Dokümantasyon ve testler için prompt'lar da var."
---

# Tüm Kod Tabanı İçin Kod İnceleme Prompt Örnekleri

Bu prompt'lar, bir deponun tamamını ChatGPT, Claude veya Gemini gibi bir yapay zeka sohbetinde incelemek içindir. Dokümantasyon, bağımlılıklar ve testler için de birkaç prompt var. Kodunuzu tek bir dosyada paketleyin, dosyayı yeni bir sohbete ekleyin ve bu sayfadaki prompt'lardan birini yapıştırın:

```bash
npx repomix@latest
```

Bu komut `repomix-output.xml` dosyasını oluşturur. Dosyada dizin yapısı ve her dosya yolunun altında o dosyanın içeriği yer alır. Aşağıdaki bir prompt'un kendi komutu varsa onun yerine o komutu kullanın. İnceleme prompt'ları her bulgu için dosya yolu ve koddan alıntı ister. Böylece her birini kendi kodunuzla karşılaştırıp kontrol edebilirsiniz. Daha önce paketlenmiş bir dosya eklemediyseniz [Kod tabanınızı ChatGPT, Claude veya Gemini'ye verin](/tr/guide/#give-your-codebase-to-an-ai) bölümüne bakın.

## Kod İncelemesi

### Genel Kod İncelemesi

Aklınızda belirli bir sorun yoksa buradan başlayın. Yanıtın satırları tam olarak gösterebilmesi için `--output-show-line-numbers` ekleyin:

```bash
npx repomix@latest --output-show-line-numbers
```

```text
Ekteki dosya, tek bir dosyada paketlenmiş depomu içeriyor. Kısa bir özetin ardından dizin yapısı ve her dosya yolunun altında o dosyanın içeriği geliyor.

Kodu, gerçek kullanımda önemli olacak sorunlar açısından incele: bug'lar, ele alınmayan hatalar, uç durumlar, yarış durumları (race condition) ve kendi tipleriyle, yorumlarıyla veya testleriyle çelişen kod.

Projenin ne yaptığını ve nasıl düzenlendiğini anlatan iki üç cümleyle başla.
Ardından bulgularını en ciddisinden başlayarak listele. Her biri için şunları ver:
- Önem derecesi: yüksek, orta veya düşük
- Dosya yolu ve satır numarası
- İlgili kod, bire bir alıntılanmış olarak
- Neyin yanlış gittiği ve buna yol açan girdi veya durum
- Sorunu giderecek en küçük değişiklik

Bir bulguyu yazmadan önce, o kodu çağıran kodu ve onun çağırdığı kodu kontrol et. Başka bir dosya bu durumu zaten ele alıyorsa bulguyu listeye ekleme.
Biçimlendirme, adlandırma ve kişisel stil konularını atla.
Ciddi bir şey bulamazsan listeyi doldurmak yerine bunu söyle.

Sonuna "Belirlenemeyenler" başlıklı bir bölüm ekle: dosyada bulunmayan koda, ayarlara veya çalışma zamanı davranışına bağlı olan her şey.
```

### Commit Edilmemiş Değişikliklerin İncelemesi

Bunu commit etmeden önce kullanın. Model, değişikliklerinizi deponun geri kalanıyla birlikte gördüğü için güncellemeyi unuttuğunuz kodu da arayabilir:

```bash
npx repomix@latest --include-diffs
```

`--include-diffs`, stage edilmemiş ve stage edilmiş değişikliklerinizi iki ayrı diff olarak ekler. Daha önce yaptığınız commit'ler bunlara dahil değildir. Yeni bir dosya da onun için `git add` çalıştırana kadar diff'lerde görünmez.

```text
Ekteki dosya, tek bir dosyada paketlenmiş depomu içeriyor. <git_diffs> bölümünde commit edilmemiş değişikliklerim var: <git_diff_work_tree> stage edilmemiş, <git_diff_staged> stage edilmiş olanlar. Dosya içerikleri, kodun bu değişikliklerden sonraki halini gösteriyor.

Yalnızca bu değişiklikleri incele. Etkilerini değerlendirmek için deponun geri kalanını kullan.

1. Değişikliklerin ne yaptığını birkaç cümleyle anlat.
2. Yol açtıkları sorunları en ciddisinden başlayarak listele. Her biri için önem derecesini (yüksek, orta veya düşük), dosya yolunu ve neyin ne zaman bozulduğunu belirt. Değişen satırı diff'ten aynen alıntıla ve bir düzeltme öner.
3. Bu değişikliklerden etkilendiği halde güncellenmemiş yerleri listele: değişen kodu çağıran kodlar, tipler, testler, ayarlar ve dokümanlar. Dosya yolunu ver ve artık güncel olmayan satırı alıntıla.

Önceden de var olan bir sorun fark edersen onu ayrı bir listeye koy.
Bir değişiklik doğru görünüyorsa onunla ilgili bir sorun uydurma.

Sonuna "Belirlenemeyenler" başlıklı bir bölüm ekle: yanıtlamak için kodu çalıştırman veya dosyanın dışındaki bir şeyi görmen gereken her şey.
```

Commit edilmemiş değişiklikler yerine bir dalı veya birkaç dosyayı incelemek için [Yalnızca Değişikliklerinizi Paketleme](/tr/guide/usage#yalnızca-degisikliklerinizi-paketleme) bölümüne bakın.

### Güvenlik İncelemesi

Model, verileri fonksiyon gövdelerinin içinde de izlemek zorunda olduğundan kodun tamamını `--compress` kullanmadan paketleyin. Depo büyükse her seferinde tek bir alanı inceleyin ve bağlam için dizin ağacının tamamını koruyun:

```bash
npx repomix@latest --include "src/auth/**,src/api/**" --include-full-directory-structure
```

`src/auth` ve `src/api` yalnızca örnektir. Bunların yerine kendi deponuzdaki yolları yazın.

```text
Ekteki dosya, depomdaki kodu tek bir dosyada paketlenmiş olarak içeriyor. Bu kodun güvenlik incelemesini yap.

Önce güvenilmeyen verilerin sisteme girdiği noktaları listele: HTTP istekleri, komut satırı argümanları, yüklenen dosyalar, ortam değişkenleri, diğer servislerden gelen mesajlar. Her biri için dosya yolunu ver.
Ardından bu verileri kullanıldıkları yere kadar izle ve şunları ara:
- SQL, shell komutları, HTML, dosya yolları veya URL'lere injection
- eksik veya tutarsız kimlik doğrulama ve yetki kontrolleri
- kodda, loglarda veya hata mesajlarında gizli bilgiler (secret)
- güvensiz deserialization, zayıf kriptografi ve güvensiz varsayılanlar

Her bulgu için şunları ver:
- Önem derecesi: yüksek, orta veya düşük; ayrıca bir saldırganın bundan yararlanmak için neye ihtiyaç duyduğu
- Girdiden kullanıma kadar izlenen yol, her adımda dosya yolu ve alıntılanmış kodla birlikte
- Bir düzeltme

Doğrulanmış sorunları şüphelerden ayrı tut. İzlenen yolun bir kısmı dosyada yoksa bulguyu şüphe olarak değerlendir ve neyin eksik olduğunu söyle.
Bağımlılıklardaki bilinen güvenlik açıklarını ezberden bildirme.

Sonuna "Belirlenemeyenler" başlıklı bir bölüm ekle. İhtiyaç duyduğun ama içeriği burada bulunmayan dosyaları da bu bölüme yaz.
```

Repomix, [gizli bilgi (secret) tespit ettiği](/tr/guide/security) dosyaların içeriğini dışarıda bırakır. Bu yüzden temiz bir sonuç, deponuzda hiç gizli bilgi olmadığı anlamına gelmez.

### Performans İncelemesi

Bir model, kodu okuyarak hiçbir şey ölçemez. Bu prompt'u neyi profile edeceğinize karar vermek için kullanın. Testlere ve dokümanlara bunun için nadiren ihtiyaç olur:

```bash
npx repomix@latest --ignore "**/*.test.*,docs/**"
```

```text
Ekteki dosya, tek bir dosyada paketlenmiş depomu içeriyor. Veri büyüdükçe yavaşlaması veya çok fazla bellek kullanması muhtemel kodu bul.

Döngülerin içinde tekrarlanan işleri, tek tek gönderilen sorguları veya istekleri, bütünüyle belleğe yüklenen dosyaları veya tabloları, sık çalışan kod yollarındaki (hot path) bloklayan çağrıları ve hiç küçülmeyen önbellekleri ara.

Her bulgu için şunları ver:
- Olası etki: yüksek, orta veya düşük; ayrıca girdi büyüdükçe maliyetin nasıl arttığı
- Dosya yolu ve bire bir alıntılanmış kod
- Giriş noktasından bu koda nasıl ulaşıldığı
- Bir değişiklik önerisi ve bunun karmaşıklık açısından maliyeti
- Herhangi bir şeyi değiştirmeden önce sorunu doğrulamak için neyin ölçülmesi gerektiği

Kodu çalıştırmadığın için süre veya hızlanma değeri verme.
Mikro optimizasyonları atla.

Sonuna "Belirlenemeyenler" başlıklı bir bölüm ekle: örneğin dosyada bulunmayan veri boyutları, trafik veya veritabanı indeksleri.
```

### Mimari İnceleme

Burada yapı, fonksiyon gövdelerinden daha önemlidir. [`--compress`](/tr/guide/code-compress) ağırlıklı olarak import'ları, imzaları ve tipleri korur ve token sayısını %70'e varan oranda azaltabilir. `--include-logs`, son 50 commit'i her birinin değiştirdiği dosyalarla birlikte ekler:

```bash
npx repomix@latest --compress --include-logs
```

```text
Ekteki dosya, depomun yapısını içeriyor. Fonksiyon gövdelerinin çoğu çıkarıldı. <git_logs> bölümünde son commit'ler ve her birinin değiştirdiği dosyalar listeleniyor.

1. Ana modülleri, her birinin hangi işlerden sorumlu olduğunu ve hangisinin hangisine bağımlı olduğunu açıkla. Bunu dizin yapısına ve import'lara dayandır.
2. Yapısal sorunları bul: döngüsel bağımlılıklar, birbiriyle ilgisiz birden fazla sorumluluğu olan modüller, atlanan katmanlar ve birden fazla yerde tanımlanan aynı kavram.
3. Commit'lerden yararlanarak farklı modüllerde olup sık sık birlikte değişen dosyaları bul.

Her sorun için önem derecesini (yüksek, orta veya düşük), dosya yollarını ve sorunun hangi değişiklikleri zorlaştırdığını belirt. Sorunu gösteren import'ları veya imzaları alıntıla. Birlikte değişen dosyalar için bunların yerine ilgili commit'leri belirt.
Her biri için baştan yazmayı değil, işe yarayacak en küçük adımı öner. İyi çalışan ve olduğu gibi kalması gereken yerleri de belirt.

Fonksiyonların içindeki mantığın büyük bölümü çıkarıldığı için bu mantık hakkında yargıda bulunma.
Sonuna, tam halini göndermem gereken dosyaları belirten "Belirlenemeyenler" başlıklı bir bölüm ekle.
```

## Dokümantasyon Üretimi

### API Dokümantasyonu

```text
Ekteki dosya, tek bir dosyada paketlenmiş depomu içeriyor. Projenin dışarıya sunduğu API için referans dokümantasyonu yaz: HTTP endpoint'leri, dışa aktarılan fonksiyonlar veya CLI komutlarından hangileri varsa.

Her öğe için tanımlandığı dosyanın yolunu, parametrelerini ve tiplerini, ne döndürdüğünü, üretebileceği hataları ve kısa bir örnek ver. Test varsa örnekleri testlerden al.

Yalnızca kodun gösterdiğini belgele. Bir davranış net değilse tahmin etmek yerine "Net değil" yaz ve kodu alıntıla.
Mevcut dokümanlar kodla çelişiyorsa farkları en sonda listele.
```

### Geliştirici Rehberi

```text
Ekteki dosya, tek bir dosyada paketlenmiş depomu içeriyor. Projeye bugün katılan bir geliştirici için rehber yaz.

Şunları ele al:
1. Kurulum ile projeyi derleme, test etme ve çalıştırma komutları; bunları script'lerden, yapılandırmadan ve CI dosyalarından al
2. Ana dizinlerin ne işe yaradığı
3. Tipik bir isteğin veya komutun kodda izlediği yol, adım adım ve dosya yollarıyla
4. Kodun uyduğu kurallar, her biri için bir örnek dosyayla
5. Sık yapılan üç tür değişikliğin nerede yapılacağı

Her komut için kaynak dosyayı belirt. Adım uydurma. Depoda eksik olanları ekibe sorulacak sorular olarak listele.
```

## Analiz ve İyileştirme

### Bağımlılık Analizi

Paketlenmiş dosya, hangi sürümlerin güncel olduğunu veya hangi güvenlik bildirimlerinin sizi ilgilendirdiğini göstermez. Bunun için `npm outdated` ve `npm audit` komutlarını ya da kullandığınız dildeki karşılıklarını kullanın. Modelin görebildiği şey, kodunuzun her bağımlılığı nasıl kullandığıdır:

```bash
npx repomix@latest --include "**/package.json,**/src/**"
```

Bu komut, kodu `src` içinde olan bir Node.js projesine uygundur. Diğer projelerde kalıpları kendi manifest dosyalarınıza ve kaynak klasörlerinize göre değiştirin.

```text
Ekteki dosya, paket manifest dosyalarımı ve kaynak kodumu içeriyor. Tanımlı bağımlılıkları, kodun bunları nasıl kullandığıyla karşılaştır.

Şunları listele:
- tanımlanmış ama görebildiğin dosyalarda hiç import edilmeyen bağımlılıklar
- import edilen ama tanımlanmamış paketler
- başka bir paketle aynı işi yapan paketler
- yalnızca bir iki yerde kullanılan ve yerini birkaç satır kodun alabileceği paketler

Manifest dosyasının yolunu ver ve bağımlılık tanımını ya da dosya yollarıyla birlikte import'ları alıntıla. Bir paket bir script, yapılandırma dosyası veya eklenti tarafından da kullanılıyor olabilir. Bu yüzden "hiç import edilmiyor" bulgusunu kontrol edilmesi gereken bir nokta olarak işaretle, paketin güvenle kaldırılabileceği sonucuna varma.
Bir sürümün güncel olup olmadığı veya güvenlik açığı içerip içermediği hakkında yorum yapma.
```

### Eksik Testler {#test-kapsamı}

Kodu okumak size bir kapsam yüzdesi vermez. Bunun için bir test kapsamı (coverage) aracı kullanın. Bu prompt ise hiçbir testin kontrol etmediği davranışları bulmak içindir:

```text
Ekteki dosya, testleriyle birlikte depomu içeriyor. Hiçbir testin kontrol etmediği önemli davranışları bul.

1. Her test dosyasını, test ettiği kaynak dosyalarla eşleştir.
2. Test edilmemiş davranışları, bozulduğunda en çok zarar verecek olandan başlayarak listele: hata yönetimi, yetki kontrolleri, veri değişiklikleri ve uç durumlar. Her biri için kaynak dosyanın yolunu ver ve ilgili kod dalını veya fonksiyonu alıntıla.
3. Kod yanlış olsa bile geçmeye devam edecek testleri göster, örneğin yalnızca bir mock'u kontrol edenleri. Assertion'ı alıntıla.
4. Eksik testlerin en değerlilerinden en fazla üçünü, depoda zaten kullanılan test framework'ü ve stiliyle yaz.

Kapsam yüzdesi tahmin etme.
```

## Daha İyi Sonuçlar İçin İpuçları

- **Sizi neyin endişelendirdiğini söyleyin.** "Bu API'yi herkese açmak üzereyiz" veya "Ödeme kısmı geçen ay yeniden yazıldı" gibi bir satır ekleyin. İnceleme belirli bir amaca odaklandığında, sonuçlara göre harekete geçmek her şeyi kapsayan bir incelemeye göre daha kolaydır.
- **Alıntıları kontrol edin.** Alıntılanan satırı kodunuzda veya diff'te arayın. Orada yoksa bulguyu dikkate almayın.
- **Her sohbette tek bir inceleme türü isteyin.** Bir sonraki için yeni bir sohbet başlatın.
- **Prompt'unuzu yeniden kullanın.** Bir dosyaya kaydedin ve `--instruction-file-path` ile çıktıya ekleyin. Bkz. [Özel Talimatlar](/tr/guide/custom-instructions).
- **Dosya çok büyükse** yalnızca incelenmesini istediğiniz klasörleri paketleyin. Diğer seçenekler [Üretilen dosya çok büyük](/tr/guide/faq#uretilen-dosya-cok-buyuk-ne-yapmalıyım) bölümünde listelenir.

## Modele Özgü Notlar

Bu sayfadaki prompt'lar tüm modeller için aynıdır. Aşağıdaki bilgiler her sağlayıcının kendi dokümantasyonundan alınmıştır:

### Claude

Anthropic, uzun belgeleri sorunuzun üstüne koymanızı ve göreve başlamadan önce Claude'dan ilgili kısımları alıntılamasını istemenizi önerir. Bkz. [Long context prompting](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices#long-context-prompting).

### ChatGPT

ChatGPT `.xml` dosyalarını kabul eder, bu yüzden varsayılan çıktıyı olduğu gibi ekleyebilirsiniz. Bkz. [Uploading files to ChatGPT](https://help.openai.com/en/articles/8555545-file-uploads-faq).

### Gemini

Google da önce bağlamın tamamını vermenizi, talimatlarınızı veya sorunuzu ise en sona koymanızı önerir. Bkz. [Prompt design strategies](https://aistudio.google.com/docs/prompting-strategies).

## İlgili Kaynaklar

- [Çıktı Formatları](/tr/guide/output) - Her çıktı formatının ayrıntıları
- [Özel Talimatlar](/tr/guide/custom-instructions) - Çıktınıza bağlam ve yönergeler ekleyin
- [Kullanım Senaryoları](/tr/guide/use-cases) - AI destekli iş akışlarının gerçek dünya örnekleri
- [Kod Sıkıştırma](/tr/guide/code-compress) - Büyük kod tabanları için token sayısını azaltın
- [SSS ve sorun giderme](/tr/guide/faq) - Kurulum, gizlilik ve token kullanımı hakkında sık sorulan soruların yanıtları
