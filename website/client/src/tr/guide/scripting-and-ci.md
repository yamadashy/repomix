---
title: "Betikler ve CI"
description: "Repomix'i kabuk betiklerinden, Git hook'larından ve CI işlerinden çalıştırın: stdout ve stderr, çıkış kodu, jq ile JSON çıktısı, sürüm sabitleme, GitLab CI ve token sınırı."
---

# Betikler ve CI

Bu komut hiçbir şey sormadan çalışır, yalnızca hataları gösterir ve her zaman aynı Repomix sürümünü kullanır:

```bash
npx --yes repomix@1.20.0 --quiet -o repomix-output.xml
```

Dosya yazıldığında 0, bir sorun çıktığında 1 koduyla çıkar. Böylece betik veya CI işi orada durabilir. GitHub'da bunun yerine [GitHub Actions sayfasını](/tr/guide/github-actions) kullanın.

Bu sayfadaki diğer örneklerde kısaca `repomix` yazılmıştır. Betiklerde `npx` ile başlayan tam biçimi kullanın veya [sabit bir sürüm kurun](#surumu-sabitleme).

## stdout ve stderr'e ne yazılır

| Komut | stdout | stderr | Çıktı dosyası |
|-------|--------|--------|---------------|
| `repomix` | İlerleme ve özet | Hatalar | Yazılır |
| `repomix --quiet` | Hiçbir şey | Hatalar | Yazılır |
| `repomix --stdout` veya `repomix -o -` | Paketlenmiş çıktı | Hatalar | Yazılmaz |

`--stdout` kullandığınızda araya günlük satırları karışmaz, bu yüzden çıktıyı doğrudan başka bir komuta aktarabilirsiniz:

```bash
repomix --stdout | gzip > /tmp/repo.xml.gz
```

Paketleme başarısız olursa paketlenmiş çıktı stdout'a yazılmaz, hata mesajı stderr'e gider. Kabuk normalde yalnızca pipe'taki son komutun çıkış kodunu bildirir, bu yüzden hata kolayca gözden kaçar. Bash'te `pipefail` seçeneğini açın:

```bash
set -o pipefail
repomix --stdout | gzip > /tmp/repo.xml.gz
```

`>` ile yönlendirirken dosyayı deponun dışına yazın veya `repomix-output.` ile başlayan bir ad kullanın. Repomix bu adları varsayılan olarak yok sayar. Kabuk, dosyayı Repomix başlamadan önce oluşturur. Bu yüzden başka bir ad verirseniz dosya, pakete boş bir dosya olarak girebilir.

Dosyaları betiğinizde seçmek için yollarını [`--stdin`](/tr/guide/usage#dosya-listesi-girisi-stdin) ile verin. Bu seçenek `--stdout` ile birlikte kullanılabilir:

```bash
git -c core.quotePath=false ls-files "*.ts" | repomix --stdin --stdout > /tmp/typescript.xml
```

Yapılandırma dosyanızdaki `include` ile eşleşen dosyalar da listeye eklenir.

## Çıkış kodu

| Sonuç | Kod | Çıktı |
|-------|-----|-------|
| Paketlendi | 0 | Yazılır |
| Başarısız oldu (örneğin dizin yok, seçenek bilinmiyor veya yapılandırma dosyası bozuk) | 1 | Yazılmaz |
| `--token-budget` aşıldı | 1 | Dosyaya yazılır. `--stdout` ile sonu eksik kalabilir |
| Eşleşen dosya yok | 0 | İçinde dosya olmadan yazılır |

Paketleme başarısız olursa da token sınırı aşılırsa da komut 1 koduyla çıkar. Hangisi olduğunu stderr'deki mesajdan anlarsınız. Sınır aşıldığında da çıktıya ihtiyacınız varsa `-o` ile dosyaya yazın.

`--stdin` ile verilen yollardan var olmayanlar hata vermeden atlanır. Boş liste ise hatadır.

## JSON çıktısını jq ile okuma

İçinde hiç dosya olmayan bir çıktı da başarılı sayılır. Hiçbir şey paketlenmediğinde durmak için JSON çıktısını [jq](https://jqlang.org/) ile denetleyin:

```bash
repomix --quiet --style json -o repomix-output.json &&
  jq -e '.files | length > 0' repomix-output.json > /dev/null || exit 1
```

Sonuç `false` olduğunda `jq -e` 1 koduyla çıkar. Bu denetim tek bir dosya okur, bu yüzden yapılandırma dosyanızda `output.splitOutput` ayarını kullanmayın.

Dosyaları başka bir programa tek tek vermek için her satırda bir JSON nesnesi olacak biçime dönüştürün:

```bash
set -o pipefail
repomix --stdout --style json |
  jq -c '.files | to_entries[] | {path: .key, content: .value}'
```

```json
{"path":"docs/a.md","content":"Doc"}
{"path":"src/util.ts","content":"export const hi = \"hi\";"}
```

JSON alanları ve diğer `jq` komutları [Çıktı Formatları](/tr/guide/output#json-formatı) sayfasındadır.

## Sürümü sabitleme

Yeni bir sürüm çıktıyı değiştirebilir, bu yüzden denediğiniz sürümü belirtin:

- **npx**: `npx --yes repomix@1.20.0`
- **Node.js projesi**: `npm install --save-dev --save-exact repomix@1.20.0`, ardından `npx repomix`
- **Docker**: `ghcr.io/yamadashy/repomix:1.20.0`. [Kurulum](/tr/guide/installation#docker-ile-kurulum) sayfasındaki gibi kullanın, ancak terminal gerektiren `-it` seçeneğini çıkarın

## Etkileşimli istemleri atlama

`npx`, terminalde [bir paketi indirmeden önce onay ister](https://docs.npmjs.com/cli/v11/commands/npx). `--yes` bu soruyu atlar.

Repomix bir dizini paketlerken şu durumlar dışında hiçbir şey sormaz:

- `--init` her zaman soru sorar. Kendi bilgisayarınızda bir kez çalıştırın ve yapılandırma dosyasını commit'leyin.
- `--skill-generate`, becerinin nereye kaydedileceğini sorar. [`--skill-output` belirtin](/tr/guide/agent-skills-generation#etkilesimsiz-kullanım). Dizin zaten varsa komut başarısız olur. `--force` eklerseniz önce o dizin silinir.
- `--remote-trust-config`, yapılandırmayı onaylamanızı isteyebilir. Bkz. [istemin atlandığı durumlar](/tr/guide/security#istemin-atlandıgı-durumlar).
- Repomix'in eski adı olan Repopack'ten kalan dosyalar varsa Repomix bunları taşımak isteyip istemediğinizi sorar. Bunu terminalde bir kez yapın.

## GitLab CI

Bu iş depoyu paketler ve sonucu bir hafta sonra süresi dolan bir artifact olarak saklar. `.gitlab-ci.yml` dosyanıza ekleyin:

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

Özet iş günlüğünde kalsın diye komutta `--quiet` kullanılmaz. Depodaki yapılandırma dosyası da geçerli olduğundan ve farklı değerler belirleyebileceğinden, biçim ve dosya adı komutta açıkça yazılır.

Repomix, [güvenlik kontrolünün](/tr/guide/security) gizli bilgi bulduğu dosyaları çıktıya eklemez; yine de artifact'i paylaşmadan önce çıktıyı gözden geçirin.

GitLab varsayılan olarak her daldaki en son işlem hattının artifact'lerini, süreleri dolsa bile saklar. Bunu ve diğer ayarları GitLab belgelerindeki [Job artifacts](https://docs.gitlab.com/ci/jobs/job_artifacts/) sayfası açıklar.

## Çıktı çok büyükse komutu hatayla sonlandırma

`--token-budget` kullanırsanız çıktıdaki token sayısı izin verdiğiniz sınırı aştığında komut başarısız olur. Dosya saklamadan yalnızca boyutu denetlemek için stdout'u atın:

```bash
npx --yes repomix@1.20.0 --stdout --token-budget 100000 > /dev/null
```

Bu komut, Unix kabuğu kullanan her CI işinde çalışır. Git'in `pre-push` hook'unun son satırına yazarsanız push işlemini durdurur. Bu denetim için yapılandırma dosyanızda `output.splitOutput` ayarını kullanmayın, çünkü `--stdout` bölünmüş çıktıyla birlikte kullanılamaz.

Boyutu yukarıdaki GitLab işinde denetlemek için seçeneği oraya ekleyin. GitLab varsayılan olarak yalnızca başarılı işlerin artifact'lerini yükler. Fazla büyük olan çıktıyı incelemek isterseniz `when: always` ayarını da ekleyin:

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

[Başka bir kodlama seçmediyseniz](/tr/guide/command-line-options#token-sayımı-secenekleri) token'lar `o200k_base` ile sayılır. Çıktıyı küçültmenin yolları için [SSS](/tr/guide/faq#token-kullanımını-azaltma) sayfasına bakın.

## İlgili Kaynaklar

- [Komut Satırı Seçenekleri](/tr/guide/command-line-options) - Tüm seçenekler tek bir yerde
- [Yapılandırma](/tr/guide/configuration) - Seçenekleri, bilgisayarınız ile CI'ın paylaştığı bir dosyada tutun
- [GitHub Actions](/tr/guide/github-actions) - GitHub için Repomix action'ı
