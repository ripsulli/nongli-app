// Copies the web app (index.html) into www/, which Capacitor bundles into the APK.
import { mkdirSync, copyFileSync, rmSync, existsSync } from 'node:fs';

if (existsSync('www')) rmSync('www', { recursive: true });
mkdirSync('www');
copyFileSync('index.html', 'www/index.html');
console.log('build-web: copied index.html -> www/index.html');
