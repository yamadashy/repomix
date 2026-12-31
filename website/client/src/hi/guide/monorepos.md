---
title: मोनोरेपो और बड़ी रिपॉजिटरी
description: Repomix से मोनोरेपो का एक पैकेज पैक करें, जिन आंतरिक पैकेजों पर वह निर्भर है उन्हें जोड़ें, कॉन्फ़िग और इग्नोर फ़ाइलें सेट करें, टोकन घटाएँ और इसे CI में चलाएँ।
---

# मोनोरेपो और बड़ी रिपॉजिटरी

Repomix को मोनोरेपो के रूट से चलाएँ और `--include` से पैकेज चुनें:

```bash
repomix --include "packages/client/**"
```

इस पेज के उदाहरणों में pnpm वर्कस्पेस [tRPC](https://github.com/trpc/trpc) के फ़ोल्डरों के नाम हैं। उनकी जगह अपने फ़ोल्डरों के नाम लिखें।

## एक पैकेज पैक करें

AI को यह दिखाने के लिए कि पैकेज रिपॉजिटरी में कहाँ है, `--include-full-directory-structure` जोड़ें:

```bash
repomix --include "packages/client/**" --include-full-directory-structure
```

सिर्फ़ `packages/client` की फ़ाइलें पैक होती हैं, लेकिन डायरेक्टरी ट्री में पूरी रिपॉजिटरी दिखती है। बड़ी रिपॉजिटरी में ट्री खुद ही बहुत सारे टोकन लेता है, इसलिए अगर सवाल सिर्फ़ उसी पैकेज के बारे में है तो यह विकल्प न जोड़ें।

`repomix packages/client` से भी एक पैकेज पैक होता है, लेकिन तब वही फ़ोल्डर रूट माना जाता है। फ़ाइलों के पथ उसी के सापेक्ष होते हैं (`src/index.ts`), और ट्री में बाकी रिपॉजिटरी नहीं दिखाई जा सकती।

अगर रिपॉजिटरी GitHub पर है और आपने उसे क्लोन नहीं किया है, तो `--include` वाली कमांड में `--remote owner/repo` जोड़ें। [GitHub रिपॉजिटरी को एक टेक्स्ट फ़ाइल में बदलें](/hi/guide/remote-repository-processing) देखें।

## वे आंतरिक पैकेज जोड़ें जिन पर यह निर्भर है

Repomix पैकेजों की निर्भरताएँ अपने-आप शामिल नहीं करता, इसलिए हर फ़ोल्डर खुद लिखें:

```bash
repomix --include "packages/tanstack-react-query/**,packages/client/**,packages/server/**"
```

ज़रूरी पैकेज जानने के लिए, उस पैकेज की `package.json` में अपनी रिपॉजिटरी के पैकेजों के नाम खोजें। pnpm वर्कस्पेस में यह कमांड उस पैकेज का फ़ोल्डर दिखाती है, और वर्कस्पेस के उन सभी पैकेजों के फ़ोल्डर भी जिन पर वह सीधे या परोक्ष रूप से निर्भर है ([pnpm फ़िल्टरिंग](https://pnpm.io/filtering)):

```bash
pnpm --filter "@trpc/tanstack-react-query..." list --depth -1 --parseable
```

### आउटपुट में निर्भरताओं का हिस्सा घटाएँ

अक्सर AI को एक पैकेज का पूरा कोड चाहिए होता है और बाकी पैकेजों की सिर्फ़ संरचना। पैकेजों का यह चुनाव रूट की एक कॉन्फ़िग फ़ाइल में सहेज लें, जैसे `repomix.tanstack.json`:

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

किसी पैकेज को उसकी सामग्री के बिना सिर्फ़ ट्री में दिखाने के लिए `"compress": true` की जगह `"directoryStructureOnly": true` लिखें। [प्रति-फ़ाइल समावेशन स्तर](/hi/guide/configuration#प्रति-फ़ाइल-समावेशन-स्तर) देखें।

## तय करें कि कॉन्फ़िग कहाँ रखनी है

Repomix `repomix.config.*` को सिर्फ़ उस फ़ोल्डर में खोजता है जहाँ से आप उसे चलाते हैं, और वहाँ न मिलने पर आपकी ग्लोबल कॉन्फ़िग खोजता है। वह ऊपर के फ़ोल्डरों में या आर्ग्युमेंट में दिए गए फ़ोल्डर में नहीं खोजता, और रूट की कॉन्फ़िग को पैकेज की कॉन्फ़िग के साथ मर्ज भी नहीं करता।

| सेटअप | कैसे चलाएँ |
|-------|------------|
| ऊपर की तरह, रूट में हर पैकेज के लिए एक कॉन्फ़िग फ़ाइल | रूट से: `repomix --config repomix.tanstack.json` |
| हर पैकेज में `repomix.config.json` | पैकेज से: `cd packages/client && repomix` |

अगर आपको कई पैकेज या पूरा डायरेक्टरी ट्री चाहिए, तो रूट वाला सेटअप चुनें।

`--config` सिर्फ़ कॉन्फ़िग फ़ाइल चुनता है। इससे पैक होने वाला फ़ोल्डर नहीं बदलता:

- `include`, `ignore.customPatterns` और `output.patterns` पैक होने वाले फ़ोल्डर के सापेक्ष होते हैं। `"include": ["src/**"]` वाली कॉन्फ़िग `packages/client` के अंदर काम करती है, लेकिन रूट में वह वहीं का `src` फ़ोल्डर खोजती है।
- `output.filePath` उस फ़ोल्डर के सापेक्ष होता है जहाँ से आप Repomix चलाते हैं।

`--include` के पैटर्न कॉन्फ़िग के `include` पैटर्न में जुड़ते हैं, उनकी जगह नहीं लेते। अगर आप कमांड लाइन पर पैकेज चुनना चाहते हैं, तो रूट की `repomix.config.json` में `include` न लिखें।

### कौन-सी इग्नोर फ़ाइलें लागू होती हैं

| इग्नोर फ़ाइल | रूट से `--include` के साथ चलाने पर | पैकेज में चलाने पर, या `repomix packages/client` |
|--------------|------------------------------------|--------------------------------------------------|
| रूट की `.gitignore` | लागू होती है | लागू होती है |
| रूट की `.repomixignore` या `.ignore` | लागू होती है | **लागू नहीं होती** |
| पैकेज के अंदर इनमें से कोई भी फ़ाइल | उसी पैकेज पर लागू होती है | लागू होती है |

अगर आप Repomix को पैकेजों के अंदर चलाते हैं, तो हर पैकेज के ज़रूरी नियम उसकी अपनी `.repomixignore` में लिखें।

## पता करें कि टोकन कहाँ खर्च हो रहे हैं और उन्हें घटाएँ

पहले पैकेज के टोकन मापें, फिर वह सब आउटपुट से बाहर रखें जिसकी सवाल के लिए ज़रूरत नहीं है:

```bash
# 3,000 या उससे ज़्यादा टोकन वाले फ़ोल्डर और फ़ाइलें
repomix --include "packages/client/**" --token-count-tree 3000

# टेस्ट शामिल न करें, और नतीजा फिर भी 60,000 टोकन से ज़्यादा हो तो त्रुटि के साथ बंद करें
repomix --include "packages/client/**" --ignore "**/*.test.ts,**/__tests__/**" --token-budget 60000
```

अगर नतीजा अब भी बहुत बड़ा है, तो जिस पैकेज के बारे में सवाल है उसे कम्प्रेस करने से पहले, ऊपर बताए तरीके से उसकी निर्भरताओं को कम्प्रेस करें। बाकी चरण [Generated file बहुत बड़ी है](/hi/guide/faq#generated-file-बहुत-बड़ी-है।-क्या-करें) में हैं, और वहाँ यह भी बताया गया है कि `--compress` और `--split-output` कब काम आते हैं।

## पैकेज में सिर्फ़ बदली हुई फ़ाइलें पैक करें

रूट से चलाने पर यह कमांड एक पैकेज की उन फ़ाइलों की पूरी सामग्री पैक करती है जो `main` से अलग हैं:

```bash
git -c core.quotePath=false diff --name-only --diff-filter=d main -- packages/client | repomix --stdin
```

अगर पैक करने के लिए कोई बदली हुई फ़ाइल नहीं है, तो Repomix त्रुटि के साथ बंद हो जाता है। नई फ़ाइलों और `include` वाली कॉन्फ़िग के बारे में [केवल अपने बदलाव पैक करें](/hi/guide/usage#केवल-अपने-बदलाव-पैक-करें) देखें।

`--include-diffs` और `--include-logs` में पूरी रिपॉजिटरी के बदलाव और लॉग आते हैं, चाहे आप एक ही पैकेज पैक कर रहे हों।

## CI में एक पैकेज पैक करें

यह GitHub Actions वर्कफ़्लो तब चलता है जब कोई पुल रिक्वेस्ट पैकेज में बदलाव करती है, और आउटपुट टोकन की सीमा से ज़्यादा होने पर फ़ेल हो जाता है:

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

इसमें `npx` का उपयोग इसलिए है कि [Repomix action](/hi/guide/github-actions) पहले रूट में `npm install` चलाता है। अगर रूट की `package.json` में `workspace:` या `catalog:` वाली निर्भरताएँ हैं, जैसा कई pnpm वर्कस्पेस में होता है, तो वह इंस्टॉल फ़ेल हो जाता है। दूसरी रिपॉजिटरी में आप उसी `include` मान के साथ action का उपयोग कर सकते हैं। action डिफ़ॉल्ट रूप से कोड को कम्प्रेस करता है, इसलिए पूरा कोड चाहिए तो `compress: false` सेट करें।

## संबंधित संसाधन

- [कॉन्फिगरेशन](/hi/guide/configuration) - सभी कॉन्फ़िग विकल्प और इग्नोर नियम
- [कमांड लाइन विकल्प](/hi/guide/command-line-options) - पूर्ण CLI संदर्भ
- [कोड कम्प्रेशन](/hi/guide/code-compress) - `--compress` क्या रखता है और क्या छोड़ता है
