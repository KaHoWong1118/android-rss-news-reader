# Brief — Free Android RSS News Reader

A calm, free, ad-free **Android RSS & Atom news reader** built with **Expo (React Native, JavaScript)**.

- **No server:** Everything runs directly on your device.
- **No scraping or copying full articles:** Displays only headlines, publisher names, dates, and brief plain-text excerpts (up to 160 chars). Tapping any headline opens the article directly on the publisher's site via `expo-web-browser`.
- **Privacy first:** All RSS sources and display settings stay locally on your device via `AsyncStorage`. No accounts, no analytics, no tracking.

## Features

- Add, toggle, and remove RSS 2.0 / Atom 1.0 / RDF feeds (with URL validation & duplicate detection)
- Quick-add curated starter news feeds
- Headlines merged, deduplicated, and sorted newest-first
- Source filter pills (`All` or any active publisher)
- Light (**Newsprint**) & Dark (**Midnight Ink**) themes
- Adjustable text size (`Small`, `Normal`, `Large`, `XL`) with live preview
- **Comfortable** vs. **Compact** layout toggle
- Pull to refresh with per-feed timeout and partial-failure warning banner
- Resilient local storage and React error boundary

## Tech Stack

- Expo (`~58.1.5`) & React Native (`0.88.2`, JavaScript)
- `@react-native-async-storage/async-storage`
- `expo-web-browser`
- `react-native-safe-area-context`
- `fast-xml-parser`

## Quick Start

```bash
npm install
npm test
npm start
```

## Build an Installable Android APK

See the complete step-by-step instructions in [docs/EAS_APK_GUIDE.md](docs/EAS_APK_GUIDE.md).

Quick command once logged into EAS:

```bash
eas build --platform android --profile preview
```

## Project Structure

```
├── App.js                        # Root shell & screen orchestration
├── app.json                      # Expo & Android configuration
├── eas.json                      # EAS Build profiles (preview -> APK)
├── docs/EAS_APK_GUIDE.md         # Step-by-step APK build guide
├── assets/                       # App icon, adaptive icon, splash icon
├── src/
│   ├── constants/defaults.js     # Starter feeds, settings, limits
│   ├── theme/theme.js            # Light/dark palettes & text size scales
│   ├── storage/storage.js        # Safe AsyncStorage persistence
│   ├── rss/
│   │   ├── rssParser.js          # RSS/Atom/RDF XML parser (no full articles)
│   │   └── feedService.js        # Parallel fetch, timeout, dedupe, sort
│   ├── utils/format.js           # Safe URL checks, HTML strip, date format
│   └── components/               # Header, filter bar, rows, modals, banners
└── __tests__/                    # Unit tests (node --test)
```

## License

Free for personal use. Respect publishers by keeping articles linked directly to their original sites.
