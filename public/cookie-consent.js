(function () {
  'use strict';
  // Google AdSense for the game: banners (window.NP_ADS.slot) and Google's H5 Games Ads (adBreak: rewarded ads in the
  // Item Shop, ads between games). Ads always load. Consent where the law requires it (EU, UK and US states) is handled by
  // Google's own privacy message (AdSense → Privacy & messaging), which shows before any personalized ads.
  const script0 = document.currentScript;
  const client = script0 && script0.dataset.adClient;
  const slot = (script0 && script0.dataset.adSlot) || '';
  try { localStorage.removeItem('np-cookie-choice-v1'); } catch (_) {}   // the old allow/reject choice is no longer used
  function loadAds() {
    if (!client || window.NP_ADS) return;
    window.NP_ADS = {client: client, slot: slot};
    window.adsbygoogle = window.adsbygoogle || [];
    window.adBreak = window.adConfig = function (o) { window.adsbygoogle.push(o); };
    window.adConfig({preloadAdBreaks: 'on', sound: 'on'});
    if (document.querySelector('script[src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + client + '"]')) return;
    const script = document.createElement('script');
    script.async = true;
    script.crossOrigin = 'anonymous';
    script.dataset.adClient = client;
    script.dataset.adFrequencyHint = '45s';   // Google shows a full-screen ad at most about this often
    script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(client);
    document.head.appendChild(script);
  }
  // "Privacy settings" buttons (Cookies page) reopen Google's privacy message where it applies to the visitor.
  function privacyOptions() {
    window.googlefc = window.googlefc || {};
    window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
    window.googlefc.callbackQueue.push({CONSENT_API_READY: function () { try { window.googlefc.showRevocationMessage(); } catch (_) {} }});
    const status = document.getElementById('cookie-choice-status');
    if (status) status.textContent = 'If privacy choices apply where you live, Google’s privacy message opens. You can also manage ads in My Ad Center.';
  }
  function init() { document.querySelectorAll('[data-cookie-settings]').forEach(el => el.addEventListener('click', privacyOptions)); }
  loadAds();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, {once: true}); else init();
})();
