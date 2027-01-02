# dsh-gongwen-flow-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुकूल) · Node `^24.22.3 || >=26.13.1` · अक्ष 1: Plugin Local-Only · अक्ष 2: `Egress: Unknown (Host-Managed)`
<!-- /automd:compat -->

## अवलोकन

`dsh-gongwen-flow-check` प्रशासनिक सचिवों और दस्तावेज़-नियंत्रण अधिकारियों के लिए एक ऑफ़लाइन, केवल-पठन DeepSeek Harness (DSH) प्लगइन है। यह JSON या YAML आधिकारिक दस्तावेज़ रूटिंग लेज़र पढ़ता है और Zhongbanfa [2012] No. 14 पर आधारित 6 नियम (`GF-001`–`GF-006`) चलाकर हैंडलर, प्राप्ति-बनाम-पूर्णता तिथि क्रम, लेज़र-दर्ज `dueAt`, संस्थागत स्थिति शब्दावली, अद्वितीय दस्तावेज़ संख्या और हेडर घोषणाओं की जाँच करता है।

![dsh-gongwen-flow-check टूल कार्ड](docs/assets/dsh-gongwen-flow-check-tool-card-2026-12-13.png)

## त्वरित शुरुआत

### 1. प्लगइन इंस्टॉल करें

```bash
dsh plugin --profile <name> add dsh-gongwen-flow-check
```

### 2. ऑफ़लाइन त्वरित सत्यापन चलाएँ

```bash
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

अपेक्षित परिणाम: 1 `warn` (`GF-001` पंक्ति 1 पर हैंडलर रिक्त) और 1 `skipped` (`GF-004` स्थिति सूची अनकॉन्फ़िगर)।

![त्वरित शुरुआत स्क्रीनशॉट](docs/assets/quickstart.png)

## मुख्य क्षमताएँ

- **6 रूटिंग लेज़र नियम (`GF-001`–`GF-006`)**: हैंडलर उपस्थिति, `receivedAt <= doneAt` क्रम, लेज़र-दर्ज `dueAt` तुलना, संस्थागत `status` शब्दावली (`GF-004`), अद्वितीय `docNo` और हेडर फ़ील्ड।
- **यथावत उद्धरण ट्रेसेबिलिटी**: सभी 10 अंश Zhongbanfa [2012] No. 14 से यथावत सत्यापित हैं (बेसलाइन 0), जबकि गंभीरता `warn` / `info` तक सीमित है।
- **कोई गढ़ी हुई समय-सीमा नहीं**: `dueAt` अनुपस्थित या `GF-004` अनकॉन्फ़िगर होने पर `skipped[]` में स्पष्ट रिपोर्ट होती है।
- **सख्त तिथि पार्सिंग**: `YYYY-MM-DD` और `YYYY-MM-DD HH:mm` स्वीकार करता है और अपार्सनीय तिथियों को `warnings` सहित फ़्लैग करता है।

## यह कैसे काम करता है

![dsh-gongwen-flow-check वर्कफ़्लो](docs/assets/dsh-gongwen-flow-check-flow-v5-light.svg)

1. `file` या इनलाइन `material` से JSON/YAML रूटिंग लेज़र केवल-पठन मोड में लोड करता है।
2. 7 हेडर और 8 चरण फ़ील्ड को सामान्यीकृत करता है जबकि मूल कॉलम नाम सुरक्षित रखता है।
3. `GF-001`–`GF-006` चलाकर निष्कर्ष `issues[]` और अनकॉन्फ़िगर जाँच `skipped[]` में भेजता है।
4. `markdown`, `reportJson` और `summary` लौटाता है।

## कमांड, टूल और UI

यह प्लगइन 1 केवल-पठन (`R0`) टूल पंजीकृत करता है:

| टूल | अनुमति स्तर | उद्देश्य |
| --- | --- | --- |
| `gongwen_flow_check` | `R0` (केवल-पठन) | स्थानीय JSON/YAML रूटिंग लेज़र पढ़कर पंक्ति-स्तरीय निष्कर्ष व सारांश लौटाता है |

पूर्ण पैरामीटर व 6 नियमों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## कॉन्फ़िगरेशन

प्रमुख कॉन्फ़िगरेशन विकल्प नीचे दिए गए हैं:

| विकल्प | प्रकार | डिफ़ॉल्ट | विवरण |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/gongwen-flow-check.yaml` | प्लगइन रूट के सापेक्ष YAML नियम पैक पथ |
| `disabledRules` | `string[]` | `[]` | अक्षम करने हेतु नियम ID सूची (`skipped` में दर्ज) |
| `onlyRules` | `string[]` | `[]` | चलाने हेतु नियम ID सूची (खाली = सभी नियम) |
| `skipNotes` | `string` | `""` | प्रत्येक `skipped` कारण के साथ संस्थागत टिप्पणी |
| `timeoutMs` | `number` | `120000` | टाइमआउट बजट (मिलीसेकंड) |

नियम-स्तरीय विकल्पों के लिए [docs/configuration.md](docs/configuration.md) देखें।

## सुरक्षा सीमाएँ, अनुमतियाँ और ज्ञात सीमाएँ

- **केवल-पठन और ऑफ़लाइन**: मूल फ़ाइल नहीं बदलता, डिस्क पर नहीं लिखता, कोई नेटवर्क या बाहरी मॉडल कॉल नहीं।
- **अतिदेय उत्तरदायित्व का निर्णय नहीं**: `GF-003` केवल लेज़र-दर्ज `dueAt` से तुलना करता है।
- **दस्तावेज़ लेआउट जाँच नहीं**: GB/T 9704 टाइपोग्राफ़ी की जाँच नहीं करता।
- **वॉल-क्लॉक तिथि तुलना**: बिना समय-क्षेत्र रूपांतरण के कच्ची तिथि स्ट्रिंग की तुलना करता है।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC डिफ़ॉल्ट मोड के अनुकूल)
- **Node.js**: `^24.22.3 || >=26.13.1` (शुद्ध ESM)
- **संदर्भ मानक**: Zhongbanfa [2012] No. 14

## एक्सटेंशन और उन्नत उपयोग

- **स्थिति शब्दावली कॉन्फ़िगर करें**: `rules/gongwen-flow-check.yaml` की प्रति बनाकर `GF-004` के `values` भरें और `rulesFile` सेट करें।
- **लक्षित रन**: `onlyRules` से केवल चयनित नियम चलाएँ।
- **अनइंस्टॉल**: `dsh plugin --profile <name> remove dsh-gongwen-flow-check`।

## FAQ

**1. यदि `dueAt` खाली है, तो क्या प्लगइन डिफ़ॉल्ट दिन मान लेता है?**
नहीं। `GF-003` कभी दिन नहीं गढ़ता और `skipped[]` में रिपोर्ट करता है।

**2. चीनी तिथि स्ट्रिंग जैसे `2026年3月2日` को अपार्सनीय क्यों बताया जाता है?**
पार्सर `YYYY-MM-DD` और `YYYY-MM-DD HH:mm` स्वीकार करता है ताकि असंगत प्रारूपों को सामान्यीकृत किया जा सके।

**3. क्या रूटिंग लेज़र बाहरी सर्वर पर अपलोड होते हैं?**
नहीं। सब कुछ शून्य नेटवर्क के साथ स्थानीय मेमोरी में चलता है।

## इकोसिस्टम और इंटरऑपरेबिलिटी

`dsh-gongwen-word-check`, `dsh-archive-check` और `dsh-rulefile-check` के साथ सहजता से जुड़ता है। पूर्ण सूची [docs/family.md](docs/family.md) में देखें।

## विकास और लाइसेंस

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` और `check:lockfile` चलाता है।

[Apache-2.0](LICENSE) लाइसेंस के तहत वितरित।
