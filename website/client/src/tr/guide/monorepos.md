---
title: "Monorepo'lar ve Büyük Depolar"
description: "Repomix ile monorepo'daki tek bir paketin çıktısını alın, iç bağımlılıklarını ekleyin, yapılandırma ve yoksayma dosyalarını ayarlayın, token'ları azaltın, CI'da çalıştırın."
---

# Monorepo'lar ve Büyük Depolar

Repomix'i monorepo'nun kök dizininde çalıştırın ve paketleri `--include` ile seçin:

```bash
repomix --include "packages/client/**"
```

Bu sayfadaki örneklerde, pnpm workspace kullanan [tRPC](https://github.com/trpc/trpc) deposunun klasör adları geçiyor. Bunları kendi klasör adlarınızla değiştirin.

## Tek Bir Paketin Çıktısını Alma

Yapay zekaya paketin depoda nerede durduğunu göstermek için `--include-full-directory-structure` ekleyin:

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

Çıktıya yalnızca `packages/client` içindeki dosyalar eklenir, ancak dizin ağacı deponun tamamını listeler. Büyük bir depoda ağacın kendisi de çok token harcar. Sorunuz yalnızca paketle ilgiliyse bu seçeneği kullanmayın.

`repomix packages/client` de tek bir paketin çıktısını verir, ancak o klasörü kök kabul eder. Dosya yolları bu klasöre göre yazılır (`src/index.ts`) ve ağaç deponun geri kalanını gösteremez.

GitHub'daki bir depoyu klonlamadıysanız `--include` içeren komuta `--remote owner/repo` ekleyin. Bkz. [GitHub Deposunu Tek Bir Metin Dosyasına Dönüştürme](/tr/guide/remote-repository-processing).

## Bağımlı Olduğu İç Paketleri Ekleme

Repomix paketler arasındaki bağımlılıkları takip etmez, bu yüzden her klasörü tek tek yazın:

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

Bunları bulmak için paketin `package.json` dosyasında kendi paketlerinizin adlarını arayın. pnpm workspace kullanıyorsanız şu komut, paketin klasörünü ve doğrudan ya da dolaylı olarak bağımlı olduğu tüm workspace paketlerinin klasörlerini yazdırır ([pnpm'de filtreleme](https://pnpm.io/filtering)):

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### Bağımlılıkların Çıktıdaki Yerini Azaltma

Yapay zekanın çoğu zaman tek bir paketin tüm koduna, diğerlerinin ise yalnızca yapısına ihtiyacı olur. Bu seçimi kök dizinde bir yapılandırma dosyasına kaydedin, örneğin `repomix.tanstack.json`:

```json
{
  "include": [
    "packages/tanstack-react-query/**",
    "packages/client/**",
    "packages/server/**"
  ],
  "output": {
    "filePath": "tanstack-react-query.xml",
    "patterns": [
      { "pattern": "packages/client/**", "compress": true },
      { "pattern": "packages/server/**", "compress": true }
    ]
  }
}
```

```bash
repomix --config repomix.tanstack.json
```

Bir paketi içeriği olmadan yalnızca ağaçta listelemek için `"compress": true` yerine `"directoryStructureOnly": true` kullanın. Bkz. [Dosya Bazında Dahil Etme Düzeyleri](/tr/guide/configuration#dosya-bazında-dahil-etme-duzeyleri).

## Yapılandırmanın Nerede Duracağını Seçme

Repomix `repomix.config.*` dosyasını yalnızca çalıştırdığınız klasörde arar, ardından global yapılandırmanıza bakar. Üst klasörlerde veya argüman olarak verdiğiniz klasörde arama yapmaz; kökteki yapılandırmayı paketinkiyle birleştirmez.

| Düzen | Nasıl çalıştırılır |
|-------|--------------------|
| Yukarıdaki gibi, kökte her paket için bir yapılandırma dosyası | Kökten: `repomix --config repomix.tanstack.json` |
| Her pakette `repomix.config.json` | Paketin içinden: `cd packages/client && repomix` |

Birden fazla pakete veya tam dizin ağacına ihtiyacınız varsa kökteki düzeni kullanın.

`--config` yalnızca yapılandırma dosyasını seçer. Hangi klasörün işleneceğini değiştirmez:

- `include`, `ignore.customPatterns` ve `output.patterns`, işlenen klasöre göredir. `"include": ["src/**"]` içeren bir yapılandırma `packages/client` içinde çalışır, ancak kökte kullanıldığında kökteki bir `src` klasörünü arar.
- `output.filePath`, Repomix'i çalıştırdığınız klasöre göredir.

`--include`, yapılandırmadaki `include` kalıplarının yerine geçmez, onlara eklenir. Paketleri komut satırında seçmek istiyorsanız kökteki `repomix.config.json` dosyasına `include` yazmayın.

### Hangi Yoksayma Dosyaları Geçerli Olur

| Yoksayma dosyası | Kökten `--include` ile çalıştırma | Paketin içinde çalıştırma veya `repomix packages/client` |
|------------------|-----------------------------------|----------------------------------------------------------|
| Kökteki `.gitignore` | Geçerli | Geçerli |
| Kökteki `.repomixignore` veya `.ignore` | Geçerli | **Geçerli değil** |
| Paketin içindeki bu dosyalardan herhangi biri | O paket için geçerli | Geçerli |

Repomix'i paketlerin içinde çalıştırıyorsanız her paketin ihtiyaç duyduğu kuralları kendi `.repomixignore` dosyasına yazın.

## Token Harcayan Kısımları Bulma ve Azaltma

Önce paketi ölçün, ardından sorunun gerektirmediği kısımları dışarıda bırakın:

```bash
# 3.000 veya daha fazla token içeren klasörler ve dosyalar
repomix --include "packages/client/**" --token-count-tree 3000

# Testleri dışarıda bırak, sonuç yine de 60.000 token'ı aşıyorsa hata ver
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

Sonuç hâlâ çok büyükse, hakkında soru sorduğunuz paketi sıkıştırmadan önce bağımlılıkları yukarıda gösterildiği gibi sıkıştırın. `--compress` ve `--split-output` seçeneklerinin ne zaman işe yaradığı dahil diğer adımlar için bkz. [Üretilen dosya çok büyük](/tr/guide/faq#uretilen-dosya-cok-buyuk-ne-yapmalıyım).

## Bir Pakette Yalnızca Değişen Dosyaların Çıktısını Alma

Kökte çalıştırılan bu komut, tek bir pakette `main` dalından farklı olan dosyaların tam içeriğini çıktıya ekler:

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

Çıktıya eklenecek değişmiş dosya yoksa Repomix hatayla sonlanır. Yeni dosyalar ve `include` içeren yapılandırmalar için bkz. [Yalnızca Değişikliklerinizi Paketleme](/tr/guide/usage#yalnızca-degisikliklerinizi-paketleme).

`--include-diffs` ve `--include-logs`, tek bir paketin çıktısını alırken bile deponun tamamını kapsar.

## CI'da Tek Bir Paketin Çıktısını Alma

Bu GitHub Actions iş akışı, bir pull request paketi değiştirdiğinde çalışır ve çıktı token sınırını aşarsa başarısız olur:

```yaml
name: Pack the client package

on:
  pull_request:
    paths:
      - 'packages/client/**'

permissions:
  contents: read

jobs:
  pack:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
      - name: Pack the package
        run: npx --yes repomix@latest --include "packages/client/**" --token-budget 100000 --output client.xml
      - uses: actions/upload-artifact@v7
        with:
          name: client
          path: client*.xml
```

Burada `npx` kullanılıyor, çünkü [Repomix action'ı](/tr/guide/github-actions) önce kök dizinde `npm install` çalıştırır. Birçok pnpm workspace'inde olduğu gibi kökteki `package.json` dosyasında `workspace:` veya `catalog:` bağımlılıkları varsa bu adım başarısız olur. Diğer depolarda action'ı aynı `include` değeriyle kullanabilirsiniz. Action varsayılan olarak sıkıştırma yapar, bu yüzden kodun tamamını istiyorsanız `compress: false` ayarlayın.

## İlgili Kaynaklar

- [Yapılandırma](/tr/guide/configuration) - Tüm yapılandırma seçenekleri ve yoksayma kuralları
- [Komut Satırı Seçenekleri](/tr/guide/command-line-options) - Tam CLI referansı
- [Kod Sıkıştırma](/tr/guide/code-compress) - `--compress` neleri korur, neleri çıkarır
