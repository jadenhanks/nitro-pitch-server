// Render immediately with a bundled directory, then pick up new addresses from Blast Zone.
(() => {
  const initial = {
  "blastzone": [
    "https://blastzone.bio/",
    "https://dontshowit.up.railway.app/"
  ],
  "redline": [
    "https://blastzone.bio/redline/"
  ],
  "nitro": [
    "https://nitropitch.app/",
    "https://goalsrush.site/",
    "https://nitropitch.bibleway.workers.dev/",
    "https://nitro-pitch.bibleway.workers.dev/",
    "https://yo.bibleway.workers.dev/",
    "https://hi.bibleway.workers.dev/"
  ],
  "l1s": [
    "https://last1standing.fun/"
  ]
};
  const names = { blastzone: 'Blast Zone', redline: 'REDLINE', nitro: 'Nitro Pitch', l1s: 'Last1Standing' };
  const css = document.createElement('style');
  css.textContent = `
    .game-directory{display:grid;gap:6px;text-align:left}
    .game-directory details{min-width:0;border:1px solid currentColor;border-color:color-mix(in srgb,currentColor 22%,transparent);border-radius:8px;padding:0 10px}
    .game-directory summary{display:list-item;list-style:disclosure-closed inside;cursor:pointer;padding:11px 2px;font:inherit;font-weight:800}
    .game-directory details[open]>summary{list-style-type:disclosure-open}
    .game-directory .site-row{display:flex;align-items:center;gap:8px;margin-bottom:5px}
    .game-directory .site-row a{flex:1;min-width:0;overflow-wrap:anywhere;padding:8px;font:inherit;color:inherit}
    .game-directory .site-row button{flex:none;padding:7px 10px;border-radius:6px;font:inherit;font-size:12px;cursor:pointer;color:inherit;background:transparent;border:1px solid currentColor}
  `;
  document.head.append(css);
  window.renderGameDirectory = (host, here, href, open) => {
    host.classList.add('game-directory');
    host.replaceChildren();
    const groups = {};
    for (const [id, name] of Object.entries(names)) {
      const group = document.createElement('details');
      const summary = document.createElement('summary');
      summary.textContent = name;
      group.append(summary);
      host.append(group);
      groups[id] = group;
    }
    function update(catalog) {
      for (const [id, group] of Object.entries(groups)) {
        const urls = new Set([initial[id][0]]);
        for (const value of Array.isArray(catalog[id]) ? catalog[id] : initial[id]) {
          try {
            const url = new URL(value);
            if (url.protocol === 'https:' && !url.username && !url.password) urls.add(url.href);
          } catch {}
        }
        const rows = new Map(Array.from(group.querySelectorAll('.site-row'), row => [row.dataset.url, row]));
        for (const url of urls) {
          if (rows.has(url)) { rows.delete(url); continue; }
          const row = document.createElement('div');
          row.className = 'site-row'; row.dataset.url = url;
          const link = document.createElement('a');
          const primary = url === initial[id][0];
          link.href = primary && id !== here ? href(id) : url;
          link.target = '_blank'; link.rel = 'noopener noreferrer';
          link.textContent = url.replace(/^https:\/\//, '').replace(/\/$/, '');
          if (primary && id !== here) link.onclick = event => open(event,id);
          const copy = document.createElement('button');
          copy.type = 'button'; copy.textContent = 'Copy'; copy.setAttribute('aria-label', 'Copy ' + link.textContent);
          copy.onclick = async () => {
            try { await navigator.clipboard.writeText(url); copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy'; },1500); }
            catch { window.prompt('Copy this address',url); }
          };
          row.append(link,copy); group.append(row);
        }
        for (const row of rows.values()) row.remove();
      }
    }
    update(initial);
    fetch('https://blastzone.bio/api/hub/websites', {credentials:'omit'}).then(r => r.ok ? r.json() : null)
      .then(data => { if (data && host.contains(groups.blastzone)) update(data); }).catch(() => {});
  };
})();
