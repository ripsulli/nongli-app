# nongli – Android app (Capacitor)

`index.html` is the whole app. Capacitor wraps it into an APK. Everything is bundled inside the app, so it works fully offline, and your data (stored in the app's local storage) stays on the device.

## Files

| File | Purpose |
|---|---|
| `index.html` | The app itself (edit this) |
| `capacitor.config.json` | App name, package ID (`com.ripsulli.nongli`), colours |
| `package.json` | Dependencies, scripts, **app version** |
| `build-web.mjs` | Copies `index.html` into `www/` for Capacitor |
| `android-setup.mjs` | Applies signing, version number, icon/splash to the generated `android/` project |
| `assets/icon.png` | App icon (placeholder – replace it) |
| `.github/workflows/android.yml` | Builds the APK on GitHub |

`android/` and `www/` are generated and git-ignored; you never need to commit them.

## Build the APK with GitHub (easiest)

1. Create a GitHub repo and upload all these files (keep the `.github` folder), on the `main` branch.
2. Open the **Actions** tab. The build runs on every push (or press **Run workflow**).
3. When it's green, open the run and download the **nongli-apk** artifact, unzip it, and install the `.apk` on your phone (allow "install unknown apps" when asked).

## Build locally (optional)

Needs Node 22+, JDK 21 and the Android SDK (Android Studio).

```
npm install
npm run setup     # first time only: creates android/, applies icon/signing/version
npm run apk       # every later build
```
APK: `android/app/build/outputs/apk/release/app-release.apk`. If you delete `android/`, just run `npm run setup` again.

## Updating the app (no uninstall needed)

1. Edit `index.html`.
2. Optionally raise `"version"` in `package.json` (this is the visible version name).
3. Push to GitHub, download the new APK, install it over the old one.

This works because every build uses the same package ID and the same signing key, and the internal version code is set automatically from the build time, so it always increases. Your tasks and goals are kept.

Keep using the same signing key forever. The default key is built into `android-setup.mjs` – fine for a personal app. To use your own key, create a keystore and add repository secrets `KEYSTORE_BASE64` (base64 of the file), `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD`. Switching keys later means one uninstall/reinstall.

## Customizing

- **Icon:** replace `assets/icon.png` with a square PNG, 1024×1024. Android icons are generated automatically at build time.
- **Splash screen:** add `assets/splash.png` (2732×2732 PNG, artwork centred) – optionally `splash-dark.png` too. Without it the app shows a plain blue splash.
- **App name / package ID:** `capacitor.config.json` (changing the package ID makes Android treat it as a different app).
- **Colours:** splash colours are set in `android-setup.mjs` (`#3e78cf`).

## Notes

- Text can't be selected anywhere except in editable inputs and text areas (see the CSS block at the end of `<style>` in `index.html`).
- Status/navigation-bar spacing is handled by Capacitor's SystemBars plugin plus CSS safe-area insets.
