---
title: Repomix को लाइब्रेरी के रूप में उपयोग करना
description: अपने Node.js एप्लिकेशन में Repomix से लोकल डायरेक्टरी या रिमोट रिपॉजिटरी को AI के लिए एक फ़ाइल में पैक करें। कोर API से हर फ़ाइल के टोकन गिनें।
---

# Repomix को लाइब्रेरी के रूप में उपयोग करना

आप Repomix को कमांड लाइन से चलाने के अलावा अपने Node.js एप्लिकेशन में भी सीधे इस्तेमाल कर सकते हैं। यह JavaScript और TypeScript दोनों के साथ काम करता है। नीचे दिए गए उदाहरण TypeScript में हैं।

## इंस्टॉलेशन

अपने प्रोजेक्ट में Repomix को डिपेंडेंसी के रूप में इंस्टॉल करें।

```bash
npm install repomix
```

अगर आप Yarn या pnpm इस्तेमाल करते हैं, तो `yarn add repomix` या `pnpm add repomix` चलाएँ।

## बुनियादी उपयोग

शुरुआत करने का सबसे आसान तरीका `runCli` फ़ंक्शन है। इसे पैक की जाने वाली डायरेक्टरी की सूची, वर्किंग डायरेक्टरी और [कमांड लाइन विकल्पों](../command-line-options.md) के अनुरूप `CliOptions` दें। इस उदाहरण में `packProject()` मौजूदा डायरेक्टरी का कोड कंप्रेस करके `output.xml` में लिखता है।

```typescript
import { runCli, type CliOptions } from 'repomix';

// मौजूदा डायरेक्टरी को चुने हुए विकल्पों के साथ प्रोसेस करें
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

`version: true` जैसे कुछ विकल्पों के साथ `runCli` कोई परिणाम नहीं लौटाता। इसलिए उदाहरण में `?.` का इस्तेमाल किया गया है। पैकिंग पूरी होने पर `result.packResult` में ये आँकड़े मिलते हैं।

- `totalFiles` - प्रोसेस की गई फ़ाइलों की संख्या
- `totalCharacters` - पूरे आउटपुट में अक्षरों की कुल संख्या
- `totalTokens` - पूरे आउटपुट में टोकन की कुल संख्या, जिससे आप जाँच सकते हैं कि आउटपुट LLM की कॉन्टेक्स्ट सीमा में आता है या नहीं
- `fileCharCounts` - हर फ़ाइल में अक्षरों की संख्या, फ़ाइल के पथ के अनुसार
- `fileTokenCounts` - हर फ़ाइल में टोकन की संख्या, फ़ाइल के पथ के अनुसार

स्थानीय डायरेक्टरी पैक करते समय `runCli` भी CLI की तरह कॉन्फ़िगरेशन फ़ाइल लोड करता है: डिफ़ॉल्ट रूप से वर्किंग डायरेक्टरी की फ़ाइल, और वह न हो तो ग्लोबल फ़ाइल। यह फ़ाइल आपके दिए गए विकल्पों के साथ कैसे मिलती है, यह जानने के लिए [कॉन्फ़िगरेशन](/hi/guide/configuration) देखें।

फ़ाइलें चुनने या छोड़ने के लिए `include` और `ignore` में पैटर्न को कॉमा से अलग करके एक स्ट्रिंग में दें। `removeComments` से कोड की टिप्पणियाँ हटा सकते हैं, `securityCheck` से सुरक्षा जाँच नियंत्रित कर सकते हैं और `tokenCountEncoding` से टोकन गिनने की एन्कोडिंग चुन सकते हैं।

प्रगति की जानकारी पाने के लिए `runCli` के चौथे आर्ग्युमेंट के रूप में कॉलबैक दें। इसे हर बार एक स्ट्रिंग मिलती है। त्रुटियाँ सँभालने के लिए `await packProject()` को `try...catch` में रखें। अगर आपको पूरा आउटपुट एक स्ट्रिंग के रूप में चाहिए, तो पैकिंग के बाद `output.xml` पढ़ें।

## रिमोट रिपॉजिटरी प्रोसेस करना

रिमोट रिपॉजिटरी डाउनलोड करके पैक करने के लिए `remote` में उसका URL दें। कोई खास ब्रांच या टैग चुनने के लिए `remoteBranch` का इस्तेमाल करें।

```typescript
import { runCli, type CliOptions } from 'repomix';

// GitHub रिपॉजिटरी डाउनलोड करके प्रोसेस करें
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
> सुरक्षा के लिए Repomix डिफ़ॉल्ट रूप से रिमोट रिपॉजिटरी की कॉन्फ़िगरेशन फ़ाइलें लोड नहीं करता। अगर आपको रिपॉजिटरी की कॉन्फ़िगरेशन पर भरोसा है, तो विकल्पों में `remoteTrustConfig: true` जोड़ें या एनवायरनमेंट वेरिएबल `REPOMIX_REMOTE_TRUST_CONFIG=true` सेट करें।

## कोर कंपोनेंट का उपयोग करना

अगर आप हर चरण को खुद नियंत्रित करना चाहते हैं, तो Repomix के लो-लेवल API का सीधे इस्तेमाल करें। इस उदाहरण में `mergeConfigs` डिफ़ॉल्ट सेटिंग्स से कॉन्फ़िगरेशन तैयार करता है। टोकन गिनने से पहले `await tokenCounter.init()` ज़रूर चलाएँ।

```typescript
import { mergeConfigs, searchFiles, collectFiles, processFiles, TokenCounter } from 'repomix';

async function analyzeFiles(directory: string) {
  // फ़ाइलें खोजें और उनकी सामग्री पढ़ें
  const config = mergeConfigs(directory, {}, {});
  const { filePaths } = await searchFiles(directory, config);
  const { rawFiles } = await collectFiles(filePaths, directory, config);
  const processedFiles = await processFiles(rawFiles, config, () => {});

  // टोकन गिनें
  const tokenCounter = new TokenCounter('o200k_base');
  await tokenCounter.init();

  // विश्लेषण के नतीजे लौटाएँ
  return processedFiles.map(file => ({
    path: file.path,
    tokens: tokenCounter.countTokens(file.content)
  }));
}
```

## बंडलिंग

Rolldown या esbuild जैसे टूल से Repomix को बंडल करते समय `tinypool` को बाहरी डिपेंडेंसी (`external`) के रूप में रखें। यह वर्कर थ्रेड शुरू करने के लिए फ़ाइल पथ का इस्तेमाल करता है।

इन WASM फ़ाइलों को भी कॉपी करें।

- कोड कंप्रेशन के लिए `web-tree-sitter.wasm` को बंडल की गई JavaScript फ़ाइल वाली डायरेक्टरी में रखें।
- अलग-अलग भाषाओं की Tree-sitter WASM फ़ाइलें उस डायरेक्टरी में रखें जिसका पथ `REPOMIX_WASM_DIR` एनवायरनमेंट वेरिएबल में दिया गया है।

इसका एक उदाहरण [website/server/scripts/bundle.mjs](https://github.com/yamadashy/repomix/blob/main/website/server/scripts/bundle.mjs) में देखें।

## वास्तविक उदाहरण

[repomix.com](https://repomix.com/hi/) रिमोट रिपॉजिटरी को प्रोसेस करने के लिए सर्वर पर Repomix लाइब्रेरी का इस्तेमाल करता है। इसका कोड [website/server/src/domains/pack/remoteRepo.ts](https://github.com/yamadashy/repomix/blob/main/website/server/src/domains/pack/remoteRepo.ts) में देखें।

[Repomix में योगदान देने की गाइड](/hi/guide/development/) और [AI-सहायक विकास के टिप्स](/hi/guide/tips/best-practices) भी देखें।
