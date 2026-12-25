# Minnak sitesi (`minnak.mypoint.com.tr`)

Tanıtım sayfası, akıllı bağlantılar, gizlilik politikası ve kullanım koşulları. Saf statik site: derleme adımı, framework,
paket yöneticisi, harici CDN/font, çerez ve analitik yoktur. Yalnızca HTML + CSS + küçük vanilla JS.

## Dosyalar

| Yol | Ne |
|---|---|
| `index.html` | Tanıtım sayfası |
| `a/`, `d/`, `s/`, `k/` | Akıllı bağlantılar: genel indirme, birlikte odak daveti, sonuç kartı, koloni ziyareti |
| `destek/` | Odak, bildirim ve dosyayla yedekleme yardımı ile iletişim adresi (TR + EN) |
| `gizlilik/`, `kosullar/` | Gizlilik politikası ve kullanım koşulları **taslakları** (TR + EN) |
| `404.html` | Bulunamayan sayfa (GitHub Pages her derinlikte bunu sunar; bu yüzden tüm adresler `/` ile başlar) |
| `config.js` | Mağaza kimlikleri ve adresleri — **tek yer** |
| `i18n.js` | Dil mekanizması ve kısa metinlerin TR/EN sözlüğü |
| `link.js` | Cihaz tespiti, mağaza adresleri, yönlendirme, mağaza düğmeleri |
| `style.css` | Stiller; renkler `src/theme/palette.ts` ile birebir aynı |
| `.well-known/apple-app-site-association` | iOS Universal Links (uzantısız **dosya**) |
| `.well-known/assetlinks.json` | Android App Links |
| `CNAME`, `.nojekyll`, `favicon.svg` | Pages ayarları ve sekme simgesi |
| `tests/` | Node sınamaları (yayına zarar vermez; istenirse yayından hariç tutulabilir) |

## Yerelde çalıştırma ve sınama

```sh
cd site && python3 -m http.server 8000      # http://localhost:8000/
node --test 'site/tests/*.test.mjs'          # depo kökünden; Node 22+
node site/tests/link.test.mjs                # örnek mağaza adreslerini de yazdırır
```

Sınamalar: yerel bağlantı hedefleri, dış kaynak yokluğu, i18n anahtarları (HTML'deki Türkçe yedek metin sözlükteki
`tr` ile aynı olmalı), `.well-known` içerikleri, hukuki taslakların iki dil bloğu, palet eşleşmesi ve kontrast,
`link.js` için iOS / Android / masaüstü ve geçerli / geçersiz `k` durumları.

## Dil

- Türkçe varsayılan. Tarayıcının ilk dili İngilizce ise İngilizce açılır. Öncelik: `?lang=tr|en` > sayfadaki seçim >
  tarayıcı dili > `tr`. Seçim tarayıcının yerel deposunda (`minnak.lang`) tutulur; çerez yoktur.
- Kısa metin: öğede `data-i18n="anahtar"`; metin `i18n.js` sözlüğünde iki dilde. HTML'deki Türkçe, JS kapalıyken görünen
  yedektir; sözlükle aynı tutulur (sınama denetler).
- Uzun metin (gizlilik, koşullar): aynı sayfada `data-only="tr"` / `data-only="en"` blokları. JS kapalıyken ikisi alt alta
  görünür.
- Mağaza açıklamalarında İngilizce gizlilik adresi gerekirse `https://minnak.mypoint.com.tr/gizlilik/?lang=en`.

## Akıllı bağlantılar

Biçim (uygulamanın üreteceği adres; sondaki `/` önemli, aşağıya bkz.):

```
https://minnak.mypoint.com.tr/d/?k=<kaynak>#<yük>
```

- Uygulama kuruluysa iOS / Android bağlantıyı sayfa açılmadan uygulamaya verir (Universal Links / App Links).
- Kurulu değilse sayfa açılır: iOS → App Store, Android → Google Play (`location.replace`); masaüstünde iki mağaza düğmesi.
  Mağaza adresi yoksa "Minnak yakında" yazar, yönlendirmez.
- `#<yük>` sunucuya gitmez; site onu okumaz. Mağazaya yönlenirken yük kaybolur (sunucusuz ertelenmiş derin bağlantı
  yoktur); bu yüzden `d/`, `s/`, `k/` sayfaları "yükledikten sonra bağlantıyı yeniden aç" der.
- Kaynak: `?k=` yalnızca `[a-z0-9_-]{1,40}` ise kullanılır, değilse yok sayılır.
  - App Store: `https://apps.apple.com/app/id<APP_STORE_ID>?pt=<APP_STORE_PROVIDER_TOKEN>&ct=<k>&mt=8`
  - Google Play: `https://play.google.com/store/apps/details?id=<PLAY_PACKAGE>&referrer=utm_source%3Dminnak-site%26utm_campaign%3D<k>`
  - `k` yoksa App Store adresi parametresiz, Google Play adresi yalnızca `utm_source` ile üretilir.
- Sondaki eğik çizgi: GitHub Pages `/d` adresini `/d/` adresine 301 ile yönlendirir. AASA'daki `/d/*` deseni `/d/` ile
  eşleşir, `/d` ile eşleşmez. Uygulama bağlantıları her zaman `/d/` biçiminde üretmeli.

## Yayından önce doldurulacaklar

### `config.js`

| Alan | Nereden | Boşken |
|---|---|---|
| `APP_STORE_ID` | App Store Connect → Uygulama → Uygulama Bilgileri → **Apple Kimliği** (yalnızca rakam) | App Store düğmesi "Yakında", iOS'ta yönlendirme yok |
| `APP_STORE_PROVIDER_TOKEN` | App Store Connect → Analytics → kampanya bağlantısı üreticisi → `pt` değeri (rakam) | Adrese yalnızca `ct` eklenir; kampanya ölçümü eksik kalır |
| `PLAY_PACKAGE` | Hazır: `tr.com.mypoint.minnak` | — |
| `PLAY_PUBLISHED` | Uygulama Google Play'de herkese açık olunca `true` | `false` iken Google Play düğmesi "Yakında" |
| `UTM_SOURCE` | Hazır: `minnak-site` | — |

Mağaza adresleri gelince ayrıca: `NOSCRIPT-MAGAZA` yorumlu `<noscript>` blokları (`index.html` ve `a/ d/ s/ k/`)
JS kapalı ziyaretçiler içindir ve config'i okuyamaz; "Yakında" etiketleri gerçek mağaza bağlantılarıyla elle değiştirilir.
Resmî mağaza rozetleri (Apple / Google marka kurallarına uygun SVG) indirilip site içine konursa düz metin düğmelerin yerini alabilir.

### `.well-known/apple-app-site-association`

- İmzalı iOS uygulamasının `application-identifier` değeri `2JXKB79583.tr.com.mypoint.minnak`. Takım değişirse imzalı arşivden tekrar kontrol edin.
- Uygulama `/d/`, `/s/` ve `/k/` yollarını karşılar. Genel indirme sayfası `/a/` için uygulamada ekran yoktur. Bu adres tarayıcıda kalır.
- Biçim iOS 13+ `components` biçimidir (Expo SDK 58'in alt sınırı bunun üstünde).
- Uygulama tarafı (bu klasörün dışında): `app.config.ts` → `ios.associatedDomains: ["applinks:minnak.mypoint.com.tr"]`.

### `.well-known/assetlinks.json`

- `SHA256_PARMAK_IZI_YER_TUTUCU` yerine Google Play Console → Test ve yayınla → Uygulama bütünlüğü → **Uygulama imzalama
  anahtarı sertifikası** SHA-256 parmak izi yazılır (`AA:BB:...` biçimi, büyük harf, iki nokta üst üste ile).
- Geliştirme / yükleme anahtarıyla imzalı derlemelerde de bağlantılar çalışsın isteniyorsa o parmak izleri de diziye eklenir.
- Uygulama tarafı (bu klasörün dışında): Android `intentFilters` içinde `autoVerify: true`, `https`,
  `host: minnak.mypoint.com.tr`, `pathPrefix` `/a/`, `/d/`, `/s/`, `/k/`.

### Hukuki taslaklar

- Hukuki inceleme bitince: `.review` blokları karara bağlanıp kaldırılır, "Taslak" şeridi ve `noindex` kaldırılır,
  `[iletişim e-postası]` gerçek adresle değiştirilir, tarih güncellenir.

### Karakter görseli

- `index.html` içindeki `KARAKTER GÖRSELİ` yorumlu yer tutucu, görsel hazır olunca `<img>` (genişlik, yükseklik, alt
  metin) ile değiştirilir. Görsel site içinde barınır (dış kaynak yok).

## GitHub Pages ayarı

- **Kaynak klasörü:** Pages "dalından yayınla" seçeneğinde yalnızca depo kökü ya da `/docs` seçilebilir; `/site`
  seçilemez. İki yol var:
  1. **GitHub Actions** (önerilen): `actions/upload-pages-artifact` ile `path: site` yayınlanır. Bu durumda `CNAME`
     dosyası dikkate alınmaz; özel alan adı Settings → Pages'te girilir. Örnek iş akışı (depo köküne
     `.github/workflows/pages.yml`, bu klasörün dışında olduğu için eklenmedi):

     ```yaml
     name: Pages
     on:
       push:
         branches: [main]
         paths: ['site/**']
       workflow_dispatch:
     permissions:
       contents: read
       pages: write
       id-token: write
     concurrency:
       group: pages
       cancel-in-progress: true
     jobs:
       deploy:
         runs-on: ubuntu-latest
         environment:
           name: github-pages
           url: ${{ steps.deployment.outputs.page_url }}
         steps:
           - uses: actions/checkout@v4
           - uses: actions/configure-pages@v5
           - uses: actions/upload-pages-artifact@v3
             with:
               path: site
           - id: deployment
             uses: actions/deploy-pages@v4
     ```

     Sürüm etiketleri yayından önce güncel kararlı sürümlerle doğrulanmalı. Yayından sonra `.well-known` dosyalarının
     pakete girdiği aşağıdaki `curl` komutlarıyla doğrulanır.
  2. Ayrı bir `gh-pages` dalına `site/` içeriğini kök olarak koymak. Bu yolda `.nojekyll` gereklidir (yoksa Jekyll
     nokta ile başlayan `.well-known` klasörünü atlar) ve `CNAME` dosyası kullanılır.
- **Custom domain:** `minnak.mypoint.com.tr` (DNS: CNAME → `raistlinmy.github.io`, açık).
- **Enforce HTTPS:** açık.
- **Yönlendirme olmamalı:** Apple AASA dosyasını yönlendirmesiz, doğrudan `https://minnak.mypoint.com.tr/.well-known/apple-app-site-association`
  adresinden 200 ile almalı. Alan adı başka bir adrese (ör. `www` ya da başka alan) yönlendirilmemeli.
- **AASA klasör değil dosya:** `apple-app-site-association/index.html` biçimi Pages'te 301 ile `/` ekli adrese gider ve
  Apple doğrulaması başarısız olur. Uzantı da eklenmez (`.json` değil).
- **Bilinen risk:** Pages özel başlık ayarlatmaz; uzantısız AASA `application/octet-stream` olarak sunulur. Apple bugün
  kabul ediyor; ileride `application/json` zorunlu olursa site taşınır (`docs/TEKNIK_KARARLAR.md`).

## Yayından sonra doğrulama

```sh
H=https://minnak.mypoint.com.tr

# Sayfalar 200 dönmeli (yönlendirme yok)
for p in / /a/ /d/ /s/ /k/ /destek/ /gizlilik/ /kosullar/; do curl -s -o /dev/null -w "%{http_code} $p\n" "$H$p"; done

# AASA: 200, yönlendirme yok, gövde geçerli JSON
curl -sI "$H/.well-known/apple-app-site-association"
curl -s  "$H/.well-known/apple-app-site-association" | python3 -m json.tool

# assetlinks: 200, Content-Type application/json, geçerli JSON
curl -sI "$H/.well-known/assetlinks.json"
curl -s  "$H/.well-known/assetlinks.json" | python3 -m json.tool

# Yönlendirme olmadığını göster (Location başlığı çıkmamalı)
curl -sI "$H/.well-known/apple-app-site-association" | grep -i '^location' || echo "yönlendirme yok"

# HTTP → HTTPS (Enforce HTTPS açıkken 301 beklenir; bu tek kabul edilen yönlendirmedir)
curl -sI "http://minnak.mypoint.com.tr/" | head -3

# Apple'ın CDN'inde önbelleğe alınan AASA (yayından sonra güncellenmesi saatler sürebilir)
curl -s "https://app-site-association.cdn-apple.com/a/v1/minnak.mypoint.com.tr" | python3 -m json.tool

# Google Digital Asset Links doğrulaması
curl -s "https://digitalassetlinks.googleapis.com/v1/statements:list?source.web.site=$H&relation=delegate_permission/common.handle_all_urls"

# Android cihazda (uygulama kuruluyken)
adb shell pm get-app-links tr.com.mypoint.minnak
```
