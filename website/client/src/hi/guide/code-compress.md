---
title: कोड कम्प्रेशन
description: Imports, exports, classes, functions, interfaces और structure बचाते हुए token usage घटाने के लिए Repomix में Tree-sitter आधारित code compression उपयोग करें।
---

# कोड कम्प्रेशन

कोड कम्प्रेशन आपके कोड की संरचना रखता है और अधिकांश इम्प्लीमेंटेशन छोड़ देता है। इसका उपयोग तब करें जब मॉडल को यह देखना हो कि कोडबेस कैसे व्यवस्थित है, लेकिन हर लाइन देखने की ज़रूरत न हो।

> [!NOTE]
> यह एक प्रायोगिक फीचर है, जिसे हम उपयोगकर्ताओं की प्रतिक्रिया और वास्तविक उपयोग के आधार पर लगातार बेहतर बनाएंगे।

## बुनियादी उपयोग

कोड कम्प्रेशन सक्षम करने के लिए `--compress` फ्लैग का उपयोग करें:

```bash
repomix --compress
```

आप इसे रिमोट रिपॉजिटरी के साथ भी उपयोग कर सकते हैं:

```bash
repomix --remote user/repo --compress
```

## यह कैसे काम करता है

Repomix हर फाइल को Tree-sitter से पार्स करता है, डिक्लेरेशन रखता है और फंक्शन के अंदर का अधिकांश कोड छोड़ देता है।

कम्प्रेशन में ये बने रहते हैं:
- इम्पोर्ट
- फंक्शन और मेथड सिग्नेचर
- क्लास, इंटरफेस और टाइप, उनके फील्ड सहित
- कॉन्स्टेंट और enum वैल्यू
- लंबी वैल्यू की पहली लाइन, जैसे ऐरे और ऑब्जेक्ट
- टिप्पणियां, जिनमें फंक्शन के अंदर की अधिकांश टिप्पणियां भी शामिल हैं

कम्प्रेशन में ये हट जाते हैं:
- फंक्शन और मेथड की बॉडी
- लूप और कंडीशन
- अधिकांश लोकल वेरिएबल
- लंबी वैल्यू की बाकी लाइनें

`⋮----` वह जगह दिखाता है जहां लाइनें छोड़ी गई हैं।

### भाषाओं के बीच अंतर

- **JavaScript और TypeScript**: टॉप-लेवल कॉन्स्टेंट केवल तभी रखे जाते हैं जब वे एक्सपोर्ट किए गए हों। फंक्शन दोनों ही स्थितियों में रखे जाते हैं।
- **Python**: लोकल वेरिएबल के असाइनमेंट भी रखे जाते हैं, लेकिन केवल उनकी पहली लाइन तक।
- **Go और Elixir**: पैकेज वेरिएबल और मॉड्यूल एट्रिब्यूट की लंबी वैल्यू पूरी रखी जाती हैं।
- **Kotlin**: कॉन्स्टेंट और प्रॉपर्टी बिना वैल्यू के रखी जाती हैं।
- **Lua**: लोकल कॉन्स्टेंट छोड़ दिए जाते हैं।
- **CSS**: सिलेक्टर रखे जाते हैं। अलग लाइनों में लिखे डिक्लेरेशन छोड़ दिए जाते हैं।

### उदाहरण

मूल TypeScript कोड:

```typescript
import { ShoppingItem } from './shopping-item';

export const TAX_RATE = 0.1;

export const SHIPPING_FEES = {
  standard: 5,
  express: 15,
};

export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}

/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) => {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity;
  }
  return total;
}

// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

कम्प्रेशन के बाद:

```typescript
import { ShoppingItem } from './shopping-item';
⋮----
export const TAX_RATE = 0.1;
⋮----
export const SHIPPING_FEES = {
⋮----
export enum Status {
  Pending = 'pending',
  Paid = 'paid',
}
⋮----
/**
 * Calculate the total price of shopping items
 */
const calculateTotal = (
  items: ShoppingItem[]
) =>
⋮----
// Shopping item interface
interface Item {
  name: string;
  price: number;
  quantity: number;
}
```

## टोकन की बचत

भाषा और कोड शैली के अनुसार, कम्प्रेशन आपके कोड के टोकन 70% तक कम कर सकता है। यह एक मोटा अनुमान है, कोई तय सीमा नहीं, और पूरी रिपॉजिटरी पैक करने पर बचत आमतौर पर इससे कम होती है।

हमने दस ओपन सोर्स रिपॉजिटरी को `--compress` के साथ और उसके बिना पूरा पैक किया, और उनमें से नौ में 35 से 65% की बचत हुई। दसवीं रिपॉजिटरी, LocalSend, में 23% की बचत हुई, क्योंकि उसका अधिकांश Dart कोड अपने-आप जनरेट हुई अनुवाद फाइलें हैं।

टेस्ट फाइलें अक्सर बाकी कोड से ज़्यादा छोटी होती हैं। असमर्थित भाषाओं की फाइलें छोटी नहीं होतीं। अपने प्रोजेक्ट में असर देखने के लिए `--compress` के साथ और उसके बिना कुल टोकन की तुलना करें।

## समर्थित भाषाएँ

C, C++, C#, CSS, Dart, Elixir, Go, Java, JavaScript, Kotlin, Lua, PHP, Python, Ruby, Rust, Solidity, Swift, TSX, TypeScript, Vue

Repomix फाइल के एक्सटेंशन से भाषा की पहचान करता है।

Vue फाइलों में Repomix `script`, `style` और `template` ब्लॉक को अलग-अलग प्रोसेस करता है। अन्य भाषाओं की फाइलों का पूरा कोड आउटपुट में शामिल होता है।

## कॉन्फिगरेशन

आप अपनी कॉन्फिगरेशन फाइल में कम्प्रेशन सक्षम कर सकते हैं:

```json
{
  "output": {
    "compress": true
  }
}
```

## उपयोग के मामले

कोड कम्प्रेशन इन कामों में विशेष रूप से उपयोगी है:
- कोड की संरचना और आर्किटेक्चर का विश्लेषण करना
- LLM प्रोसेसिंग के लिए टोकन संख्या कम करना
- उच्च-स्तरीय दस्तावेज़ बनाना
- कोड पैटर्न और सिग्नेचर समझना
- API और इंटरफेस डिज़ाइन साझा करना

## संबंधित विकल्प

आप कम्प्रेशन को अन्य विकल्पों के साथ जोड़ सकते हैं:
- `--remove-comments`: कोड की टिप्पणियां हटाएं (देखें [टिप्पणी हटाना](/hi/guide/comment-removal))
- `--remove-empty-lines`: खाली लाइनें हटाएं
- `--output-show-line-numbers`: आउटपुट में लाइन नंबर जोड़ें

## संबंधित संसाधन

- [टिप्पणी हटाना](/hi/guide/comment-removal) - टोकन संख्या और कम करने के लिए टिप्पणियां हटाएं
- [कॉन्फिगरेशन](/hi/guide/configuration) - अपनी कॉन्फिग फाइल में `output.compress` सेट करें
- [कमांड लाइन विकल्प](/hi/guide/command-line-options) - पूर्ण CLI संदर्भ
