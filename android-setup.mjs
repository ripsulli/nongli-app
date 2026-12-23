// Run after `npx cap add android` / `npx cap sync android` (npm scripts do this for you).
// Idempotent: safe to run any number of times. It:
//   1. installs a fixed signing key  -> every build is signed the same, so updates install over old versions
//   2. sets versionCode (always increasing) + versionName (from package.json)
//   3. generates app icons (and splash, if assets/splash.png exists) from assets/
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';

const APP = 'android/app';
if (!existsSync(APP)) { console.error('android/ not found. Run: npm run setup'); process.exit(1); }

// ---------- 1. signing ----------
// Default key is embedded below (fine for a personal sideloaded app). To use your own key, set
// KEYSTORE_BASE64, KEYSTORE_PASSWORD, KEY_ALIAS, KEY_PASSWORD (GitHub secrets / env vars).
const DEFAULT_KS = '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';
const ks = {
  b64: process.env.KEYSTORE_BASE64 || DEFAULT_KS,
  storePass: process.env.KEYSTORE_PASSWORD || 'nongli-pass',
  alias: process.env.KEY_ALIAS || 'nongli',
  keyPass: process.env.KEY_PASSWORD || process.env.KEYSTORE_PASSWORD || 'nongli-pass',
};
writeFileSync(`${APP}/nongli.keystore`, Buffer.from(ks.b64, 'base64'));

// ---------- 2. version ----------
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const versionName = pkg.version;
// minutes since epoch: always increases, so a newer build can always update an older one
const versionCode = process.env.VERSION_CODE || String(Math.floor(Date.now() / 60000));

const gradlePath = `${APP}/build.gradle`;
let g = readFileSync(gradlePath, 'utf8');
g = g.replace(/versionCode\s*=?\s*\d+/, `versionCode ${versionCode}`)
     .replace(/versionName\s*=?\s*"[^"]*"/, `versionName "${versionName}"`);

if (!g.includes('nongli.keystore')) {
  const signing = `    signingConfigs {
        release {
            storeFile file("nongli.keystore")
            storePassword System.getenv("KEYSTORE_PASSWORD") ?: "${ks.storePass}"
            keyAlias System.getenv("KEY_ALIAS") ?: "${ks.alias}"
            keyPassword System.getenv("KEY_PASSWORD") ?: System.getenv("KEYSTORE_PASSWORD") ?: "${ks.keyPass}"
        }
    }
`;
  g = g.replace(/(\n\s*)buildTypes\s*\{/, (m, ws) => `\n${signing}${ws}buildTypes {`);
  g = g.replace(/release\s*\{(\s*)minifyEnabled/, (m, ws) => `release {${ws}signingConfig signingConfigs.release${ws}minifyEnabled`);
  if (!/signingConfig signingConfigs\.release/.test(g)) {
    console.error('Could not patch signing into build.gradle'); process.exit(1);
  }
}
writeFileSync(gradlePath, g);
console.log(`android-setup: versionName ${versionName}, versionCode ${versionCode}, signing configured`);

// ---------- 3. icon / splash ----------
if (existsSync('assets/icon.png')) {
  const hasSplash = existsSync('assets/splash.png');
  try {
    execSync('npx capacitor-assets generate --android --iconBackgroundColor "#6b979f" --iconBackgroundColorDark "#33595a" --splashBackgroundColor "#6b979f" --splashBackgroundColorDark "#33595a"', { stdio: 'inherit' });
  } catch (e) {
    console.warn('android-setup: icon generation failed (build continues with default icon).');
  }
  if (!hasSplash) {
    // No custom splash image: use a plain brand-colour splash instead of the Capacitor logo.
    const res = `${APP}/src/main/res`;
    const xml = c => `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="nongli_splash_bg">${c}</color>\n</resources>\n`;
    mkdirSync(`${res}/values`, { recursive: true });
    mkdirSync(`${res}/values-night`, { recursive: true });
    writeFileSync(`${res}/values/nongli_colors.xml`, xml('#6b979f'));
    writeFileSync(`${res}/values-night/nongli_colors.xml`, xml('#33595a'));
    const sp = `${res}/values/styles.xml`;
    if (existsSync(sp)) writeFileSync(sp, readFileSync(sp, 'utf8').replace('@drawable/splash', '@color/nongli_splash_bg'));
  }
} else {
  console.log('android-setup: no assets/icon.png, keeping default icon.');
}
