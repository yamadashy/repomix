---
title: GitHub Actions
description: AI analysis, CI workflows, artifacts, code review और compressed output के लिए GitHub Actions में Repomix automate करें।
---

# GitHub Actions

Repomix को GitHub Actions के साथ एकीकृत किया जा सकता है ताकि रिपॉजिटरी को स्वचालित रूप से प्रोसेस किया जा सके और AI-फ्रेंडली आउटपुट जनरेट किया जा सके। यह आपको CI/CD पाइपलाइन के हिस्से के रूप में Repomix का उपयोग करने की अनुमति देता है।

GitLab CI, दूसरे CI सिस्टम और शेल स्क्रिप्ट के लिए [स्क्रिप्ट और CI](/hi/guide/scripting-and-ci) देखें।

## बुनियादी उपयोग

यहां GitHub Actions में Repomix का उपयोग करने के लिए एक बुनियादी वर्कफ़्लो कॉन्फिगरेशन है:

```yaml
name: Repomix

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  repomix:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      
      - name: Setup Node.js
        uses: actions/setup-node@v6
        with:
          node-version: '22'
      
      - name: Run Repomix
        run: npx repomix --output repomix-output.xml
      
      - name: Upload Repomix Output
        uses: actions/upload-artifact@v7
        with:
          name: repomix-output
          path: repomix-output.xml
```

यह वर्कफ़्लो मुख्य ब्रांच पर हर पुश या पुल रिक्वेस्ट पर चलता है, रिपॉजिटरी को प्रोसेस करता है और `repomix-output.xml` फाइल जनरेट करता है, फिर इसे आर्टिफैक्ट के रूप में अपलोड करता है।

जिन फाइलों में [सुरक्षा जांच](/hi/guide/security) को कोई सीक्रेट मिलता है, उन्हें Repomix आउटपुट में शामिल नहीं करता। फिर भी आर्टिफैक्ट साझा करने से पहले आउटपुट की समीक्षा करें।

`npx repomix` चलाने के बजाय आप आधिकारिक Action `yamadashy/repomix/.github/actions/repomix@main` का उपयोग भी कर सकते हैं। यह डिफ़ॉल्ट रूप से कोड को कम्प्रेस करता है, इसलिए [अधिकांश फंक्शन के अंदर का कोड छूट जाता है](/hi/guide/code-compress)। कम्प्रेशन बंद करने के लिए `compress: false` सेट करें और देख लें कि आपकी कॉन्फ़िगरेशन फ़ाइल में `output.compress` और `output.patterns` उसे फिर से चालू न करते हों।

## उन्नत कॉन्फिगरेशन

अधिक उन्नत कॉन्फिगरेशन के लिए, आप निम्न विकल्पों को जोड़ सकते हैं:

```yaml
name: Repomix Advanced

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]
  schedule:
    - cron: '0 0 * * 1'  # हर सोमवार को चलाएं
  
jobs:
  repomix:
    runs-on: ubuntu-latest
    permissions:
      contents: write  # रिलीज बनाने के लिए ज़रूरी
    steps:
      - uses: actions/checkout@v7
        with:
          fetch-depth: 0
      
      - name: Setup Node.js
        uses: actions/setup-node@v6
        with:
          node-version: '22'
      
      - name: Run Repomix
        run: |
          npx repomix \
            --style markdown \
            --output repomix-output.md \
            --include "src/**/*.ts,docs/**/*.md" \
            --ignore "**/*.test.ts,**/node_modules/**" \
            --remove-comments \
            --compress
      
      - name: Upload Repomix Output
        uses: actions/upload-artifact@v7
        with:
          name: repomix-output
          path: repomix-output.md
      
      - name: Create GitHub Release
        if: github.event_name == 'push' && github.ref == 'refs/heads/main'
        uses: softprops/action-gh-release@v3
        with:
          files: repomix-output.md
          name: Repomix Output ${{ github.sha }}
          tag_name: repomix-${{ github.sha }}
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

इस उन्नत कॉन्फिगरेशन में, हम निम्न कार्य कर रहे हैं:

1. शेड्यूल्ड रन जोड़ना (हर सोमवार)
2. अधिक Repomix विकल्पों का उपयोग करना
3. मुख्य ब्रांच पर पुश होने पर GitHub रिलीज बनाना

## एनवायरनमेंट वेरिएबल्स और सीक्रेट्स

संवेदनशील जानकारी के साथ काम करते समय, आप GitHub सीक्रेट्स का उपयोग कर सकते हैं। उदाहरण के लिए, किसी दूसरी निजी रिपॉजिटरी को पैक करने के लिए पहले उसे चेकआउट करें। `GITHUB_TOKEN` केवल वर्कफ़्लो वाली रिपॉजिटरी तक पहुंच देता है, इसलिए उस निजी रिपॉजिटरी को पढ़ सकने वाला टोकन सीक्रेट के रूप में सहेजें (यहां `PRIVATE_REPO_TOKEN`):

```yaml
- name: Checkout private repository
  uses: actions/checkout@v7
  with:
    repository: user/private-repo
    token: ${{ secrets.PRIVATE_REPO_TOKEN }}
    path: private-repo

- name: Run Repomix
  run: npx repomix private-repo --output repomix-output.xml
```

## मैट्रिक्स बिल्ड

कई कॉन्फिगरेशन के साथ Repomix चलाने के लिए, आप मैट्रिक्स बिल्ड का उपयोग कर सकते हैं। कौन-सा फॉर्मेट चुनें, यह [आउटपुट फॉर्मेट](/hi/guide/output) में बताया गया है:

```yaml
jobs:
  repomix:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        output-style: [xml, markdown, json, plain]
        node-version: [22, 24, 26]
    steps:
      - uses: actions/checkout@v7
      
      - name: Setup Node.js ${{ matrix.node-version }}
        uses: actions/setup-node@v6
        with:
          node-version: ${{ matrix.node-version }}
      
      - name: Run Repomix
        run: npx repomix --style ${{ matrix.output-style }} --output repomix-output.${{ matrix.output-style }}
      
      - name: Upload Repomix Output
        uses: actions/upload-artifact@v7
        with:
          name: repomix-output-${{ matrix.output-style }}-node${{ matrix.node-version }}
          path: repomix-output.${{ matrix.output-style }}
```

## पुल रिक्वेस्ट कमेंट्स

आप Repomix आउटपुट को पुल रिक्वेस्ट पर कमेंट के रूप में भी जोड़ सकते हैं। इन स्टेप्स को इन अनुमतियों के साथ एक अलग जॉब में रखें, क्योंकि `permissions` सेट करने पर जो अनुमतियां सूची में नहीं हैं, वे हट जाती हैं (जैसे रिलीज बनाने के लिए ज़रूरी `contents: write`)।

```yaml
jobs:
  repomix-comment:
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: write
    steps:
      - uses: actions/checkout@v7

      - name: Setup Node.js
        uses: actions/setup-node@v6
        with:
          node-version: '22'

      - name: Run Repomix
        run: npx repomix --style markdown --output repomix-output.md

      - name: Upload Repomix Output
        uses: actions/upload-artifact@v7
        with:
          name: repomix-pr-output
          path: repomix-output.md

      - name: Comment on PR
        if: github.event.pull_request.head.repo.full_name == github.repository
        uses: actions/github-script@v9
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          script: |
            const fs = require('fs');
            const output = fs.readFileSync('repomix-output.md', 'utf8');
            const summary = output.split('\n').slice(0, 20).join('\n') + '\n\n[Full output attached as artifact]';

            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: summary
            });
```

फोर्क से आने वाली पुल रिक्वेस्ट को डिफ़ॉल्ट रूप से केवल पढ़ने की अनुमति वाला टोकन मिलता है, इसलिए उनके लिए कमेंट वाला स्टेप छोड़ दिया जाता है। आर्टिफैक्ट फिर भी अपलोड होता है।

## अगला क्या है?

- [कमांड लाइन विकल्पों](command-line-options.md) के बारे में अधिक जानें
- [कॉन्फिगरेशन विकल्पों](configuration.md) का अन्वेषण करें
- [रिमोट रिपॉजिटरी प्रोसेसिंग](remote-repository-processing.md) के बारे में जानें
