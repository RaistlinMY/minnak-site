/*
 * Minnak sitesi: mağaza adresleri ve kimlikler TEK yerde.
 *
 * Uygulama henüz mağazada değil. Alanlar boşken (ya da geçersizken) site
 * "yakında" davranışına düşer: mağaza düğmeleri pasif görünür, akıllı
 * bağlantı sayfaları yönlendirme yapmaz. Doldurma adımları için site/README.md.
 */
(function (root) {
  root.MINNAK_CONFIG = Object.freeze({
    // App Store Connect > Uygulama > Uygulama Bilgileri > "Apple Kimliği" (yalnızca rakam).
    // Boşsa App Store düğmesi "Yakında" olur.
    APP_STORE_ID: '',

    // App Store Connect > Analytics > kampanya bağlantısı üreticisindeki "pt" değeri (yalnızca rakam).
    // Boşsa App Store adresine yalnızca "ct" eklenir; ölçüm için doldurulmalı.
    APP_STORE_PROVIDER_TOKEN: '',

    // Google Play paket adı (uygulamanın application id'si ile aynı).
    PLAY_PACKAGE: 'tr.com.mypoint.minnak',

    // Uygulama Google Play'de herkese açık yayına girince true yapılır.
    // false iken Google Play düğmesi "Yakında" olur (paket adı bilinse de sayfa 404 verir).
    PLAY_PUBLISHED: false,

    // Google Play "referrer" içindeki utm_source değeri.
    UTM_SOURCE: 'minnak-site',
  });
})(typeof window !== 'undefined' ? window : globalThis);
