<div align="center">

![RepoDoc banner](assets/banner.svg)

# RepoDoc

**सिर्फ़ एक command से किसी भी repository के लिए README तैयार करें।**

[![CI](https://github.com/Samarth2commit/RepoDoc/actions/workflows/ci.yml/badge.svg)](https://github.com/Samarth2commit/RepoDoc/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node >= 18](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue.svg)](https://www.typescriptlang.org/)

**[त्वरित शुरुआत](#त्वरित-शुरुआत)** · **[उदाहरण](#उदाहरण)** · **[यह कैसे काम करता है](#यह-कैसे-काम-करता-है)** · **[योगदान](#योगदान)**

</div>

---

RepoDoc आपके project folder को scan करता है और एक साफ़-सुथरी `README.md` बनाता है — title, badges, install steps, usage, project structure और license, सब कुछ आपकी files से पता लगाया जाता है। कोई template भरने की ज़रूरत नहीं, कोई AI नहीं, कोई API key नहीं। बस चलाइए और commit कर दीजिए।

## त्वरित शुरुआत

```bash
npx repodoc
```

बस इतना ही। यह आपके project को पढ़ता है और `README.md` लिख देता है।

### विकल्प

```bash
npx repodoc [path]                  # किसी दूसरे folder को scan करें (default: current folder)
npx repodoc --template minimal      # minimal | standard | detailed (default: standard)
npx repodoc --dry-run               # preview देखें, कुछ न लिखें
npx repodoc --force                 # मौजूदा README.md को overwrite करें
npx repodoc --help                  # सभी विकल्प देखें
```

> सुरक्षा: RepoDoc किसी मौजूदा `README.md` को तब तक overwrite नहीं करता जब तक आप `--force` न दें।

## उदाहरण

एक साधारण Node project के लिए:

```bash
$ npx repodoc
✓ Detected: Node.js project ("my-app")
✓ Wrote README.md (standard template)
```

बनी हुई file कुछ इस तरह दिखती है:

```markdown
# my-app

A short description of your project.

## Installation

```bash
npm install
```

## Usage

```bash
npm start
```
```

और उदाहरण [`examples/`](examples/) में हैं।

## यह कैसे काम करता है

```mermaid
flowchart LR
    A[आपका project folder] --> B[Detector]
    B --> C[Template]
    C --> D[README.md]
```

1. **Detect** — RepoDoc आपकी files देखता है (`package.json`, `requirements.txt`, `Cargo.toml`, `go.mod`, …) और पता लगाता है कि यह किस तरह का project है।
2. **Template चुनें** — आप `minimal`, `standard` या `detailed` में से चुनते हैं।
3. **Generate** — यह detected जानकारी से template भरकर `README.md` लिख देता है।

समर्थित project प्रकार: **Node.js, Python, Rust, Go, Java** — और कोई भी folder (generic fallback के साथ)।

## Roadmap

- [x] Node.js, Python, Rust, Go और Java detection
- [x] तीन templates (minimal, standard, detailed)
- [x] `--dry-run` preview
- [ ] Interactive mode (`--interactive`) — section by section चुनें
- [ ] Git remote से badges
- [ ] ज़्यादा languages (Ruby, PHP, .NET)

कोई idea है? [Issue खोलिए](https://github.com/Samarth2commit/RepoDoc/issues/new/choose)।

## योगदान

योगदान का स्वागत है! कृपया पहले [CONTRIBUTING.md](CONTRIBUTING.md) पढ़ें — इसमें setup, scripts और PR process दिया है।

शुरू करने के लिए अच्छे काम [issues](https://github.com/Samarth2commit/RepoDoc/issues) में `good first issue` label के साथ मिलेंगे।

### Local development

```bash
git clone https://github.com/Samarth2commit/RepoDoc.git
cd RepoDoc
npm install
npm test          # test suite चलाएँ
npm run build     # dist/ में compile करें
```

## FAQ

**क्या यह मेरी README overwrite कर देगा?**
नहीं, जब तक आप `--force` न दें। पहले `--dry-run` से preview देख लीजिए।

**क्या इसे internet या API key चाहिए?**
नहीं। सब कुछ आपके machine पर ही चलता है।

**मेरा project type समर्थित नहीं है। फिर?**
RepoDoc generic template पर fallback करता है, इसलिए आपको फिर भी एक काम की README मिलती है। अपने stack के लिए support माँगने हेतु issue खोलिए।

## License

[MIT](LICENSE) © Samarth
