/*
 * Minnak sitesi: dil mekanizması ve kısa metinlerin tek sözlüğü.
 *
 * - Türkçe varsayılandır. Tarayıcının ilk dili İngilizce ise İngilizce açılır.
 *   Öncelik: ?lang=tr|en > kullanıcının sayfadaki seçimi > tarayıcı dili > tr.
 * - Kısa metinler: öğede data-i18n="anahtar" (düz metin) ya da
 *   data-i18n-html="anahtar" (yalnızca bu dosyadaki güvenilir HTML).
 *   Öznitelikler: data-i18n-attr="content:anahtar;aria-label:anahtar2".
 *   HTML'deki Türkçe metin JS kapalıyken görünen yedektir; sözlükteki "tr" ile aynı tutulur
 *   (site/README.md'deki sınama bunu denetler).
 * - Uzun metinler (gizlilik, koşullar): aynı sayfada data-only="tr" / data-only="en" blokları.
 *   JS kapalıysa ikisi de görünür; açıksa yalnızca seçili dil.
 * - Seçim yalnızca bu tarayıcının yerel deposunda ("minnak.lang") tutulur; çerez yoktur.
 */
(function (root) {
  'use strict';

  var SUPPORTED = ['tr', 'en'];
  var DEFAULT = 'tr';
  var STORAGE_KEY = 'minnak.lang';

  var dict = {
    tr: {
      'skip': 'İçeriğe geç',
      'lang.label': 'Dil',
      'brand.home': 'Minnak ana sayfa',
      'footer.nav': 'Alt bağlantılar',
      'footer.privacy': 'Gizlilik',
      'footer.support': 'Destek',
      'support.pageTitle': 'Destek — Minnak',
      'footer.terms': 'Kullanım koşulları',
      'footer.nocookie': 'Bu site çerez, analitik ya da izleme betiği kullanmaz.',

      'store.get': 'İndir',
      'store.soon': 'Yakında',

      'index.pageTitle': 'Minnak — odak sayacı ve karınca kolonisi',
      'index.metaDesc': 'Minnak bir odak sayacı. Oturum tamamlandıkça yeraltındaki karınca kolonin büyür. Hesap yok, oturum sırasında reklam yok.',
      'hero.title': 'Sen odaklandıkça koloni büyür.',
      'hero.lead': 'Minnak bir odak sayacı. Süreyi başlatırsın, telefonu bırakırsın; oturum tamamlanınca kraliçenin bıraktığı yumurta çatlar ve yeraltındaki koloniye yeni bir karınca katılır.',
      'hero.uses': 'Sınava hazırlanırken, işte, okurken ya da kendi projende.',
      'hero.platforms': 'iPhone ve Android için hazırlanıyor.',
      'figure.placeholder': 'Minnak görseli burada olacak',
      'how.title': 'Nasıl işler',
      'how.1.t': 'Bir süre seç',
      'how.1.b': '25/5, 50/10 ya da kendi sürelerin. İstersen kronometreyle serbest çalışırsın.',
      'how.2.t': 'Odaklan',
      'how.2.b': 'Oturum sırasında Minnak sessizdir: reklam, bildirim ya da oyun çağrısı yok.',
      'how.3.t': 'Koloniye dön',
      'how.3.b': 'Yumurta çatlar, erzak kilere girer. Molada karıncalara iş verir, odaları genişletirsin.',
      'how.note': 'Koloni yalnızca odakla büyür. Oyun, kazandığını yönetmektir; çalışmadan ilerleme üretmez.',
      'promise.title': 'Söz verdiklerimiz',
      'promise.account.t': 'Hesap yok',
      'promise.account.b': 'Kayıt olmadan başlarsın. Verilerin telefonunda durur; yedeği senin iCloud ya da Google hesabına yazılır, biz göremeyiz.',
      'promise.ads.t': 'Oturumda reklam yok',
      'promise.ads.b': 'Oturum, mola ve kutlama sırasında reklam gösterilmez. Gösterilen reklamlar kişiselleştirilmemiştir.',
      'promise.money.t': 'İlerleme satılmaz',
      'promise.money.b': 'Para erzak, oda ya da kademe satın almaz. Premium reklamsızlık, görünüm ve kolaylık sunar.',
      'promise.kind.t': 'Minnak azarlamaz',
      'promise.kind.b': 'Ölüm ve kayıp yok. Yarım kalan oturumda yumurta yalnızca soğur; sonraki oturumda ısınmaya devam eder.',
      'together.title': 'Birlikte odak',
      'together.b': 'Arkadaşlarınla bir saat ve süre seçersiniz; Minnak bir davet bağlantısı üretir. Herkes aynı saatte kendi telefonunda odaklanır. Bitince sonuç kartını paylaşırsın: kartı açan arkadaşının kolonisine senin karıncan misafir olarak gelir.',

      'link.a.pageTitle': "Minnak'ı edin",
      'link.a.title': "Minnak'ı edin",
      'link.a.body': 'Minnak, sen odaklandıkça yeraltındaki karınca kolonisini büyüten bir odak sayacı.',
      'link.d.pageTitle': 'Birlikte odak daveti — Minnak',
      'link.d.title': 'Birlikte odaklanmaya çağrıldın',
      'link.d.body': 'Bir arkadaşın seninle aynı saatte bir odak oturumu kurdu. Daveti kabul etmek için bu bağlantıyı Minnak yüklü telefonunda aç.',
      'link.s.pageTitle': 'Sonuç kartı — Minnak',
      'link.s.title': 'Bir odak oturumu tamamlandı',
      'link.s.body': 'Arkadaşının karıncasını misafir etmek için bu bağlantıyı Minnak’ta aç. Koloni → Misafir bölümüne karttaki 10 haneli kodu da girebilirsin.',
      'link.k.pageTitle': 'Koloni ziyareti — Minnak',
      'link.k.title': 'Bir koloniyi ziyaret et',
      'link.k.body': 'Koloniyi paylaşım anındaki hâliyle gezmek için bağlantıyı Minnak’ta aç veya Koloni → Ziyaret bölümüne yapıştır. Odaları inceleyebilirsin. Kolonide değişiklik yapılmaz.',
      'link.reopen': 'Minnak\'ı yükledikten sonra bu bağlantıyı telefonunda yeniden aç.',
      'link.desktop': 'Minnak telefonda çalışır. iPhone ya da Android telefonuna indirebilirsin.',
      'link.home': 'Minnak hakkında',
      'status.ios': 'App Store açılıyor…',
      'status.android': 'Google Play açılıyor…',
      'status.fallback': 'Açılmadıysa dokun',
      'soon.title': 'Minnak yakında',
      'soon.body': 'Minnak henüz mağazalarda değil. Yayınlandığında bu bağlantı seni doğrudan mağazaya götürecek.',

      'nf.pageTitle': 'Sayfa bulunamadı — Minnak',
      'nf.title': 'Burada bir tünel yok.',
      'nf.body': 'Aradığın sayfa bulunamadı. Adres yanlış yazılmış ya da sayfa kaldırılmış olabilir.',
      'nf.home': 'Ana sayfaya dön',

      'draft': 'Taslak — hukuki inceleme bekliyor',
      'privacy.pageTitle': 'Gizlilik politikası — Minnak',
      'terms.pageTitle': 'Kullanım koşulları — Minnak',
    },
    en: {
      'skip': 'Skip to content',
      'lang.label': 'Language',
      'brand.home': 'Minnak home',
      'footer.nav': 'Footer links',
      'footer.privacy': 'Privacy',
      'footer.support': 'Support',
      'support.pageTitle': 'Support — Minnak',
      'footer.terms': 'Terms of use',
      'footer.nocookie': 'This site uses no cookies, analytics or tracking scripts.',

      'store.get': 'Download on',
      'store.soon': 'Coming soon',

      'index.pageTitle': 'Minnak — focus timer and ant colony',
      'index.metaDesc': 'Minnak is a focus timer. Every completed session grows your underground ant colony. No account, no ads during sessions.',
      'hero.title': 'Your focus grows the colony.',
      'hero.lead': "Minnak is a focus timer. Start a session and put your phone down; when it's done, the egg the queen laid hatches and a new ant joins your underground colony.",
      'hero.uses': 'For exam prep, work, reading or your own projects.',
      'hero.platforms': 'Coming to iPhone and Android.',
      'figure.placeholder': 'Minnak artwork goes here',
      'how.title': 'How it works',
      'how.1.t': 'Pick a length',
      'how.1.b': '25/5, 50/10 or your own timings. Or work freely with the stopwatch.',
      'how.2.t': 'Focus',
      'how.2.b': 'During a session Minnak stays quiet: no ads, no notifications, no game prompts.',
      'how.3.t': 'Back to the colony',
      'how.3.b': 'The egg hatches and supplies go into the pantry. On your break, give the ants jobs and expand the rooms.',
      'how.note': 'The colony grows only through focus. The game is about managing what you earned; it never creates progress without work.',
      'promise.title': 'What we promise',
      'promise.account.t': 'No account',
      'promise.account.b': 'Start without signing up. Your data stays on your phone; the backup goes to your own iCloud or Google account, and we cannot see it.',
      'promise.ads.t': 'No ads during sessions',
      'promise.ads.b': 'No ads are shown during a session, a break or a celebration. The ads that are shown are non-personalised.',
      'promise.money.t': 'Progress is not for sale',
      'promise.money.b': 'Money does not buy supplies, rooms or tiers. Premium offers no ads, cosmetics and convenience.',
      'promise.kind.t': 'Minnak never scolds',
      'promise.kind.b': 'Nothing dies and nothing is lost. If a session is left unfinished, the egg just cools down and keeps warming up next time.',
      'together.title': 'Focus together',
      'together.b': 'Pick a time and length with your friends and Minnak creates an invite link. Everyone focuses at the same time on their own phone. Afterwards, share the result card: when a friend opens it, your ant visits their colony as a guest.',

      'link.a.pageTitle': 'Get Minnak',
      'link.a.title': 'Get Minnak',
      'link.a.body': 'Minnak is a focus timer that grows an underground ant colony while you focus.',
      'link.d.pageTitle': 'Focus together invite — Minnak',
      'link.d.title': "You're invited to focus together",
      'link.d.body': 'A friend set up a focus session for the two of you at the same time. To accept, open this link on a phone with Minnak installed.',
      'link.s.pageTitle': 'Result card — Minnak',
      'link.s.title': 'A focus session is done',
      'link.s.body': "Open this link in Minnak to host your friend’s ant. You can also enter the 10-digit code from the card under Colony → Guest.",
      'link.k.pageTitle': 'Colony visit — Minnak',
      'link.k.title': 'Visit a colony',
      'link.k.body': 'Open the link in Minnak or paste it under Colony → Visit to explore the colony as it looked when shared. You can inspect rooms without changing anything.',
      'link.reopen': 'After installing Minnak, open this link again on your phone.',
      'link.desktop': 'Minnak runs on phones. You can download it for iPhone or Android.',
      'link.home': 'About Minnak',
      'status.ios': 'Opening the App Store…',
      'status.android': 'Opening Google Play…',
      'status.fallback': "Tap here if it didn't open",
      'soon.title': 'Minnak is coming soon',
      'soon.body': 'Minnak is not in the stores yet. Once it is, this link will take you straight to the store.',

      'nf.pageTitle': 'Page not found — Minnak',
      'nf.title': 'No tunnel here.',
      'nf.body': 'The page you are looking for was not found. The address may be mistyped or the page may have been removed.',
      'nf.home': 'Back to the home page',

      'draft': 'Draft — pending legal review',
      'privacy.pageTitle': 'Privacy policy — Minnak',
      'terms.pageTitle': 'Terms of use — Minnak',
    },
  };

  function isSupported(lang) {
    return SUPPORTED.indexOf(lang) !== -1;
  }

  // opts: { query, stored, languages }
  function pickLang(opts) {
    if (isSupported(opts.query)) return opts.query;
    if (isSupported(opts.stored)) return opts.stored;
    var first = (opts.languages && opts.languages[0]) || '';
    return /^en(-|_|$)/i.test(first) ? 'en' : DEFAULT;
  }

  function t(lang, key) {
    var table = dict[lang] || dict[DEFAULT];
    if (Object.prototype.hasOwnProperty.call(table, key)) return table[key];
    if (Object.prototype.hasOwnProperty.call(dict[DEFAULT], key)) return dict[DEFAULT][key];
    return '';
  }

  var api = { dict: dict, pickLang: pickLang, t: t, SUPPORTED: SUPPORTED, DEFAULT: DEFAULT };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
    return;
  }

  var doc = root.document;
  var html = doc.documentElement;

  function readStored() {
    try {
      return root.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }
  function writeStored(lang) {
    try {
      root.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* depo kapalıysa seçim yalnızca bu sayfada geçerli kalır */
    }
  }
  function queryLang() {
    try {
      return new URLSearchParams(root.location.search).get('lang');
    } catch (e) {
      return null;
    }
  }

  var nav = root.navigator || {};
  var current = pickLang({
    query: queryLang(),
    stored: readStored(),
    languages: nav.languages && nav.languages.length ? nav.languages : [nav.language || ''],
  });

  // Başta çalışır (betik <head> içinde, defer'siz): data-only bloklarının ve
  // dil seçicinin doğru görünmesi için sınıf ve dil hemen yazılır.
  html.classList.add('js');
  html.setAttribute('lang', current);
  html.setAttribute('data-lang', current);

  function each(selector, fn) {
    var list = doc.querySelectorAll(selector);
    for (var i = 0; i < list.length; i++) fn(list[i]);
  }

  function apply(lang) {
    current = lang;
    html.setAttribute('lang', lang);
    html.setAttribute('data-lang', lang);
    each('[data-i18n]', function (el) {
      el.textContent = t(lang, el.getAttribute('data-i18n'));
    });
    each('[data-i18n-html]', function (el) {
      el.innerHTML = t(lang, el.getAttribute('data-i18n-html'));
    });
    each('[data-i18n-attr]', function (el) {
      el.getAttribute('data-i18n-attr')
        .split(';')
        .forEach(function (pair) {
          var parts = pair.split(':');
          if (parts.length === 2) el.setAttribute(parts[0].trim(), t(lang, parts[1].trim()));
        });
    });
    each('[data-set-lang]', function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-lang') === lang));
    });
    var evt;
    try {
      evt = new CustomEvent('minnak:lang', { detail: { lang: lang } });
    } catch (e) {
      evt = doc.createEvent('CustomEvent');
      evt.initCustomEvent('minnak:lang', false, false, { lang: lang });
    }
    doc.dispatchEvent(evt);
  }

  function onSwitch(event) {
    var btn = event.target.closest ? event.target.closest('[data-set-lang]') : null;
    if (!btn) return;
    var lang = btn.getAttribute('data-set-lang');
    if (!isSupported(lang) || lang === current) return;
    writeStored(lang);
    if (queryLang() && root.history && root.history.replaceState) {
      // Adresteki ?lang= güncellenir; # parçası dokunulmadan aynen kalır.
      try {
        var url = new URL(root.location.href);
        url.searchParams.set('lang', lang);
        root.history.replaceState(null, '', url.href);
      } catch (e) {
        /* eski tarayıcı: adres değişmez */
      }
    }
    apply(lang);
  }

  api.getLang = function () {
    return current;
  };
  api.apply = apply;
  root.MinnakI18n = api;

  function init() {
    doc.addEventListener('click', onSwitch);
    apply(current);
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
