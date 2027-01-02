---
title: "Repomix ile Başlarken"
description: "Repomix ile kod tabanınızı tek dosyada paketleyin, ChatGPT, Claude veya Gemini’ye ekleyip ilk sorunuzu sorun. Dosya çok büyükse yapılacaklar da anlatılır."
---

# Repomix ile Başlarken

<script setup>
import HomeBadges from '../../../components/HomeBadges.vue'
import YouTubeVideo from '../../../components/YouTubeVideo.vue'
import { VIDEO_IDS } from '../../../utils/videos'
</script>

Repomix, tüm deponuzu tek bir yapay zeka dostu dosyada paketleyen bir araçtır. ChatGPT, Claude, Gemini, Grok, DeepSeek, Perplexity, Gemma, Llama ve daha fazlası gibi Büyük Dil Modelleri'ne (LLM) kod tabanınızı beslemek için tasarlanmıştır.

<YouTubeVideo :videoId="VIDEO_IDS.REPOMIX_DEMO" />

<HomeBadges />

<br>
<llm-exclude>
<!--@include: ../../shared/sponsors-section.md-->
</llm-exclude>

## Hızlı Başlangıç

Proje dizininizde şu komutu çalıştırın:

```bash
npx repomix@latest
```

Hepsi bu kadar! Tüm deponuzu yapay zeka dostu bir formatta içeren bir `repomix-output.xml` dosyası oluşturulacak.

## Kod tabanınızı ChatGPT, Claude veya Gemini’ye verin {#give-your-codebase-to-an-ai}

Adımlar, dosya kabul eden tüm yapay zeka sohbetlerinde aynıdır.

1. **Kodu paketleyin.** Projenizde `npx repomix@latest` komutunu çalıştırın. GitHub’daki bir depo için [repomix.com’u veya deponun URL’sini de kullanabilirsiniz](/tr/guide/remote-repository-processing).
2. **Dosyayı ekleyin.** Yeni bir sohbet başlatın ve repomix.com’dan indirdiğiniz dosyayı veya `repomix-output.xml` dosyasını ekleyin. İçeriğini yapıştırmayın, çünkü bir kod tabanının tamamı genellikle mesaj kutusu için fazla uzundur.
3. **Ne istediğinizi söyleyin.** Görevi belirtin ve yanıtı kontrol edebilmek için dosya yollarını isteyin:

   ```text
   Ekteki dosya, tek bir dosyada paketlenmiş tüm depomu içeriyor.
   E-posta ile parola sıfırlama eklemek istiyorum.
   Hangi dosyaların değişmesi gerekiyor ve neden? Dosya yollarını ver.
   Henüz kod yazma.
   ```

Araç `.xml` dosyalarını kabul etmiyorsa `.txt` dosyası için `--style plain -o repomix-output.txt`, `.md` dosyası için `--style markdown -o repomix-output.md` kullanın.

**Birkaç küçük dosya için** bunun yerine içeriği yapıştırabilirsiniz. `--copy`, sonucu panonuza da kopyalar:

```bash
npx repomix@latest --include "src/auth/**" --copy
```

**Dosya çok büyükse** `--include` ile yalnızca sorunuzla ilgili klasörleri paketleyin. Diğer seçenekler [Üretilen dosya çok büyük](/tr/guide/faq#uretilen-dosya-cok-buyuk-ne-yapmalıyım) bölümünde listelenir.

Dosya türleri ve boyut sınırları araca ve planınıza bağlıdır. [ChatGPT](https://help.openai.com/tr-tr/articles/8555545-uploading-files-audio-and-videos-to-chatgpt), [Claude](https://support.claude.com/en/articles/8241126-upload-files-to-claude) ve [Gemini](https://support.google.com/gemini/answer/14903178?hl=tr) resmi yardım sayfalarına bakın.

Bir dosya eklediğinizde içeriği o hizmete gönderilir. `repomix` komutu, bilinen türde gizli bilgiler (secret) bulduğu dosyaları dışarıda bırakır, ancak hepsini bulamaz. Bu yüzden özel kodu paylaşmadan önce dosyayı kontrol edin. Bkz. [Güvenlik](/tr/guide/security).

Yapay zeka tüm kod tabanınızı analiz ederek kapsamlı içgörüler sunar:

![Repomix File Usage 1](/images/docs/repomix-file-usage-1.png)

Belirli değişiklikleri tartışırken yapay zeka kod üretmenize yardımcı olabilir. Claude'un Artifacts gibi özellikleriyle, birbirine bağımlı birden fazla dosya bile alabilirsiniz:

![Repomix File Usage 2](/images/docs/repomix-file-usage-2.png)

## Neden Repomix?

Repomix'in gücü, ChatGPT, Claude, Gemini, Grok gibi abonelik tabanlı hizmetlerle maliyet kaygısı olmadan çalışabilmesinden gelir. Aynı zamanda dosya gezinme ihtiyacını ortadan kaldıran tam kod tabanı bağlamı sunarak analizi daha hızlı ve çoğu zaman daha doğru hale getirir.

Tüm kod tabanı bağlam olarak mevcut olduğunda Repomix; uygulama planlaması, hata araştırması, üçüncü taraf kütüphane güvenlik kontrolleri, dokümantasyon üretimi ve çok daha fazlası dahil olmak üzere geniş bir kullanım yelpazesine olanak tanır.

## Temel Özellikler

- **Yapay Zeka İçin Optimize Çıktı**: Kod tabanınızı yapay zekanın kolayca işleyebileceği biçimde düzenler
- **Token Sayımı**: LLM bağlam limitleri için token kullanımını takip eder
- **Git Farkındalıklı**: `.gitignore` ve `.git/info/exclude` dosyalarınıza uyar
- **Güvenlik Odaklı**: Hassas bilgileri tespit eder
- **Çoklu Çıktı Formatları**: Düz metin, XML veya Markdown arasında seçim yapın

## Sırada Ne Var?

- [Kurulum Rehberi](/tr/guide/installation): Repomix'i kurmanın farklı yolları
- [Kullanım Rehberi](/tr/guide/usage): Temel ve gelişmiş özellikler hakkında bilgi edinin
- [Yapılandırma](/tr/guide/configuration): Repomix'i ihtiyaçlarınıza göre özelleştirin
- [Güvenlik Özellikleri](/tr/guide/security): Güvenlik kontrolleri hakkında bilgi edinin
- [Çıktı Formatları](/tr/guide/output): AI modeliniz için en iyi formatı seçin
- [MCP Sunucusu](/tr/guide/mcp-server): Repomix'i AI asistanlarıyla doğrudan entegre edin

## Topluluk

Şu konular için [Discord topluluğumuza](https://discord.gg/wNYzTwZFku) katılın:
- Repomix ile ilgili yardım alma
- Deneyimlerinizi paylaşma
- Yeni özellik önerme
- Diğer kullanıcılarla bağlantı kurma

## Destek

Bir hata mı buldunuz ya da yardıma mı ihtiyacınız var?
- [GitHub'da bir sorun açın](https://github.com/yamadashy/repomix/issues)
- Discord sunucumuza katılın
- [Belgelere](https://repomix.com) göz atın
