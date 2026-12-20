// These display slots live inside the loading overlay and leave the DOM with it.
customElements.define('loading-banners', class extends HTMLElement {
  connectedCallback() {
    if (this.childElementCount) return;
    const game = this.getAttribute('game');
    let config = game === 'nitro' ? window.NP_ADS : window.__BZ_ADS;
    if (game === 'redline') {
      if (location.protocol !== 'https:' || window.Capacitor?.isNativePlatform?.()) return;
      config = { client: 'ca-pub-2593476372153300', slot: '8604412465' };
    }
    if (!config?.client || !config.slot) return;
    if (game === 'redline' && !document.querySelector('script[src*="/pagead/js/adsbygoogle.js"]')) {
      const script = document.createElement('script');
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + config.client;
      document.head.append(script);
    }
    const style = document.createElement('style');
    style.textContent = `
      loading-banners {position:absolute;inset:0;pointer-events:none;z-index:2}
      loading-banners aside {position:absolute;top:8px;pointer-events:auto;text-align:center;
        font:600 9px/14px system-ui;color:#c2c8d1;letter-spacing:.05em}
      loading-banners aside:first-of-type {left:max(8px,env(safe-area-inset-left))}
      loading-banners aside:last-of-type {right:max(8px,env(safe-area-inset-right))}
      @media(min-width:850px){loading-banners aside {top:45%;transform:translateY(-50%)}}
    `;
    this.append(style);
    for (const side of ['left','right']) {
      const card = document.createElement('aside');
      card.setAttribute('aria-label', side + ' advertisement');
      const unit = document.createElement('ins');
      unit.className = 'adsbygoogle';
      unit.dataset.adClient = config.client;
      unit.dataset.adSlot = config.slot;
      unit.style.cssText = 'display:block;width:125px;height:125px';
      card.append('Advertisement', unit);
      this.append(card);
      try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch {}
    }
  }
});
