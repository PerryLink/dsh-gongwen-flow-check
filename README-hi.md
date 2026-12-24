# dsh-gongwen-flow-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पढ़ने वाला प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,703** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-gongwen-flow-check); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-gongwen-flow-check` प्रशासनिक सचिवों और दस्तावेज़-नियंत्रण अधिकारियों के लिए DeepSeek Harness (DSH) का एक ऑफ़लाइन, केवल-पढ़ने वाला चेकिंग प्लगइन है। यह JSON या YAML आधिकारिक-दस्तावेज़ रूटिंग खाता-बही पढ़ता है और *पार्टी एवं सरकारी अंगों के आधिकारिक दस्तावेज़ प्रसंस्करण विनियमों* (Zhongbanfa [2012] सं. 14) पर आधारित 6 डेटा-संचालित नियम (`GF-001` से `GF-006`) चलाता है।

![dsh-gongwen-flow-check tool card screenshot](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

या Git चैनल से इंस्टॉल करें:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-gongwen-flow-check
```

### 2. ऑफ़लाइन त्वरित जांच चलाएँ

पैकेज बनाएँ और बंडल किया गया नमूना (`samples/quickstart/input/GF-001-unsafe.json`) चलाएँ:

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

अपेक्षित परिणाम: 1 `warn` (`GF-001`) और 1 `skipped` (`GF-004`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. DSH सत्र के अंदर चलाएँ

अपनी रूटिंग खाता-बही पर `gongwen_flow_check` चलाने के लिए DeepSeek Harness से कहें:

```text
Run gongwen_flow_check on samples/quickstart/input/GF-001-unsafe.json.
```

## मुख्य क्षमताएँ

- **6 रूटिंग लेजर नियम (`GF-001`–`GF-006`)**: हैंडलर उपस्थिति, `receivedAt <= doneAt` तिथि क्रम, `dueAt` समय-सीमा, संगठन-परिभाषित `status` मान (`GF-004`), अद्वितीय `docNo` और `title` / `receivedAt` हेडर जांचता है।
- **शब्दशः उद्धरण अनुरेखण और गंभीरता सीमा**: `rules/gongwen-flow-check.yaml` के सभी 10 अंश `check:citations` द्वारा सत्यापित शब्दशः उद्धरण हैं।
- **कोई गढ़ी गई समय-सीमा नहीं**: `GF-003` केवल खाता-बही में दर्ज `dueAt` से तुलना करता है।
- **सख्त तिथि पार्सिंग**: `YYYY-MM-DD` और `YYYY-MM-DD HH:mm` पार्स करता है।

## यह कैसे काम करता है

![dsh-gongwen-flow-check workflow diagram](docs/assets/dsh-gongwen-flow-v5-light.svg)

1. स्रोत फ़ाइलों को बदले बिना `file` या इनलाइन `material` से खाता-बही लोड करता है।
2. 7 हेडर फ़ील्ड और 8 चरण फ़ील्ड सामान्यीकृत करता है।
3. `GF-001`–`GF-006` का मूल्यांकन करता है और `issues[]` व `skipped[]` अलग करता है।
4. संरचित `markdown` रिपोर्ट, `reportJson` और `summary` लौटाता है।

## कमांड, टूल और UI

प्लगइन DeepSeek Harness में 1 केवल-पढ़ने वाला (`R0`) टूल पंजीकृत करता है:

| टूल नाम | अनुमति स्तर | उद्देश्य |
| --- | --- | --- |
| `gongwen_flow_check` | `R0` (केवल-पढ़ने के लिए) | स्थानीय JSON/YAML आधिकारिक दस्तावेज़ रूटिंग खाता-बही पढ़ता है और पंक्ति-स्तरीय निष्कर्ष लौटाता है |

पूर्ण पैरामीटर और सभी 6 नियमों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

मुख्य प्लगइन कॉन्फ़िगरेशन विकल्प नीचे सारांशित हैं:

| कुंजी | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | प्लगइन रूट के सापेक्ष YAML नियम पैक का पथ |
| `disabledRules` | `string[]` | `[]` | अक्षम किए जाने वाले नियम ID (`skipped` में सूचीबद्ध) |
| `onlyRules` | `string[]` | `[]` | चलाने वाले नियम ID की अनुमति सूची; खाली होने पर सभी चलते हैं |
| `skipNotes` | `string` | `""` | प्रत्येक `skipped` कारण में जोड़ा गया वैकल्पिक नोट |
| `timeoutMs` | `number` | `120000` | मिलीसेकंड में सहयोगी टाइमआउट बजट |

नियम-स्तरीय विकल्पों (`field`, `dueAt`, `values`) के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-पढ़ने के लिए और ऑफ़लाइन**: मूल फ़ाइलों को नहीं बदलता, डिस्क पर नहीं लिखता, नेटवर्क कॉल नहीं करता।
- **विलंब दायित्व का निर्धारण नहीं करता**: `GF-003` केवल खाता-बही में दर्ज `dueAt` से तुलना करता है।
- **दस्तावेज़ लेआउट जांच नहीं**: GB/T 9704 टाइपोग्राफी की जांच नहीं करता।
- **स्थानीय तिथि अर्थविज्ञान**: समय-क्षेत्र रूपांतरण के बिना तुलना करता है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25` (शुद्ध ESM)
- **संदर्भ मानक**: *पार्टी और सरकारी अंगों के आधिकारिक दस्तावेज़ प्रसंस्करण विनियम* (Zhongbanfa [2012] सं. 14)

## विस्तार और उन्नत उपयोग

- **स्थिति शब्दावली कॉन्फ़िगर करें**: `rules/gongwen-flow-check.yaml` कॉपी करें, `GF-004` में `values` भरें और `rulesFile` इंगित करें।
- **केंद्रित रन**: विशिष्ट जांच के लिए `onlyRules` का उपयोग करें।
- **अनइंस्टॉल**: `dsh plugin --profile <name> remove dsh-gongwen-flow-check` चलाएँ।

## सामान्य प्रश्न

**1. यदि `dueAt` खाली है, तो क्या प्लगइन डिफ़ॉल्ट समय-सीमा मान लेगा?**  
नहीं। `GF-003` कभी दिन की गिनती नहीं गढ़ता और `dueAt` अनुपस्थित होने पर `skipped[]` में दर्ज होता है।

**2. `2026年3月2日` जैसी चीनी तिथि स्ट्रिंग अपार्स करने योग्य क्यों मानी जाती हैं?**  
पार्सर `YYYY-MM-DD` और `YYYY-MM-DD HH:mm` स्वीकार करता है ताकि असंगत प्रारूप आसानी से पहचाने जा सकें।

**3. क्या रूटिंग खाता-बही बाहरी रूप से अपलोड होती हैं?**  
नहीं। सभी पार्सिंग स्थानीय रूप से मेमोरी में चलती है।

## पारिस्थितिकी तंत्र और अंतरसंचालनीयता

यह प्लगइन PerryLink DSH प्लगइन परिवार का हिस्सा है और `dsh-gongwen-word-check`, `dsh-archive-check` और `dsh-rulefile-check` के साथ जुड़ता है। [docs/family.md](docs/family.md) में सभी 99 प्लगइन देखें।

## विकास और लाइसेंस

### स्थानीय विकास और सत्यापन

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है।

### लाइसेंस

[Apache-2.0](LICENSE) लाइसेंस के तहत।

<!-- automd:footer -->
