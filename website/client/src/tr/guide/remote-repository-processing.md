---
title: "GitHub Deposunu Tek Bir Metin Dosyasına Dönüştürme"
description: "GitHub deposunu ChatGPT, Claude veya Gemini’ye ekleyebileceğiniz tek bir dosyaya dönüştürün. repomix.com’a URL yapıştırın; özel depoda tek komut yeter."
---

# GitHub Deposunu Tek Bir Metin Dosyasına Dönüştürme

Repomix, bir GitHub deposundaki kodu ve diğer metin dosyalarını ChatGPT, Claude, Gemini veya başka bir yapay zeka aracına ekleyebileceğiniz tek bir dosyada toplar. Dosya kısa bir özet ve dizin ağacıyla başlar, ardından her dosyanın içeriği kendi yolunun altında yer alır.

Bu dosyayı elde etmenin iki yolu vardır:

- **Tarayıcıda**: [repomix.com](https://repomix.com/tr/) adresini açın, depo URL’sini yapıştırın, **Pack** düğmesine, ardından **Download** düğmesine tıklayın. Bu yöntem herkese açık depolarda çalışır.
- **Bilgisayarınızda**: şu komutu çalıştırın. Node.js gerektirir ve erişiminiz olan özel depolarda da çalışır. Yalnızca SSH erişiminiz varsa [SSH adresini](#ozel-depolar) kullanın.

  ```bash
  npx repomix@latest --remote owner/repo
  ```

  Sonuç, mevcut dizindeki `repomix-output.xml` dosyasıdır.

## Kurulum yapmadan repomix.com üzerinde

Giriş alanının yanındaki üç düğme neyi paketleyeceğinizi belirler:

| Girdi | Ne verilmeli | Sınır |
|---|---|---|
| Depo URL’si | `https://github.com/owner/repo` veya yalnızca `owner/repo` | Yalnızca herkese açık depolar |
| Klasör | Bilgisayarınızdaki bir klasör | Sıkıştırma sonrası 10 MB |
| ZIP dosyası | Bir `.zip` dosyası | 10 MB |

- **Dal veya etiket**: dal sayfasının adresini yapıştırın, örneğin `https://github.com/owner/repo/tree/develop`. Bir commit veya adında `/` bulunan bir dal ya da etiket için [komut satırını](#dal-ve-commit-secimi) kullanın.
- **Deponun bir bölümü**: **Include Patterns** alanına `src/**` gibi bir kalıp girin. URL’deki klasör yok sayılır ve deponun tamamı paketlenir.
- **Bir URL’yi paketledikten sonra**: **File Selection** sekmesini açın, ihtiyacınız olmayan dosyaların işaretini kaldırın ve **Re-pack Selected** düğmesine tıklayın.
- **Klasör boyutu**: tarayıcınız klasörü göndermeden önce sıkıştırır ve sınır sıkıştırılmış boyuta uygulanır. `node_modules` dahil klasördeki her şey hesaba katılır. Klasör çok büyükse daha küçük bir klasör seçin veya komut satırını kullanın.
- **Klasör ve ZIP içeriği**: en fazla 10.000 dosya ve klasör, sıkıştırma öncesi en fazla 100 MB.
- **Büyük depolar**: paketleme zaman aşımına uğrayabilir. **Include Patterns** ile kapsamı daraltın. Yine de zaman aşımına uğrarsa komut satırını kullanın.

Klasörler ve ZIP dosyaları Repomix sunucusuna yüklenir ve işlendikten sonra silinir. Kodun bilgisayarınızdan çıkmaması gerekiyorsa komut satırını kullanın. Bkz. [Gizlilik Politikası](/tr/guide/privacy).

repomix.com, [gizli bilgi (secret) kontrolünü](/tr/guide/security) klasörler ve ZIP dosyaları için çalıştırır, ancak depo URL’leri için çalıştırmaz, çünkü bu depolar zaten herkese açıktır.

### Bir depoyu doğrudan açan bağlantı

Adrese `?repo=` ekleyin. Sayfa açılır açılmaz paketlemeye başlar:

```text
https://repomix.com/tr/?repo=owner/repo
```

`&` ile seçenek ekleyebilirsiniz:

```text
https://repomix.com/tr/?repo=owner/repo&format=markdown&include=src/**
```

| Parametre | Değer |
|---|---|
| `repo` | `owner/repo` veya tam URL |
| `format` | `xml` (varsayılan), `markdown` veya `plain` |
| `include` | Dahil edilecek dosyalar, virgülle ayrılır |
| `ignore` | Dışarıda bırakılacak dosyalar, virgülle ayrılır |
| `compress` | Ağırlıklı olarak kod yapısını korumak için `true`, bkz. [Kod Sıkıştırma](/tr/guide/code-compress) |
| `removeComments` | Yorumları kaldırmak için `true` |

Diğer seçenekleri sayfada ayarlayın ve adresi tarayıcınızdan kopyalayın. Adres, siz düzenledikçe değişir. **File Selection** sekmesinde işaretini kaldırdığınız dosyalar adrese kaydedilmez.

## Tek komutla

```bash
# GitHub kısayol formatıyla
npx repomix@latest --remote owner/repo

# Tam URL kullanarak
npx repomix@latest --remote https://github.com/owner/repo
```

[Repomix’i kurduysanız](/tr/guide/installation), aşağıdaki örneklerde olduğu gibi `npx repomix@latest` yerine `repomix` yazın.

`owner/repo` kısayolunu `--remote` olmadan doğrudan da geçebilirsiniz:

```bash
repomix yamadashy/repomix
```

`owner/repo` aynı zamanda göreli bir yerel yola da benzediğinden, Repomix bunu yalnızca o adda yerel bir dosya veya dizin yoksa ve depo GitHub üzerinde erişilebilirse uzak depo olarak değerlendirir. Mevcut bir yerel yol her zaman önceliklidir; `owner/repo` biçimindeki bir yolu yerel olarak işlemeye zorlamak için başına `./` ekleyin (örneğin, `repomix ./owner/repo`). Argüman desenle eşleşse de depoya erişilemiyorsa (örneğin özel bir depo veya bir yazım hatası), Repomix bunu yerel yol olarak işlemeye geri döner.

## Dosyayla ne yapılır

Dosyayı yeni bir sohbete ekleyin ve ne öğrenmek istediğinizi söyleyin. [Kod tabanınızı ChatGPT, Claude veya Gemini’ye verin](/tr/guide/#give-your-codebase-to-an-ai) bölümü ilk mesajda ne yazılacağını gösterir, [İstem Örnekleri](/tr/guide/prompt-examples) sayfasında ise kopyalayabileceğiniz istemler vardır.

## Dosya çok büyükse

Sonraki bölümde gösterildiği gibi yalnızca sorunuzla ilgili klasörleri paketleyin. Dosyayı küçültmenin diğer yolları için bkz. [Üretilen dosya çok büyük](/tr/guide/faq#uretilen-dosya-cok-buyuk-ne-yapmalıyım).

## Deponun yalnızca bir bölümünü paketleme

`--include` seçeneğini, kalıbı tırnak içine alarak kullanın:

```bash
repomix --remote owner/repo --include "src/**,docs/**"
```

URL’deki `/tree/main/src` gibi bir klasör sonucu daraltmaz. Repomix dal adını buradan alır ve deponun tamamını paketler.

## Dal ve Commit Seçimi

```bash
# Belirli bir dal
repomix --remote user/repo --remote-branch main

# Etiket (tag)
repomix --remote user/repo --remote-branch v1.0.0

# Commit hash
repomix --remote user/repo --remote-branch 935b695
```

Repomix varsa GitHub arşivini kullanır. Aksi hâlde depoyu klonlar (genellikle derinlik 1) ve `.git` dizinini siler. Her iki durumda da dosya, deponun Git geçmişi olmayan tek bir sürümünü içerir. Değişiklik sıklığına göre sıralama, `--include-diffs` ve `--include-logs`, `--remote` ile kullanıldığında `--remote-trust-config` olsa bile etkisizdir. Bunları kullanmak için depoyu klonlayın ve `repomix` komutunu deponun içinde çalıştırın. Bu durumda varsayılan olarak son 100 commit içinde en sık değişen dosyalar en sonda yer alır. Git farklarını ve günlüklerini eklemek için `--include-diffs` ve `--include-logs` kullanın. Bunu yalnızca güvendiğiniz depolarda yapın: Repomix, klonun içinde o deponun `repomix.config.*` dosyasını yükler ve bu dosya bilgisayarınızda kod çalıştırabilir.

## Özel depolar

Bilgisayarınızdaki Git, SSH veya kayıtlı kimlik bilgileri aracılığıyla özel bir depoya zaten erişebiliyorsa komut satırı bu depoyu paketleyebilir:

```bash
repomix --remote git@github.com:owner/private-repo.git
```

Git depoyu HTTPS üzerinden zaten klonlayabiliyorsa `owner/repo` da çalışır. Aksi hâlde yukarıdaki gibi SSH adresini kullanın. Repomix parola sormaz. Deponun bir kopyası zaten elinizdeyse bunun yerine `repomix` komutunu o klasörün içinde çalıştırın.

## GitHub dışındaki depolar

`--remote`; GitLab, Bitbucket ve Codeberg'in yanı sıra kendi sunucunuzda barındırılan GitLab ile de çalışır. `owner/repo` her zaman GitHub anlamına geldiği için tam URL'yi kullanın:

```bash
repomix --remote https://gitlab.com/owner/repo

# Dal, etiket veya commit
repomix --remote https://gitlab.com/owner/repo --remote-branch v1.0.0
```

GitLab ve Bitbucket'ta bir dalın veya etiketin dosya listesinin adresini de yapıştırabilirsiniz:

```bash
repomix --remote https://gitlab.com/owner/repo/-/tree/develop
repomix --remote https://bitbucket.org/owner/repo/src/develop
```

Repomix bu depoları klonlar, bu nedenle Git'in kurulu olması gerekir.

repomix.com da bu sunuculardaki herkese açık depoların `https://` URL'sini kabul eder.

## Çıktı Kontrolü

```bash
# Özel çıktı konumu
repomix --remote user/repo -o custom-output.xml

# Markdown formatıyla
repomix --remote user/repo --style markdown

# Yorumları kaldırarak
repomix --remote user/repo --remove-comments
```

## Docker Kullanımı

```bash
# İşleyip mevcut dizine çıktı al
docker run -v .:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo

# Belirli bir dizine çıktı al
docker run -v ./output:/app -it --rm ghcr.io/yamadashy/repomix \
  --remote user/repo
```

## Gereksinimler

- Node.js, bkz. [Kurulum](/tr/guide/installation#sistem-gereksinimleri)
- İnternet bağlantısı
- Git; özel depolar için, GitHub dışındaki sunucular için, `--remote` olmadan `owner/repo` için ve GitHub’dan doğrudan indirme başarısız olduğunda

## Güvenlik

Güvenlik nedeniyle, uzak depolardaki yapılandırma dosyaları (`repomix.config.*`) varsayılan olarak yüklenmez. Bu sayede güvenilmeyen depoların `repomix.config.ts` gibi yapılandırma dosyaları aracılığıyla kod çalıştırması engellenir.

Global yapılandırmanız ve CLI seçenekleriniz yine de uygulanır.

Uzak bir deponun yapılandırmasına güvenmek için:

```bash
# CLI bayrağı kullanarak
repomix --remote user/repo --remote-trust-config

# Ortam değişkeni kullanarak
REPOMIX_REMOTE_TRUST_CONFIG=true repomix --remote user/repo
```

::: warning
`--remote-trust-config`, uzak deponun yapılandırmasına kendi makinenizle aynı düzeyde güven tanır. Güvenilen bir yapılandırma (`input.processors` aracılığıyla) **rastgele komutlar çalıştırabilir** ve (örneğin `output.instructionFilePath` veya `../` kullanan include kalıpları aracılığıyla) **depo dışındaki yerel dosyaları okuyabilir**. Bu seçeneği yalnızca tamamen güvendiğiniz ve incelediğiniz depolar için kullanın; tanımadığınız bir kaynaktan `npm install` veya `Makefile` çalıştırmadan önce göstereceğiniz özenin aynısını gösterin.
:::

### Onay istemi

Etkileşimli bir terminalde bir deponun yapılandırmasına güvendiğinizde, repomix çalıştırılmak üzere olan yapılandırmayı gösterir ve yüklemeden önce onaylamanızı ister:

- **Evet, yalnızca bu sefer**: yalnızca bu çalıştırmaya güvenilir.
- **Evet, bu depo için tekrar sorma**: geçici dosyalarınız temizlenene kadar ve yalnızca o yapılandırma dosyası değişmediği sürece hatırlanır (yapılandırma dosyası düzenlenirse tekrar sorulur). Bu kontrolün yalnızca yapılandırma dosyasının kendisini kapsadığını unutmayın: bir `.ts` / `.js` yapılandırması başka dosyaları içe aktarabilir ve bunlar bu kontrolün parçası değildir.
- **Hayır**: yapılandırmayı çalıştırmadan iptal et.

`--force` bayrağını geçtiğinizde, CI gibi etkileşimli olmayan kabuklarda (yapılandırma öncekiyle aynı şekilde güvenilir kabul edilir, böylece mevcut otomasyonlar çalışmaya devam eder) veya o depoya her zaman güvenmeyi zaten seçtiyseniz, bu istem atlanır.

Tam güven modeli için — güvenilen bir yapılandırmanın neler yapabileceği, gösterilen yapılandırmanın kurcalanmaya karşı nasıl korunduğu ve "tekrar sorma" kararının nerede saklandığı dahil — bkz. [Güvenlik](/tr/guide/security#remote-repository-config-trust).

`--remote` ile `--config` kullanırken mutlak bir yol belirtilmelidir:

```bash
repomix --remote user/repo --config /home/user/repomix.config.json
```

## Sık Karşılaşılan Sorunlar

### Erişim Sorunları

- Depo sahibinin ve deponun adının yazımını kontrol edin
- repomix.com üzerinde, deponun herkese açık olduğunu kontrol edin
- Özel bir depo için `git ls-remote <depo URL’si>` komutunun bilgisayarınızda çalıştığını kontrol edin

## İlgili Kaynaklar

- [Repomix ile Başlarken](/tr/guide/) - Yerel bir projeyi paketleyin ve bir yapay zeka aracına verin
- [İstem Örnekleri](/tr/guide/prompt-examples) - Dosyayla kullanılacak istemler
- [Komut Satırı Seçenekleri](/tr/guide/command-line-options) - `--remote` seçenekleri dahil tam CLI referansı
- [Yapılandırma](/tr/guide/configuration) - Uzak işleme için varsayılan seçenekleri ayarlayın
- [Kod Sıkıştırma](/tr/guide/code-compress) - Büyük depolar için çıktı boyutunu azaltın
- [Güvenlik](/tr/guide/security) - Repomix'in hassas veri tespitini nasıl ele aldığı
