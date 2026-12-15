// Shop items and rotation, shared by the server (src/progress.js, src/reward-rules.js) and the game (served to the page
// as window.NPShop by src/worker.js / game-shell): the same generator on both sides gives every item the same index.
// The items are appended after each list's existing entries (decal, boost, title, banner). Nothing here is random at
// run time: names, rarities, prices and the 20-minute rotation all come from fixed seeds.
export function makeShopCatalog() {
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // prices in Nitro Coins by rarity: Common .. Black Market
  const PRICE = [50, 150, 300, 600, 1000, 1800, 3000];
  const PALETTES = [
    ["Inferno", "#ff4d17", "#ffb21e", "#ff7a00"], ["Glacier", "#8fe3ff", "#e8f6ff", "#3aa8ff"], ["Toxic", "#7dff6a", "#d7ff3a", "#2bff9a"],
    ["Royal", "#7b3ff2", "#ffd451", "#b48cff"], ["Sunset", "#ff5f8a", "#ffb347", "#ff3d7f"], ["Midnight", "#2e4bff", "#9fb4ff", "#4f7dff"],
    ["Candy", "#ff6fe0", "#7af0ff", "#ff9ae8"], ["Gold Rush", "#ffd451", "#fff3b0", "#ffb21e"], ["Ocean", "#00b3c7", "#7af0e0", "#00e0ff"],
    ["Lava", "#ff2a00", "#ffd000", "#ff5a00"], ["Forest", "#2f9e44", "#b7f58a", "#5cff8a"], ["Cyber", "#00ffd0", "#ff00c8", "#00f0ff"],
    ["Rose", "#ff7aa8", "#ffe0ec", "#ff4d8d"], ["Storm", "#8a96b8", "#e8eeff", "#a8c8ff"], ["Venom", "#a4ff00", "#1a1a1a", "#c8ff3a"],
    ["Blood Moon", "#c4161c", "#ff9a7a", "#ff2a36"]
  ];
  const DECAL_PATTERNS = ["Stripes", "Chevrons", "Polka", "Waves", "Zigzag", "Scales", "Hexes", "Grid", "Shards", "Splats", "Bolts", "Circuit"];
  const ANIM_PATTERNS = ["Flux", "Pulse Hex", "Rainbow Wave", "Storm Bolts", "Scanline", "Plasma", "Starfield", "Data Rain", "Firestorm", "Aurora Flow", "Chevron Rush", "Glitch"];
  const FX = [["", "Flame"], ["sparkle", "Sparkle"], ["lightning", "Bolt"], ["bubbles", "Bubbles"], ["pixel", "Pixel"], ["hearts", "Hearts"], ["galaxy", "Galaxy"],
    ["comet", "Comet"], ["neon", "Neon Rings"], ["smoke", "Smoke"], ["confetti", "Confetti"], ["embers", "Embers"], ["aurora", "Aurora"], ["", "Afterburner"]];
  const COLORS = [["Crimson", 0xff3b3b], ["Tangerine", 0xff8a1e], ["Lemon", 0xffe14d], ["Lime", 0x8dff4d], ["Mint", 0x4dffb0], ["Aqua", 0x4de6ff],
    ["Cobalt", 0x3d6bff], ["Violet", 0x9a5cff], ["Magenta", 0xff4de1], ["Pink", 0xff8ac2], ["White", 0xf4f6ff], ["Silver", 0xb8c2d6],
    ["Gold", 0xffd451], ["Bronze", 0xcf8a4a], ["Jade", 0x2bd98a], ["Ruby", 0xd61f4f]];
  const ADJ = ["Turbo", "Aerial", "Nitro", "Supersonic", "Midnight", "Golden", "Rocket", "Ceiling", "Wall", "Flip", "Boost", "Pixel", "Crossbar", "Kickoff", "Overtime", "Demo", "Shadow", "Neon", "Lucky", "Clutch"];
  const NOUN = ["Striker", "Wizard", "King", "Queen", "Machine", "Legend", "Goblin", "Ninja", "Pilot", "Phantom", "Hero", "Bandit", "Champ", "Rookie", "Menace"];
  const TCOL = ["#ffd451", "#7ac8ff", "#ff8a1e", "#b48cff", "#6fe3c1", "#ff5f8a", "#e8eeff", "#9be37a"];
  const BANNER_PATTERNS = [
    ["Fade", (a, b, c) => `linear-gradient(90deg,${a},${b})`],
    ["Split", (a, b, c) => `linear-gradient(110deg,${a} 0 48%,${b} 48% 52%,${c} 52%)`],
    ["Glow", (a, b, c) => `radial-gradient(circle at 20% 50%,${b} 0,${a} 40%,#0b0f1e 90%)`],
    ["Pinstripe", (a, b, c) => `repeating-linear-gradient(90deg,${a} 0 10px,${c} 10px 12px)`],
    ["Diagonal", (a, b, c) => `repeating-linear-gradient(45deg,${a} 0 8px,${b} 8px 16px)`],
    ["Dots", (a, b, c) => `radial-gradient(circle,${b} 0 2px,transparent 3px) 0 0/12px 12px,linear-gradient(90deg,${a},${c})`],
    ["Grid", (a, b, c) => `linear-gradient(90deg,${b}55 1px,transparent 1px) 0 0/14px 14px,linear-gradient(${b}55 1px,transparent 1px) 0 0/14px 14px,linear-gradient(90deg,#0b0f1e,${a})`],
    ["Horizon", (a, b, c) => `linear-gradient(0deg,${a} 0%,${b} 35%,#0b0f1e 36%,#141a33)`],
    ["Beam", (a, b, c) => `linear-gradient(90deg,#0b0f1e,${a} 40%,${b} 50%,${a} 60%,#0b0f1e)`],
    ["Duo", (a, b, c) => `linear-gradient(90deg,${a} 50%,${c} 50%)`],
    ["Sun", (a, b, c) => `radial-gradient(circle at 85% 120%,${b} 0 25%,${a} 26% 45%,#0b0f1e 46%)`],
    ["Chevron", (a, b, c) => `linear-gradient(135deg,${a} 25%,transparent 25%) -10px 0/20px 20px,linear-gradient(225deg,${a} 25%,transparent 25%) -10px 0/20px 20px,linear-gradient(90deg,#0b0f1e,${c})`],
    ["Halo", (a, b, c) => `radial-gradient(ellipse at 50% 50%,${b}aa 0,transparent 55%),linear-gradient(90deg,#0b0f1e,${a},#0b0f1e)`],
    ["Tread", (a, b, c) => `repeating-linear-gradient(60deg,${a} 0 6px,#0b0f1e 6px 12px)`]
  ];
  const ANIM_BANNERS = ["Pulse", "Shimmer", "Rainbow Run"];
  const out = { decal: [], boost: [], title: [], banner: [] };
  // decals: 12 patterns x 14 palettes (Rare .. Exotic) and 12 animated patterns x 8 palettes (Black Market)
  DECAL_PATTERNS.forEach((pat, pi) => PALETTES.slice(0, 14).forEach(([pn, c1, c2, c3], ci) => {
    const rar = 2 + ((pi * 7 + ci * 3) % 4);
    out.decal.push({ name: pn + " " + pat, rar, shop: 1, sd: { pat: pi, c: [c1, c2, c3], anim: 0 } });
  }));
  ANIM_PATTERNS.forEach((pat, pi) => PALETTES.filter((_, i) => i % 2 === pi % 2).slice(0, 8).forEach(([pn, c1, c2, c3]) => {
    out.decal.push({ name: pn + " " + pat, rar: 6, shop: 1, sd: { pat: pi, c: [c1, c2, c3], anim: 1 } });
  }));
  // boosts: 14 styles x 16 colours (Rare .. Import)
  FX.forEach(([fx, fn], fi) => COLORS.forEach(([cn, c], ci) => {
    const rar = fx ? 3 + ((fi + ci) % 2) : 2;
    out.boost.push(fx ? { name: cn + " " + fn, rar, shop: 1, c, fx } : { name: cn + " " + fn, rar, shop: 1, c });
  }));
  // titles: 20 x 15 two-word titles (Uncommon .. Import; Import ones glow)
  ADJ.forEach((a, ai) => NOUN.forEach((n, ni) => {
    const rar = 1 + ((ai * 5 + ni * 2) % 4), t = { name: a + " " + n, rar, shop: 1, col: TCOL[(ai + ni) % TCOL.length] };
    if (rar >= 4) t.g = 1;
    out.title.push(t);
  }));
  // banners: 14 patterns x 14 palettes (Uncommon .. Exotic) and 3 animated styles x 8 palettes (Black Market)
  BANNER_PATTERNS.forEach(([bn, css], bi) => PALETTES.slice(0, 14).forEach(([pn, c1, c2, c3], ci) => {
    out.banner.push({ name: pn + " " + bn, rar: 1 + ((bi * 3 + ci) % 5), shop: 1, bg: css(c1, c2, c3) });
  }));
  ANIM_BANNERS.forEach((an, ai) => PALETTES.slice(ai, ai + 8).forEach(([pn, c1, c2, c3]) => {
    out.banner.push({ name: pn + " " + an, rar: 6, shop: 1, anim: ai + 1, bg: `linear-gradient(90deg,${c1},${c2},${c3},${c1},${c2})` });
  }));
  for (const k of Object.keys(out)) for (const it of out[k]) { it.price = PRICE[it.rar]; it.lv = 1; }
  const SLOT = 20 * 60 * 1000;
  const total = () => Object.values(out).reduce((s, l) => s + l.length, 0);
  // the shop for a 20-minute slot: 2 featured (a Black Market and an Exotic or Import) and 6 more: 2 decals, a boost, a
  // title, a banner and one more of anything. Indices are positions in this generator's lists (add the list's base).
  function rotation(slot) {
    const r = rng(slot * 7919 + 17), pick = (list, ok) => { const c = list.map((it, i) => i).filter(i => ok(list[i])); return c[Math.floor(r() * c.length)]; };
    const used = new Set(), items = [];
    const add = (kind, i, feat) => { if (i == null || used.has(kind + i)) return false; used.add(kind + i); items.push({ kind, gi: i, price: out[kind][i].price, feat: feat ? 1 : 0 }); return true; };
    const bmKind = r() < 0.75 ? "decal" : "banner";
    add(bmKind, pick(out[bmKind], it => it.rar === 6), 1);
    const exKind = ["decal", "boost", "banner"][Math.floor(r() * 3)];
    add(exKind, pick(out[exKind], it => it.rar === 5 || it.rar === 4), 1);
    for (const [kind, ok] of [["decal", it => it.rar >= 2 && it.rar <= 4], ["decal", it => it.rar >= 2 && it.rar <= 5], ["boost", () => true], ["title", () => true], ["banner", it => it.rar < 6]]) {
      for (let t = 0; t < 8 && !add(kind, pick(out[kind], ok), 0); t++);
    }
    const anyK = ["decal", "boost", "title", "banner"][Math.floor(r() * 4)];
    for (let t = 0; t < 8 && !add(anyK, pick(out[anyK], it => it.rar < 6), 0); t++);
    return items;
  }
  const slotOf = now => Math.floor(now / SLOT);
  return { items: out, PRICE, SLOT, rotation, slotOf, total };
}
export const shopCatalog = makeShopCatalog();
// append the shop items to a catalog (once); remembers where each list's shop items start
export function addShopItems(catalog) {
  if (catalog.shopBase) return catalog;
  const base = {};
  for (const [k, list] of Object.entries(shopCatalog.items)) {
    base[k] = catalog[k].length;
    for (const it of list) catalog[k].push({ name: it.name, lv: 1, rar: it.rar, shop: 1, price: it.price });
  }
  Object.defineProperty(catalog, 'shopBase', { value: base });
  return catalog;
}
// the current shop with catalog indices: [{ kind, i, price, feat }]
export function shopNow(catalog, now = Date.now()) {
  const slot = shopCatalog.slotOf(now);
  return { slot, ends: (slot + 1) * shopCatalog.SLOT, items: shopCatalog.rotation(slot).map(x => ({ kind: x.kind, i: catalog.shopBase[x.kind] + x.gi, price: x.price, feat: x.feat })) };
}
// the same generator for the game page (the Worker's bundler wraps functions in __name(...): give the copy that helper)
export const shopCatalogScript = "window.NPShopGen=(function(){var __name=function(f){return f;};return (" + makeShopCatalog.toString() + ")();})();";
