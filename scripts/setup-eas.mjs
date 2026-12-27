/** EAS projesini bağlar ve ortam değişkenlerini kurar. Tekrar çalıştırılabilir. */
import { spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline/promises';

const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const eas = (...args) =>
  spawnSync(npx, ['--yes', 'eas-cli@latest', ...args], {
    stdio: 'inherit',
    shell: process.platform === 'win32',
  }).status === 0;
const must = (ok, message) => {
  if (!ok) {
    console.error(`\n${message}`);
    process.exit(1);
  }
};

const setVar = (environment, name, value) =>
  must(
    eas(
      ...['env:set', environment, '--name', name, '--value', value],
      ...['--visibility', 'plaintext', '--scope', 'project', '--non-interactive'],
    ),
    `${name} (${environment}) yazılamadı.`,
  );

must(eas('whoami') || eas('login'), 'Expo girişi yapılamadı.');
must(eas('init'), 'EAS projesi bağlanamadı.');
must(eas('update:configure'), 'EAS Update ayarlanamadı.');

for (const environment of ['development', 'preview', 'production']) {
  setVar(environment, 'APP_VARIANT', environment);
}

// Bunların hepsi uygulamanın içinde zaten görünen herkese açık kimliklerdir; gizli anahtar değil.
const optional = [
  ['development', 'EXPO_PUBLIC_RC_ANDROID_KEY', 'RevenueCat Test Store (test_...)'],
  ['development', 'EXPO_PUBLIC_RC_IOS_KEY', 'RevenueCat Test Store, iOS (test_...)'],
  ['preview', 'EXPO_PUBLIC_RC_ANDROID_KEY', 'RevenueCat Android, preview uygulaması (goog_...)'],
  ['production', 'EXPO_PUBLIC_RC_ANDROID_KEY', 'RevenueCat Android (goog_...)'],
  ['production', 'ADMOB_ANDROID_APP_ID', 'AdMob Android uygulama kimliği (ca-app-pub-...~...)'],
  [
    'production',
    'EXPO_PUBLIC_ADMOB_BANNER_ANDROID',
    'AdMob Android banner birimi (ca-app-pub-.../...)',
  ],
  ['production', 'EXPO_PUBLIC_RC_IOS_KEY', 'RevenueCat iOS (appl_...)'],
  ['production', 'ADMOB_IOS_APP_ID', 'AdMob iOS uygulama kimliği (ca-app-pub-...~...)'],
  ['production', 'EXPO_PUBLIC_ADMOB_BANNER_IOS', 'AdMob iOS banner birimi (ca-app-pub-.../...)'],
];

const rl = createInterface({ input: process.stdin, output: process.stdout });
console.log('\nHazır olmayan değeri Enter ile geç; komutu sonra tekrar çalıştırabilirsin.');
for (const [environment, name, label] of optional) {
  const value = (await rl.question(`[${environment}] ${label}: `)).trim();
  if (!value) continue;
  must(!value.startsWith('sk_'), 'Bu gizli bir anahtar (sk_). Uygulamaya konmaz.');
  must(
    environment === 'development' || !value.startsWith('test_'),
    'test_ anahtarı yalnız development için.',
  );
  setVar(environment, name, value);
}
rl.close();
console.log('\nTamam. app.json değiştiyse commit etmeyi unutma.');
