---
title: "Repomix'i Kütüphane Olarak Kullanma"
description: "Repomix’i Node.js kütüphanesi olarak kullanarak yerel dizinleri veya uzak depoları paketleyin, temel API’lere erişin ve yapay zekaya hazır kod tabanı çıktısını uygulamalara entegre edin."
---

# Repomix'i Kütüphane Olarak Kullanma

Repomix'i yalnızca bir CLI aracı olarak kullanmakla kalmayıp, işlevselliğini doğrudan Node.js uygulamalarınıza da entegre edebilirsiniz.

## Kurulum

Repomix'i projenize bağımlılık olarak yükleyin:

```bash
npm install repomix
```

## Temel Kullanım

`runCli` fonksiyonuna sırasıyla paketlenecek dizinleri içeren bir dizi, çalışma dizini ve seçenekleri geçirin.

```typescript
import { runCli, type CliOptions } from 'repomix';

// Process current directory with custom options
async function packProject() {
  const options: CliOptions = {
    output: 'output.xml',
    style: 'xml',
    compress: true,
    quiet: true
  };

  const result = await runCli(['.'], process.cwd(), options);
  return result?.packResult;
}
```

`version: true` gibi seçenekler kullanıldığında `runCli` bir değer döndürmediği için bu örnekte `?.` kullanılır.

`result.packResult`, işlenen dosyalar hakkında aşağıdaki bilgileri içerir:
- `totalFiles`: İşlenen dosya sayısı
- `totalCharacters`: Toplam karakter sayısı
- `totalTokens`: Toplam token sayısı (LLM bağlam sınırları için kullanışlıdır)
- `fileCharCounts`: Dosya başına karakter sayısı
- `fileTokenCounts`: Dosya başına token sayısı

Yerel dizinlerde `runCli`, CLI gibi bir yapılandırma dosyası da yükler: varsayılan olarak çalışma dizinindekini, o yoksa genel yapılandırma dosyasını. Dosyanın verdiğiniz seçeneklerle nasıl birleştiğini öğrenmek için [Yapılandırma](/tr/guide/configuration) sayfasına bakın.

## Uzak Depoları İşleme

Uzak bir depoyu indirip paketlemek için deponun URL’sini `remote` seçeneğine verin.

```typescript
import { runCli, type CliOptions } from 'repomix';

// GitHub deposunu indir ve işle
async function processRemoteRepo(repoUrl: string) {
  const options: CliOptions = {
    remote: repoUrl,
    output: 'output.xml',
    compress: true
  };

  return await runCli(['.'], process.cwd(), options);
}
```

> [!NOTE]
> Güvenlik nedeniyle, uzak depolardaki yapılandırma dosyaları varsayılan olarak yüklenmez. Uzak bir deponun yapılandırmasına güvenmek için seçeneklere `remoteTrustConfig: true` ekleyin veya `REPOMIX_REMOTE_TRUST_CONFIG=true` ortam değişkenini ayarlayın.

## Temel Bileşenleri Kullanma

Daha fazla kontrol için Repomix'in alt düzey API'lerini doğrudan kullanabilirsiniz:

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // Find and collect files
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // Count tokens
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // Return analysis results
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## Paketleme

Repomix'i Rolldown veya esbuild gibi araçlarla paketlerken bazı bağımlılıkların harici kalması ve WASM dosyalarının kopyalanması gerekir:

**Harici bırakılması gereken bağımlılıklar (paketlenemez):**
- `tinypool` - Dosya yollarını kullanarak worker thread'leri başlatır

**Kopyalanması gereken WASM dosyaları:**
- `web-tree-sitter.wasm` → Paketlenmiş JS ile aynı dizine (kod sıkıştırma özelliği için gereklidir)
- Tree-sitter dil dosyaları → `REPOMIX_WASM_DIR` ortam değişkeniyle belirtilen dizine

Çalışan bir örnek için [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs) dosyasına bakın.

## Gerçek Dünya Örneği

Repomix web sitesi ([repomix.com](https://repomix.com)), uzak depoları işlemek için Repomix'i kütüphane olarak kullanmaktadır. Uygulamayı [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts) dosyasında inceleyebilirsiniz.
