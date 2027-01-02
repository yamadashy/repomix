---
title: SSS ve sorun giderme
description: Repomix ile özel depolar, uzak GitHub depoları, C# ve Python desteği, MCP uyumlu agent'lar, çıktı formatları, token azaltma, güvenlik kontrolleri ve AI iş akışları hakkında sık sorulan sorular.
---

# SSS ve sorun giderme

Bu sayfa doğru Repomix iş akışını seçmenize, büyük çıktıları azaltmanıza ve AI asistanları için codebase bağlamı hazırlamanıza yardımcı olur.

## Sık sorulan sorular

### Repomix ne için kullanılır?

Repomix, bir depoyu yapay zekânın kolayca okuyabileceği tek bir dosyaya paketler. Böylece dosyaları elle kopyalamadan AI asistanına kod tabanı hakkında geniş bir bağlam sunabilirsiniz. Kod ve mimari incelemeleri, hata araştırma, yeniden düzenleme planları, yeni ekip üyelerine projeyi tanıtma, belgeleme ve güvenlik analizi için kullanışlıdır.

### Claude Code, Grok Build (eski adıyla Cursor) veya GitHub bağlayıcısı varken Repomix'e hâlâ ihtiyacım var mı?

Çoğu zaman yok. Claude Code ve Grok Build (eski adıyla Cursor) gibi kodlama ajanları çalışırken projenizdeki dosyaları kendileri arar ve okur. Bu yüzden günlük düzenleme ve hata ayıklama için projeyi önceden paketlemeniz gerekmez. Kodunuz GitHub'daysa ve kullandığınız AI sohbeti ona bağlanabiliyorsa bağlayıcı da yeterli olabilir.

Repomix şu durumlarda kullanışlıdır:

- **AI koda erişemiyorsa.** Örneğin bağlayıcısı olmayan bir sohbet veya yerel bir model kullanıyorsanız ya da kod GitHub'da değilse.
- **Modelin tam olarak neyi okuyacağını seçmek istiyorsanız** veya aynı girdiyi birden fazla modele ya da kişiye vermek istiyorsanız.
- **Soru kod tabanının tamamıyla ilgiliyse**, örneğin mimarisiyle, ve paketlenen dosya bağlam penceresine sığıyorsa.

Paketlenen dosya, kodun o anki halini içerir. Kod değiştiğinde yeniden paketleyin.

İkisini birlikte de kullanabilirsiniz: [MCP sunucusu](/tr/guide/mcp-server) veya [Claude Code eklentileri](/tr/guide/claude-code-plugins) ile bir ajan Repomix'i kendisi çalıştırabilir, örneğin klonlamadığınız bir GitHub deposunu okumak için.

### Repomix'in gitingest'ten farkı nedir?

İkisi de bir depoyu veya yerel bir klasörü LLM için metne dönüştürür. Nasıl çalıştırıldıkları ve başka neler yapabildikleri farklıdır. Herkese açık bir GitHub deposuna hızlıca bakmak için ikisi de iş görür.

Şunları yapmak istediğinizde [Gitingest](https://github.com/coderamp-labs/gitingest) daha iyi bir seçimdir:

- GitHub URL'sindeki `hub` kısmını `ingest` yaparak bir depoyu açmak
- GitHub URL'sini vererek tek bir klasörü paketlemek (Repomix URL'deki klasörü yok sayar ve `--include` gerektirir)
- özel bir depoyu GitHub token'ı ile tarayıcıda okumak (repomix.com yalnızca herkese açık depo URL'lerini kabul eder)
- aracı Python'dan veya bir Jupyter notebook'undan çağırmak

Şunları yapmak istediğinizde Repomix daha iyi bir seçimdir:

- [`--compress`](/tr/guide/code-compress) ile kodu yapısına indirgemek veya çıktıyı birden fazla dosyaya bölmek
- komutu çalıştırırken dosyalarda [gizli bilgi](/tr/guide/security) kontrolü yapılmasını sağlamak
- XML, Markdown, JSON ve düz metin arasından seçim yapmak
- bir AI ajanının [MCP sunucusu](/tr/guide/mcp-server) üzerinden kodu paketlemesini ve kodda arama yapmasını sağlamak

### Repomix özel depolarla çalışır mı?

Evet. Makinenizin zaten erişebildiği bir checkout içinde Repomix'i yerel olarak çalıştırın:

```bash
repomix
```

Repomix yerel dosya sisteminizi ve Git yapılandırmanızı kullanır. Üretilen dosyayı harici bir AI servisine göndermeden önce inceleyin.

### Herkese açık GitHub depolarını clone etmeden işleyebilir mi?

Evet. `--remote` ile `owner/repo` biçimini veya tam URL'yi kullanın:

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

Bir GitHub URL'si dal, etiket veya commit belirtebilir. URL bir alt klasör yolu içeriyorsa CLI uyarı verir, yolu yok sayar ve deponun tamamını paketler. Klasör seçmek için `--include "path/**"` kullanın.

### Hangi çıktı formatını seçmeliyim?

Emin değilseniz varsayılan XML biçimiyle başlayın.

```bash
repomix
```

XML, Claude gibi etiketlerle yapılandırılmış bağlamı iyi yorumlayan modeller için uygundur. Dosyayı bir kişi okuyacak veya düzenleyecekse Markdown, başka bir program işleyecekse JSON, en basit biçim gerekiyorsa düz metin kullanın.

### Çıktı formatını nasıl değiştiririm?

`--style` seçeneğini kullanın:

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

Ayrıntılı karşılaştırma için bkz. [Çıktı Formatları](/tr/guide/output).

### AI asistanı için özel talimatlar ekleyebilir miyim?

Evet. Çıktının projeye özgü yönlendirmeler içermesi için `repomix.config.json` içinde `output.instructionFilePath` kullanın veya bir başlık metni verin. Bu, kodlama standartları, mimari notları, inceleme hedefleri ve yanıt gereksinimleri için kullanışlıdır.

Örnekler için bkz. [Özel Talimatlar](/tr/guide/custom-instructions).

## Token kullanımını azaltma

### Üretilen dosya çok büyük. Ne yapmalıyım?

Yalnızca sorunuzla ilgili klasörleri paketleyin, ardından kalanı küçültün. AI aracınız çok fazla token olduğunu bildiriyorsa veya dosya bağlam penceresine sığmıyorsa bu adımları sırayla izleyin ve sığdığı anda durun.

1. **Ölçün.** `repomix --token-count-tree 1000`, 1.000 veya daha fazla token içeren klasörleri ve dosyaları gösterir. Toplam, **Pack Summary** altındadır. Repomix token'ları varsayılan olarak bir OpenAI kodlamasıyla (`o200k_base`) sayar. Claude, Gemini ve diğer modeller için bu sayı bir tahmindir, bu yüzden biraz pay bırakın.
2. **Daraltın.** Sorunun gerektirdiklerini tutun; testleri, üretilen dosyaları ve verileri dışarıda bırakın: `repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`.
3. **Sıkıştırın.** `--compress` kodun yapısını korur ve fonksiyon gövdelerinin çoğunu çıkarır. Kodunuzun token sayısını %70'e varan oranda azaltabilir, ancak bütün olarak paketlenen depoların çoğu daha az tasarruf sağlar. Desteklenmeyen dillerdeki dosyalar sıkıştırılmaz. Modelin mantığı okuması gerektiğinde, örneğin bir hatayı bulmak veya bir fonksiyonu yeniden yazmak için kullanmayın. [Yalnızca bazı klasörleri sıkıştırabilirsiniz](/tr/guide/configuration#dosya-bazında-dahil-etme-duzeyleri).
4. **Yorumları kaldırın.** Yorumlar modele gereken bir şey anlatmıyorsa `--remove-comments` ekleyin.
5. **Bölün.** `--split-output 1mb`, araç dosyayı MB cinsinden boyutu yüzünden reddettiğinde işe yarar. Tüm parçaları birlikte göndermek token tasarrufu sağlamaz.
6. **Sınır koyun.** `--token-budget 100000` ile Repomix çıktıyı yazar, ardından toplam 100.000 token'ı aşıyorsa hatayla sonlanır. Çıktının fazla büyüdüğünü fark etmek için betiklerde ve CI'da kullanın.

### `--compress` ne yapar?

`--compress`, Tree-sitter kullanarak içe ve dışa aktarmalar, sınıflar, fonksiyonlar, arayüzler ve metot imzaları gibi önemli yapıları korur ve uygulama ayrıntılarını kaldırır. Modelin mimariyi anlaması gerektiğinde kullanışlıdır.

### Yorumları kaldırmalı mıyım?

Yorumlar dikkat dağıtıyorsa veya çok fazla token tüketiyorsa `--remove-comments` kullanın. Alan bilgisi, API sözleşmeleri, uyarılar veya önemli uygulama gerekçeleri içeren yorumları tutun.

Desteklenen davranış için bkz. [Yorum Kaldırma](/tr/guide/comment-removal).

## Güvenlik ve gizlilik

### CLI kodumu yükler mi?

Repomix CLI yerel çalışır ve çıktı dosyasını makinenize yazar. Web sitesi ve tarayıcı eklentisi farklı akışlara sahiptir; [Gizlilik Politikası](/tr/guide/privacy) sayfasını kontrol edin.

### Repomix secret içermeyi nasıl önler?

Repomix, paketleme öncesinde hassas değerleri tespit etmek için Secretlint kullanır. Bu ek bir önlemdir. Özel kodu bir AI sağlayıcısına göndermeden önce çıktıyı her zaman kendiniz inceleyin.

### Özel bir kod tabanının tamamını bir AI asistanına göndermeli miyim?

Yalnızca kuruluşunuzun o AI sağlayıcısıyla paylaşmanıza izin verdiği kodu gönderin. Hassas projelerde include pattern'larını daraltın, gereksiz dosyaları çıkarın ve üretilen çıktıyı inceleyin. Mümkünse kurumsal denetimleri veya ekibinizin onayladığı yerel modelleri kullanın.

## Sorun giderme

### Çıktıda neden dosyalar eksik?

Repomix `.gitignore`, varsayılan ignore kuralları ve özel pattern'ları dikkate alır. `repomix.config.json`, `--ignore` ve git ignore kurallarınızı kontrol edin. Yaygın kilit (lock) dosyaları varsayılan olarak yok sayılır. Repomix ayrıca ikili dosyaların, 50 MB'tan (varsayılan sınır, `input.maxFileSize` ile ayarlanır) büyük dosyaların ve güvenlik kontrolünün gizli bilgi bulduğu dosyaların içeriğini çıktıya eklemez.

Git'in varsayılan ayarlarında `git ls-files | repomix --stdin`, adında ASCII dışı karakter bulunan dosyaları (örneğin `günlük.ts`) uyarı vermeden atlar. Bunun yerine `git -c core.quotePath=false ls-files | repomix --stdin` kullanın.

### Repomix neden istemediğim dosyaları dahil etti?

Bir ignore pattern'ı ekleyin:

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

Her çalıştırmada uygulanması için ignore pattern'larını `repomix.config.json` içinde saklayın.

### Repomix `toSorted is not a function` veya `No such built-in module` hatası veriyor

Node.js sürümünüz çok eski. `node --version` ile kontrol edin ve [sistem gereksinimlerini](/tr/guide/installation#sistem-gereksinimleri) karşılayan bir sürüm kurun. Terminaldeki uyarı Node.js 20'den söz etse bile o sayfayı esas alın.

### `npx repomix` neden eski bir sürümü çalıştırıyor veya `Cannot find module` hatası veriyor?

- **Eski sürüm**: Projenizde veya global olarak kurulu bir Repomix varsa `npx repomix` onu kullanır. `npx repomix@latest` çalıştırın veya kurulu sürümü güncelleyin.
- **`Cannot find module` hatasındaki dosya yolunda `_npx` var**: npx'in kaydettiği kopya büyük olasılıkla eksiktir. `npm config get cache` çalıştırın, gösterilen klasörün içindeki `_npx` klasörünü silin ve yeniden deneyin. `npm cache clean --force`, `_npx` klasörünü silmez.

### `--remote`, `Failed to clone repository` hatası veriyor

Hatanın altındaki satırlara bakın:

- **`not found` veya `could not read Username`**: URL yanlıştır ya da bilgisayarınızdaki Git depoya erişemiyordur. `git ls-remote <depo URL'si>` komutunun kullanıcı adı veya parola sormadan çalıştığını kontrol edin. Bkz. [Özel depolar](/tr/guide/remote-repository-processing#ozel-depolar).
- **`Cloning into '...'` sonrasında hiçbir şey yok**: Repomix büyük olasılıkla 30 saniyelik sınır dolduğu için Git'i durdurmuştur. Bu durum depo büyükse, bağlantı yavaşsa, sunucu yanıt vermiyorsa ya da SSH, yeni bir ana bilgisayara güvenilip güvenilmeyeceği gibi bir soruya yanıt bekliyorsa ortaya çıkar. Depoyu kendiniz klonlayın, ardından Repomix'i içinde çalıştırın:

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  Belirli bir dalı veya etiketi paketlemek için `git clone` komutuna `--branch <ad>` ekleyin.

  Bunu yalnızca güvendiğiniz depolarda yapın, çünkü Repomix çalıştırıldığı klasörün [yapılandırma dosyasını yükler](/tr/guide/remote-repository-processing#guvenlik).

### `Output size exceeds JavaScript string limit`

Çıktı, tek bir dosya olarak oluşturulamayacak kadar büyük. Hata mesajı en büyük dosyaları listeler. Gerekmeyenleri `--ignore` ile hariç tutun. Hepsi gerekiyorsa birden fazla dosya yazan `--split-output 50mb` seçeneğini deneyin. Hata devam ederse klasörleri tek tek paketleyin. AI sohbeti için [çıktıyı çok daha fazla küçültmeniz](#uretilen-dosya-cok-buyuk-ne-yapmalıyım) gerekir.

### Repomix çok yavaş, takılmış gibi görünüyor veya `Killed` ile sonlanıyor

Bazı eski sürümler belirli dosyalarda takılabildiği için önce `npx repomix@latest` çalıştırın. Sorun sürerse:

- **Çok fazla veya çok büyük dosya**: Neden genellikle veriler ve otomatik üretilen dosyalardır. Bunları `--ignore` ile hariç tutun veya tek bir klasörü paketleyin, örneğin `repomix src` ile.
- **`--compress` ile yavaş**: Büyük dosyaların sıkıştırılması çok daha uzun sürer. Bu dosyaları hariç tutun veya `--compress` olmadan çalıştırın.
- **`Killed` veya çıkış kodu 137**: İşlem dışarıdan sonlandırılmıştır. Bunun nedeni genellikle aşırı bellek kullanımıdır. Bu durum Docker ve CI'da sık görülür. Daha az dosya paketleyin veya bellek sınırını yükseltin.

İlerleme satırında görünen dosya her zaman soruna yol açan dosya değildir. Soruna yol açan dosyayı bulursanız hariç tutun ve [sorunu bildirin](https://github.com/yamadashy/repomix/issues).

### Ekip için tekrarlanabilir çıktı nasıl sağlanır?

Ekibin ortak çıktı ayarlarını, dahil etme ve yoksayma kalıplarını ve özel talimatlarını `repomix.config.json` dosyasına kaydedip dosyayı commit edin.

```bash
repomix --init
```

Ardından hem yerel geliştirme ortamında hem de CI'da `repomix` komutunu projenin aynı kök dizininden çalıştırın.

### Repomix'i CI'da nasıl kullanabilirim?

Paketlenmiş çıktıyı bir iş akışının parçası olarak üretmek için GitHub Actions entegrasyonunu kullanın. Bu, otomatik inceleme, artifact oluşturma veya kontrollü işlem hatlarında AI analizi için kullanışlıdır. Resmi action kodu varsayılan olarak sıkıştırır, bu yüzden fonksiyon gövdelerinin çoğu çıktıda yer almaz. Sıkıştırmayı kapatmak için `compress: false` ayarlayın ve yapılandırma dosyanızdaki `output.compress` ile `output.patterns` ayarlarının onu yeniden açmadığından emin olun.

Bkz. [Repomix'i GitHub Actions ile Kullanma](/tr/guide/github-actions).

## Ek sık sorulan sorular

### Repomix C#, Python, Java, Go, Rust veya diğer dillerle çalışır mı?

Evet. Repomix projenizdeki dosyaları okur ve AI araçları için formatlar, bu yüzden herhangi bir programlama dilindeki depoları paketleyebilir. CLI için Node.js 22.18.0 veya daha yeni bir sürüm gerekir. Tree-sitter tabanlı kod sıkıştırma gibi bazı gelişmiş özellikler, ayrıştırıcının ilgili dili desteklemesine bağlıdır. Sistem gereksinimleri için [Kurulum](/tr/guide/installation) sayfasına bakın.

### Repomix'i Hermes Agent, OpenClaw veya diğer MCP uyumlu agent'larla kullanabilir miyim?

Evet. Repomix'i MCP sunucusu olarak çalıştırırsanız ajan oturum sırasında Repomix araçlarını doğrudan çağırıp paketlenmiş kodu isteyebilir.

```bash
npx -y repomix --mcp
```

Hermes Agent için Repomix'i `~/.hermes/config.yaml` içinde stdio MCP sunucusu olarak ekleyin:

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

OpenClaw ve diğer MCP uyumlu ajanlarda harici bir stdio MCP sunucusu yapılandırırken aynı komutu ve bağımsız değişkenleri kullanın. Tam biçim için ajanın MCP belgelerine bakın.

Asistanınız Agent Skills biçimini destekliyorsa MCP'yi yapılandırmak yerine [Repomix Explorer Skill](/tr/guide/repomix-explorer-skill) becerisini kurarak yerel veya uzak depoları doğal dilde sorgulayabilirsiniz.

```bash
npx skills add yamadashy/repomix --skill repomix-explorer
```

Kılavuzda Hermes Agent için `hermes skills install` komutu da yer alır.

Claude Code için bunun yerine özel Repomix Explorer eklentisini kullanın:

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

Eklenti, `/repomix-explorer:explore-local` gibi slash komutları sunar. Bkz. [Claude Code Eklentileri](/tr/guide/claude-code-plugins).

### Bir AI assistant'ın yeni bir library veya framework'ü anlaması için Repomix'i nasıl kullanırım?

Kütüphanenin deposunu veya belgelerini paketleyin ve çıktıyı kaynak olarak AI asistanına verin:

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

Bu kaynağı Claude ile tekrar kullanmak için bir [Agent Skills](/tr/guide/agent-skills-generation) dizini oluşturabilirsiniz.

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### CSS, testler, build output veya diğer gürültülü dosyaları nasıl hariç tutarım?

Tek seferlik komutlar için `--ignore` kullanın:

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

Yalnızca belirli kaynak kodu veya belge yollarını tutmak için `--include` kullanın:

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

Tüm ekibin aynı çıktıyı alması için bu kalıpları `repomix.config.json` dosyasına kaydedin. Repomix, `--include` ile belirtilen kalıpları yapılandırma dosyasındaki `include` listesinde yer alan kalıplarla birleştirir. Her çalıştırmada dosya seçimini ayrı ayrı daraltmak istiyorsanız ortak yapılandırmada `include` belirtmeyin.

### Repository size limit var mı?

CLI sabit bir depo boyutu sınırı koymaz. Ancak çok büyük depolarda bellek, dosya boyutu veya AI aracının yükleme ve bağlam sınırları kısıtlayıcı olabilir. Büyük projelerde önce dahil etme kalıplarıyla kapsamı daraltın, token sayısı yüksek dosyaları inceleyin ve gerekirse çıktıyı bölün.

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

Herkese açık depolara hızlıca göz atmak veya küçük dosyalar yüklemek için web sitesi daha uygundur. Büyük veya özel depolar ve ekibin tekrarladığı iş akışları için yerel komut satırı arayüzünü (CLI) kullanın.

### `--include` neden `node_modules`, build dizinleri veya ignored path'lerdeki dosyaları dahil etmiyor?

`--include`, Repomix'in paketlemeye çalıştığı dosyaları daraltır, ancak yoksayma kuralları yine uygulanır. Dosyalar `.gitignore`, `.ignore`, `.repomixignore`, yerleşik varsayılan kalıplar veya `repomix.config.json` nedeniyle hariç tutulabilir. Önce hangi kuralın ihtiyacınız olan dosyaları hariç tuttuğunu kontrol edin. İleri düzey kullanımda `--no-gitignore` veya `--no-default-patterns` yardımcı olabilir, ancak bağımlılıkları, derleme çıktılarını ve diğer gereksiz dosyaları dahil edebileceği için dikkatli kullanın.

## İlgili kaynaklar

- [Temel kullanım](/tr/guide/usage)
- [Komut satırı seçenekleri](/tr/guide/command-line-options)
- [Prompt Örnekleri](/tr/guide/prompt-examples)
- [Kullanım Senaryoları](/tr/guide/use-cases)
- [Kod sıkıştırma](/tr/guide/code-compress)
- [Güvenlik](/tr/guide/security)
