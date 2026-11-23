/*
 * Minnak sitesi: mağaza düğmeleri ve akıllı bağlantı davranışı (tek dosya).
 *
 * Akıllı bağlantı sayfaları (/a/, /d/, /s/, /k/) <main data-link-kind="..."> taşır:
 * - iOS ise App Store'a, Android ise Google Play'e yönlendirir (location.replace).
 * - Masaüstünde iki mağaza düğmesini ve kısa açıklamayı gösterir.
 * - İlgili mağaza adresi yoksa "Minnak yakında" der, yönlendirmez.
 *
 * Kaynak ölçümü: ?k=<kaynak> yalnızca [a-z0-9_-]{1,40} ise kabul edilir.
 *   App Store:   ?pt=<APP_STORE_PROVIDER_TOKEN>&ct=<kaynak>&mt=8
 *   Google Play: &referrer=utm_source%3D<UTM_SOURCE>%26utm_campaign%3D<kaynak>
 *
 * Bağlantının taşıdığı veri (davet / sonuç / koloni yükü) adresin # parçasındadır.
 * Tarayıcı bu parçayı sunucuya göndermez; bu dosya da onu OKUMAZ. Uygulama kuruluysa
 * işletim sistemi bağlantıyı (Universal Links / App Links) sayfa açılmadan uygulamaya verir.
 *
 * Saf işlevler Node'da sınanabilir: require('./link.js').
 */
(function (root) {
  'use strict';

  var SOURCE_RE = /^[a-z0-9_-]{1,40}$/;
  var DIGITS_RE = /^[0-9]+$/;
  var PACKAGE_RE = /^[A-Za-z][A-Za-z0-9_]*(\.[A-Za-z][A-Za-z0-9_]*)+$/;

  function detectPlatform(ua, maxTouchPoints) {
    ua = String(ua || '');
    if (/Android/i.test(ua)) return 'android';
    if (/iPhone|iPad|iPod/.test(ua)) return 'ios';
    // iPadOS 13+ Safari kendini masaüstü Mac olarak tanıtır; dokunmatik nokta sayısı ayırt eder.
    if (/Macintosh/.test(ua) && Number(maxTouchPoints) > 1) return 'ios';
    return 'desktop';
  }

  function sanitizeSource(value) {
    return typeof value === 'string' && SOURCE_RE.test(value) ? value : null;
  }

  function sourceFromSearch(search) {
    try {
      return sanitizeSource(new URLSearchParams(search || '').get('k'));
    } catch (e) {
      return null;
    }
  }

  function appStoreUrl(config, source) {
    var id = String((config && config.APP_STORE_ID) || '');
    if (!DIGITS_RE.test(id)) return null;
    var url = 'https://apps.apple.com/app/id' + id;
    if (!source) return url;
    var pt = String(config.APP_STORE_PROVIDER_TOKEN || '');
    var params = [];
    if (DIGITS_RE.test(pt)) params.push('pt=' + pt);
    params.push('ct=' + source);
    params.push('mt=8');
    return url + '?' + params.join('&');
  }

  function playStoreUrl(config, source) {
    var pkg = String((config && config.PLAY_PACKAGE) || '');
    if (config.PLAY_PUBLISHED !== true || !PACKAGE_RE.test(pkg)) return null;
    var utmSource = sanitizeSource(config.UTM_SOURCE) || 'minnak-site';
    var referrer = 'utm_source=' + utmSource;
    if (source) referrer += '&utm_campaign=' + source;
    return 'https://play.google.com/store/apps/details?id=' + pkg + '&referrer=' + encodeURIComponent(referrer);
  }

  function storeUrls(config, source) {
    return { ios: appStoreUrl(config, source), android: playStoreUrl(config, source) };
  }

  // Dönüş: { action: 'redirect', url } | { action: 'soon' } | { action: 'choose', soon: bool }
  function decide(platform, urls) {
    if (platform === 'ios') return urls.ios ? { action: 'redirect', url: urls.ios } : { action: 'soon' };
    if (platform === 'android') return urls.android ? { action: 'redirect', url: urls.android } : { action: 'soon' };
    return { action: 'choose', soon: !urls.ios && !urls.android };
  }

  var api = {
    detectPlatform: detectPlatform,
    sanitizeSource: sanitizeSource,
    sourceFromSearch: sourceFromSearch,
    appStoreUrl: appStoreUrl,
    playStoreUrl: playStoreUrl,
    storeUrls: storeUrls,
    decide: decide,
  };

  if (typeof module === 'object' && module.exports) {
    module.exports = api;
    return;
  }
  root.MinnakLink = api;

  /* ---------- Tarayıcı ---------- */

  var doc = root.document;
  var config = root.MINNAK_CONFIG || {};
  var i18n = root.MinnakI18n;

  function tr(key) {
    return i18n ? i18n.t(i18n.getLang(), key) : key;
  }

  function el(tag, className, text) {
    var node = doc.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function storeButton(store, url) {
    var name = store === 'ios' ? 'App Store' : 'Google Play';
    var node;
    if (url) {
      node = el('a', 'store');
      node.href = url;
      node.appendChild(el('span', 'store-note', tr('store.get')));
    } else {
      // Adres yoksa bağlantı değil, pasif bir etiket: odaklanmaz, tıklanmaz.
      node = el('span', 'store is-soon');
      node.appendChild(el('span', 'store-note', tr('store.soon')));
    }
    node.appendChild(el('span', 'store-name', name));
    return node;
  }

  function renderStores(urls) {
    var lists = doc.querySelectorAll('[data-stores]');
    for (var i = 0; i < lists.length; i++) {
      var box = lists[i];
      box.textContent = '';
      box.appendChild(storeButton('ios', urls.ios));
      box.appendChild(storeButton('android', urls.android));
      box.hidden = false;
    }
  }

  function renderStatus(result, platform) {
    var box = doc.querySelector('[data-link-status]');
    if (!box) return;
    box.textContent = '';
    box.hidden = true;
    if (result.action === 'redirect') {
      var msg = el('p', null, tr(platform === 'ios' ? 'status.ios' : 'status.android') + ' ');
      var a = el('a', null, tr('status.fallback'));
      a.href = result.url;
      msg.appendChild(a);
      box.appendChild(msg);
      box.hidden = false;
    } else if (result.action === 'soon' || result.soon) {
      box.appendChild(el('p', 'status-title', tr('soon.title')));
      box.appendChild(el('p', null, tr('soon.body')));
      box.hidden = false;
    }
    var desktopNote = doc.querySelector('[data-desktop-note]');
    if (desktopNote) desktopNote.hidden = platform !== 'desktop';
  }

  function init() {
    var nav = root.navigator || {};
    var platform = detectPlatform(nav.userAgent, nav.maxTouchPoints);
    var source = sourceFromSearch(root.location.search);
    var urls = storeUrls(config, source);
    var page = doc.querySelector('[data-link-kind]');
    var result = page ? decide(platform, urls) : { action: 'none' };

    function render() {
      renderStores(urls);
      if (page) renderStatus(result, platform);
    }
    render();
    doc.addEventListener('minnak:lang', render);

    if (result.action === 'redirect') root.location.replace(result.url);
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})(typeof window !== 'undefined' ? window : globalThis);
