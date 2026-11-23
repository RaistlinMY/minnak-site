// link.js sınaması: node site/tests/link.test.mjs  (hepsi: node --test 'site/tests/*.test.mjs')
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadConfig, loadModule } from './load.mjs';

const L = loadModule('link.js');
// vm içinde üretilen nesnelerin prototipi farklıdır; düz nesneye çevirip karşılaştırılır.
const same = (actual, expected) => assert.deepStrictEqual(JSON.parse(JSON.stringify(actual)), expected);
const CURRENT = loadConfig();
const LIVE = {
  APP_STORE_ID: '1234567890',
  APP_STORE_PROVIDER_TOKEN: '118123',
  PLAY_PACKAGE: 'tr.com.mypoint.minnak',
  PLAY_PUBLISHED: true,
  UTM_SOURCE: 'minnak-site',
};

const UA = {
  iphone:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Mobile/15E148 Safari/604.1',
  instagramIos:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 19_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 400.0.0.0',
  ipadDesktopMode:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.1 Safari/605.1.15',
  android:
    'Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36',
  macChrome:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
  windows:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36',
};

test('platform user agent\'tan belirlenir', () => {
  assert.equal(L.detectPlatform(UA.iphone, 5), 'ios');
  assert.equal(L.detectPlatform(UA.instagramIos, 5), 'ios');
  assert.equal(L.detectPlatform(UA.ipadDesktopMode, 5), 'ios');
  assert.equal(L.detectPlatform(UA.android, 5), 'android');
  assert.equal(L.detectPlatform(UA.macChrome, 0), 'desktop');
  assert.equal(L.detectPlatform(UA.ipadDesktopMode, 0), 'desktop');
  assert.equal(L.detectPlatform(UA.windows, 0), 'desktop');
  assert.equal(L.detectPlatform('', 0), 'desktop');
  assert.equal(L.detectPlatform(undefined, undefined), 'desktop');
});

test('k yalnızca [a-z0-9_-]{1,40} ise kabul edilir', () => {
  for (const ok of ['whatsapp', 'ig_story-1', 'a', 'x'.repeat(40), '2026']) {
    assert.equal(L.sourceFromSearch('?k=' + ok), ok, ok);
  }
  for (const bad of ['', 'WhatsApp', 'x'.repeat(41), 'a%20b', 'a+b', '%3Cscript%3E', 'a%26b', 'utm%3Dx', 'ş', 'a.b', 'a/b']) {
    assert.equal(L.sourceFromSearch('?k=' + bad), null, bad);
  }
  assert.equal(L.sourceFromSearch(''), null);
  assert.equal(L.sourceFromSearch('?lang=en'), null);
  assert.equal(L.sourceFromSearch('?k=bir&k=iki'), 'bir');
  assert.equal(L.sourceFromSearch('?lang=en&k=davet'), 'davet');
});

test('mağaza adresleri: yayındaki yapılandırma', () => {
  assert.equal(L.appStoreUrl(LIVE, 'whatsapp'), 'https://apps.apple.com/app/id1234567890?pt=118123&ct=whatsapp&mt=8');
  assert.equal(L.appStoreUrl(LIVE, null), 'https://apps.apple.com/app/id1234567890');
  assert.equal(
    L.playStoreUrl(LIVE, 'whatsapp'),
    'https://play.google.com/store/apps/details?id=tr.com.mypoint.minnak&referrer=utm_source%3Dminnak-site%26utm_campaign%3Dwhatsapp',
  );
  assert.equal(
    L.playStoreUrl(LIVE, null),
    'https://play.google.com/store/apps/details?id=tr.com.mypoint.minnak&referrer=utm_source%3Dminnak-site',
  );
  // pt boşsa ct yine taşınır.
  assert.equal(L.appStoreUrl({ ...LIVE, APP_STORE_PROVIDER_TOKEN: '' }, 'ig'), 'https://apps.apple.com/app/id1234567890?ct=ig&mt=8');
  // Geçersiz değerler adres üretmez.
  assert.equal(L.appStoreUrl({ ...LIVE, APP_STORE_ID: 'APP_STORE_ID' }, null), null);
  assert.equal(L.appStoreUrl({ ...LIVE, APP_STORE_PROVIDER_TOKEN: 'abc' }, 'ig'), 'https://apps.apple.com/app/id1234567890?ct=ig&mt=8');
  assert.equal(L.playStoreUrl({ ...LIVE, PLAY_PUBLISHED: 'true' }, null), null);
  assert.equal(L.playStoreUrl({ ...LIVE, PLAY_PACKAGE: 'bad package' }, null), null);
});

test('karar: yayındaki yapılandırmada yönlendirme', () => {
  const urls = L.storeUrls(LIVE, 'davet');
  same(L.decide(L.detectPlatform(UA.iphone, 5), urls), { action: 'redirect', url: urls.ios });
  same(L.decide(L.detectPlatform(UA.android, 5), urls), { action: 'redirect', url: urls.android });
  same(L.decide(L.detectPlatform(UA.windows, 0), urls), { action: 'choose', soon: false });
});

test('karar: şu anki config.js (mağazada değil) hiçbir yere yönlendirmez', () => {
  assert.equal(CURRENT.PLAY_PACKAGE, 'tr.com.mypoint.minnak');
  const urls = L.storeUrls(CURRENT, 'davet');
  same(urls, { ios: null, android: null });
  same(L.decide('ios', urls), { action: 'soon' });
  same(L.decide('android', urls), { action: 'soon' });
  same(L.decide('desktop', urls), { action: 'choose', soon: true });
});

test('karar: yalnızca bir mağaza yayındaysa diğeri "yakında"', () => {
  const urls = L.storeUrls({ ...LIVE, PLAY_PUBLISHED: false }, null);
  assert.equal(L.decide('ios', urls).action, 'redirect');
  same(L.decide('android', urls), { action: 'soon' });
  same(L.decide('desktop', urls), { action: 'choose', soon: false });
});

test('link.js adresin # parçasını okumaz', async () => {
  const { readFileSync } = await import('node:fs');
  const code = readFileSync(new URL('../link.js', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  assert.equal(/location\.hash|\.hash\b|href\.split\(['"]#/.test(code), false);
});

// Rapor için üretilen adresler (yalnızca doğrudan çalıştırıldığında yazdırılır).
if (process.argv[1] && process.argv[1].endsWith('link.test.mjs')) {
  const rows = [];
  for (const [name, ua, touch] of [
    ['iPhone', UA.iphone, 5],
    ['Android', UA.android, 5],
    ['Masaüstü', UA.windows, 0],
  ]) {
    for (const k of ['?k=whatsapp', '?k=WhatsApp', '']) {
      const urls = L.storeUrls(LIVE, L.sourceFromSearch(k));
      const r = L.decide(L.detectPlatform(ua, touch), urls);
      rows.push(`${name.padEnd(9)} ${String(k || '(yok)').padEnd(12)} -> ${r.action}${r.url ? ' ' + r.url : ''}`);
    }
  }
  console.log('\nÖrnek (yayındaki yapılandırma):\n' + rows.join('\n'));
}
