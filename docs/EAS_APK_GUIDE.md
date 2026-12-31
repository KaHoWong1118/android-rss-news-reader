# Step-by-Step Guide: Build an Installable Android APK with EAS

This guide walks you through turning **Brief — RSS Reader** into an installable `.apk` file you can share or install directly on any Android phone using **Expo Application Services (EAS)** — free tier supported, no Android Studio required.

---

## Prerequisites

1. **Node.js** (v18+ recommended, LTS) installed on your computer.
2. A free **Expo account** — sign up at [expo.dev](https://expo.dev).
3. An **Android phone** (to install and test the `.apk`).

---

## Step 1: Clone the Repo & Install Dependencies

```bash
git clone https://github.com/KaHoWong1118/android-rss-news-reader.git
cd android-rss-news-reader
npm install
```

Run the built-in unit tests to confirm everything is healthy:

```bash
npm test
```

---

## Step 2: Install EAS CLI & Log In

Install the official EAS command-line tool globally:

```bash
npm install -g eas-cli
```

Sign in with your Expo account:

```bash
eas login
```

Verify you are logged in:

```bash
eas whoami
```

---

## Step 3: Link the Project to Your Expo Account

This repository already includes a configured `app.json` and `eas.json`. Initialize the EAS project ID once:

```bash
eas project:init
```

*(If prompted to create a project on Expo, confirm **Yes**. This writes `extra.eas.projectId` into `app.json`.)*

---

## Step 4: Verify `eas.json` APK Profile

Our `eas.json` already configures the `preview` profile to output a directly installable **APK** (instead of a Play Store `.aab`):

```json
"preview": {
  "distribution": "internal",
  "android": {
    "buildType": "apk"
  }
}
```

---

## Step 5: Build the Android APK

Start the cloud build on EAS:

```bash
eas build --platform android --profile preview
```

During the first build, EAS will ask:
- **Generate a new Android Keystore?** → Select **Yes** (EAS securely manages it for you on their servers).

The build runs in the cloud (usually 5–12 minutes on the free queue). When finished, the terminal prints:
- A **download URL** for your `.apk` file
- A **QR code** you can scan directly with your Android phone

---

## Step 6: Install the APK on Your Android Phone

1. Open the EAS download link (or scan the QR code) on your Android device.
2. Tap **Download** to save the `.apk` file.
3. Open the downloaded `.apk`.
4. If Android shows *"Install unknown apps"*, tap **Settings → Allow from this source**, then return and tap **Install**.
5. Launch **Brief — RSS Reader**!

---

## Step 7: Build Future Updates

After making design or feature changes and pushing to GitHub:

1. Bump `"version"` (and optionally `"android.versionCode"`) in `app.json`.
2. Re-run:
   ```bash
   eas build --platform android --profile preview
   ```
3. Download and install the updated APK over the existing app — your saved RSS sources and settings on the device stay intact.

---

## Optional: Local Preview Without Building an APK

To preview quickly during development:

```bash
npx expo start
```

Scan the QR code with the **Expo Go** app on Android (note: some Expo SDK versions may require a development build if Expo Go lags behind the SDK).

---

## Troubleshooting

- **Dependency version warning:** Run `npx expo-doctor` to check package compatibility with your Expo SDK.
- **Build queue takes a while:** Free EAS builds share a queue during peak hours. You can monitor status at [expo.dev/accounts](https://expo.dev) → Projects → Builds.
- **Feed won't load:** Some news sites block outdated user agents or temporarily return HTTP 403/503; Brief isolates the error in a warning banner so your other feeds continue loading normally.
