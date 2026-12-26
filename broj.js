// Anonimni brojač poseta i klikova (abacus.jasoncameron.dev), bez kolačića.
// Automatizovani pregledači se ne broje, pa ni moje provere.
(function () {
  if (navigator.webdriver || location.hostname !== 'dejanainov.github.io') return;
  var str = location.pathname.replace(/index\.html$/, '').replace(/^\/|\/$/g, '').replace(/\//g, '-') || 'pocetna';
  function broj(k) {
    fetch('https://abacus.jasoncameron.dev/hit/dejanainov-sajt/' + k, { keepalive: true }).catch(function () {});
  }
  broj('poseta-' + str);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (a.protocol === 'mailto:') broj('mejl-' + str);
    else if (a.hostname !== location.hostname) broj('izlaz-' + str);
  });
})();
