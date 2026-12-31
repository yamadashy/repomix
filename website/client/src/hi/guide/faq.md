---
title: FAQ और समस्या निवारण
description: Repomix में private repositories, C# और Python support, MCP-compatible agents, output formats, token reduction, security checks और AI workflows के बारे में आम सवालों के जवाब।
---

# FAQ और समस्या निवारण

यह पेज सही Repomix workflow चुनने, बड़े output को कम करने और AI assistants के लिए codebase context तैयार करने में मदद करता है।

## आम सवाल

### Repomix किस काम आता है?

Repomix repository को एक AI-friendly file में pack करता है। आप ChatGPT, Claude, Gemini या दूसरे assistants को code review, bug investigation, refactoring, documentation और onboarding के लिए पूरा codebase context दे सकते हैं।

### Claude Code, Grok Build (पहले Cursor) या GitHub कनेक्टर के साथ भी क्या Repomix की ज़रूरत है?

अक्सर नहीं। Claude Code और Grok Build (पहले Cursor) जैसे कोडिंग एजेंट काम करते समय आपके प्रोजेक्ट की फ़ाइलें खुद खोजते और पढ़ते हैं, इसलिए रोज़मर्रा के एडिट और डिबगिंग के लिए उसे पहले से पैक करने की ज़रूरत नहीं है। अगर आपका कोड GitHub पर है और आपका AI चैट उससे जुड़ सकता है, तो कनेक्टर भी काफ़ी हो सकता है।

Repomix इन स्थितियों में उपयोगी है:

- **AI कोड तक नहीं पहुँच सकता।** जैसे, आप बिना कनेक्टर वाला चैट या लोकल मॉडल इस्तेमाल करते हैं, या कोड GitHub पर नहीं है।
- **आप ठीक-ठीक तय करना चाहते हैं कि मॉडल क्या पढ़े**, या कई मॉडलों या लोगों को एक ही इनपुट देना चाहते हैं।
- **सवाल पूरे कोडबेस के बारे में है**, जैसे उसके आर्किटेक्चर के बारे में, और पैक की गई फ़ाइल कॉन्टेक्स्ट विंडो में आ जाती है।

पैक की गई फ़ाइल में उसी समय का कोड होता है, इसलिए कोड बदलने के बाद दोबारा पैक करें।

आप दोनों का साथ में उपयोग भी कर सकते हैं: [MCP सर्वर](/hi/guide/mcp-server) या [Claude Code प्लगइन्स](/hi/guide/claude-code-plugins) के साथ एजेंट खुद Repomix चला सकता है, जैसे ऐसी GitHub रिपॉजिटरी पढ़ने के लिए जिसे आपने क्लोन नहीं किया है।

### Repomix, gitingest से कैसे अलग है?

दोनों किसी रिपॉजिटरी या लोकल फ़ोल्डर को LLM के लिए टेक्स्ट में बदलते हैं। फ़र्क इसमें है कि उन्हें कैसे चलाया जाता है और वे और क्या कर सकते हैं। किसी सार्वजनिक GitHub रिपॉजिटरी को जल्दी से देखने के लिए दोनों ठीक हैं।

[Gitingest](https://github.com/coderamp-labs/gitingest) बेहतर विकल्प है जब आप:

- GitHub URL में `hub` को `ingest` से बदलकर रिपॉजिटरी खोलना चाहते हैं
- किसी एक फ़ोल्डर को उसके GitHub URL से पैक करना चाहते हैं (Repomix URL में दिए गए फ़ोल्डर को अनदेखा करता है और उसे `--include` चाहिए)
- GitHub टोकन के साथ ब्राउज़र में निजी रिपॉजिटरी पढ़ना चाहते हैं (repomix.com केवल सार्वजनिक रिपॉजिटरी के URL स्वीकार करता है)
- उसे Python या Jupyter नोटबुक से चलाना चाहते हैं

Repomix बेहतर विकल्प है जब आप:

- [`--compress`](/hi/guide/code-compress) से कोड की केवल संरचना रखना चाहते हैं, या आउटपुट को कई फ़ाइलों में बाँटना चाहते हैं
- कमांड चलाते समय फ़ाइलों में [सीक्रेट](/hi/guide/security) की जांच करवाना चाहते हैं
- XML, Markdown, JSON और प्लेन टेक्स्ट में से चुनना चाहते हैं
- [MCP सर्वर](/hi/guide/mcp-server) के ज़रिए AI एजेंट से कोड पैक और सर्च करवाना चाहते हैं

### क्या Repomix private repositories के साथ काम करता है?

हाँ। जिस checkout तक आपकी machine की access है, उसमें Repomix local रूप से चलाएँ:

```bash
repomix
```

Generated file को किसी external AI service से share करने से पहले ज़रूर review करें।

### क्या public GitHub repository को clone किए बिना process किया जा सकता है?

हाँ। `--remote` के साथ shorthand या full URL दें:

```bash
npx repomix --remote yamadashy/repomix
npx repomix --remote https://github.com/yamadashy/repomix
```

GitHub URL में ब्रांच, टैग या कमिट बताया जा सकता है। अगर URL में सबफ़ोल्डर का पाथ है, तो CLI चेतावनी देता है, उस पाथ को अनदेखा करता है और पूरी रिपॉजिटरी पैक करता है। फ़ोल्डर चुनने के लिए `--include "path/**"` का उपयोग करें।

### कौन सा output format चुनना चाहिए?

अगर निश्चित न हों तो default XML से शुरू करें। Readable conversations के लिए Markdown, automation के लिए JSON और maximum compatibility के लिए plain text उपयोग करें।

```bash
repomix --style markdown
repomix --style json
```

देखें [Output Formats](/hi/guide/output)।

### आउटपुट फॉर्मेट कैसे बदलें?

`--style` विकल्प का उपयोग करें:

```bash
repomix --style markdown
repomix --style json
repomix --style plain
```

विस्तृत तुलना के लिए [आउटपुट फॉर्मेट](/hi/guide/output) देखें।

### क्या AI असिस्टेंट के लिए कस्टम निर्देश जोड़े जा सकते हैं?

हाँ। `repomix.config.json` में `output.instructionFilePath` का उपयोग करें या हेडर टेक्स्ट दें, ताकि आउटपुट में प्रोजेक्ट से जुड़े निर्देश शामिल हों। यह कोडिंग मानकों, आर्किटेक्चर नोट्स, रिव्यू के लक्ष्यों और जवाब से जुड़ी शर्तों के लिए उपयोगी है।

उदाहरणों के लिए [कस्टम निर्देश](/hi/guide/custom-instructions) देखें।

## Token usage कम करना

### Generated file बहुत बड़ी है। क्या करें?

सिर्फ़ वे फ़ोल्डर पैक करें जिनके बारे में आपका सवाल है, फिर जो बचे उसे छोटा करें। अगर आपका AI टूल बताता है कि टोकन बहुत ज़्यादा हैं, या फ़ाइल कॉन्टेक्स्ट विंडो में नहीं आती, तो ये चरण इसी क्रम में अपनाएँ और फ़ाइल के आ जाते ही रुक जाएँ।

1. **मापें।** `repomix --token-count-tree 1000` उन फ़ोल्डरों और फ़ाइलों को दिखाता है जिनमें 1,000 या उससे ज़्यादा टोकन हैं। कुल संख्या **Pack Summary** में होती है। Repomix डिफ़ॉल्ट रूप से OpenAI की एन्कोडिंग (`o200k_base`) से टोकन गिनता है। Claude, Gemini और दूसरे मॉडलों के लिए यह संख्या एक अनुमान है, इसलिए कुछ गुंजाइश छोड़ें।
2. **दायरा छोटा करें।** सवाल के लिए ज़रूरी चीज़ें रखें, और टेस्ट, जनरेट की गई फ़ाइलें और डेटा छोड़ दें: `repomix --include "src/auth/**,docs/**" --ignore "**/*.test.ts"`
3. **कम्प्रेस करें।** `--compress` कोड की संरचना रखता है और अधिकांश फंक्शन के अंदर का कोड छोड़ देता है। यह आपके कोड के टोकन 70% तक कम कर सकता है, लेकिन पूरी रिपॉजिटरी पैक करने पर बचत आमतौर पर इससे कम होती है। जो भाषाएँ समर्थित नहीं हैं, उनकी फ़ाइलें कम्प्रेस नहीं होतीं। जब मॉडल को लॉजिक पढ़ना हो, जैसे बग ढूँढने या फंक्शन दोबारा लिखने के लिए, तब इसका उपयोग न करें। आप [सिर्फ़ कुछ फ़ोल्डर भी कम्प्रेस कर सकते हैं](/hi/guide/configuration#प्रति-फ़ाइल-समावेशन-स्तर)।
4. **टिप्पणियाँ हटाएँ।** अगर टिप्पणियों में मॉडल के काम की कोई बात नहीं है, तो `--remove-comments` जोड़ें।
5. **बाँटें।** `--split-output 1mb` तब मदद करता है जब टूल MB में फ़ाइल के आकार की वजह से उसे स्वीकार नहीं करता। सभी हिस्से एक साथ भेजने से टोकन की बचत नहीं होती।
6. **सीमा तय करें।** `--token-budget 100000` के साथ Repomix पहले आउटपुट लिखता है और फिर कुल टोकन 100,000 से ज़्यादा होने पर त्रुटि के साथ बंद होता है। स्क्रिप्ट और CI में इसका उपयोग करें, ताकि आउटपुट बहुत बड़ा होने पर पता चल जाए।

### `--compress` क्या करता है?

`--compress` imports, exports, classes, functions और interfaces जैसी महत्वपूर्ण structure रखता है, लेकिन कई implementation details हटा देता है। यह architecture समझाने के लिए उपयोगी है।

### क्या मुझे टिप्पणियाँ हटानी चाहिए?

जब टिप्पणियाँ ध्यान भटकाएँ या बहुत ज़्यादा टोकन लें, तब `--remove-comments` का उपयोग करें। जिन टिप्पणियों में डोमेन की जानकारी, API कॉन्ट्रैक्ट, चेतावनियाँ या इम्प्लीमेंटेशन के महत्वपूर्ण कारण हों, उन्हें रखें।

समर्थित व्यवहार के लिए [टिप्पणी हटाना](/hi/guide/comment-removal) देखें।

## Security और privacy

### क्या CLI मेरा code upload करता है?

Repomix CLI local रूप से चलता है और output file आपकी machine पर लिखता है। Website और browser extension workflows अलग हैं; [Privacy Policy](/hi/guide/privacy) देखें।

### Repomix secrets को कैसे रोकता है?

Repomix Secretlint-based safety checks उपयोग करता है। इसे extra protection मानें और output हमेशा खुद review करें।

### क्या मुझे पूरा निजी कोडबेस AI असिस्टेंट को भेजना चाहिए?

सिर्फ़ वही कोड भेजें जिसे उस AI प्रदाता के साथ साझा करने की अनुमति आपका संगठन देता है। संवेदनशील प्रोजेक्ट के लिए include पैटर्न का दायरा छोटा रखें, गैर-ज़रूरी फ़ाइलें हटाएँ और जनरेट किए गए आउटपुट की समीक्षा करें। संभव हो तो एंटरप्राइज़ कंट्रोल या अपनी टीम द्वारा स्वीकृत लोकल मॉडल का उपयोग करें।

## समस्या निवारण

### Output में files क्यों missing हैं?

Repomix `.gitignore`, default ignore rules और custom patterns का पालन करता है। `repomix.config.json`, `--ignore` और git ignore rules जाँचें। आम लॉक फ़ाइलें डिफ़ॉल्ट रूप से अनदेखा की जाती हैं। Repomix बाइनरी फ़ाइलों, 50 MB (डिफ़ॉल्ट सीमा, जिसे `input.maxFileSize` से बदला जा सकता है) से बड़ी फ़ाइलों और उन फ़ाइलों की सामग्री भी छोड़ देता है जिनमें सुरक्षा जांच को कोई सीक्रेट मिलता है।

Git की डिफ़ॉल्ट सेटिंग में `git ls-files | repomix --stdin` उन फ़ाइलों को बिना चेतावनी के छोड़ देता है जिनके नाम में गैर-ASCII अक्षर हों, जैसे `सेटिंग.ts`। इसकी जगह `git -c core.quotePath=false ls-files | repomix --stdin` का उपयोग करें।

### Repomix ने वे फ़ाइलें क्यों शामिल कीं जो मुझे नहीं चाहिए थीं?

एक ignore पैटर्न जोड़ें:

```bash
repomix --ignore "dist/**,coverage/**,*.log"
```

इसे हर बार लागू करने के लिए ignore पैटर्न `repomix.config.json` में सहेजें।

### Repomix `toSorted is not a function` या `No such built-in module` एरर देकर रुक जाता है

आपका Node.js बहुत पुराना है। `node --version` से वर्शन जाँचें और [इंस्टॉलेशन](/hi/guide/installation) पेज पर बताया गया या उससे नया वर्शन इंस्टॉल करें। टर्मिनल की चेतावनी में Node.js 20 लिखा हो, तब भी उसी पेज की जानकारी मानें।

### `npx repomix` पुराना वर्शन क्यों चलाता है या `Cannot find module` एरर क्यों देता है?

- **पुराना वर्शन**: अगर Repomix आपके प्रोजेक्ट में या ग्लोबल रूप से इंस्टॉल है, तो `npx repomix` उसी को चलाता है। `npx repomix@latest` चलाएँ या इंस्टॉल किए गए Repomix को अपडेट करें।
- **`Cannot find module` और पाथ में `_npx`**: npx की सहेजी हुई कॉपी शायद अधूरी है। `npm config get cache` चलाएँ, जो फ़ोल्डर दिखे उसके अंदर का `_npx` फ़ोल्डर हटाएँ और फिर से कोशिश करें। `npm cache clean --force` से `_npx` नहीं हटता।

### `--remote` में `Failed to clone repository` एरर आता है

एरर के नीचे की लाइनें देखें:

- **`not found` या `could not read Username`**: URL गलत है, या आपके कंप्यूटर का Git रिपॉजिटरी तक नहीं पहुँच पा रहा। जाँचें कि `git ls-remote <रिपॉजिटरी का URL>` यूज़रनेम या पासवर्ड पूछे बिना चलता है। [निजी रिपॉजिटरी](/hi/guide/remote-repository-processing#निजी-रिपॉजिटरी) देखें।
- **`Cloning into '...'` के बाद कुछ नहीं**: शायद 30 सेकंड की सीमा पूरी होने पर Repomix ने Git को रोक दिया। ऐसा तब होता है जब रिपॉजिटरी बड़ी हो, कनेक्शन धीमा हो, सर्वर जवाब न दे, या SSH किसी जवाब का इंतज़ार कर रहा हो, जैसे नए होस्ट पर भरोसा करना है या नहीं। रिपॉजिटरी को खुद क्लोन करें और उसके अंदर Repomix चलाएँ:

  ```bash
  git clone --depth 1 https://gitlab.com/owner/repo
  cd repo
  npx repomix@latest
  ```

  किसी खास ब्रांच या टैग को पैक करने के लिए `git clone` में `--branch <नाम>` जोड़ें।

  ऐसा सिर्फ़ उन्हीं रिपॉजिटरी के साथ करें जिन पर आपको भरोसा है, क्योंकि Repomix जिस फ़ोल्डर में चलता है उसकी [कॉन्फ़िगरेशन फ़ाइल लोड करता है](/hi/guide/remote-repository-processing#सुरक्षा)।

### `Output size exceeds JavaScript string limit`

आउटपुट इतना बड़ा है कि उसे एक फ़ाइल में नहीं बनाया जा सकता। एरर में सबसे बड़ी फ़ाइलों की सूची होती है। जो फ़ाइलें नहीं चाहिए उन्हें `--ignore` से हटाएँ। अगर सब कुछ चाहिए, तो `--split-output 50mb` आज़माएँ, जो कई फ़ाइलें बनाता है। एरर फिर भी आए, तो एक बार में एक फ़ोल्डर पैक करें। AI चैट के लिए [आउटपुट का आकार काफ़ी कम करना](#generated-file-बहुत-बड़ी-है।-क्या-करें) होगा।

### Repomix बहुत धीमा है, अटका हुआ लगता है या `Killed` के साथ बंद हो जाता है

पहले `npx repomix@latest` चलाएँ, क्योंकि कुछ पुराने वर्शन खास फ़ाइलों पर अटक सकते थे। इससे फ़ायदा न हो, तो:

- **बहुत ज़्यादा या बहुत बड़ी फ़ाइलें**: आम तौर पर वजह डेटा और अपने-आप बनी (generated) फ़ाइलें होती हैं। उन्हें `--ignore` से हटाएँ या सिर्फ़ एक फ़ोल्डर पैक करें, जैसे `repomix src`।
- **`--compress` के साथ धीमा**: बड़ी फ़ाइलों को कम्प्रेस करने में बहुत ज़्यादा समय लगता है। इन फ़ाइलों को पैक न करें या Repomix को `--compress` के बिना चलाएँ।
- **`Killed` या एग्ज़िट कोड 137**: प्रोसेस को बाहर से रोका गया, आम तौर पर बहुत ज़्यादा मेमोरी इस्तेमाल करने की वजह से। Docker और CI में ऐसा अक्सर होता है। कम फ़ाइलें पैक करें या मेमोरी की सीमा बढ़ाएँ।

प्रोग्रेस लाइन में दिख रही फ़ाइल हमेशा समस्या की वजह नहीं होती। समस्या पैदा करने वाली फ़ाइल मिल जाए, तो उसे पैक न करें और [समस्या की रिपोर्ट करें](https://github.com/yamadashy/repomix/issues)।

### Team के लिए repeatable output कैसे बनाएँ?

Shared configuration बनाएँ और commit करें:

```bash
repomix --init
```

### CI में Repomix का उपयोग कैसे करें?

वर्कफ़्लो के हिस्से के रूप में पैक किया गया आउटपुट बनाने के लिए GitHub Actions इंटीग्रेशन का उपयोग करें। यह ऑटोमेटेड रिव्यू, आर्टिफैक्ट बनाने या नियंत्रित पाइपलाइन में AI विश्लेषण के लिए उपयोगी है। आधिकारिक Action डिफ़ॉल्ट रूप से कोड को कम्प्रेस करता है, इसलिए अधिकांश फंक्शन के अंदर का कोड छूट जाता है। कम्प्रेशन बंद करने के लिए `compress: false` सेट करें और देख लें कि आपकी कॉन्फ़िगरेशन फ़ाइल में `output.compress` और `output.patterns` उसे फिर से चालू न करते हों।

[GitHub Actions](/hi/guide/github-actions) देखें।

## अतिरिक्त आम सवाल

### क्या Repomix C#, Python, Java, Go, Rust या अन्य languages के साथ काम करता है?

हाँ। Repomix आपके project की files पढ़ता है और उन्हें AI tools के लिए format करता है, इसलिए यह किसी भी programming language वाले repository को pack कर सकता है। CLI चलाने के लिए Node.js 22.18.0 या नया version चाहिए। कुछ advanced features, जैसे Tree-sitter based code compression, language parser support पर निर्भर करते हैं।

### क्या मैं Repomix को Hermes Agent, OpenClaw या अन्य MCP-compatible agents के साथ उपयोग कर सकता हूँ?

हाँ। Repomix MCP server के रूप में चल सकता है:

```bash
npx -y repomix --mcp
```

Hermes Agent के लिए, `~/.hermes/config.yaml` में Repomix को stdio MCP server के रूप में जोड़ें:

```yaml
mcp_servers:
  repomix:
    command: "npx"
    args: ["-y", "repomix", "--mcp"]
```

OpenClaw या अन्य MCP-compatible agents में, जहाँ external stdio MCP server configure किया जाता है वहाँ यही command और args इस्तेमाल करें। अगर आपका assistant Agent Skills format support करता है, तो [Repomix Explorer Skill](/hi/guide/repomix-explorer-skill) भी उपयोग कर सकते हैं।

Claude Code के लिए, इसकी जगह समर्पित Repomix Explorer प्लगइन का उपयोग करें:

```text
/plugin marketplace add yamadashy/repomix
/plugin install repomix-explorer@repomix
```

इससे `/repomix-explorer:explore-local` जैसे स्लैश कमांड मिलते हैं। [Claude Code प्लगइन्स](/hi/guide/claude-code-plugins) देखें।

### AI assistant को नई library या framework समझाने के लिए Repomix कैसे उपयोग करें?

Library repository या उसके docs को pack करें और output को reference material के रूप में AI assistant को दें:

```bash
npx repomix --remote owner/repo
npx repomix --remote owner/repo --include "docs/**,src/**"
```

Repeated use के लिए reusable Agent Skills directory generate कर सकते हैं:

```bash
npx repomix --remote owner/repo --skill-generate library-reference
```

### CSS, tests, build output या noisy files कैसे exclude करें?

One-off commands के लिए `--ignore` इस्तेमाल करें:

```bash
repomix --ignore "**/*.css,**/*.test.ts,dist/**,coverage/**"
```

सिर्फ specific source या docs paths रखने के लिए `--include` इस्तेमाल करें:

```bash
repomix --include "src/**/*.ts,docs/**/*.md"
```

### क्या repository size limit है?

CLI में fixed repository size limit नहीं है, लेकिन बहुत बड़े repositories memory, file size, या AI tool के upload और context limits से प्रभावित हो सकते हैं। बड़े projects में targeted include patterns से शुरुआत करें, token-heavy files देखें, और जरूरत हो तो output split करें:

```bash
repomix --token-count-tree 1000
repomix --split-output 1mb
```

### `--include` करने पर भी `node_modules`, build directories या ignored paths क्यों नहीं आते?

`--include` Repomix द्वारा pack की जाने वाली files को narrow करता है, लेकिन ignore rules फिर भी लागू होते हैं। Files `.gitignore`, `.ignore`, `.repomixignore`, built-in default patterns या `repomix.config.json` से exclude हो सकती हैं। Advanced cases में `--no-gitignore` या `--no-default-patterns` उपयोग कर सकते हैं, लेकिन सावधानी रखें क्योंकि इससे dependencies, build artifacts और अन्य noisy files शामिल हो सकती हैं।

## संबंधित संसाधन

- [बुनियादी उपयोग](/hi/guide/usage)
- [Command Line Options](/hi/guide/command-line-options)
- [Code Compression](/hi/guide/code-compress)
- [Security](/hi/guide/security)
