// Anonimni brojač poseta, izvora i klikova (abacus.jasoncameron.dev), bez kolačića.
// Ne broje se automatizovani pregledači ni naši: otvori jednom sajt sa ?ne-broj=1 (vraćanje: ?ne-broj=0).
(function () {
  if (location.hostname !== 'dejanainov.github.io') return;
  var q = new URLSearchParams(location.search), nas = false;
  try {
    if (q.get('ne-broj') === '1') localStorage.setItem('ne-broj', '1');
    if (q.get('ne-broj') === '0') localStorage.removeItem('ne-broj');
    nas = localStorage.getItem('ne-broj') === '1';
  } catch (e) {}
  // Zatvoren spisak: brojač ne ume da izlista ključeve, pa nepoznat izvor ide u „ostalo“. Isti spisak je u brojke.mjs.
  var IZVORI = ['google', 'bing', 'duckduckgo', 'yandex', 'github', 'nostr', 'reddit', 'pinterest', 'facebook', 'fourthwall', 'glama', 'tensorblock', 'mcpservers'];
  function izvor() {
    var utm = (q.get('utm_source') || '').toLowerCase();
    if (utm) return IZVORI.indexOf(utm) >= 0 ? utm : 'ostalo';
    if (!document.referrer) return 'direktno';
    var h; try { h = new URL(document.referrer).hostname.toLowerCase(); } catch (e) { return 'ostalo'; }
    if (h === location.hostname) return 'unutra';
    if (/(^|\.)njump\.me$/.test(h)) return 'nostr';
    var delovi = h.split('.');
    for (var i = 0; i < IZVORI.length; i++) if (delovi.indexOf(IZVORI[i]) >= 0) return IZVORI[i];
    return 'ostalo';
  }
  var str = location.pathname.replace(/index\.html$/, '').replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'pocetna';
  var src = izvor(), broji = !nas && !navigator.webdriver;
  function broj(k) {
    if (broji) fetch('https://abacus.jasoncameron.dev/hit/dejanainov-sajt/' + k, { keepalive: true }).catch(function () {});
  }
  broj('poseta-' + str);
  broj('izvor-' + str + '-' + src);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (a.protocol === 'mailto:') return broj('mejl-' + str);
    if (a.hostname === location.hostname) return;
    broj('izlaz-' + str);
    if (!/(^|\.)fourthwall\.com$/.test(a.hostname)) return;
    broj('kupi-' + str + '-' + src);
    // Fourthwall „Sales by UTM“ onda pokazuje sa koje strane i izvora je došla prodaja
    var u = new URL(a.href);
    u.searchParams.set('utm_source', nas ? 'nase' : src); u.searchParams.set('utm_medium', 'sajt'); u.searchParams.set('utm_campaign', str);
    a.href = u.href;
  });
})();
