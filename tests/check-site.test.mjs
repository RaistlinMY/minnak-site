// Site denetimi: node site/tests/check-site.test.mjs  (hepsi: node --test 'site/tests/*.test.mjs')
// - HTML'deki yerel href/src hedefleri var mı
// - dış kaynak (betik, stil, font, görsel) yüklenmiyor mu
// - data-i18n anahtarları sözlükte var mı, HTML'deki Türkçe yedek sözlükle aynı mı
// - .well-known dosyaları geçerli JSON ve beklenen içerikte mi
// - gizlilik / koşullar sayfalarında iki dil bloğu ve taslak notu var mı
// - palet rollerinin kontrastı yeterli mi
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve, dirname } from 'node:path';
import test from 'node:test';
import { SITE, loadModule } from './load.mjs';

const I18N = loadModule('i18n.js');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (name === 'tests') continue;
    if (statSync(p).isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}
const FILES = walk(SITE);
const HTML = FILES.filter((f) => f.endsWith('.html'));
const read = (f) => readFileSync(f, 'utf8');
const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, '');

test('yerel bağlantılar kırık değil', () => {
  const broken = [];
  let count = 0;
  for (const file of HTML) {
    const html = stripComments(read(file));
    for (const m of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
      const ref = m[1];
      if (/^(https?:|mailto:|tel:|data:|#)/.test(ref) || ref === '') continue;
      count++;
      const clean = ref.split('#')[0].split('?')[0];
      let target = clean.startsWith('/') ? join(SITE, clean) : resolve(dirname(file), clean);
      if (existsSync(target) && statSync(target).isDirectory()) target = join(target, 'index.html');
      if (!existsSync(target)) broken.push(`${relative(SITE, file)} -> ${ref}`);
    }
  }
  assert.ok(count > 20, 'beklenenden az bağlantı bulundu: ' + count);
  assert.deepEqual(broken, []);
});

test('dış kaynak yüklenmiyor (CDN, font, analitik yok)', () => {
  for (const file of HTML) {
    const html = stripComments(read(file));
    assert.equal(/<script[^>]+src="(https?:)?\/\//i.test(html), false, file + ': dış betik');
    assert.equal(/<link[^>]+href="(https?:)?\/\/[^"]*"[^>]*rel="(stylesheet|preload|preconnect)/i.test(html), false, file);
    assert.equal(/<link[^>]+rel="(stylesheet|preload|preconnect|dns-prefetch)"[^>]+href="(https?:)?\/\//i.test(html), false, file);
    assert.equal(/<(img|iframe|video|audio|source)[^>]+src="(https?:)?\/\//i.test(html), false, file);
  }
  const css = read(join(SITE, 'style.css'));
  assert.equal(/@import|url\(\s*['"]?(https?:)?\/\//i.test(css), false, 'style.css dış kaynak');
  for (const js of FILES.filter((f) => f.endsWith('.js'))) {
    assert.equal(/document\.cookie|fetch\(|XMLHttpRequest|sendBeacon/.test(read(js)), false, js);
  }
});

test('i18n: anahtarlar iki dilde var, HTML yedeği sözlükteki Türkçe ile aynı', () => {
  const tr = I18N.dict.tr;
  const en = I18N.dict.en;
  assert.deepEqual(Object.keys(tr).sort(), Object.keys(en).sort());
  const norm = (s) =>
    s
      .replace(/<[^>]+>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();
  const problems = [];
  let checked = 0;
  for (const file of HTML) {
    const html = stripComments(read(file));
    for (const m of html.matchAll(/<(\w+)\b([^>]*?)\sdata-i18n="([^"]+)"([^>]*)>([\s\S]*?)<\/\1>/g)) {
      const key = m[3];
      checked++;
      if (!(key in tr)) problems.push(`${relative(SITE, file)}: eksik anahtar ${key}`);
      else if (norm(m[5]) !== norm(tr[key])) problems.push(`${relative(SITE, file)}: ${key} HTML ile sözlük farklı`);
    }
    for (const m of html.matchAll(/data-i18n-attr="([^"]+)"/g)) {
      for (const pair of m[1].split(';')) {
        const key = pair.split(':')[1].trim();
        if (!(key in tr)) problems.push(`${relative(SITE, file)}: eksik öznitelik anahtarı ${key}`);
      }
    }
    assert.match(html, /<html lang="tr" data-lang="tr">/, file);
    assert.match(html, /data-set-lang="en"/, file + ': dil seçici');
  }
  assert.ok(checked > 60, 'denetlenen öğe sayısı az: ' + checked);
  assert.deepEqual(problems, []);
});

test('i18n: dil seçimi', () => {
  assert.equal(I18N.pickLang({ languages: ['en-US', 'tr'] }), 'en');
  assert.equal(I18N.pickLang({ languages: ['en'] }), 'en');
  assert.equal(I18N.pickLang({ languages: ['tr-TR', 'en'] }), 'tr');
  assert.equal(I18N.pickLang({ languages: ['de-DE'] }), 'tr');
  assert.equal(I18N.pickLang({ languages: [''] }), 'tr');
  assert.equal(I18N.pickLang({ stored: 'en', languages: ['tr'] }), 'en');
  assert.equal(I18N.pickLang({ query: 'tr', stored: 'en', languages: ['en'] }), 'tr');
  assert.equal(I18N.pickLang({ query: 'xx', stored: 'yy', languages: ['en-GB'] }), 'en');
});

test('.well-known dosyaları', () => {
  const aasaPath = join(SITE, '.well-known', 'apple-app-site-association');
  assert.ok(statSync(aasaPath).isFile(), 'AASA klasör değil dosya olmalı');
  const aasa = JSON.parse(read(aasaPath));
  const details = aasa.applinks.details[0];
  assert.deepEqual(details.appIDs, ['2JXKB79583.tr.com.mypoint.minnak']);
  assert.deepEqual(
    details.components.map((c) => c['/']),
    ['/d/*', '/s/*', '/k/*'],
  );
  const links = JSON.parse(read(join(SITE, '.well-known', 'assetlinks.json')));
  assert.equal(links[0].target.package_name, 'tr.com.mypoint.minnak');
  assert.deepEqual(links[0].relation, ['delegate_permission/common.handle_all_urls']);
});

test('hukuki taslaklar: iki dil, taslak notu, uydurma iletişim yok', () => {
  for (const page of ['gizlilik', 'kosullar']) {
    const html = read(join(SITE, page, 'index.html'));
    assert.match(html, /data-only="tr"/);
    assert.match(html, /data-only="en"/);
    assert.match(html, /data-i18n="draft">Taslak — hukuki inceleme bekliyor</);
    assert.match(html, /mailto:info@mypoint\.com\.tr/);
    const emails = html.match(/[\w.+-]+@[\w-]+\.[\w.]+/g) ?? [];
    assert.ok(
      emails.every((email) => email === 'info@mypoint.com.tr'),
      page + ': yalnızca destek adresi olmalı',
    );
  }
});

// WCAG göreli parlaklık
function lum(hex) {
  const c = hex
    .replace('#', '')
    .match(/../g)
    .map((h) => parseInt(h, 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

test('kontrast (metin >= 4.5, odak halkası ve kenarlar >= 3)', () => {
  const css = read(join(SITE, 'style.css'));
  const pal = Object.fromEntries([...css.matchAll(/--([a-z-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [m[1], m[2]]));
  // Uygulama paletiyle eşleşme (site ayrı depoya taşınırsa bu adım atlanır).
  const palettePath = join(SITE, '..', 'src', 'theme', 'palette.ts');
  const palette = existsSync(palettePath) ? readFileSync(palettePath, 'utf8') : '';
  for (const [name, hex] of palette.matchAll(/(\w+): '(#[0-9A-Fa-f]{6})'/g).map((m) => [m[1], m[2]]).filter(([n]) => !/common|uncommon|rare|epic|legendary|mythic/.test(n))) {
    const cssName = name.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    assert.equal(pal[cssName]?.toLowerCase(), hex.toLowerCase(), 'palet farkı: ' + name);
  }
  const P = (n) => pal[n];
  const themes = {
    light: { bg: P('cream'), surface: P('cream-light'), soil: P('sand'), text: P('earth-dark'), muted: P('earth-muted'), link: P('earth'), focus: P('earth'), accent: P('amber'), onAccent: P('earth-deep'), badgeBg: P('earth-dark'), badgeFg: P('cream'), noteBg: P('honey'), noteFg: P('earth-deep') },
    dark: { bg: P('earth-deep'), surface: P('earth-dark'), soil: P('earth-dark'), text: P('cream'), muted: P('sand'), link: P('honey'), focus: P('honey'), accent: P('amber'), onAccent: P('earth-deep'), badgeBg: P('cream'), badgeFg: P('earth-deep'), noteBg: P('earth-muted'), noteFg: P('cream') },
  };
  const report = [];
  for (const [name, t] of Object.entries(themes)) {
    const pairs = [
      ['text/bg', t.text, t.bg, 4.5],
      ['text/soil', t.text, t.soil, 4.5],
      ['muted/bg', t.muted, t.bg, 4.5],
      ['muted/soil', t.muted, t.soil, 4.5],
      ['muted/surface', t.muted, t.surface, 4.5],
      ['link/bg', t.link, t.bg, 4.5],
      ['link/soil', t.link, t.soil, 4.5],
      ['onAccent/accent', t.onAccent, t.accent, 4.5],
      ['badge', t.badgeFg, t.badgeBg, 4.5],
      ['note', t.noteFg, t.noteBg, 4.5],
      ['focus/bg', t.focus, t.bg, 3],
      ['focus/soil', t.focus, t.soil, 3],
    ];
    for (const [label, fg, bg, min] of pairs) {
      const r = ratio(fg, bg);
      report.push(`${name} ${label}: ${r.toFixed(2)}`);
      assert.ok(r >= min, `${name} ${label} ${r.toFixed(2)} < ${min}`);
    }
  }
  if (process.argv[1]?.endsWith('check-site.test.mjs')) console.log(report.join('\n'));
});

test('destek sayfasında iki dilde iletişim ve uygulamayla eşleşen yedek adımları var', () => {
  assert.match(read(join(SITE, 'index.html')), /href="\/destek\/"/);
  const page = read(join(SITE, 'destek/index.html'));
  for (const locale of ['tr', 'en']) {
    const copy = page.split('data-only="' + locale + '"')[1]?.split('</article>')[0];
    assert.ok(copy?.includes('href="mailto:info@mypoint.com.tr"'));
    const { backup } = JSON.parse(read(join(SITE, '../src/i18n/locales', locale + '.json')));
    for (const key of ['file', 'export', 'import']) assert.ok(copy.includes(backup[key]), key);
  }
});
