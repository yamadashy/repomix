---
title: "Repomix'i GitHub Actions ile Kullanma"
description: "Repomix’i GitHub Actions içinde otomatikleştirerek depoları yapay zeka analizi, CI iş akışları, artifact’ler, kod inceleme ve sıkıştırılmış çıktı için paketleyin."
---

# Repomix'i GitHub Actions ile Kullanma

Repomix'i GitHub Actions iş akışlarınıza entegre ederek kod tabanınızın yapay zeka analizi için paketlenmesi sürecini otomatikleştirebilirsiniz. Bu yöntem; sürekli entegrasyon (CI), kod inceleme veya deponuzu LLM tabanlı araçlar için hazırlama amacıyla oldukça kullanışlıdır.

GitLab CI, diğer CI sistemleri ve kabuk betikleri için [Betikler ve CI](/tr/guide/scripting-and-ci) sayfasına bakın.

## Temel Kullanım

Deponuzu paketlemek için iş akışı YAML dosyanıza aşağıdaki adımı ekleyin:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.xml
```

## Farklı Çıktı Formatlarını Kullanma

`style` parametresiyle farklı çıktı formatları belirtebilirsiniz (varsayılan değer `xml`'dir). Hangisini seçeceğiniz [Çıktı Formatları](/tr/guide/output) sayfasında açıklanır.

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.md
    style: markdown
```

```yaml
- name: Pack repository with Repomix (JSON format)
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    output: repomix-output.json
    style: json
```

## Birden Fazla Dizini Sıkıştırarak Paketleme

Birden fazla dizin, dahil etme/hariç tutma kalıpları belirtebilir ve akıllı sıkıştırmayı etkinleştirebilirsiniz:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    directories: src tests
    include: "**/*.ts,**/*.md"
    ignore: "**/*.test.ts"
    output: repomix-output.xml
    compress: true
```

Action kodu varsayılan olarak sıkıştırır, bu yüzden [fonksiyon gövdelerinin çoğu çıktıda yer almaz](/tr/guide/code-compress). Sıkıştırmayı kapatmak için `compress: false` ayarlayın ve yapılandırma dosyanızdaki `output.compress` ile `output.patterns` ayarlarının onu yeniden açmadığından emin olun.

## Çıktıyı Artifact Olarak Yükleme

Paketlenmiş dosyayı sonraki iş akışı adımlarında kullanabilmek veya indirilebilir hale getirmek için artifact olarak yükleyin:

```yaml
- name: Pack repository with Repomix
  uses: yamadashy/repomix/.github/actions/repomix@main
  with:
    directories: src
    output: repomix-output.xml
    compress: true

- name: Upload Repomix output
  uses: actions/upload-artifact@v7
  with:
    name: repomix-output
    path: repomix-output.xml
```

Repomix, [güvenlik kontrolünün](/tr/guide/security) gizli bilgi bulduğu dosyaları çıktıya eklemez; yine de artifact'i paylaşmadan önce çıktıyı gözden geçirin.

## Action Girdileri

| Ad                | Açıklama                                              | Varsayılan           |
|-------------------|-------------------------------------------------------|----------------------|
| `directories`     | Paketlenecek dizinlerin boşlukla ayrılmış listesi     | `.`                  |
| `include`         | Dahil edilecek glob kalıplarının virgülle ayrılmış listesi | `""`            |
| `ignore`          | Hariç tutulacak `.gitignore` kalıplarının virgülle ayrılmış listesi | `""`           |
| `output`          | Çıktı dosyasının yolu                                 | `repomix-output.xml` |
| `compress`        | Akıllı sıkıştırmayı etkinleştir                       | `true`               |
| `style`           | Çıktı stili (xml, markdown, json, plain)              | `xml`                |
| `additional-args` | Repomix için ek CLI argümanları                        | `""`                 |
| `repomix-version` | Yüklenecek npm paketinin sürümü                        | `latest`             |
| `node-version`    | Kullanılacak Node.js sürümü                            | `26`                 |

## Action Çıktıları

| Ad            | Açıklama                          |
|---------------|-----------------------------------|
| `output_file` | Oluşturulan çıktı dosyasının yolu |

## Örnek: Tam İş Akışı

Repomix kullanan eksiksiz bir GitHub Actions iş akışı örneği:

```yaml
name: Pack repository with Repomix

on:
  workflow_dispatch:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  pack-repo:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v7

      - name: Pack repository with Repomix
        uses: yamadashy/repomix/.github/actions/repomix@main
        with:
          output: repomix-output.xml

      - name: Upload Repomix output
        uses: actions/upload-artifact@v7
        with:
          name: repomix-output.xml
          path: repomix-output.xml
          retention-days: 30
```

[Tam iş akışı örneğine](https://github.com/yamadashy/repomix/blob/main/.github/workflows/pack-repository.yml) göz atın.
