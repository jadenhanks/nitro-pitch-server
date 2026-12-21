import clanEmblems from "./clan-emblems.txt";
import mobileMenus from "./mobile-menus.txt";
import touchInput from "./touch-input.txt";
import phoneControls from "./phone-controls.txt";
import matchExperience from "./match-experience.txt";
import secureProgress from "./secure-progress.txt";
import gamePolish from "./game-polish.txt";
import drivingUpdates from "./driving-updates.txt";
import playerFeatures from "./player-features.txt";
import inviteAlerts from "./invite-alerts.txt";
import seasonUpdate from "./season-update.txt";
import seasonRewards from "./season-rewards.txt";
import seasonTools from "./season-tools.txt";
import snowdrift from "./snowdrift.txt";
import paintsUi from "./paints.txt";
import adminMmr from "./admin-mmr.txt";
import adminRestore from "./admin-restore.txt";
import saveWarning from "./save-warning.txt";
import menuMusic from "./menu-music.txt";
import moderationUi from "./moderation.txt";
import privateMessages from "./messages.txt";
import menuLayout from "./menu-layout.txt";
import blastzonePromo from "./blastzone-promo.txt";
import shopUi from "./shop.txt";
import {shopCatalogScript} from "./shop-catalog.js";
import gameHub from "./game-hub.txt";
import {moderationScript} from "./moderation.js";
import sideswipe from "./sideswipe.txt";
import sideswipeMenu from "./sideswipe-menu.txt";
import graphics from "./graphics.txt";
import margay from "./margay.txt";
import gameAds from "./game-ads.txt";
import carDetails from "./car-details.txt";
import ballSurface from "./ball-surface.txt";
import bajaBlast from "./baja-blast.txt";
import ballPhysics from "./ball-physics.txt";
// The original game is a single prebuilt HTML asset. Keep the small, reviewed
// compatibility changes here while the asset stays unchanged. Test these anchors
// whenever replacing public/index.html with a new game build.
const patches = [
  {
    before: "  function makeTopper(i) {",
    after: bajaBlast + "\n  function makeTopper(i) {\n    if (TOPPERS[i]?.baja) return makeBajaBlast(TOPPERS[i]);"
  },
  {
    before: ", attach, thumb, _stats:",
    after: ", addShopTopper(def) { TOPPERS.push(def); this.TOPPERS.push({name:def.name}); }, attach, thumb, _stats:"
  },
  {
    before: `s.own[k].filter(x => fin(x) && x >= 0 && x < 500).map(x => x | 0)`,
    after: `s.own[k].filter(x => Number.isSafeInteger(x) && x >= 0)`
  },
  {
    before: `  if (fin(s.pxp) && s.pxp >= 0) o.pxp`,
    after: `  if (Number.isFinite(s.coins)) o.coins = Math.max(0, Math.floor(s.coins));
  if (fin(s.pxp) && s.pxp >= 0) o.pxp`
  },
  {
    "before": "const n = roomApi && onlineOk ? roomApi.peers().length : 0;",
    "after": "const n = window.npRoster?.count ?? (roomApi && onlineOk ? roomApi.peers().length : 0);"
  },
  {
    "before": "setTxt(\"lchatN\", on ? (lobbyPlayers().length + 1) + \" online\" : \"Offline\");",
    "after": "setTxt(\"lchatN\", on ? (window.npRoster?.count ?? lobbyPlayers().length + 1) + \" online\" : \"Offline\");"
  },
  {
    "before": "else if (!players.length) ol.append(h(\"div\", \"none\", \"Nobody else is online right now.",
    "after": "else if (!players.length && (window.npRoster?.count ?? 1) <= 1) ol.append(h(\"div\", \"none\", \"Nobody else is online right now."
  },
  {
    before: `const sfx = (() => {`,
    after: `/* NP_MENU_MUSIC */
const sfx = (() => {`
  },
  {
    before: `addEventListener("pointerdown", () => sfx.init(), { capture: true });
addEventListener("keydown", () => sfx.init(), { capture: true });`,
    after: ``
  },
  {
    before: `let r = null, sc = null, cam = null;
  function setup()`,
    after: `let r = null, sc = null, cam = null, previewsUnavailable = false;
  function setup()`
  },
  {
    before: `if (CarLib.thumb) { try { src = CarLib.thumb`,
    after: `if (!previewsUnavailable && CarLib.thumb) { try { src = CarLib.thumb`
  },
  {
    before: `      if (!r) setup();
      const m = buildCarMesh`,
    after: `      if (!r && !previewsUnavailable) {
        try { setup(); } catch { previewsUnavailable = true; r = null; }
      }
      if (!r) {
        const g = cv.getContext("2d");
        g.fillStyle = "#a7c4de"; g.textAlign = "center"; g.font = "16px sans-serif";
        g.fillText(CARS[i]?.name || "Car", cv.width / 2, cv.height / 2);
        return;
      }
      const m = buildCarMesh`
  },

  {
    before: `L = 5120 * UU, H = 2048 * UU`,
    after: `L = 5120 * UU, H = 2112 * UU`
  },
  {
    before: `let rebind = null;`,
    after: `let boardDismissed = false;
function closeMatchBoard() {
  boardToggle = false;
  boardHeld = false;
  boardDismissed = true;
  $("board").hidden = true;
}
function updateBoardHold(pressed) {
  if (!pressed) boardDismissed = false;
  boardHeld = pressed && !boardDismissed;
}
let rebind = null;`
  },
  {
    before: `if (keyIs("board", e.code)) boardHeld = true;`,
    after: `if (keyIs("board", e.code) && boardToggle) closeMatchBoard();
  if (e.code === "Escape" && !$("board").hidden && !paused) {
    e.preventDefault(); closeMatchBoard(); return;
  }`
  },
  {
    before: `addEventListener("keyup", e => { keys.delete(e.code); if (keyIs("board", e.code)) boardHeld = false; });
addEventListener("blur", () => { keys.clear(); boardHeld = false; });`,
    after: `addEventListener("keyup", e => keys.delete(e.code), true);
function releaseMatchInputs() { keys.clear(); closeMatchBoard(); }
addEventListener("blur", releaseMatchInputs);
document.addEventListener("visibilitychange", () => { if (document.hidden) releaseMatchInputs(); });
addEventListener("pointercancel", e => {
  if (e.pointerType === "mouse") for (let b = 0; b < 5; b++) keys.delete("Mouse" + b);
});`
  },
  {
    before: `if (keyIs("board", c)) boardHeld = true;`,
    after: `if (keyIs("board", c) && boardToggle) closeMatchBoard();`
  },
  {
    before: `      if (keyIs("board", c)) boardHeld = false;`,
    after: ``
  },
  {
    before: `if (board !== e.board) boardHeld = board;`,
    after: `if (board && !e.board && boardToggle) closeMatchBoard();
  updateBoardHold(held("board") || board);`
  },
  {
    before: `if (inMatchView()) boardToggle = !boardToggle;`,
    after: `if (inMatchView()) { if (boardToggle || boardHeld) closeMatchBoard(); else boardToggle = true; }`
  },
  {
    before: `me.hit = { n: me.hitN, p:`,
    after: `me.hit = { n: me.hitN, k: match.k, ts: Math.round(performance.now()), p:`
  },
  {
    before: `if (d < 1e-4) { _n.copy(b.p).sub(_hc); if (_n.lengthSq() < 1e-6) _n.set(0, 1, 0); _n.normalize(); d = 0; }`,
    after: `if (d < 1e-8) {
      // Inside the oriented box, the closest surface is its nearest face.
      const dx = h[0] - Math.abs(_l.x), dy = h[1] - Math.abs(_l.y), dz = h[2] - Math.abs(_l.z);
      if (dy <= dx && dy <= dz) _n.set(0, Math.sign(_l.y) || 1, 0);
      else if (dx <= dz) _n.set(Math.sign(_l.x) || 1, 0, 0);
      else _n.set(0, 0, Math.sign(_l.z) || 1);
      _n.applyQuaternion(c.q);
      d = -Math.min(dx, dy, dz);
    }`
  },
  {
    before: `const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));`,
    after: `// WebGL antialiasing is fixed at context creation. High still has its own multisampled bloom target.
const chromeOS = /\\bCrOS\\b/i.test(navigator.userAgent) || navigator.userAgentData?.platform === "Chrome OS";
function createMatchRenderer() {
  const canvas = document.createElement("canvas");
  for (const options of [{ antialias: !chromeOS, powerPreference: "high-performance" }, { antialias: false, powerPreference: "default" }]) {
    for (const type of ["webgl2", "webgl"]) {
      try {
        const context = canvas.getContext(type, { ...options, alpha: true, depth: true, stencil: true });
        if (context) return new THREE.WebGLRenderer({ canvas, context });
      } catch {}
    }
  }
  return null;
}
const renderer = createMatchRenderer();
if (!renderer) {
  const panel = document.createElement("dialog");
  const heading = document.createElement("h2"), message = document.createElement("p"), retry = document.createElement("button");
  heading.textContent = "3D graphics unavailable";
  message.textContent = "Close other game tabs and try again. If this keeps happening, check that graphics acceleration is enabled in your browser.";
  retry.textContent = "Try again"; retry.className = "sbtn"; retry.onclick = () => location.reload();
  panel.setAttribute("aria-label", heading.textContent);
  panel.append(heading, message, retry); document.body.append(panel);
  if (typeof panel.showModal === "function") panel.showModal(); else panel.setAttribute("open", "");
  return;
}
addEventListener("pointerdown", () => sfx.init(), { capture: true });
addEventListener("keydown", () => sfx.init(), { capture: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, chromeOS ? 1 : 2));`
  },
  {
    before: `function resize() {
  renderer.setSize(innerWidth, innerHeight, false);`,
    after: `let displayReady = false;
function resize() {
  // The first resize runs before settings load. Later resizes also handle fullscreen and zoom.
  const ratio = displayReady ? displayRatio() : renderer.getPixelRatio();
  renderer.setDrawingBufferSize(innerWidth, innerHeight, ratio);`
  },
  {
    before: `let dynPR = Math.min(devicePixelRatio, 1.5), perfLite = false;   // perfLite: Auto graphics turned the extra effects off (slow computer)
function applyDisplaySettings() {
  renderer.setPixelRatio(settings.quality === 3 ? Math.max(dynPR, Math.min(devicePixelRatio, 1)) : [Math.min(devicePixelRatio, 1), Math.min(devicePixelRatio, 1.5), Math.min(devicePixelRatio, 2)][settings.quality] || 1);
  const lite = settings.quality === 0 || (settings.quality === 3 && perfLite);
  beams.visible = !lite; crowd.mesh.visible = !lite;
  resize();`,
    after: `// Limit only the 3D buffer. HUD and controls stay at CSS resolution.
let perfLite = chromeOS, autoScale = chromeOS ? 0.8 : 1.5;
function pixelLimit(pixels) {
  return Math.sqrt(pixels / Math.max(1, innerWidth * innerHeight));
}
function displayRatio() {
  if (settings.quality === 0) return Math.min(devicePixelRatio, 0.75, pixelLimit(960 * 540));
  if (settings.quality !== 3) return Math.min(devicePixelRatio, settings.quality === 2 ? 2 : 1.5);
  const cap = perfLite ? Math.min(devicePixelRatio, 1, pixelLimit(1280 * 720)) : Math.min(devicePixelRatio, isTouch ? 1.5 : 2);
  const floor = perfLite ? Math.min(cap, Math.max(0.5, pixelLimit(854 * 480))) : Math.min(cap, 1);
  return Math.max(floor, Math.min(cap, autoScale));
}
function applyDisplaySettings() {
  const lite = settings.quality === 0 || (settings.quality === 3 && perfLite);
  beams.visible = !lite; crowd.mesh.visible = !lite;
  displayReady = true;
  if (renderer.getPixelRatio() !== displayRatio()) resize();`
  },
  {
    before: `// Auto graphics: on a high-DPI screen, step the render resolution down towards 1x when frames run slow and back up when
// there is headroom. It never goes below one render pixel per CSS pixel (that is what made the picture blurry).
let perfAcc = 0, perfN = 0, perfGood = 0, perfBad = 0;
const PR_FLOOR = Math.min(devicePixelRatio, 1);
function autoQuality(rawDt) {
  if (settings.quality !== 3 || document.hidden) return;
  perfAcc += rawDt; perfN++;
  if (perfAcc < 1.5) return;
  const fps = perfN / perfAcc; perfAcc = 0; perfN = 0;
  const cap = Math.min(devicePixelRatio, 2);
  if (fps < 40 && dynPR <= PR_FLOOR && !perfLite && mode !== "menu") { if (++perfBad >= 3) { perfLite = true; applyDisplaySettings(); toast("Performance mode on: extra effects turned off to keep the game smooth"); } }
  else perfBad = 0;
  if (fps < 50 && dynPR > PR_FLOOR) { dynPR = Math.max(PR_FLOOR, dynPR - 0.25); perfGood = 0; applyDisplaySettings(); }
  else if (fps > 58) { if (++perfGood >= 3 && dynPR < cap) { dynPR = Math.min(cap, dynPR + 0.25); perfGood = 0; applyDisplaySettings(); } }
  else perfGood = 0;
}`,
    after: `// Auto graphics: shed costly effects first. Require sustained headroom before growing the buffer.
let perfAcc = 0, perfN = 0, perfGood = 0, perfBad = 0;
function autoQuality(rawDt) {
  if (settings.quality !== 3 || document.hidden) {
    perfAcc = perfN = perfGood = perfBad = 0;
    return;
  }
  perfAcc += rawDt; perfN++;
  if (perfAcc < 1) return;
  const fps = perfN / perfAcc;
  perfAcc = perfN = 0;
  perfBad = fps < 50 ? perfBad + 1 : 0;
  perfGood = fps > 58 ? perfGood + 1 : 0;
  const current = displayRatio();
  if (!perfLite && perfBad >= 2) {
    perfLite = true;
    autoScale = Math.min(current, 1);
    applyDisplaySettings();
  } else if (fps < 50 || perfGood >= 6) {
    autoScale = current + (fps < 50 ? -0.125 : 0.125);
    perfGood = 0;
    autoScale = displayRatio();
    if (current !== autoScale) resize();
  }
}`
  },
  {
    "before": "const _gz = new V3();\nfunction arenaSDF(p, out, pad = 0) {",
    "after": "const _gz = new V3(), _wk = new V3(), WALL_K = 400 * UU;\nfunction arenaSDF(p, out, pad = 0) {"
  },
  {
    "before": "  let dv = Infinity, vn = null;\n  for (const s of hoopsOn ? HVERT : dropOn ? DVERT : VERT) {\n    if (s.kind === \"end\" && inMouth) continue;\n    const d = s.n.dot(p) - s.d;\n    if (d < dv) { dv = d; vn = s.n; }\n  }",
    "after": "  let dv = Infinity, vn = null, d2 = Infinity, vn2 = null;\n  for (const s of hoopsOn ? HVERT : dropOn ? DVERT : VERT) {\n    if (s.kind === \"end\" && inMouth) continue;\n    const d = s.n.dot(p) - s.d;\n    if (d < dv) { d2 = dv; vn2 = vn; dv = d; vn = s.n; } else if (d < d2) { d2 = d; vn2 = s.n; }\n  }\n  // corners: where two walls meet, blend them into a rounded corner (smooth min) instead of a sharp crease, so a ball\n  // rolling into a corner (or up the floor ramp there) turns smoothly instead of being kicked when the nearest wall flips\n  if (vn2 && d2 - dv < WALL_K && vn.dot(vn2) > -0.2) { const h = (WALL_K - (d2 - dv)) / WALL_K, w = 0.5 * h; _wk.copy(vn).multiplyScalar(1 - w).addScaledVector(vn2, w).normalize(); dv -= h * h * WALL_K / 4; vn = _wk; }"
  },
  {
    "before": "<script src=\"https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.min.js\"></script>",
    "after": "<script src=\"/vendor/three-0.158.0.min.js\"></script>\n<script>if (typeof THREE === \"undefined\") document.write('<script src=\"https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.min.js\"><\\/script>');</script>"
  },
  {
    "before": "  partyFollowInfo = /^np-[pf]-/.test(room) && isPartyLeader() ? {",
    "after": "  partyFollowInfo = /^np-[pf]-/.test(room) && (isPartyLeader() || partyState().size > 1) ? {"
  },
  {
    "before": "s.tag.position.y = entries.length > 1 ? 2.45 : 2.2;",
    "after": "s.tag.position.y = (entries.length > 1 ? 2.95 + (e.z < -1 ? 0.95 : 0) : 2.75) + (CARS[e.body] && (CARS[e.body].tung || CARS[e.body].turtle || CARS[e.body].cat) ? 0.35 : 0);"
  },
  {
    "before": "  if (jump < 3 * BR) ball.off.add(_t.subVectors(ball.p, np)); else ball.off.set(0, 0, 0);\n  if (ball.off.length() > BR) ball.off.setLength(BR);",
    "after": "  // corrections from the host glide in over a moment instead of the ball jumping (only a real teleport snaps)\n  if (jump < 10 * BR) ball.off.add(_t.subVectors(ball.p, np)); else ball.off.set(0, 0, 0);\n  if (ball.off.length() > 4 * BR) ball.off.setLength(4 * BR);"
  },
  {
    before: `      if (isAuthority && match.ph === "play" && Math.abs(pr.h.p[0]) < W + 1 && Math.abs(pr.h.p[2]) < L + GD + 1) {
        const sp = Math.hypot(pr.h.v[0], pr.h.v[1], pr.h.v[2]);
        const nv = new V3(pr.h.v[0], pr.h.v[1], pr.h.v[2]).multiplyScalar(sp > BALL_MAX ? BALL_MAX / sp : 1);
        const age = clamp((performance.now() - snapTime(r, pr.ts)) / 1000, 0.03, 0.2);
        moveBallTo(new V3(pr.h.p[0], pr.h.p[1], pr.h.p[2]).addScaledVector(nv, age), nv);
`,
    after: `      // A guest reports a strike. The host owns the ball position between strikes.
      const contact = new V3().fromArray(pr.h.p);
      const sent = r.sentMs ?? snapTime(r, pr.ts);
      const held = Number.isFinite(pr.ts) && Number.isFinite(pr.h.ts) ? Math.max(0, pr.ts - pr.h.ts) : 0;
      const elapsed = Math.max(0, (performance.now() - sent + held + (r.lagMs || 0)) / 1000);
      const reach = 3 * BR + ball.v.length() * elapsed;
      // Acknowledge the other half of an already simulated kickoff without applying it twice.
      const paired = ball.duel?.hit && ball.duel.key === p.peer && nowS() < ball.duel.until &&
        contact.x ** 2 + contact.z ** 2 < BR * BR && contact.y < 2 * BR;
      if (!paired && isAuthority && match.ph === "play" && elapsed <= 0.5 && (pr.h.k == null || pr.h.k === match.k) &&
          Math.abs(contact.x) < W + 1 && Math.abs(contact.z) < L + GD + 1 && contact.distanceToSquared(ball.p) <= reach * reach) {
        const nv = new V3().fromArray(pr.h.v);
        const sp = nv.length();
        nv.clampLength(0, BALL_MAX);
        const lt = touches[touches.length - 1];
        if (lt && lt.key !== p.peer && lt.team !== r.team && Math.abs(nowS() - lt.t - elapsed) < 0.045) {
          nv.lerp(ball.v, 0.5);
        }
        ball.v.copy(nv).clampLength(0, BALL_MAX);
`
  },
  {
    "before": "        s.car.g.position.y = 0.24 + RIDE + (e.garage ? 0 : Math.sin(now * 2 + n) * 0.03);",
    "after": "        s.car.g.position.y = 0.24 + RIDE + (e.garage ? 0 : Math.sin(now * 2 + n) * 0.03);\n        s.car.g.scale.setScalar(e.garage ? 1 : 1.3);   // the main menu shows the cars bigger"
  },
  {
    "before": "        if (s.tag) { const k = entries.length > 1 ? 3.1 : 2.3;",
    "after": "        if (s.tag) { const k = entries.length > 1 ? 2.45 : 2.3;"
  },
  {
    "before": "  entries.forEach((e, k) => { const side = k === 0 ? 0 : (k % 2 ? 1 : -1), step = Math.ceil(k / 2); e.x = side * step * 3.7; e.z = -step * 0.9; e.face = -side * 0.5; if (e.me) e.yaw = 0.5 + t * 0.35; });",
    "after": "  entries.forEach((e, k) => { const side = k === 0 ? 0 : (k % 2 ? 1 : -1), step = Math.ceil(k / 2); const S = [[0, 0], [2.4, -0.5], [-2.4, -0.5], [1.2, -2.3], [-1.2, -2.3], [3.6, -2.3]][k] || [side * step * 2.4, -2.3]; e.x = S[0]; e.z = S[1]; e.face = -side * 0.5; if (e.me) e.yaw = 0.5 + t * 0.35; });"
  },
  {
    "before": "          toast(\"Following \" + L.name + \" into \" + privInfo.name);\n          joinRoom(pf.rm, { joiner: true });",
    "after": "          toast(\"Following \" + L.name + \" into \" + privInfo.name);\n          if (mode !== \"menu\") leaveToMenu(true);\n          joinRoom(pf.rm, { joiner: true });"
  },
  {
    "before": "      } else if (pf && typeof pf.rm === \"string\" && /^np-p-[a-z0-9]{1,16}$/.test(pf.rm) && fin(pf.t) && mode === \"menu\") {",
    "after": "      } else if (pf && typeof pf.rm === \"string\" && /^np-p-[a-z0-9]{1,16}$/.test(pf.rm) && fin(pf.t) && (mode === \"menu\" || freePlay)) {   // (from the menus or from party free play: no password needed, you follow your leader)"
  },
  {
    "before": "\"You have nothing to trade yet. Drop items (from drops) can be traded.\"",
    "after": "\"You have nothing to trade yet. Drop items, painted cars and items the admin gave you can be traded.\""
  },
  {
    "before": "const tradeable = () => { const out = []; for (const [kind, list] of DROP_KINDS) list.forEach((it, i) => it.drop && owns(kind, i) && out.push([kind, i])); return out; };",
    "after": "// tradeable: drop items, painted cars and anything you own only because it was given to you (the server checks the same:\n// not admin designs, event or clan items, or items your level / rank would unlock anyway)\nfunction npTradeOK(kind, i) {\n  const it = listOf(kind)[i];\n  if (!it || it.admin || it.ev || it.clan || it.lead || it.none || !owns(kind, i)) return false;\n  if (it.drop || it.painted) return true;\n  const own = profile.own[kind]; profile.own[kind] = own.filter(v => v !== i);\n  try { return lockOf(kind, i) !== \"\"; } finally { profile.own[kind] = own; }\n}\nconst tradeable = () => { const out = []; for (const [kind] of GKINDS) (listOf(kind) || []).forEach((it, i) => npTradeOK(kind, i) && out.push([kind, i])); return out; };"
  },
  {
    "before": "  for (const [l, rr] of r.drops || []) out.push(\"Level \" + l + \" drop! Unlocked a \" + RARITIES[rr][0] + \" Drop: open it in Nitro Pass > Drops.\");",
    "after": "  for (const [l, rr] of r.drops || []) out.push(\"Level \" + l + \" drop! Unlocked a \" + RARITIES[rr][0] + \" Drop: open it in Nitro Pass > Drops.\");\n  for (const [why, rr] of r.extraDrops || []) out.push(why + \" You got a \" + RARITIES[rr][0] + \" Drop: open it in Nitro Pass > Drops.\");"
  },
  {
    "before": "      info.append(h(\"b\", \"\", questText(x)), h(\"small\", \"\", \"+\" + x.xp + \" XP \u00b7 +\" + x.px + \" pass XP\"));",
    "after": "      info.append(h(\"b\", \"\", questText(x)), h(\"small\", \"\", \"+\" + x.xp + \" XP \u00b7 +\" + x.px + \" pass XP \u00b7 \" + RARITIES[npQuestDrop(x, weekly)][0] + \" Drop\"));"
  },
  {
    "before": "const questText = q => QUEST_KINDS[q.k].t(q.t);",
    "after": "const questText = q => QUEST_KINDS[q.k].t(q.t);\n// the drop a quest gives (the server works it out the same way, src/quest-drops.js): harder quests give better drops\nfunction npQuestDrop(q, weekly) { const K = QUEST_KINDS[q.k]; if (!K) return 2; const [a, b] = weekly ? K.w : K.d, f = b > a ? (q.t - a) / (b - a) : 0.5; return weekly ? (f < 0.34 ? 3 : f < 0.67 ? 4 : 5) : (f < 0.5 ? 2 : 3); }"
  },
  {
    "before": "    h(\"div\", \"note\", \"Quests count in online matches and matches against bots (not free play or training). Every quest also gives pass XP, and you can reroll one daily quest a day.\"));",
    "after": "    h(\"div\", \"note\", \"Quests count in online matches and matches against bots (not free play or training). Every quest gives pass XP and a drop (harder quests give better drops), and you can reroll one daily quest a day. Any match can also give a lucky drop.\"));"
  },
  {
    "before": "        uv.push(side ? 1 - u : u, v);",
    "after": "        uv.push(side && key === \"np\" ? 1 - u : u, v);   // real flags: the stars / emblem stay by the pole on both sides (only the text flag reads the other way)"
  },
  {
    "before": "})();\n\n// Nitro Pitch: online rooms through your own Cloudflare server (server/src/worker.js), the same \"room\" interface as\n// peer-room.js. Players connect to the server with a WebSocket, which works on networks that block peer-to-peer\n// connections (school and work networks). If the server can't be reached when the page opens (not set up yet, down, or\n// over its daily free limit), the game uses peer-room.js instead.\n// The server's address: window.NP_ROOM_SERVER in account-config.js (wss://\u2026/ws); \"\" turns the server off. Add ?p2p=1 to\n// the page address to skip the server.\n(() => {\n  const P2P = window.claude && window.claude.__np ? window.claude : null;      // peer-room.js (null inside Claude)\n  if (!P2P || typeof WebSocket !== \"function\") return;\n  const DEFAULT_URL = \"wss://nitropitch.bibleway.workers.dev/ws\";\n  // the lobby falls back to peer-to-peer only if the server can't be reached: no connection within OPEN_WAIT, or it\n  // connected but never sent the room (STATE_WAIT; generous, a slow device can be busy loading the game meanwhile)\n  const OPEN_WAIT = 8000, STATE_WAIT = 30000;\n  const PING = 10000, PONG_WAIT = 7000;           // keepalive (answered by the server without waking the room)\n  const clone = o => JSON.parse(JSON.stringify(o));\n  const applyPatch = (dst, p) => { for (const k in p) { if (p[k] === null) delete dst[k]; else dst[k] = p[k]; } return dst; };\n  const rnd = () => Math.random().toString(36).slice(2, 10);\n  const ME = \"s\" + rnd() + rnd().slice(0, 4);     // this tab's id in every room\n  const serverUrl = () => { const v = window.NP_ROOM_SERVER; return v === \"\" ? \"\" : typeof v === \"string\" ? v : DEFAULT_URL; };\n\n  class Room {\n    constructor(name, soft) {\n      this.name = name; this.soft = !!soft; this.me = ME;\n      this.pres = {}; this.sent = {}; this.others = new Map();\n      this.cbs = []; this.connCbs = []; this.snap = Object.freeze([]);\n      this.ws = null; this.isConnected = false; this.closed = false; this.created = undefined; this.tries = 0;\n      this.opened = new Promise((res, rej) => { this.openRes = res; this.openRej = rej; }); this.opened.catch(() => {});\n      this.openDone = false;\n      this.rebuild();\n      this.connect();\n    }\n    rebuild() {\n      const list = [Object.freeze({ peer: this.me, sameTab: true, isMe: true, kind: \"viewer\", guest: false, by: null, presence: Object.freeze(clone(this.pres)), updatedAt: Date.now() })];\n      for (const [id, e] of this.others) list.push(Object.freeze({ peer: id, sameTab: false, isMe: false, kind: \"viewer\", guest: false, by: null, presence: e.presence, updatedAt: e.updatedAt }));\n      this.snap = Object.freeze(list);\n    }\n    fire(joined = [], left = [], updated = []) { for (const f of this.cbs) { try { f({ peers: this.snap, joined, left, updated }); } catch (e) { console.error(e); } } }\n    entry(id) { return this.snap.find(x => x.peer === id); }\n    setConnected(c) { if (c === this.isConnected) return; this.isConnected = c; for (const f of this.connCbs) { try { f(c); } catch {} } }\n    upsert(id, p, full) {\n      if (id === this.me) return;\n      const prev = this.others.get(id);\n      this.others.set(id, { presence: Object.freeze(full ? clone(p) : applyPatch(prev ? clone(prev.presence) : {}, p)), updatedAt: Date.now() });\n      this.rebuild();\n      if (prev) this.fire([], [], [this.entry(id)]); else this.fire([this.entry(id)]);\n    }\n    remove(id) {\n      const prev = this.others.get(id); if (!prev) return;\n      this.others.delete(id); this.rebuild();\n      this.fire([], [Object.freeze({ peer: id, sameTab: false, isMe: false, kind: \"viewer\", guest: false, by: null, presence: prev.presence, updatedAt: prev.updatedAt })]);\n    }\n    connect() {\n      if (this.closed) return;\n      let ws;\n      try { ws = new WebSocket(serverUrl() + \"?room=\" + encodeURIComponent(this.name) + \"&id=\" + ME); } catch { this.lost(null); return; }\n      this.ws = ws; let pongT = 0;\n      const giveUp = () => { if (!this.openDone) { this.openDone = true; this.openRej({ code: \"network\" }); this.leave(); } };\n      let first = setTimeout(giveUp, OPEN_WAIT);\n      ws.onopen = () => { clearTimeout(first); first = setTimeout(giveUp, STATE_WAIT); ws.send(JSON.stringify({ t: \"hello\", p: this.pres })); };\n      ws.onmessage = e => {\n        if (e.data === \"pong\") { clearTimeout(pongT); pongT = 0; return; }\n        let m; try { m = JSON.parse(e.data); } catch { return; }\n        if (!m || typeof m !== \"object\") return;\n        if (m.t === \"state\") {\n          clearTimeout(first); this.tries = 0;\n          const keep = new Set(Object.keys(m.members || {}));\n          for (const id of [...this.others.keys()]) if (!keep.has(id)) this.remove(id);\n          for (const [id, p] of Object.entries(m.members || {})) if (p && typeof p === \"object\") this.upsert(id, p, true);\n          if (this.created === undefined) this.created = !!m.created;\n          this.setConnected(true);\n          if (!this.openDone) { this.openDone = true; this.openRes(this); }\n          return;\n        }\n        if (typeof m.id === \"string\" && m.id) {\n          if ((m.t === \"j\" || m.t === \"f\") && m.p && typeof m.p === \"object\") this.upsert(m.id, m.p, true);\n          else if (m.t === \"p\" && m.p && typeof m.p === \"object\") this.upsert(m.id, m.p, !this.others.has(m.id));\n          else if (m.t === \"l\") this.remove(m.id);\n          return;\n        }\n        if (m.t === \"resync\") ws.send(JSON.stringify({ t: \"full\", p: this.pres }));   // the room forgot us while it slept\n      };\n      ws.onclose = ws.onerror = () => { clearTimeout(first); clearInterval(ws._ping); clearTimeout(pongT); if (this.ws === ws) { if (!this.openDone) giveUp(); else this.lost(ws); } };\n      ws._ping = setInterval(() => {\n        if (ws.readyState !== 1) return;\n        try { ws.send(\"ping\"); } catch {}\n        if (!pongT) pongT = setTimeout(() => { try { ws.close(); } catch {} }, PONG_WAIT);   // no answer: the link is dead\n      }, PING);\n    }\n    lost(ws) {\n      if (ws && this.ws !== ws) return;\n      this.ws = null; this.setConnected(false);\n      if (this.closed || !this.openDone) return;                  // (still opening: the first-answer timer decides)\n      const ms = Math.min(8000, 800 * 2 ** this.tries++) + Math.random() * 400;\n      clearTimeout(this.retryT); this.retryT = setTimeout(() => this.connect(), ms);\n    }\n    wake() { if (!this.closed && !this.ws) { clearTimeout(this.retryT); this.connect(); } }\n    // ---------- the interface the game uses (same as peer-room.js) ----------\n    async presence(patch) {\n      if (!patch || typeof patch !== \"object\") return;\n      const out = {}; let n = 0;\n      for (const k in patch) { const v = patch[k] === undefined ? null : patch[k], j = JSON.stringify(v); if (this.sent[k] !== j) { this.sent[k] = j; out[k] = v; n++; } }\n      if (!n) return;\n      applyPatch(this.pres, clone(out));\n      this.rebuild(); this.fire([], [], [this.snap[0]]);\n      if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify({ t: \"p\", p: out }));\n    }\n    peers() { return this.snap; }\n    onPeers(cb, err) { this.cbs.push(cb); setTimeout(() => cb({ peers: this.snap, joined: this.snap, left: [], updated: [] })); return () => { this.cbs = this.cbs.filter(f => f !== cb); }; }\n    onConnection(cb) { this.connCbs.push(cb); setTimeout(() => cb(this.isConnected)); return () => { this.connCbs = this.connCbs.filter(f => f !== cb); }; }\n    connected() { return this.isConnected; }\n    async emit() {}\n    on() { return () => {}; }\n    async leave() {\n      if (this.closed) return;\n      this.closed = true; clearTimeout(this.retryT);\n      const ws = this.ws; this.ws = null;\n      if (ws) { try { if (ws.readyState === 1) ws.send('{\"t\":\"bye\"}'); ws.close(1000); } catch {} }\n      if (rooms.get(this.name) === this) rooms.delete(this.name);\n      if (!this.openDone) { this.openDone = true; this.openRej({ code: \"left\" }); }\n    }\n    async join(name) { return openRoom(name); }\n  }\n  const rooms = new Map();\n  function openRoom(name, soft) {\n    name = String(name);\n    const have = rooms.get(name);\n    if (have && !have.closed) return have.opened;\n    const r = new Room(name, soft); rooms.set(name, r);\n    return r.opened;\n  }\n  // back online / tab awake: reconnect at once\n  addEventListener(\"online\", () => { for (const r of rooms.values()) r.wake(); });\n  document.addEventListener(\"visibilitychange\", () => { if (document.visibilityState === \"visible\") for (const r of rooms.values()) r.wake(); });\n  addEventListener(\"pagehide\", () => { for (const r of [...rooms.values()]) r.leave(); });\n\n  let lobby = null;\n  window.npRoomMode = \"connecting\";\n  window.claude = {\n    __np: true,\n    use: async name => {\n      if (name !== \"room\") return null;\n      if (lobby && !lobby.closed) return lobby;\n      if (serverUrl() && !/[?&]p2p=1/.test(location.search)) {\n        try { lobby = await openRoom(\"lobby\", true); window.npRoomMode = \"server\"; return lobby; }\n        catch { /* the server can't be reached: peer-to-peer instead */ }\n      }\n      window.npRoomMode = \"p2p\";\n      return (lobby = await P2P.use(name));\n    }\n  };\n  window.npServerDebug = () => ({ me: ME, url: serverUrl(), mode: window.npRoomMode, rooms: [...rooms.values()].map(r => ({ name: r.name, connected: r.isConnected, created: r.created, peers: r.snap.length })) });\n})();\n\n</script>\n<script src=\"account-config.js\"></script>\n<script>\n",
    "after": "})();\n\n</script>\n<script src=\"/online-rooms.js\"></script>\n\n<script src=\"account-config.js\"></script>\n<script>\n"
  },
  {
    "before": "const $ = id => document.getElementById(id);\n// release number: goes up with every update (the website also serves it in version.txt)\nconst BUILD = 2026111001;\n// patch notes: a pop-up on the main menu, shown once per player per version (v), after each update (see showPatchNotes)\nconst PATCH_NOTES = { v: \"5.4\", title: \"Update 5.4: ADMIN items are the admin's\", notes: [\n",
    "after": "const $ = id => document.getElementById(id);\n// release number: goes up with every update (the website also serves it in version.txt)\nconst BUILD = 2026122101;\n// patch notes: a pop-up on the main menu, shown once per player per version (v), after each update (see showPatchNotes)\nconst PATCH_NOTES = { v: \"5.4\", title: \"Update 5.4: ADMIN items are the admin's\", notes: [\n"
  },
  {
    "before": "// RLUtilities-style bounce: restitution 0.6 on the normal part, friction that trades sliding for spin\nfunction ballContact(b, n, r) {\n  if (n.y > 0.7 && b === ball && b.p.y < r + 1) ball.floorT = nowS();     // touched the floor (the 0:00 rule)\n  const vn = b.v.dot(n);\n  if (vn >= 0) return;\n",
    "after": "// RLUtilities-style bounce: restitution 0.6 on the normal part, friction that trades sliding for spin\nfunction ballContact(b, n, r) {\n  if (n.y > 0.7 && b === ball && b.p.y < r + 1) { ball.floorT = nowS(); ball.floorFrame = true; }     // touched the floor (the 0:00 rule)\n  const vn = b.v.dot(n);\n  if (vn >= 0) return;\n"
  },
  {
    "before": "    _pk.addScaledVector(_pn, PUCK_R - d);\n    const vn = b.v.dot(_pn), flat = _pn.y > 0.7;\n    if (flat) { ground = true; if (b === ball) ball.floorT = nowS(); }\n    if (vn < 0) {\n      if (-vn > bounceImpact) bounceImpact = -vn;\n",
    "after": "    _pk.addScaledVector(_pn, PUCK_R - d);\n    const vn = b.v.dot(_pn), flat = _pn.y > 0.7;\n    if (flat) { ground = true; if (b === ball) { ball.floorT = nowS(); ball.floorFrame = true; } }\n    if (vn < 0) {\n      if (-vn > bounceImpact) bounceImpact = -vn;\n"
  },
  {
    "before": "  if (!retry || mode === \"menu\") setStatus(ONLINE_MSG);\n  room.onPeers(() => lobbyChanged(), e => { onlineOk = false; setStatus(netErr(e, \"Lost the lobby connection (\" + e.code + \"). Offline modes still work.\"), true); lobbyChanged(); });\n  room.onConnection(c => { if (mode !== \"menu\") return; setStatus(c ? ONLINE_MSG : \"Reconnecting\u2026\"); });\n  lobbyPresence();\n  lobbyChanged();\n",
    "after": "  if (!retry || mode === \"menu\") setStatus(ONLINE_MSG);\n  room.onPeers(() => lobbyChanged(), e => { onlineOk = false; setStatus(netErr(e, \"Lost the lobby connection (\" + e.code + \"). Offline modes still work.\"), true); lobbyChanged(); });\n  room.onConnection(c => { onlineOk = c; if (mode === \"menu\") setStatus(c ? ONLINE_MSG : \"Reconnecting\u2026\"); lobbyChanged(); });\n  lobbyPresence();\n  lobbyChanged();\n"
  },
  {
    "before": "  checkCodeJoin();\n  renderMenuChrome();\n  if ($(\"menu\").hidden) return;\n  if (screen === \"home\") renderParty();\n",
    "after": "  checkCodeJoin();\n  renderMenuChrome();\n  if (adTab === \"online\" && !$(\"adminPop\").hidden) renderAdmin();\n  if ($(\"menu\").hidden) return;\n  if (screen === \"home\") renderParty();\n"
  },
  {
    "before": "// ---------- match logic (authority) ----------\n// the ball (or puck) touching the floor: at 0:00 that ends the match, or starts overtime on a tie\nfunction ballGrounded() { return nowS() - (ball.floorT || -9) < 0.3 || (snowOn ? ball.p.y < PUCK_HH + 0.3 : ball.p.y < BR + 0.3 && ball.p.y > -BR); }\nlet overT = 0, botT = 0;\nfunction authorityMatch(dt) {\n",
    "after": "// ---------- match logic (authority) ----------\n// the ball (or puck) touching the floor: at 0:00 that ends the match, or starts overtime on a tie\nfunction ballGrounded() { return ball.floorFrame === true || (!dropOn && (snowOn ? ball.p.y <= PUCK_HH + 0.02 : ball.p.y <= BR + 0.02 && ball.p.y > -BR)); }\nlet overT = 0, botT = 0;\nfunction authorityMatch(dt) {\n"
  },
  {
    "before": "      if (match.tl <= 0) {\n        match.tl = 0;\n        if (ballGrounded()) { if (match.s[0] !== match.s[1]) match.ph = \"over\"; else match.ot = true; }\n      }\n    }\n",
    "after": "      if (match.tl <= 0) {\n        match.tl = 0;\n      }\n    }\n"
  },
  {
    "before": "      } else match.sc = lastTouch.name ? lastTouch.name + \" (own goal)\" : \"\";\n      match.ph = \"goal\"; match.pt = 2.2;\n    }\n  } else if (match.ph === \"goal\") {\n",
    "after": "      } else match.sc = lastTouch.name ? lastTouch.name + \" (own goal)\" : \"\";\n      match.ph = \"goal\"; match.pt = 2.2;\n    } else if (!match.ot && match.tl === 0 && ballGrounded()) {\n      if (match.s[0] !== match.s[1]) match.ph = \"over\"; else match.ot = true;\n    }\n  } else if (match.ph === \"goal\") {\n"
  },
  {
    "before": "  if (clanPageBusy) return;\n  clanPageBusy = true;\n  try { clan.members = await A.clans.members(clan.id); } catch { clan.members = null; } finally { clanPageBusy = false; }\n  ml.innerHTML = \"\";\n",
    "after": "  // The clan page redraws whenever the clan, its join requests or the lobby change. A redraw during the members\n  // request used to return early and leave the new page on \"Loading members…\" for good (the list went to the old,\n  // removed page). Every redraw now waits for the same request and fills its own list.\n  const memId = clan.id;\n  if (!clan.memReq || clan.memReq.id !== memId) { const req = { id: memId }; req.p = A.clans.members(memId).catch(() => null).finally(() => { if (clan.memReq === req) clan.memReq = null; }); clan.memReq = req; }\n  const memList = await clan.memReq.p;\n  if (!ml.isConnected || clan.id !== memId) return;\n  clan.members = memList;\n  ml.innerHTML = \"\";\n  if (!memList) { ml.append(h(\"div\", \"note\", \"Members could not be loaded.\"), sbtn(\"Retry\", \"xs pri\", () => renderClanPage())); return; }\n"
  },
  {
    "before": "  hitSeen.clear(); dmSeen.clear(); qcSeen.clear(); me.kick = -1; me.hitN = 0; me.hit = null; me.dms = []; me.qc = null;",
    "after": "  // the ball-hit counter never goes back to 0: a host who saw this tab before (it left and joined the same private\n  // match again) ignores hits numbered at or below the last one it applied, so a reset made every hit snap back\n  hitSeen.clear(); dmSeen.clear(); qcSeen.clear(); me.kick = -1; me.hit = null; me.dms = []; me.qc = null;"
  },
  {
    "before": "    for (const p of ch.left) { remotes.delete(p.peer); if (fin(p.presence && p.presence.j)) feed(-1, cleanName(p.presence.nm), \"left the match\"); }",
    "after": "    for (const p of ch.left) { remotes.delete(p.peer); hitSeen.delete(p.peer); dmSeen.delete(p.peer); qcSeen.delete(p.peer); if (fin(p.presence && p.presence.j)) feed(-1, cleanName(p.presence.nm), \"left the match\"); }"
  },
  {
    "before": "    match.pt -= dt; kickBallPos(ball.p); ball.v.set(0, 0, 0); ball.hsT = -1; ball.hoop = -1;\n    if (match.pt <= 0) { match.ph = \"play\"; match.pt = 0; }\n",
    "after": "    match.pt -= dt; kickBallPos(ball.p); ball.v.set(0, 0, 0); ball.hsT = -1; ball.hoop = -1;\n    if (match.pt <= 0 || freePlay) { match.ph = \"play\"; match.pt = 0; }     // free play has no 3-2-1 countdown\n"
  },
  {
    "before": "      else { match.k++; match.ph = \"countdown\"; match.pt = 3; match.kt = 0; }",
    "after": "      else if (freePlay) { match.k++; match.ph = \"play\"; match.pt = 0; match.kt = 0; }   // free play: straight back to the kickoff spot, no countdown\n      else { match.k++; match.ph = \"countdown\"; match.pt = 3; match.kt = 0; }"
  },
  {
    "before": "let jpLatch = false;\nfunction simulate(dt, now) {\n  const inp = readInput();\n  if (paused && mode !== \"online\") { sfx.engine(0, false, false, false); return; }\n",
    "after": "let jpLatch = false;\nfunction simulate(dt, now) {\n  ball.floorFrame = false;\n  const inp = readInput();\n  if (paused && mode !== \"online\") { sfx.engine(0, false, false, false); return; }\n"
  },
  {
    "before": "  if (screen !== \"home\") showScreen(\"home\");\n  $(\"onlinePop\").hidden = !$(\"onlinePop\").hidden;\n};\n$(\"onlineClose\").onclick = () => { $(\"onlinePop\").hidden = true; };\n",
    "after": "  if (screen !== \"home\") showScreen(\"home\");\n  $(\"onlinePop\").hidden = !$(\"onlinePop\").hidden;\n  if (!$(\"onlinePop\").hidden) renderParty();\n};\n$(\"onlineClose\").onclick = () => { $(\"onlinePop\").hidden = true; };\n"
  },
  {
    "before": "function renderParty() {\n  lchatRender();\n  const ps = partyState(), players = lobbyPlayers(), lead = ps.isLeader, full = ps.size >= PARTY_MAX, now = Date.now();\n  const inParty = new Set(ps.members.map(m => m.peer));\n  const on = !!roomApi && onlineOk, code = partyCodeShown();\n",
    "after": "function renderParty() {\n  lchatRender();\n  const ps = partyState(), players = onlineOk ? (window.npRoster?.players(lobbyPlayers()) ?? lobbyPlayers()) : [], lead = ps.isLeader, full = ps.size >= PARTY_MAX, now = Date.now();\n  const inParty = new Set(ps.members.map(m => m.peer));\n  const on = !!roomApi && onlineOk, code = partyCodeShown();\n"
  },
  {
    "before": "      body.append(ta, row);\n    } else {\n      const ps = lobbyPlayers();\n      body.append(h(\"div\", \"\", ps.length + 1 + \" online (including you)\"));\n",
    "after": "      body.append(ta, row);\n    } else {\n      if (!onlineOk) { body.append(h(\"div\", \"none\", \"Reconnecting to the shared lobby\u2026\")); return; }\n      const ps = window.npRoster?.players(lobbyPlayers()) ?? lobbyPlayers();\n      body.append(h(\"div\", \"\", (window.npRoster?.count ?? ps.length + 1) + \" online (including you)\"));\n"
  },
  {
    "before": "<script src=\"/privacy-consent.js\"></script>",
    "after": "<script src=\"/game-notices.js\"></script>"
  },
  {
    "before": "const PATCH_NOTES = { v: \"5.4\", title: \"Update 5.4: ADMIN items are the admin's\", notes: [\n  \"ADMIN items (car, decal, wheels, topper, antenna, title, banner) only show for the admin and players he gifted them to. Copies anyone gave themselves are gone\",\n] };\n",
    "after": "const PATCH_NOTES = {\n  \"v\": \"5.112\",\n  \"title\": \"Update 5.112: Baja Blast\",\n  \"notes\": [\n    \"Baja Blast is in the Item Shop under Toppers. Its twin turquoise soda cans, lime bubbles, and chrome pipes fit on your car roof.\",\n    \"The developer can now give Nitro Coins directly to a player account.\"\n  ]\n};\n"
  },
  {
    "before": "<title>Nitro Pitch</title>",
    "after": "<title>Nitro Pitch \u2014 Free Online Car Soccer Game</title>\n<link rel=\"canonical\" href=\"https://nitropitch.app/\">\n<meta property=\"og:type\" content=\"website\">\n<meta property=\"og:title\" content=\"Nitro Pitch \u2014 Free Online Car Soccer Game\">\n<meta property=\"og:url\" content=\"https://nitropitch.app/\">\n<meta property=\"og:description\" content=\"Boost, jump and score in free multiplayer car soccer. Play ranked matches, private rooms and bots right in your browser\u2014no download needed.\">\n<link rel=\"icon\" type=\"image/png\" sizes=\"48x48\" href=\"/nitro-pitch-icon-48.png\">\n<link rel=\"icon\" href=\"/favicon.ico\" sizes=\"16x16 32x32 48x48\">\n<link rel=\"apple-touch-icon\" sizes=\"180x180\" href=\"/apple-touch-icon.png\">\n<meta property=\"og:image\" content=\"https://nitropitch.app/nitro-pitch-icon.png\">\n<meta property=\"og:image:type\" content=\"image/png\">\n<meta property=\"og:image:width\" content=\"512\">\n<meta property=\"og:image:height\" content=\"512\">\n<meta property=\"og:image:alt\" content=\"A blue rocket car boosting toward a soccer ball on a navy background\">\n<meta name=\"twitter:card\" content=\"summary\">\n<meta name=\"twitter:title\" content=\"Nitro Pitch \u2014 Free Online Car Soccer Game\">\n<meta name=\"twitter:description\" content=\"Boost, jump and score in free multiplayer car soccer, right in your browser.\">\n<meta name=\"twitter:image\" content=\"https://nitropitch.app/nitro-pitch-icon.png\">\n<meta name=\"twitter:image:alt\" content=\"A blue rocket car boosting toward a soccer ball on a navy background\">\n<link rel=\"icon\" type=\"image/png\" sizes=\"512x512\" href=\"/nitro-pitch-icon.png\">\n<meta property=\"og:site_name\" content=\"Nitro Pitch\">"
  },
  {
    "before": "<meta name=\"description\" content=\"Nitro Pitch: rocket-powered car soccer in your browser. Play bots or friends online.\">",
    "after": "<meta name=\"description\" content=\"Play Nitro Pitch, a free car soccer browser game with multiplayer, ranked matches and bots. No download. See our FAQ about unblocked game websites.\">"
  },
  {
    "before": ".filter(m => tab === \"clan\" ? m.clan && m.cid === clan.id : !m.clan);",
    "after": ".filter(m => (!window.NPPlayerFeatures || !window.NPPlayerFeatures.isChatBlocked(m)) && (tab === \"clan\" ? m.clan && m.cid === clan.id : !m.clan));"
  },
  {
    "before": "    for (const p of players) {\n      const t = p.pr.td;",
    "after": "    for (const p of players) {\n      if (window.NPPlayerFeatures?.isBlocked(p)) continue;\n      const t = p.pr.td;"
  },
  {
    "before": "if (!tt || tt.id !== t.id || trade) { toast(\"That trade request is gone\"); return; }",
    "after": "if (!tt || tt.id !== t.id || trade || window.NPPlayerFeatures?.isBlocked(q)) { toast(\"That trade request is gone\"); return; }"
  },
  {
    "before": "requestAnimationFrame(frame);\n})();\n</script>",
    "after": "requestAnimationFrame(frame);\n/* NP_DRIVING_UPDATES */\n/* NP_SECURE_PROGRESS */\n/* NP_PLAYER_FEATURES */\n/* NP_GAME_POLISH */\n/* NP_MATCH_EXPERIENCE */\n/* NP_PHONE_CONTROLS */\n/* NP_CLAN_EMBLEMS */\n/* NP_MOBILE_MENUS */\n/* NP_INVITE_ALERTS */\n/* NP_SEASON_UPDATE */\n})();\n</script>"
  },
  {
    "before": "<button class=\"nb\" id=\"navSettings\" type=\"button\">",
    "after": "<button class=\"nb\" id=\"navMore\" type=\"button\"><span><i class=\"ic\" data-ic=\"star\"></i><span><b>More</b><small>History, blocks &amp; info</small></span></span></button>\n      <button class=\"nb\" id=\"navSettings\" type=\"button\">"
  },
  {
    "before": "  <!-- PLAY -->",
    "after": "  <section class=\"scr\" id=\"more\" hidden aria-label=\"More\">\n    <div class=\"shead\"><button class=\"back\" type=\"button\" data-back><span><i class=\"ic\" data-ic=\"left\"></i>Back<kbd>Esc</kbd></span></button><div class=\"stitle\"><small>Main menu</small><h1>More</h1></div></div>\n    <div class=\"psec\"><span>Your game</span></div>\n    <div class=\"tiles on\">\n      <button class=\"tile c-blue\" id=\"np-history\" type=\"button\"><span class=\"tin\"><i class=\"ic big\" data-ic=\"trophy\"></i><i class=\"ic wm\" data-ic=\"trophy\"></i><b>Match history</b><small>Your last 20 matches, scores and rank changes on this device.</small></span></button>\n      <button class=\"tile c-purple\" id=\"np-blocks\" type=\"button\"><span class=\"tin\"><i class=\"ic big\" data-ic=\"lock\"></i><i class=\"ic wm\" data-ic=\"lock\"></i><b>Blocked players</b><small>Manage who can send you chat and invitations on this device.</small></span></button>\n      <a class=\"tile c-teal\" href=\"/about\" id=\"np-about\" style=\"color:inherit;text-decoration:none\"><span class=\"tin\"><i class=\"ic big\" data-ic=\"ball\"></i><i class=\"ic wm\" data-ic=\"ball\"></i><b>About</b><small>Game modes, browser play and unblocked games FAQ.</small></span></a>\n    </div>\n  </section>\n\n  <style>#more .tiles.on{grid-template-columns:repeat(3,minmax(0,1fr))}@media(max-width:980px){#more .tiles.on{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:760px){#more .tiles.on{grid-template-columns:1fr}}</style>\n  <!-- PLAY -->"
  },
  {
    "before": "const MAIN_SCREENS = new Set([\"home\",",
    "after": "const MAIN_SCREENS = new Set([\"home\", \"more\","
  },
  {
    "before": "const ALL_SCREENS = [\"home\",",
    "after": "const ALL_SCREENS = [\"home\", \"more\","
  },
  {
    "before": "const DEPTH = { home: 0,",
    "after": "const DEPTH = { home: 0, more: 1,"
  },
  {
    "before": "    case \"play\": case \"garage\": case \"pass\": case \"career\": case \"account\": showScreen(\"home\"); return true;",
    "after": "    case \"more\": case \"play\": case \"garage\": case \"pass\": case \"career\": case \"account\": showScreen(\"home\"); return true;"
  },
  {
    "before": "<meta name=\"theme-color\" content=\"#0b1020\">",
    "after": "<meta name=\"theme-color\" content=\"#0b1020\">\n<script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@type\":\"VideoGame\",\"name\":\"Nitro Pitch\",\"url\":\"https://nitropitch.app/\",\"image\":\"https://nitropitch.app/nitro-pitch-icon.png\",\"description\":\"Free online car soccer browser game with multiplayer, ranked matches, private rooms, bot matches and training.\",\"genre\":[\"Sports\",\"Racing\"],\"playMode\":[\"SinglePlayer\",\"MultiPlayer\"],\"gamePlatform\":\"Web browser\",\"applicationCategory\":\"GameApplication\",\"operatingSystem\":\"Web browser\",\"isAccessibleForFree\":true,\"inLanguage\":\"en\",\"@id\":\"https://nitropitch.app/#game\",\"screenshot\":[\"https://nitropitch.app/images/nitro-pitch-car-soccer-arena.webp\",\"https://nitropitch.app/images/nitro-pitch-free-play.webp\",\"https://nitropitch.app/images/nitro-pitch-main-menu.webp\",\"https://nitropitch.app/images/nitro-pitch-ranked-playlists.webp\",\"https://nitropitch.app/images/nitro-pitch-leaderboard.webp\"]}</script>\n<script type=\"application/ld+json\">{\"@context\":\"https://schema.org\",\"@graph\":[{\"@type\":\"WebSite\",\"@id\":\"https://nitropitch.app/#website\",\"name\":\"Nitro Pitch\",\"url\":\"https://nitropitch.app/\",\"publisher\":{\"@id\":\"https://nitropitch.app/#organization\"}},{\"@type\":\"Organization\",\"@id\":\"https://nitropitch.app/#organization\",\"name\":\"Nitro Pitch\",\"url\":\"https://nitropitch.app/\",\"logo\":{\"@type\":\"ImageObject\",\"url\":\"https://nitropitch.app/nitro-pitch-icon.png\",\"contentUrl\":\"https://nitropitch.app/nitro-pitch-icon.png\",\"width\":512,\"height\":512}}]}</script>\n"
  },
  {
    "before": "  c.p.addScaledVector(c.v, dt);\n  carContacts(c, dt);",
    "after": "  NPDrive.move(c, dt);"
  },
  {
    "before": "function startFreePlay(keepSearch) {\n  if (loginGate()) return;",
    "after": "function startFreePlay(keepSearch) {\n  if (isBanned) { loginGate(); return; }"
  },
  {
    "before": "  if (s === \"play\" && loginGate()) return;",
    "after": "  if (s === \"play\" && isBanned) { loginGate(); return; }"
  },
  {
    "before": "fov: 90, dist: 270, height: 100, angle: -3, stiff: 0.5, ver: SET_VER, ballCam: true, shake: true,",
    "after": "fov: 105, dist: 280, height: 100, angle: -3, stiff: 0.5, ver: SET_VER, ballCam: true, shake: false,"
  },
  {
    "before": "    user: () => toUser(auth && auth.currentUser),",
    "after": "    user: () => toUser(auth && auth.currentUser),\n    async token(force=false) { await ready; if (!auth.currentUser) throw new Error(\"Sign in to continue\"); return auth.currentUser.getIdToken(force); },"
  },
  {
    "before": "      const ref = fs.collection(\"players\").doc(fu.uid);\n      return {\n        load: async () => { try { const snap = await ref.get(); return snap.exists ? snap.data() : null; } catch (e) { fail(e); } },\n        save: async d => {\n          try { await ref.set({ ...d, username: toUser(fu).username, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }); }\n          catch (e) { const err = new Error(friendly(e)); if (/permission-denied|unauthenticated/.test(e && e.code)) err.fatal = true; throw err; }\n        }\n      };",
    "after": "      if (!window.NPProgressAPI) throw new Error(\"Account saving is unavailable. Refresh to reconnect to your saved profile.\");\n      return window.NPProgressAPI.store();"
  },
  {
    "before": "</head>",
    "after": "<script src=\"/progress-api.js\"></script>\n<link rel=\"stylesheet\" href=\"/game-polish.css\">\n<link rel=\"stylesheet\" href=\"/mobile.css\">\n</head>"
  },
  {
    "before": "  function musicTick() {\n    if (!ctx || !musicOn || muted || musicVol <= 0 || ctx.state !== \"running\") { if (ctx) musicNext = ctx.currentTime + 0.05; return; }",
    "after": "  function musicTick() {\n    if (typeof npMenuTracks === \"function\" && ctx && musicGain && npMenuTracks(ctx, musicGain, musicOn && !muted && musicVol > 0 && ctx.state === \"running\")) return;\n    if (!ctx || !musicOn || muted || musicVol <= 0 || ctx.state !== \"running\") { if (ctx) musicNext = ctx.currentTime + 0.05; return; }"
  },
  {
    "before": "  else if (match.ph === \"goal\") showMsg(\"GOAL!\", match.sc ? match.sc + \" scores for \" + (match.lg ? \"orange\" : \"blue\") + (match.as ? \", assist from \" + match.as : \"\") : \"\", match.lg ? \"var(--orange)\" : \"var(--blue)\");",
    "after": "  else if (match.ph === \"goal\") showMsg(\"GOAL!\", npGoalLine(match.sc ? match.sc + \" scores for \" + (match.lg ? \"orange\" : \"blue\") + (match.as ? \", assist from \" + match.as : \"\") : \"\"), match.lg ? \"var(--orange)\" : \"var(--blue)\");"
  },
  {
    "before": "function openDropUI(k) {",
    "after": "async function openDropUI(k) {"
  },
  {
    "before": "  const got = openDrop(k); if (!got) return;",
    "after": "  const got = await openDrop(k); if (!got) return;"
  },
  {
    "before": "function tradeInUI() {",
    "after": "async function tradeInUI() {"
  },
  {
    "before": "  const r = tiRar, res = tradeIn(r, tiSel.slice());",
    "after": "  const r = tiRar, res = await tradeIn(r, tiSel.slice());"
  },
  {
    "before": "() => { if (rerollQuest(i)) { toast(\"New quest: \" + questText(profile.qs.dq[i])); renderPass(); }",
    "after": "async () => { if (await rerollQuest(i)) { toast(\"New quest: \" + questText(profile.qs.dq[i])); renderPass(); }"
  },
  {
    "before": "function pickHost(now) {\n  let best = null;",
    "after": "function pickHost(now) {\n  if (game.serverHost) { const selected=game.peers().find(p=>p.peer===game.serverHost); if(selected)return selected; }\n  let best = null;"
  },
  {
    "before": "const KICK_MARKS =",
    "after": "THEMES.push(\n  { name: \"Sunset Canyon\", night: false, bg: 0x312039, horizon: 0xe9a174, fog: [420, 1050], stripes: [\"#447054\", \"#4c7a5b\"], line: \"rgba(245,245,221,.9)\", corner: \"#392a39\", wall: 0xffc69b, wallOp: .13, rim: 0xf6ccab, stand: 0x423345, outer: 0x452f3d, strip: 0xffbf79, beam: .03, roof: 0x352c3e, ramp: 0x67505c },\n  { name: \"Aurora Ridge\", night: true, bg: 0x071b31, horizon: 0x276a78, fog: [420, 1000], stripes: [\"#28554c\", \"#306256\"], line: \"rgba(223,245,239,.92)\", corner: \"#122b3a\", wall: 0x8cebd7, wallOp: .14, rim: 0xa0eee3, stand: 0x153846, outer: 0x16333e, strip: 0x71e7cb, beam: .04, roof: 0x132b3e, ramp: 0x345a63 },\n  { name: \"Orbital Station\", night: true, bg: 0x040b1b, horizon: 0x263757, fog: [450, 1100], stripes: [\"#273d50\", \"#30475a\"], line: \"rgba(229,241,255,.92)\", corner: \"#0b182d\", wall: 0x9dc9ef, wallOp: .13, rim: 0xe1ebff, stand: 0x1d2c46, outer: 0x101c32, strip: 0x85d8ed, beam: .03, roof: 0x16243d, ramp: 0x40516b }\n);\nconst KICK_MARKS ="
  },
  {
    "before": "const GOAL_BLAST_R = 36, GOAL_BLAST_V = 48, _gbd = new V3();",
    "after": "const GOAL_BLAST_R = 72, GOAL_BLAST_V = 64, _gbd = new V3();"
  },
  {
    "before": "  const f = (1 - dist / GOAL_BLAST_R) ** 1.5;",
    "after": "  const f = (1 - dist / GOAL_BLAST_R) ** 0.85;"
  },
  {
    "before": "  d.y = Math.max(d.y, 0) + 0.45; d.normalize();",
    "after": "  d.y = Math.max(d.y, 0) + 0.6; d.normalize();"
  },
  {
    "before": "  c.v.addScaledVector(d, GOAL_BLAST_V * f);",
    "after": "  c.v.addScaledVector(d, GOAL_BLAST_V * f).clampLength(0, 90);"
  },
  {
    "before": "  if (f > 0.25) fx.burst(c.p, 0xffffff, Math.round(40 * f), 10, 0.6, 6);",
    "after": "  if (f > 0.25) fx.burst(c.p, 0xffffff, Math.round(24 * f), 12, 0.6, 6);"
  },
  {
    "before": "const dayNow = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);",
    "after": "const dayNow = () => Math.floor(Date.now() / 86400000);"
  },
  {
    "before": "  if (mode === \"menu\") { demoSim(dt);",
    "after": "  if (!$(\"unlockPop\").hidden || !$(\"dropPop\").hidden) thumbs.pump();\n  if (mode === \"menu\") { demoSim(dt);"
  },
  {
    "before": "    if (newTouch && c === me.car) { sfx.hit(relSpeed * 0.8); me.lastHitSnd = nowS(); shakeT = Math.max(shakeT, Math.min(0.35, relSpeed / 120)); }",
    "after": "    if (newTouch && c === me.car) { NPMatchExperience.hit(b.p, relSpeed); me.lastHitSnd = nowS(); if (!NPPolish.reduced()) shakeT = Math.max(shakeT, Math.min(0.2, relSpeed / 180)); }"
  },
  {
    "before": "  if (mode === \"online\" && game && !joinPending && Date.now() - hiddenAt > 2000) { me.joinedAt = Date.now(); game.presence({ j: me.joinedAt }).catch(() => {}); }",
    "after": "  if (mode === \"online\" && game && !joinPending && Date.now() - hiddenAt > 2000) { game.presence({ j: me.joinedAt }).catch(() => {}); }"
  },
  {
    "before": "  const dist = settings.dist * UU, hgt = settings.height * UU, ang = settings.angle * Math.PI / 180;",
    "after": "  const phoneFrame = NPDrive.framing();\n  const dist = phoneFrame.dist * UU, hgt = phoneFrame.height * UU, ang = settings.angle * Math.PI / 180;"
  },
  {
    "before": "  const fovNow = vFov(settings.fov);\n  _cu.copy(UP);",
    "after": "  const fovNow = phoneFrame.fov;\n  _cu.copy(UP);"
  },
  {
    "before": "  if (settings.shake && shakeT > 0) { shakeT -= dt; camera.position.x += (Math.random() - 0.5) * shakeT * 1.2; camera.position.y += (Math.random() - 0.5) * shakeT * 1.2; }",
    "after": "  if (settings.shake && shakeT > 0) { shakeT = Math.max(0, shakeT - dt); if (!phoneFrame.mobile) { camera.position.x += (Math.random() - 0.5) * shakeT * 1.2; camera.position.y += (Math.random() - 0.5) * shakeT * 1.2; } }"
  },
  {
    "before": "  let pit = thr, rear = held(\"rear\");",
    "after": "  let pit = thr, rear = held(\"rear\") || !!touch.rear;"
  },
  {
    "before": "  <div class=\"tb\" id=\"tCam\">CAM</div>",
    "after": "  <button type=\"button\" class=\"tb\" id=\"tCam\" aria-label=\"Toggle ball camera\" aria-pressed=\"false\">BALL CAM</button>\n  <button type=\"button\" class=\"tb\" id=\"tRear\" aria-label=\"Hold to look behind\">LOOK BACK</button>"
  },
  {
    "before": "(() => {\n  const stick = $(\"stick\"), knob = $(\"knob\");\n  let sid = null, cx = 0, cy = 0;\n  stick.addEventListener(\"pointerdown\", e => { sid = e.pointerId; const r = stick.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; stick.setPointerCapture(sid); mv(e); });\n  stick.addEventListener(\"pointermove\", e => { if (e.pointerId === sid) mv(e); });\n  const end = e => { if (e.pointerId !== sid) return; sid = null; touch.x = touch.y = 0; knob.style.transform = \"\"; };\n  stick.addEventListener(\"pointerup\", end); stick.addEventListener(\"pointercancel\", end);\n  function mv(e) {\n    let dx = (e.clientX - cx) / 60, dy = (e.clientY - cy) / 60; const m = Math.hypot(dx, dy); if (m > 1) { dx /= m; dy /= m; }\n    touch.x = Math.abs(dx) > 0.12 ? dx : 0; touch.y = Math.abs(dy) > 0.12 ? dy : 0;\n    knob.style.transform = `translate(${dx * 40}px,${dy * 40}px)`;\n  }\n  for (const [id, key] of [[\"tJump\", \"jump\"], [\"tBoost\", \"boost\"], [\"tDrift\", \"drift\"], [\"tRollL\", \"rollL\"], [\"tRollR\", \"rollR\"], [\"tItem\", \"item\"]]) {\n    const el = $(id);\n    el.addEventListener(\"pointerdown\", e => { touch[key] = true; el.classList.add(\"on\"); try { el.setPointerCapture(e.pointerId); } catch {} });\n    const up = () => { touch[key] = false; el.classList.remove(\"on\"); };\n    el.addEventListener(\"pointerup\", up); el.addEventListener(\"pointercancel\", up);\n  }\n  $(\"tCam\").addEventListener(\"click\", () => toggleBallCam());\n  $(\"tMenu\").addEventListener(\"click\", () => { if (inMatchView()) togglePause(); });\n})();\n",
    "after": "/* NP_TOUCH_INPUT */\n"
  },
  {
    "before": "const isTouch = matchMedia(\"(pointer: coarse)\").matches;",
    "after": "const isTouch = matchMedia(\"(any-pointer: coarse)\").matches || navigator.maxTouchPoints > 0;"
  },
  {
    "before": "<div class=\"tb\" id=\"tJump\">JUMP</div>",
    "after": "<button type=\"button\" class=\"tb\" id=\"tJump\" aria-label=\"Jump\">JUMP</button>"
  },
  {
    "before": "<div class=\"tb\" id=\"tBoost\">BOOST</div>",
    "after": "<button type=\"button\" class=\"tb\" id=\"tBoost\" aria-label=\"Boost\">BOOST</button>"
  },
  {
    "before": "<div class=\"tb\" id=\"tDrift\">SLIDE<br>ROLL</div>",
    "after": "<button type=\"button\" class=\"tb\" id=\"tDrift\" aria-label=\"Powerslide and air roll\">SLIDE<br>ROLL</button>"
  },
  {
    "before": "<div class=\"tb\" id=\"tRollL\" aria-label=\"Air roll left\">&#10226;</div>",
    "after": "<button type=\"button\" class=\"tb\" id=\"tRollL\" aria-label=\"Air roll left\">&#10226;</button>"
  },
  {
    "before": "<div class=\"tb\" id=\"tRollR\" aria-label=\"Air roll right\">&#10227;</div>",
    "after": "<button type=\"button\" class=\"tb\" id=\"tRollR\" aria-label=\"Air roll right\">&#10227;</button>"
  },
  {
    "before": "<div class=\"tb\" id=\"tItem\" hidden>ITEM</div>",
    "after": "<button type=\"button\" class=\"tb\" id=\"tItem\" aria-label=\"Use item\" hidden>ITEM</button>"
  },
  {
    "before": "<div class=\"tb\" id=\"tMenu\">II</div>",
    "after": "<button type=\"button\" class=\"tb\" id=\"tMenu\" aria-label=\"Pause menu\">II</button>"
  },
  {
    "before": "      li.append(n, nm, h(\"span\", \"v\", \"Lv \" + L.lv + \" \u00b7 \" + (c.xp | 0) + \" XP\"));",
    "after": "      li.append(n, clanLogo(c), nm, h(\"span\", \"v\", \"Lv \" + L.lv + \" \u00b7 \" + (c.xp | 0) + \" XP\"));"
  },
  {
    "before": "    li.append(v); list.append(li);",
    "after": "    if (r.clanId && lbClans[r.clanId]) li.insertBefore(clanLogo(lbClans[r.clanId]), nm);\n    li.append(v); list.append(li);"
  },
  {
    "before": "<button type=\"button\" class=\"lbt\" data-lb=\"clans\">Clans</button>",
    "after": "<button type=\"button\" class=\"lbt\" data-lb=\"level\">Levels</button><button type=\"button\" class=\"lbt\" data-lb=\"clans\">Clans</button>"
  },
  {
    "before": "if (![\"mmr\", \"wins\", \"goals\"].includes(field)) throw new Error(\"Unknown leaderboard.\");",
    "after": "if (![\"mmr\", \"wins\", \"goals\", \"level\"].includes(field)) throw new Error(\"Unknown leaderboard.\");"
  },
  {
    "before": "    } else { li.append(n, nm); v.textContent = (fin(r[k]) ? r[k] : 0) + (k === \"wins\" ? \" wins\" : \" goals\"); }",
    "after": "    } else { li.append(n, nm); v.textContent = k === \"level\" ? \"Level \" + Math.max(1, Math.min(MAXLV, r.level | 0)) : (fin(r[k]) ? r[k] : 0) + (k === \"wins\" ? \" wins\" : \" goals\"); }"
  },
  {
    "before": "    && !(r.wins > 20000 || r.goals > 100000 || r.mmr > 3000 || (r.wins > 0 && r.goals > r.wins * 60))).slice(0, 25);",
    "after": "    && (k !== \"level\" || Number.isInteger(r.level) && r.level >= 1 && r.level <= MAXLV)\n    && !(r.wins > 20000 || r.goals > 100000 || r.mmr > 3000 || (r.wins > 0 && r.goals > r.wins * 60))).slice(0, 25);"
  },
  {
    "before": "    const E = 1 / (1 + Math.pow(10, clamp(opp - team, -4000, 4000) / 400));\n    return won ? Math.max(1, Math.round(K * (1 - E))) : -Math.max(1, Math.round(K * E));\n  }\n",
    "after": "    const E = 1 / (1 + Math.pow(10, clamp(opp - team, -4000, 4000) / 400));\n    // the higher your rank, the less a win gives (full gains up to Gold, under half at Supersonic Legend); losses don't shrink\n    const climb = clamp(1 - Math.max(0, team - 500) / 2600, 0.45, 1);\n    return won ? Math.max(1, Math.round(K * (1 - E) * climb)) : -Math.max(1, Math.round(K * E));\n  }\n"
  },
  {
    "before": "  const SK = [[0, 0.40], [150, 0.45], [385, 0.55], [565, 0.65], [745, 0.75], [955, 0.85],\n    [1255, 0.95], [1650, 1.05], [1861, 1.12]];",
    "after": "  const SK = [[0, 0.46], [150, 0.53], [385, 0.64], [565, 0.75], [745, 0.85], [955, 0.95],\n    [1255, 1.04], [1650, 1.12], [1861, 1.18]];"
  },
  {
    "before": "const BOT_DF = [0.55, 0.8, 1];",
    "after": "const BOT_DF = [0.6, 0.88, 1.08];"
  },
  {
    "before": "  { name: \"ADMIN\", col: \"#ff2a2a\", admin: true, g: 2 }\n",
    "after": "  { name: \"ADMIN\", col: \"#ff2a2a\", admin: true, g: 2 },\n  { name: \"Bronze Grinder\", col: \"#d9925a\", u: \"t0\", g: 1 },\n  { name: \"Silver Striker\", col: \"#c9d2df\", u: \"t1\", g: 1 },\n  { name: \"Golden Touch\", col: \"#ffcf4a\", u: \"t2\", g: 1 },\n  { name: \"Platinum Pilot\", col: \"#5fe3d8\", u: \"t3\", g: 1 },\n  { name: \"Diamond Driver\", col: \"#5cb8ff\", u: \"t4\", g: 1 }\n"
  },
  {
    "before": "  { name: \"ADMIN\", bg: \"repeating-linear-gradient(135deg,#1a0000 0 10px,#2b0000 10px 20px),linear-gradient(90deg,#000,#5a0000)\", admin: true, glow: 1 }\n",
    "after": "  { name: \"ADMIN\", bg: \"repeating-linear-gradient(135deg,#1a0000 0 10px,#2b0000 10px 20px),linear-gradient(90deg,#000,#5a0000)\", admin: true, glow: 1 },\n  { name: \"Bronze Plate\", bg: \"linear-gradient(100deg,#2a1206,#8a4a22 40%,#e3a06a 50%,#8a4a22 60%,#2a1206)\", u: \"t0\" },\n  { name: \"Silver Shine\", bg: \"linear-gradient(100deg,#1b2029,#6d7888 40%,#eef3fa 50%,#6d7888 60%,#1b2029)\", u: \"t1\" },\n  { name: \"Gold Medal\", bg: \"radial-gradient(circle at 12% 50%,#fff3b0 0,#ffcf4a 10%,transparent 28%),linear-gradient(100deg,#3a2600,#b88a12 45%,#ffe27a 52%,#3a2600)\", u: \"t2\" },\n  { name: \"Platinum Edge\", bg: \"linear-gradient(120deg,transparent 0 46%,rgba(255,255,255,.55) 48%,transparent 52%),linear-gradient(100deg,#062a2e,#1d8f8a 45%,#9ff5ec 52%,#062a2e)\", u: \"t3\" },\n  { name: \"Diamond Cut\", bg: \"conic-gradient(from 45deg at 20% 50%,#0d2a66,#5cb8ff,#d6efff,#5cb8ff,#0d2a66) 0 0/48px 100%,linear-gradient(90deg,#071a3f,#123a8a)\", u: \"t4\" },\n  { name: \"Supersonic Legend\", bg: \"radial-gradient(circle at 30% 40%,rgba(255,255,255,.9) 0 1px,transparent 2px) 0 0/19px 13px,linear-gradient(100deg,#1a1f33,#8d98b8 40%,#ffffff 50%,#8d98b8 60%,#1a1f33)\", u: \"t7\", glow: 1 }\n"
  },
  {
    "before": "        if (r.text) who.append(h(\"div\", \"\", \"Message: \\u201c\" + r.text + \"\\u201d\"));\n",
    "after": "        if (r.text) who.append(h(\"div\", \"\", \"Message: \\u201c\" + r.text + \"\\u201d\"));\n        if (typeof npReportChat === \"function\") npReportChat(r, who);\n"
  },
  {
    "before": "  if (pnState === 1 || !onMenu || !$(\"confirm\").hidden || !$(\"updPop\").hidden || !$(\"dropPop\").hidden || !$(\"tiPop\").hidden) return;\n",
    "after": "  if (pnState === 1 || !onMenu || !$(\"confirm\").hidden || !$(\"updPop\").hidden || !$(\"dropPop\").hidden || !$(\"tiPop\").hidden || document.getElementById(\"nitropitch-terms-modal\")) return;\n"
  },
  {
    "before": "    { name: \"ADMIN\", lv: 1, tier: -1, admin: true }\n  ];\n",
    "after": "    { name: \"ADMIN\", lv: 1, tier: -1, admin: true },\n    // 31..34: Snowdrift Season (Christmas event)\n    { name: \"Ugly Sweater\", lv: 1, tier: -1, ev: 1 }, { name: \"Candy Stripe\", lv: 1, tier: -1, ev: 1 },\n    { name: \"Gift Wrap\", lv: 1, tier: -1, ev: 1 }, { name: \"Frostbite\", lv: 1, tier: -1, ev: 1 }\n  ];\n"
  },
  {
    "before": "    { name: \"ADMIN\", lv: 1, admin: true }\n  ];\n  const RIM_PRESET",
    "after": "    { name: \"ADMIN\", lv: 1, admin: true },\n    { name: \"Peppermint\", lv: 1, ev: 1 }, { name: \"Ice Studs\", lv: 1, ev: 1 }, { name: \"Wreath Rims\", lv: 1, ev: 1 }\n  ];\n  const RIM_PRESET"
  },
  {
    "before": "    { style: \"blade\", n: 6, cell: \"gold\", ring: \"black\", cap: \"gold\" }\n  ];",
    "after": "    { style: \"blade\", n: 6, cell: \"gold\", ring: \"black\", cap: \"gold\" },\n    { style: \"dish\", n: 8, cell: \"white\", lip: \"red\", cap: \"red\" },\n    { style: \"spoke\", n: 5, w0: 0.2, w1: 0.13, cell: \"xice\", cap: \"white\", tyre: \"offroad\" },\n    { style: \"mesh\", n: 10, cell: \"xgreen\", cap: \"gold\" }\n  ];"
  },
  {
    "before": "    neon0: [0x7cc4ff, 0.2, 0, 0x3a9cff], neon1:",
    "after": "    xice: [0x9fdcff, 0.15, 0.35], xgreen: [0x1d7a41, 0.5, 0.1],\n    neon0: [0x7cc4ff, 0.2, 0, 0x3a9cff], neon1:"
  },
  {
    "before": "  const FINISHES = [\"Gloss\", \"Matte\", \"Metallic\", \"Pearl\", \"Chrome\"];",
    "after": "  const FINISHES = [\"Gloss\", \"Matte\", \"Metallic\", \"Pearl\", \"Chrome\", \"Frosted\"];"
  },
  {
    "before": "    if (f === 4) return {",
    "after": "    if (f === 5) return { roughness: 0.6, metalness: 0.08, clearcoat: 0.5, clearcoatRoughness: 0.45, envMapIntensity: 0.85, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(0xdff4ff) };\n    if (f === 4) return {"
  },
  {
    "before": "      g.fillStyle = \"#ffcf3a\"; g.fillRect(0, 456, DW, 3); g.fillRect(0, 497, DW, 3);\n    }\n  ];\n",
    "after": "      g.fillStyle = \"#ffcf3a\"; g.fillRect(0, 456, DW, 3); g.fillRect(0, 497, DW, 3);\n    },\n    // 31 Ugly Sweater: knitted zigzags with green diamonds on red\n    (g) => {\n      g.fillStyle = \"#b51f30\"; g.fillRect(0, 0, DW, DH);\n      g.strokeStyle = \"#f4f6ff\"; g.lineWidth = 8; g.lineJoin = \"miter\";\n      for (const y of [70, 190, 310, 430]) { g.beginPath(); for (let x = -40, i = 0; x < DW + 40; x += 32, i++) g.lineTo(x, y + (i % 2 ? 16 : -16)); g.stroke(); }\n      for (let row = 0; row < 4; row++) for (let x = (row % 2) * 48; x < DW + 20; x += 96) {\n        const y = 130 + row * 120;\n        g.fillStyle = \"#2fbb66\"; g.beginPath(); g.moveTo(x, y - 22); g.lineTo(x + 18, y); g.lineTo(x, y + 22); g.lineTo(x - 18, y); g.closePath(); g.fill();\n        g.fillStyle = \"#f4f6ff\"; g.fillRect(x - 4, y - 4, 8, 8); g.fillRect(x + 44, y - 3, 6, 6);\n      }\n    },\n    // 32 Candy Stripe: diagonal peppermint stripes\n    (g) => {\n      g.fillStyle = \"#f4f6ff\"; g.fillRect(0, 0, DW, DH);\n      g.save(); g.translate(DW / 2, DH / 2); g.rotate(-0.6);\n      for (let x = -1400; x < 1400; x += 120) { g.fillStyle = \"#d6283a\"; g.fillRect(x, -900, 52, 1800); g.fillStyle = \"#2a8a4e\"; g.fillRect(x + 70, -900, 12, 1800); }\n      g.restore();\n    },\n    // 33 Gift Wrap: starry green paper with a gold ribbon\n    (g) => {\n      g.fillStyle = \"#1d7a41\"; g.fillRect(0, 0, DW, DH);\n      const star = (x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i & 1 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); };\n      for (let y = 30, row = 0; y < DH + 20; y += 70, row++) for (let x = (row % 2) * 45 + 20; x < DW + 20; x += 90) {\n        g.fillStyle = \"rgba(255,212,81,.85)\"; star(x, y, 13);\n        g.fillStyle = \"#f4f6ff\"; g.beginPath(); g.arc(x + 45, y + 35, 3, 0, 7); g.fill();\n      }\n      g.fillStyle = \"#ffd451\"; g.fillRect(0, 300, DW, 34); g.fillRect(DW * 0.55, 0, 34, DH);\n      g.fillStyle = \"#b8901a\"; g.fillRect(0, 300, DW, 4); g.fillRect(0, 330, DW, 4); g.fillRect(DW * 0.55, 0, 4, DH); g.fillRect(DW * 0.55 + 30, 0, 4, DH);\n    },\n    // 34 Frostbite: deep ice blue with glowing frost cracks\n    (g, e, team, rnd) => {\n      const gr = g.createLinearGradient(0, 0, DW, 0); gr.addColorStop(0, \"#0b2f5a\"); gr.addColorStop(1, \"#2a7fc4\");\n      g.fillStyle = gr; g.fillRect(0, 0, DW, DH);\n      const paths = [];\n      for (let k = 0; k < 11; k++) { let x = DW * (0.5 + rnd() * 0.5), y = 40 + rnd() * 440; const pts = [[x, y]]; for (let s = 0; s < 8; s++) { x -= 40 + rnd() * 70; y += (rnd() - 0.5) * 90; pts.push([x, y]); } paths.push(pts); }\n      const draw = (c, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = \"round\"; c.lineJoin = \"round\"; for (const pts of paths) { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); } };\n      draw(g, \"#e8f6ff\", 5); draw(e, \"#6fd0ff\", 4);\n      g.fillStyle = \"#ffffff\"; for (let k = 0; k < 60; k++) { g.beginPath(); g.arc(rnd() * DW, rnd() * DH, 1.5 + rnd() * 2, 0, 7); g.fill(); }\n      return true;\n    }\n  ];\n"
  },
  {
    "before": "        k.add(extrude(A, 0.008, 0, 1), 0xff2040, GLOW(0xff1030, 1.8, 0.2), { p: [0, 0.018, s * 0.19], r: [0, s > 0 ? 0 : PI, 0] });\n      }\n    } }\n  ];\n",
    "after": "        k.add(extrude(A, 0.008, 0, 1), 0xff2040, GLOW(0xff1030, 1.8, 0.2), { p: [0, 0.018, s * 0.19], r: [0, s > 0 ? 0 : PI, 0] });\n      }\n    } },\n    // Snowdrift Season (Christmas event)\n    { name: \"Santa Cap\", ev: 1, make(k) {\n      k.add(horn([[0, 0.02, 0], [0, 0.13, -0.01], [0, 0.21, -0.06], [0.03, 0.24, -0.13], [0.06, 0.2, -0.17]], 0.105, 0.014, 18, 16), 0xd6283a, SATIN);\n      k.add(torus(0.105, 0.03, 10, 30), 0xf4f6ff, MATTE, { p: [0, 0.024, 0], r: [PI / 2, 0, 0] });\n      k.add(sph(0.034, 12, 10), 0xf4f6ff, MATTE, { p: [0.06, 0.19, -0.18], slot: 1 });\n    }, anim(o, t) { o.slots[1].position.y = Math.sin(t * 5) * 0.006; } },\n    { name: \"Elf Hat\", ev: 1, make(k) {\n      k.add(horn([[0, 0.01, 0], [0, 0.14, 0], [0, 0.25, -0.02], [0.02, 0.32, -0.07], [0.05, 0.33, -0.12]], 0.1, 0.006, 16, 18), (x, y) => Math.floor(y / 0.06) % 2 ? 0xe23b4a : 0x2fa35a, SATIN, { fc: true });\n      k.add(cyl(0.104, 0.11, 0.035, 24, 1, true), 0xe23b4a, SATIN, { p: [0, 0.012, 0] });\n      k.add(sph(0.022, 10, 8), 0xffd451, METAL, { p: [0.05, 0.325, -0.13] });\n    } },\n    { name: \"Rooftop Pine\", ev: 1, make(k) {\n      k.add(cyl(0.025, 0.025, 0.04, 10), 0x7a4a24, MATTE, { p: [0, 0.02, 0] });\n      k.add(cyl(0.004, 0.13, 0.13, 18), 0x1f8a49, MATTE, { p: [0, 0.1, 0] });\n      k.add(cyl(0.004, 0.1, 0.11, 18), 0x26a157, MATTE, { p: [0, 0.17, 0] });\n      k.add(cyl(0.004, 0.07, 0.09, 18), 0x2fbb66, MATTE, { p: [0, 0.23, 0] });\n      k.add(extrude(starShape(0.03, 0.013), 0.01, 0.003, 1), 0xffd451, GLOW(0xffb000, 1.2, 0.3), { p: [0, 0.29, 0] });\n      for (const [a, y, r, c] of [[0.4, 0.08, 0.1, 0xe23b4a], [2.3, 0.09, 0.095, 0x2e8bff], [4.2, 0.075, 0.1, 0xffd451], [1.4, 0.16, 0.07, 0xff8a1e], [3.4, 0.15, 0.072, 0xb48cff], [5.3, 0.165, 0.065, 0xe23b4a], [0.9, 0.22, 0.045, 0x2e8bff], [3.9, 0.215, 0.047, 0xffd451]])\n        k.add(sph(0.012, 8, 6), c, GLOW(c, 0.7, 0.3), { p: [Math.sin(a) * r, y, Math.cos(a) * r] });\n    } },\n    { name: \"Snow Globe\", ev: 1, make(k) {\n      k.add(cyl(0.085, 0.1, 0.05, 24), 0x7a4a24, SATIN, { p: [0, 0.025, 0] });\n      k.add(cyl(0.07, 0.07, 0.012, 24), 0xffd451, METAL, { p: [0, 0.055, 0] });\n      k.add(sph(0.074, 20, 10, 0, TAU, PI / 2, PI / 2), 0xf4f6ff, MATTE, { p: [0, 0.135, 0] });\n      k.add(cyl(0.004, 0.03, 0.05, 10), 0x1f8a49, MATTE, { p: [0, 0.125, 0] });\n      for (const [x, y, z] of [[0.03, 0.17, 0.02], [-0.035, 0.15, -0.01], [0.01, 0.19, -0.035], [-0.02, 0.18, 0.03], [0.04, 0.13, -0.03], [-0.045, 0.165, 0.02]])\n        k.add(sph(0.006, 6, 5), 0xffffff, MATTE, { p: [x, y, z], slot: 1 });\n      k.add(sph(0.08, 24, 18), 0xbfe8ff, { r: 0.05, t: 0.22 }, { p: [0, 0.135, 0] });\n    }, anim(o, t, dt) { o.slots[1].rotation.y += dt * 0.8; } },\n    { name: \"Gingerbread Pal\", ev: 1, make(k) {\n      const G = 0xb8672e, M = { r: 0.7 };\n      k.add(cyl(0.04, 0.05, 0.1, 14), G, M, { p: [0, 0.09, 0], s: [1, 1, 0.45] });\n      k.add(sph(0.045, 16, 12), G, M, { p: [0, 0.18, 0], s: [1, 1, 0.5] });\n      for (const s of [-1, 1]) {\n        k.add(cyl(0.017, 0.017, 0.07, 8), G, M, { p: [s * 0.065, 0.125, 0], r: [0, 0, s * 1.1] });\n        k.add(cyl(0.02, 0.02, 0.07, 8), G, M, { p: [s * 0.028, 0.03, 0], r: [0, 0, s * 0.25] });\n        k.add(sph(0.007, 6, 5), 0x2a160a, GLOSS, { p: [s * 0.016, 0.19, 0.022] });\n      }\n      for (const [y, c] of [[0.12, 0xe23b4a], [0.085, 0x2fbb66]]) k.add(sph(0.009, 8, 6), c, GLOSS, { p: [0, y, 0.024] });\n      k.add(torus(0.016, 0.003, 5, 12, PI), 0xf4f6ff, MATTE, { p: [0, 0.172, 0.022], r: [0, 0, PI] });\n    } }\n  ];\n"
  },
  {
    "before": "      k.add(extrude(starShape(0.034, 0.015), 0.01, 0.004, 1), 0xffcf3f, { r: 0.25, m: 1, e: 0xffa000, ei: 0.55 }, { p: [0, 0.03, 0], slot: 0 });\n    } }\n  ];\n",
    "after": "      k.add(extrude(starShape(0.034, 0.015), 0.01, 0.004, 1), 0xffcf3f, { r: 0.25, m: 1, e: 0xffa000, ei: 0.55 }, { p: [0, 0.03, 0], slot: 0 });\n    } },\n    // Snowdrift Season (Christmas event)\n    { name: \"Candy Cane\", ev: 1, make(k) {\n      k.add(horn([[0, 0, 0], [0, 0.09, 0], [0, 0.13, 0.015], [0, 0.145, 0.045], [0, 0.13, 0.07], [0, 0.11, 0.075]], 0.012, 0.012, 10, 24), (x, y, z) => Math.floor((y + z) / 0.022) % 2 ? 0xd6283a : 0xf4f6ff, GLOSS, { fc: true });\n    } },\n    { name: \"Frostflake\", ev: 1, make(k) {\n      const C = 0xbfe8ff, M = GLOW(0x6fd0ff, 0.9, 0.2), y = 0.075;\n      for (let i = 0; i < 3; i++) k.add(box(0.008, 0.13, 0.008), C, M, { p: [0, y, 0], r: [0, 0, i * PI / 3], slot: 1 });\n      for (let i = 0; i < 6; i++) { const a = i * PI / 3; for (const s of [-1, 1]) k.add(box(0.005, 0.03, 0.005), C, M, { p: [-Math.sin(a) * 0.042, y + Math.cos(a) * 0.042, 0], r: [0, 0, a + s * 0.7], slot: 1 }); }\n      k.add(sph(0.012, 10, 8), 0xffffff, M, { p: [0, y, 0], slot: 1 });\n    }, anim(o, t) { o.slots[1].rotation.y = t * 0.8; } },\n    { name: \"Bauble\", ev: 1, make(k) {\n      k.add(sph(0.055, 22, 16), 0xd6283a, GLOSS, { p: [0, 0.07, 0] });\n      k.add(torus(0.055, 0.007, 6, 30), 0xffd451, METAL, { p: [0, 0.07, 0], r: [PI / 2, 0, 0] });\n      k.add(cyl(0.015, 0.015, 0.016, 12), 0xffd451, METAL, { p: [0, 0.128, 0] });\n    } },\n    { name: \"Holly Sprig\", ev: 1, make(k) {\n      for (const s of [-1, 1]) k.add(sph(0.05, 12, 8), 0x1f8a49, { r: 0.45 }, { p: [s * 0.045, 0.05, 0], r: [0, 0, s * 0.5], s: [1, 0.42, 0.12] });\n      for (const [x, y] of [[-0.012, 0.035], [0.012, 0.035], [0, 0.055]]) k.add(sph(0.014, 10, 8), 0xd6283a, GLOSS, { p: [x, y, 0.01] });\n    } }\n  ];\n"
  },
  {
    "before": "{ name: \"Aurora\", lv: 1, c: 0x4dffb0, fx: \"aurora\" }\n];",
    "after": "{ name: \"Aurora\", lv: 1, c: 0x4dffb0, fx: \"aurora\" },\n  // Snowdrift Season (Christmas event)\n  { name: \"Snowfall\", lv: 1, c: 0xeaf8ff, fx: \"snow\", ev: 1 }, { name: \"Sleigh Bells\", lv: 1, c: 0xffd451, fx: \"bells\", ev: 1 }, { name: \"Peppermint Twist\", lv: 1, c: 0xd6283a, fx: \"candy\", ev: 1 }\n];"
  },
  {
    "before": "{ name: \"Neon Wave\", lv: 1, fx: \"neon\" }];",
    "after": "{ name: \"Neon Wave\", lv: 1, fx: \"neon\" },\n  { name: \"Present Pop\", lv: 1, fx: \"gift\", ev: 1 }, { name: \"Blizzard\", lv: 1, fx: \"blizzard\", ev: 1 }, { name: \"Northern Lights\", lv: 1, fx: \"northern\", ev: 1 }];"
  },
  {
    "before": "{ name: \"Chrome\", pass: 40 }];",
    "after": "{ name: \"Chrome\", pass: 40 }, { name: \"Frosted\", ev: 1 }];"
  },
  {
    "before": "mode: 2, spin: 1 })]\n  };\n  const PIXCOL = ",
    "after": "mode: 2, spin: 1 })],\n    snow: [pr({ shape: S.FLAKE, life: 1.6, size: [0.55, 0.3], drag: 2.2, grav: 1.2, c0: 0xffffff, c1: 0xbfe8ff, spin: 1.5, mode: 3, wob: 4, sizeVar: 0.5 }),\n      pr({ shape: S.GLOW, life: 0.4, size: [0.6, 0.2], drag: 3, c0: 0xeaf8ff, c1: 0x9fdcff, alpha: 0.5 })],\n    bells: [pr({ shape: S.SPARK, life: 0.9, size: [0.6, 0.12], drag: 2.2, grav: 1.2, c0: 0xfff3b0, c1: 0xffd451, spin: 2, mode: 2 }),\n      pr({ shape: S.STAR, life: 1.0, size: [0.5, 0.2], drag: 2, grav: 2, c0: 0xffd451, spin: 2, mode: 3 })],\n    candy: [pr({ shape: S.GLOW, life: 0.9, size: [0.6, 0.2], drag: 1.4, c0: 0xffffff, alpha: 0.95 }),\n      pr({ shape: S.GLOW, life: 0.9, size: [0.6, 0.2], drag: 1.4, c0: 0xff2a3a, alpha: 0.95 })],\n  };\n  const PIXCOL = "
  },
  {
    "before": "    const J = (s) => (Math.random() - 0.5) * s;\n    if (st === \"sparkle\") {",
    "after": "    const J = (s) => (Math.random() - 0.5) * s;\n    if (st === \"snow\") {\n      for (let i = n(45); i--;) sp(P[0], x + J(0.6), y + J(0.5), z + J(0.6), bx * 5 + J(3), by * 5 + J(2) + 0.5, bz * 5 + J(3));\n      for (let i = n(30); i--;) sp(P[1], x + J(0.3), y + J(0.3), z + J(0.3), bx * 7, by * 7, bz * 7);\n      return true;\n    }\n    if (st === \"bells\") {\n      for (let i = n(60); i--;) sp(P[0], x + J(0.5), y + J(0.4), z + J(0.5), bx * 6 + J(3), by * 6 + J(3) + 1, bz * 6 + J(3));\n      for (let i = n(10); i--;) sp(P[1], x + J(0.4), y + J(0.4), z + J(0.4), bx * 5 + J(2), by * 5 + J(2) + 1, bz * 5 + J(2));\n      return true;\n    }\n    if (st === \"candy\") {\n      perp(bx, by, bz);\n      const a = now * 14;\n      for (let s = 0; s < 2; s++) { const c = Math.cos(a + s * Math.PI) * 0.35, d = Math.sin(a + s * Math.PI) * 0.35; for (let i = n(55); i--;) sp(P[s], x + _e1.x * c + _e2.x * d, y + _e1.y * c + _e2.y * d, z + _e1.z * c + _e2.z * d, bx * 6, by * 6, bz * 6); }\n      return true;\n    }\n    if (st === \"sparkle\") {"
  },
  {
    "before": "      later(1.1, () => sphereBurst(PG.spark, C, 160 * L, 12, 32, cols, 1, 1));\n    }\n  };\n  const BOOM_KEYS = ",
    "after": "      later(1.1, () => sphereBurst(PG.spark, C, 160 * L, 12, 32, cols, 1, 1));\n    },\n    // Snowdrift Season: a present bursts open\n    gift(P, col, L) {\n      const C = P.clone(); C.y = Math.max(C.y, 3);\n      const cols = [0xd6283a, 0x2fbb66, 0xffd451, 0xffffff];\n      flash(C, 0xffd451, 14, 0.35);\n      sphereBurst(PG.conf, C, 260 * L, 14, 30, cols, 1, 1, 6);\n      sphereBurst(PG.star, C, 60 * L, 10, 22, [0xffd451, 0xffffff], 1, 1, 4);\n      for (let i = 0; i < 3; i++) later(i * 0.18, () => ring(C, cols[i], 22 + i * 8));\n      try { sfx.pop(0); } catch (e) {}\n    },\n    // Snowdrift Season: ice shards and a whirl of snow\n    blizzard(P, col, L) {\n      BOOMFX.ice(P, col, L);\n      const C = P.clone(); C.y = Math.max(C.y, 3);\n      for (let w = 0; w < 4; w++) later(w * 0.2, () => {\n        for (let k = 0; k < 90 * L; k++) { const a = Math.random() * 6.283, r = R(1, 5), s = R(14, 26); sp(PG.flake, C.x + Math.cos(a) * r, C.y + R(-2, 4), C.z + Math.sin(a) * r, -Math.sin(a) * s + Math.cos(a) * 6, R(2, 10), Math.cos(a) * s + Math.sin(a) * 6, -1); }\n      });\n      sphereBurst(PG.glow, C, 80 * L, 10, 24, [0xffffff, 0x9fdcff], 1, 0.7);\n    },\n    // Snowdrift Season: curtains of green and purple light rise from the goal\n    northern(P, col, L) {\n      const C = P.clone(); C.y = Math.max(C.y, 2);\n      flash(C, 0x4dffb0, 16, 0.6);\n      for (let w = 0; w < 6; w++) later(w * 0.15, () => {\n        const c = w % 2 ? 0xb48cff : 0x4dffb0;\n        for (let k = 0; k < 70 * L; k++) { const x = C.x + R(-14, 14); sp(PG.glow, x, C.y + R(0, 2), C.z + R(-2, 2) + Math.sin(x * 0.4 + w) * 2, R(-1, 1), R(10, 22), R(-1, 1), c, R(1.2, 2.2), 1.4); }\n      });\n      later(0.9, () => sphereBurst(PG.spark, C, 140 * L, 10, 26, [0x4dffb0, 0xb48cff, 0xffffff], 1, 1));\n    }\n  };\n  const BOOM_KEYS = "
  },
  {
    "before": "  { name: \"Diamond Driver\", col: \"#5cb8ff\", u: \"t4\", g: 1 }",
    "after": "  { name: \"Diamond Driver\", col: \"#5cb8ff\", u: \"t4\", g: 1 },\n  { name: \"Snow Driver\", col: \"#bfe8ff\", ev: 1 }, { name: \"Elf on the Pitch\", col: \"#5fd38a\", ev: 1 }, { name: \"North Pole Pro\", col: \"#ff7b7b\", ev: 1 }, { name: \"Holiday Hero\", col: \"#ffd451\", ev: 1, g: 1 }"
  },
  {
    "before": "u: \"t7\", glow: 1 }",
    "after": "u: \"t7\", glow: 1 },\n  { name: \"Snowy Night\", bg: \"radial-gradient(circle,#ffffff 0 1.5px,transparent 2.5px) 0 0/26px 22px,radial-gradient(circle,#9fd0ff 0 1px,transparent 2px) 9px 7px/17px 15px,#0e1d44\", ev: 1 },\n  { name: \"Candy Cane\", bg: \"repeating-linear-gradient(120deg,#b51f30 0 18px,#f4f6ff 18px 30px,#2a8a4e 30px 36px,#f4f6ff 36px 48px)\", ev: 1 },\n  { name: \"Fireside\", bg: \"radial-gradient(ellipse at 85% 120%,#ff8a1e 0,#c43a0e 30%,transparent 60%),radial-gradient(circle,#ffcf6a 0 1px,transparent 2px) 0 0/23px 19px,#2a0c06\", ev: 1 }"
  },
  {
    "before": "  if (owns(kind, i)) return \"\";                         // the developer gave it to you\n",
    "after": "  if (owns(kind, i)) return \"\";                         // the developer gave it to you\n  if (it.ev) return snowLock(kind, it);\n"
  },
  {
    "before": "  return { TOPPERS: TOPPERS.map(d => (d.admin ? { name: d.name, admin: true } : { name: d.name })), ANTENNAS: ANTENNAS.map(d => (d.admin ? { name: d.name, admin: true } : { name: d.name })),",
    "after": "  return { TOPPERS: TOPPERS.map(d => (d.admin ? { name: d.name, admin: true } : d.ev ? { name: d.name, ev: 1 } : { name: d.name })), ANTENNAS: ANTENNAS.map(d => (d.admin ? { name: d.name, admin: true } : d.ev ? { name: d.name, ev: 1 } : { name: d.name })),"
  },
  {
    "before": "  if (typeof s.name === \"string\") o.name = cleanName(s.name).slice(0, 14);\n",
    "after": "  if (typeof s.name === \"string\") o.name = cleanName(s.name).slice(0, 14);\n  if (s.ev && typeof s.ev === \"object\") o.ev = { hd: int(s.ev.hd | 0, 0, 1e6), got: int(s.ev.got | 0, 0, 1e6), adv: (s.ev.adv | 0) & 0x1ffffff };\n"
  },
  {
    "before": "      hs: [ball.hsT >= 0 ? ball.hsT : -1, r2(ball.hsS || 0)],",
    "after": "      hs: [ball.hsT >= 0 ? ball.hsT : -1, r2(ball.hsS || 0)],\n      // each player's last hit the host has applied: their game keeps its own hit until the host's ball includes it\n      ha: Object.fromEntries([...hitSeen].slice(0, 8)),"
  },
  {
    "before": "function applyHostState(g) {",
    "after": "// your last hit as the host has applied it (null: the host runs an older build that does not say)\nlet npHitAck = null;\n// take the host's ball again once it includes your latest hit. A fixed wait (0.4 s) was too short on slower\n// connections: the host's older ball came back and the ball snapped backwards or went the wrong way after a hit.\nfunction npBallSettled() {\n  const since = nowS() - me.lastHit;\n  if (since > 1.5) return true;                       // a lost or refused hit never leaves the ball out of sync\n  if (npHitAck === null) return since > 0.4;\n  return npHitAck >= me.hitN && since > 0.05;\n}\nfunction applyHostState(g) {\n  npHitAck = g.ha && typeof g.ha === \"object\" && !Array.isArray(g.ha) ? (fin(g.ha[myPeerId()]) ? g.ha[myPeerId()] : -1) : null;"
  },
  {
    "before": "    else if (nowS() - me.lastHit > 0.4) {",
    "after": "    else if (npBallSettled()) {"
  },

  {
    "before": "  roomApi = room; onlineOk = true;\n",
    "after": "  roomApi = room; onlineOk = true;\n  // the lobby's recent chat (kept by the server), so the chat isn't empty when you arrive\n  if (typeof room.on === \"function\") room.on(\"chat-history\", m => lchatHistory(m && m.msgs));\n"
  },
  {
    "before": "// take in everyone's published messages (runs on every lobby change, in menus and in matches)\n",
    "after": "// recent lobby chat the server kept (the last 40 messages, up to 2 hours old): players only publish their latest few\n// messages while online, so without this the chat was empty until you had sat in the lobby (or a match) for a while\nfunction lchatHistory(list) {\n  if (!Array.isArray(list)) return;\n  const mine = myPeerId(), uid = myUid(), now = Date.now();\n  let added = 0;\n  for (const m of list.slice(-LCHAT_KEEP)) {\n    if (!m || typeof m.k !== \"string\" || typeof m.tx !== \"string\" || !fin(m.at) || !fin(m.ts)) continue;\n    const k = m.k.slice(0, 80);\n    if (lchat.keys.has(k) || k.split(\":\")[0] === mine) continue;\n    lchat.keys.add(k);\n    const tx = lchatText(m.tx), nm = cleanName(m.nm).slice(0, 14);\n    if (!tx || lchat.msgs.some(x => x.ts === m.ts && x.nm === nm && x.tx === tx)) continue;\n    const ui = typeof m.ui === \"string\" && UID_RE.test(m.ui) ? m.ui : \"\", pcl = presClan({ cl: m.cl });\n    lchatAdd({ k, ui, ct: pcl ? pcl.tag : \"\", cc: pcl ? pcl.color : \"\", nm, lv: clamp(m.lv | 0, 1, MAXLV), rb: fin(m.rb) ? int(m.rb, -1, Ranked.RANKS.length - 1) : -1, tx, ts: m.ts, at: Math.min(m.at, now), me: !!(uid && ui === uid) });\n    added++;\n  }\n  if (added) { lchat.key = \"\"; lchatRender(); }\n}\n// take in everyone's published messages (runs on every lobby change, in menus and in matches)\n"
  },
  {
    "before": "  else $(\"acctText\").textContent = \"Playing as a guest. Make an account to keep your level, name and settings on any device.\";",
    "after": "  else $(\"acctText\").textContent = \"Playing as a guest: your progress is only saved in this browser. Make an account (or log in) to save your level, items and ranks on any device.\";"
  },
  {
    "before": "Your current level, name and settings move into the new account. There's no email, so remember your password.\"",
    "after": "Your settings come with you. Levels, items and ranks earned as a guest can't be moved into a new account: it starts at Level 1. There's no email, so remember your password.\""
  },
  {
    "before": "$(\"acForm\").onsubmit = async e => {",
    "after": "// a guest with progress is told once, before signing up, that a new account starts at Level 1 (the server checks every\n// level and item, so a browser's guest save can't be copied in). Players thought their account hadn't saved.\nlet acctWarned = 0;\n$(\"acForm\").onsubmit = async e => {"
  },
  {
    "before": "  $(\"acGo\").disabled = true; setAcctMsg(su ? \"Creating your account…\" : \"Logging in…\");",
    "after": "  if (su && window.NPProgressAPI && !A.user() && myLevel() > 1 && acctWarned !== myLevel()) {\n    acctWarned = myLevel();\n    setAcctMsg(\"Heads up: your guest progress (Level \" + myLevel() + \") can't be moved into a new account, which starts at Level 1. Press Create account again to go ahead, or Log in if you already have an account.\", true);\n    return;\n  }\n  $(\"acGo\").disabled = true; setAcctMsg(su ? \"Creating your account…\" : \"Logging in…\");"
  },
  {
    "before": "const BOT_DF = [0.6, 0.88, 1.08];",
    "after": "// (Legend: the top of the scale, above Supersonic Legend's floor: no aim noise, aerials up to the ceiling)\nconst BOT_DF = [0.6, 0.88, 1.08, 1.22];\n// matchmade bots (casual, and ranked when not enough players are online) play at your MMR, but never below what your\n// level says: experienced players with a new or low MMR were getting Bronze bots. Level 10 plays Silver bots, rising to\n// about Diamond from level 70.\nconst npLevelBotFloor = lv => lv < 10 ? 0 : 0.64 + 0.33 * clamp((lv - 10) / 60, 0, 1);\nfunction npBotSkill(bm) { return Math.max(Ranked.botSkill(bm), npLevelBotFloor(myLevel())); }"
  },
  {
    "before": "exh.df = clamp(e.df | 0, 0, 2)",
    "after": "exh.df = clamp(e.df | 0, 0, 3)"
  },
  {
    "before": "match.df = clamp(g.df | 0, 0, 2);",
    "after": "match.df = clamp(g.df | 0, 0, 3);"
  },
  {
    "before": "priv.bots = clamp(v.bots | 0, 0, 3)",
    "after": "priv.bots = clamp(v.bots | 0, 0, 4)"
  },
  {
    "before": "segInto($(\"pvBots\"), [\"None\", \"Rookie\", \"Pro\", \"All-Star\"]",
    "after": "segInto($(\"pvBots\"), [\"None\", \"Rookie\", \"Pro\", \"All-Star\", \"Legend\"]"
  },
  {
    "before": "segInto($(\"exDiff\"), [\"Rookie\", \"Pro\", \"All-Star\"]",
    "after": "segInto($(\"exDiff\"), [\"Rookie\", \"Pro\", \"All-Star\", \"Legend\"]"
  },
  {
    "before": "match.bf ? [\"Rookie\", \"Pro\", \"All-Star\"][match.df] + \" bots\"",
    "after": "match.bf ? [\"Rookie\", \"Pro\", \"All-Star\", \"Legend\"][match.df] + \" bots\""
  },
  {
    "before": "h(\"small\", \"\", [\"Rookie\", \"Pro\", \"All-Star\"][match.df] + \" · ",
    "after": "h(\"small\", \"\", [\"Rookie\", \"Pro\", \"All-Star\", \"Legend\"][match.df] + \" · "
  },
  {
    "before": "bs: Ranked.botSkill(bm), team: Math.random() < 0.5 ? 0 : 1, expect: 1 };",
    "after": "bs: npBotSkill(bm), team: Math.random() < 0.5 ? 0 : 1, expect: 1 };"
  },
  {
    "before": "bm, bs: Ranked.botSkill(bm), team: best.team",
    "after": "bm, bs: npBotSkill(bm), team: best.team"
  },
  {
    "before": "dist: 280, height: 100, angle: -3, stiff: 0.5,",
    "after": "dist: 280, height: 100, angle: -3, stiff: 0.5, swivel: 5, trans: 1,"
  },
  {
    "before": "<input type=\"range\" id=\"sStiff\" min=\"0\" max=\"1\" step=\"0.05\"></label>",
    "after": "<input type=\"range\" id=\"sStiff\" min=\"0\" max=\"1\" step=\"0.05\"></label>\n            <label class=\"f\" for=\"sSwivel\" title=\"Controller: the right stick looks around your car\">Swivel speed <span class=\"val\" id=\"sSwivelV\"></span><input type=\"range\" id=\"sSwivel\" min=\"1\" max=\"10\" step=\"0.5\"></label>\n            <label class=\"f\" for=\"sTrans\" title=\"How quickly the camera swings round when you switch ball cam on or off\">Transition speed <span class=\"val\" id=\"sTransV\"></span><input type=\"range\" id=\"sTrans\" min=\"0.5\" max=\"2\" step=\"0.1\"></label>"
  },
  {
    "before": "[\"sStiff\", \"stiff\", v => v.toFixed(2)],",
    "after": "[\"sStiff\", \"stiff\", v => v.toFixed(2)], [\"sSwivel\", \"swivel\", v => v.toFixed(1)], [\"sTrans\", \"trans\", v => v.toFixed(1)],"
  },
  {
    "before": "  camBlend = Math.max(0, camBlend - dt * 2);",
    "after": "  camBlend = Math.max(0, camBlend - dt * 2 * npCamTrans());"
  },
  {
    "before": "/* NP_DRIVING_UPDATES */\n",
    "after": "/* NP_DRIVING_UPDATES */\n/* NP_GRAPHICS */\n"
  },
  {
    "before": "  if (fin(s.paint)) o.paint = okPaint(s.paint);",
    "after": "  if (fin(s.paint)) o.paint = okPaint(s.paint);\n  if (fin(s.paint2)) o.paint2 = okPaint(s.paint2);"
  },
  {
    "before": "me.paint = okPaint(profile.paint); me.finish = okFinish(profile.finish);",
    "after": "me.paint = okPaint(profile.paint); me.paint2 = okPaint(profile.paint2); me.finish = okFinish(profile.finish);"
  },
  {
    "before": "look ? okAnt(look.antenna) : 0]; }",
    "after": "look ? okAnt(look.antenna) : 0, look ? okPaint(look.paint2) : -1]; }"
  },
  {
    "before": "r.paint = okPaint(pr.c[17]);",
    "after": "r.paint = okPaint(pr.c[17]); r.paint2 = okPaint(pr.c[21]);"
  },
  {
    "before": "paint: r.paint",
    "after": "paint: r.paint, paint2: r.paint2"
  },
  {
    "before": "v.paint !== okPaint(c.paint) ||",
    "after": "v.paint !== okPaint(c.paint) || v.paint2 !== okPaint(c.paint2) ||"
  },
  {
    "before": "{ decal: c.decal | 0, wheel: c.wheel | 0, paint: c.paint, finish: c.finish,",
    "after": "{ decal: c.decal | 0, wheel: c.wheel | 0, paint: c.paint, paint2: c.paint2, finish: c.finish,"
  },
  {
    "before": "paint: okPaint(lk.paint), finish: okFinish(lk.finish),",
    "after": "paint: okPaint(lk.paint), paint2: okPaint(lk.paint2), finish: okFinish(lk.finish),"
  },
  {
    "before": "  toneCar(m.g);\n  let att = null;",
    "after": "  toneCar(m.g);\n  // secondary colour: repaint the trim (not on painted cars, whose trim is their paint, or on the character designs)\n  { const p2 = okPaint(lk.paint2), c = CARS[bodyI]; if (p2 >= 0 && typeof NPPaints !== \"undefined\" && NPPaints.trim && !(c && (c.painted || c.tung || c.turtle || c.cat))) NPPaints.trim(m.g, p2); }\n  let att = null;"
  },
  {
    "before": "paint: me.paint, finish: me.finish, topper: me.topper, antenna: me.antenna, ti: myTi()",
    "after": "paint: me.paint, paint2: me.paint2, finish: me.finish, topper: me.topper, antenna: me.antenna, ti: myTi()"
  },
  {
    "before": "paint: p.paint, finish: p.finish, topper: p.topper, antenna: p.antenna, ti: p.ti",
    "after": "paint: p.paint, paint2: p.paint2, finish: p.finish, topper: p.topper, antenna: p.antenna, ti: p.ti"
  },
  {
    "before": "paint: Array.isArray(pr.pa) ? okPaint(pr.pa[0]) : -1,",
    "after": "paint: Array.isArray(pr.pa) ? okPaint(pr.pa[0]) : -1, paint2: Array.isArray(pr.pa) ? okPaint(pr.pa[2]) : -1,"
  },
  {
    "before": "pa: [me.paint, me.finish]",
    "after": "pa: [me.paint, me.finish, me.paint2]"
  },
  {
    "before": "okPaint(e.paint), okFinish(e.finish), okTop(e.topper), okAnt(e.antenna)].join(\",\");",
    "after": "okPaint(e.paint), okPaint(e.paint2), okFinish(e.finish), okTop(e.topper), okAnt(e.antenna)].join(\",\");"
  },
  {
    "before": "s.car = buildCarMesh(e.team, e.body, e.trail, null, { decal: e.decal, wheel: e.wheel, paint: e.paint, finish: e.finish,",
    "after": "s.car = buildCarMesh(e.team, e.body, e.trail, null, { decal: e.decal, wheel: e.wheel, paint: e.paint, paint2: e.paint2, finish: e.finish,"
  },
  {
    "before": "  gPrev.paint = okPaint(profile.paint); gPrev.finish = okFinish(profile.finish);",
    "after": "  gPrev.paint = okPaint(profile.paint); gPrev.paint2 = okPaint(profile.paint2); gPrev.finish = okFinish(profile.finish);"
  },
  {
    "before": "wheel: gPrev.wheel, paint: gPrev.paint, finish: gPrev.finish,",
    "after": "wheel: gPrev.wheel, paint: gPrev.paint, paint2: gPrev.paint2, finish: gPrev.finish,"
  },
  {
    "before": "async function renderAdmin() {",
    "after": "// every account that has ever signed in: the progress server's accounts, plus old leaderboard rows it doesn't have\nasync function npAllPlayers(A) {\n  let board = []; try { board = await A.admin.board(); } catch {}\n  let server = []; try { server = (await window.NPProgressAPI.call(\"admin-players\")).players || []; } catch (e) { if (!board.length) throw e; }\n  const byUid = new Map(board.map(r => [r.uid, r]));\n  const out = server.map(([uid, name, level, wins, goals, mmr, games, seen, created, username]) => {\n    const b = byUid.get(uid); byUid.delete(uid);\n    return { uid, name: name || (b && b.name) || username, level, wins, goals, mmr, games, seen, created, updatedAt: seen ? { toDate: () => new Date(seen) } : b && b.updatedAt };\n  });\n  return out.concat([...byUid.values()]);\n}\nasync function renderAdmin() {"
  },
  {
    "before": "      const rows = (await A.admin.board()).sort((a, b) => (b.wins || 0) - (a.wins || 0));",
    "after": "      const rows = (await npAllPlayers(A)).sort((a, b) => (b.seen || 0) - (a.seen || 0) || (b.wins || 0) - (a.wins || 0));"
  },
  {
    "before": "<th>MMR</th><th>Updated</th><th></th></tr>\";",
    "after": "<th>MMR</th><th>Last played</th><th></th></tr>\";"
  },
  {
    "before": "x.append(adBtn(\"Give XP\", () => { gtr.hidden = !gtr.hidden; }, true), \" \",",
    "after": "x.append(adBtn(\"Profile\", () => statsForUid(r.uid, r.name)), \" \", adBtn(\"Give XP\", () => { gtr.hidden = !gtr.hidden; }, true), \" \","
  },
  {
    "before": "adMsg(rows.length + \" players on the leaderboard. Red rows look fake.\");",
    "after": "adMsg(rows.length + \" players: everyone who has signed in, most recently played first. Red rows look fake.\");"
  },
  {
    "before": "adBtn(\"Delete\", async () => { if (!confirm(\"Delete [\" + c.tag + \"] \" + c.name + \" and remove all its members?\")) return; await A.clans.admin.remove(c); toast(\"Clan deleted\"); renderAdmin(); })",
    "after": "adBtn(\"Delete clan\", async () => { if (!confirm(\"Delete [\" + c.tag + \"] \" + c.name + \" and remove all its members?\")) return; try { adMsg(\"Deleting…\"); await A.clans.admin.remove(c); toast(\"Clan deleted\"); renderAdmin(); } catch (e) { adMsg(\"Couldn't delete the clan: \" + ((e && e.message) || \"unknown error\")); } })"
  },
  {
    "before": "if (code && code.code && code.code.length === 5 && (await",
    "after": "if (code && code.code && code.code.length >= 5 && (await"
  },
  {
    "before": "<div id=\"stage\"></div>",
    "after": "<div id=\"npBoot\" aria-hidden=\"true\"><div class=\"nb-mid\"><img src=\"/nitro-pitch-icon.png\" alt=\"\" width=\"96\" height=\"96\"><b>NITRO <i>PITCH</i></b><div class=\"nb-bar\"><span></span></div><small>Loading the game…</small></div><div class=\"nb-tip\"><em>TIP</em><span id=\"npBootTip\"></span></div></div><style>#npBoot{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:radial-gradient(ellipse at 50% 40%,#123a6b 0%,#060b18 70%);color:#fff;font-family:system-ui,sans-serif;transition:opacity .4s}#npBoot.out{opacity:0;pointer-events:none}#npBoot .nb-mid{display:grid;justify-items:center;gap:14px}#npBoot img{border-radius:20px;box-shadow:0 10px 30px rgba(0,0,0,.5)}#npBoot b{font:italic 900 40px/1 system-ui,sans-serif;letter-spacing:1px}#npBoot b i{color:#4fc3ff}#npBoot small{font-weight:700;font-size:12px;letter-spacing:3px;text-transform:uppercase;color:rgba(255,255,255,.6)}#npBoot .nb-bar{position:relative;width:min(380px,78vw);height:10px;border-radius:99px;background:rgba(0,0,0,.45);overflow:hidden;border:1px solid rgba(255,255,255,.15)}#npBoot .nb-bar span{position:absolute;inset:0;width:40%;border-radius:99px;background:linear-gradient(90deg,#1e7bff,#4fc3ff,#e8f8ff);animation:nbSlide 1.1s ease-in-out infinite}@keyframes nbSlide{0%{left:-40%}100%{left:100%}}#npBoot .nb-tip{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);display:flex;gap:10px;align-items:center;width:max-content;max-width:min(560px,90vw);padding:10px 16px;border-radius:12px;background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.15);font-weight:600;font-size:14px}#npBoot .nb-tip em{flex:none;padding:2px 8px;border-radius:6px;background:#4fc3ff;color:#06101f;font-style:italic;font-weight:900}</style><script>(function(){var t=[\"Brush your teeth for two whole minutes. Your car doesn't have teeth, but you do.\", \"Drink some water. Even rocket cars need a pit stop.\", \"Aim for the bottom half of the ball to pop it up into the air.\", \"Boost pads on the field refill your boost. Grab them on the way back.\", \"Stretch your fingers! Aerials are hard work.\", \"Missed an open net? Blame the ball. It moved.\", \"Say “nice shot” in chat. It costs nothing and feels great.\", \"Rotate back on defence. Two players chasing one ball is a party, not a plan.\", \"Take a break now and then. The pitch will still be here.\", \"One account works in all of Jaden's Games. Open the Links button to try the others and get a free gift.\"],e=document.getElementById(\"npBootTip\"),i=Math.floor(Math.random()*t.length);function s(){if(e)e.textContent=t[i++%t.length];}s();var iv=setInterval(s,3500);document.addEventListener(\"DOMContentLoaded\",function(){setTimeout(function(){clearInterval(iv);var b=document.getElementById(\"npBoot\");if(b){b.classList.add(\"out\");setTimeout(function(){b.remove();},450);}},300);});})();</script>\n<div id=\"stage\"></div>"
  },
];

const matchPatches = [
  // Ball contacts, kickoff resets and snapshot prediction use the same arena rules.
  {
    before: `const _hs = new V3();
function stepBall(b, dt) {`,
    after: ballPhysics + '\nconst _hs = new V3();\nfunction stepBall(b, dt) {'
  },
  {
    before: '  b.v.addScaledVector(_bvp, -(1 + BALL_E));',
    after: `  // Kill tiny gravity-induced hops on resting and rolling contacts.
  const bounce = BALL_E * clamp((-vn - 0.45) / 0.65, 0, 1);
  b.v.addScaledVector(_bvp, -(1 + bounce));`
  },
  {
    before: `  b.p.addScaledVector(b.v, dt);
  arenaBall(b, BR);`,
    after: '  advanceBall(b, dt);'
  },
  {
    before: `      b.v.addScaledVector(_pn, -(1 + (flat ? PUCK_FLOOR_E : PUCK_WALL_E)) * vn);`,
    after: `      const bounce = flat && -vn < 0.45 ? 0 : flat ? PUCK_FLOOR_E : PUCK_WALL_E;
      b.v.addScaledVector(_pn, -(1 + bounce) * vn);`
  },
  {
    before: `  const relSpeed = Math.min(_t.copy(b.v).sub(c.v).length(), U(4600));`,
    after: `  // Grazing along a door should not deliver a full-speed shot. Direct hits
  // retain their power and a rotating nose still contributes to the impulse.
  const relSpeed = Math.min(_t.subVectors(b.v, c.v).length(), -rv * 1.25, U(4600));`
  },
  {
    before: `  c.touchT = nowS();
  if (fresh) {
    c.hitCD = STEP * 1.5;`,
    after: `  c.touchT = nowS();
  c.hitCD = 4 * STEP;   // one extra strike per contact, including a sustained dribble
  if (fresh) {`
  },
  {
    before: `  c.jg = 0; c.jx.set(0, 0, 0); c.restT = 0; c.restAge = 0; c.recT = 0;`,
    after: `  c.hitCD = 0; c.touchT = -9; c.steerAngle = 0;
  c.jg = 0; c.jx.set(0, 0, 0); c.restT = 0; c.restAge = 0; c.recT = 0;`
  },
  {
    before: `  if (gm === 2) return out.set(0, HOOP_DROP, 0);
  if (gm === 1) return out.set(0, BR, (match.s[0] + match.s[1] === 0 ? -1 : match.lg === 0 ? 1 : -1) * HS_KICK_Z);
  return out.set(0, BR, 0);`,
    after: `  if (gm === 2) return out.set(0, HOOP_DROP, 0);
  const height = BR + BALL_MARGIN;
  if (gm === 1) return out.set(0, height, (match.s[0] + match.s[1] === 0 ? -1 : match.lg === 0 ? 1 : -1) * HS_KICK_Z);
  return out.set(0, height, 0);`
  },
  {
    before: `    return [x, z, team === 0 ? 0 : Math.PI];
  }
  const order = [0, 1, 2, 3, 4], r = rng(k * 7919 + 13);`,
    after: `    return [x, z, Math.atan2(-x, -z)];
  }
  const order = [0, 1, 2, 3, 4], r = rng(k * 7919 + 13);`
  },
  {
    before: `  const dx = Math.abs(x) > 1000 * UU ? -Math.sign(x) * Math.SQRT1_2 : 0, dz = -Math.sign(z) * (dx ? Math.SQRT1_2 : 1);
  return [x, z, Math.atan2(dx, dz)];`,
    after: `  // Aim each slot at the actual kickoff point, including the Heatseeker serve.
  return [x, z, Math.atan2(-x, kickBallPos(_kbp).z - z)];`
  },
  {
    before: `  kickBallPos(_kbp); resetBallAt(_kbp.x, _kbp.y, _kbp.z); ball.hsT = -1; ball.hsS = 0; ball.hoop = -1;
  modeKickoff();`,
    after: `  // A guest joining a live play already has the host's ball, including mode state.
  if (isAuthority || match.ph === "countdown" || match.ph === "lobby") {
    kickBallPos(_kbp); resetBallAt(_kbp.x, _kbp.y, _kbp.z);
    ball.hsT = -1; ball.hsS = 0; ball.hoop = -1;
    ball.frz = 0; ball.stick = null;
    modeKickoff();
  }
  ball.duel = null;
  me.hit = null; me.lastHit = -9; jpLatch = false;
  replay.frames.length = 0;
  BP.dirty = true;`
  },
  {
    before: `  if (match.k !== me.kick) { me.kick = match.k; kickoffReset(); }
  gMul = [1, 0.5, 1.75][match.mut[2]] || 1;
  { const gm = match.mut[6] | 0; modeFlags(gm); if (gm !== shownMode) showGameMode(gm); if (heatOn) heatBallColour(ball.hsT >= 0 ? ball.hsT : -1); }
  const nb = snowOn ? PUCK_R : [BALL_R, BALL_R * 1.5, BALL_R * 0.75][match.mut[3]] || BALL_R;
  if (nb !== BR || ballMesh.scale.x !== BR / 2) { BR = nb; ballMesh.scale.setScalar(BR / 2); }`,
    after: `  setBallRules();
  if (match.k !== me.kick) { me.kick = match.k; kickoffReset(); }
  const gm = match.mut[6] | 0;
  if (gm !== shownMode) showGameMode(gm);
  if (heatOn) heatBallColour(ball.hsT >= 0 ? ball.hsT : -1);
  if (ballMesh.scale.x !== BR / 2) ballMesh.scale.setScalar(BR / 2);`
  },
  {
    before: `  // a jump press is kept until a physics step uses it (high refresh rates render frames with no step)`,
    after: `  contactPlayers.length = 0;
  if (onTeam) contactPlayers.push(me);
  if (isAuthority) for (const bot of bots) contactPlayers.push(bot);
  // a jump press is kept until a physics step uses it (high refresh rates render frames with no step)`
  },
  {
    before: `    if (match.ph === "play") {
      stepBall(ball, STEP);
      if (onTeam && ball.stick !== mk && carBall(me.car, ball)) {
        if (isAuthority) onTouch(mk, me.team, me.name);
        else { me.hitN++; me.lastHit = nowS(); me.hit = { n: me.hitN, k: match.k, ts: Math.round(performance.now()), p: [r2(ball.p.x), r2(ball.p.y), r2(ball.p.z)], v: [r2(ball.v.x), r2(ball.v.y), r2(ball.v.z)], w: [r2(ball.w.x), r2(ball.w.y), r2(ball.w.z)] }; }
      }
      if (isAuthority) for (const b of bots) if (ball.stick !== b.key && carBall(b.car, ball)) onTouch(b.key, b.team, b.name);`,
    after: `    if (match.ph === "play" && scoringTeam(ball) < 0) {
      stepBall(ball, STEP);
      // Once it has crossed, a later substep in the same frame cannot save it.
      if (scoringTeam(ball) >= 0) continue;
      const striker = resolveBallContacts(ball, contactPlayers, mk);
      if (striker) {
        if (isAuthority) onTouch(striker === me ? mk : striker.key, striker.team, striker.name);
        else {
          me.hitN++; me.lastHit = nowS();
          me.hit = { n: me.hitN, k: match.k, ts: Math.round(performance.now()),
            p: [r2(ball.p.x), r2(ball.p.y), r2(ball.p.z)],
            v: [r2(ball.v.x), r2(ball.v.y), r2(ball.v.z)],
            w: [r2(ball.w.x), r2(ball.w.y), r2(ball.w.z)] };
        }
      }`
  },
  {
    before: 'let overT = 0, botT = 0;',
    after: `function scoringTeam(b) {
  if (hoopsOn) return b.hoop === 0 || b.hoop === 1 ? b.hoop : -1;
  const crossed = dropOn ? b.p.y < -BR * 1.5 : Math.abs(b.p.z) > L + 4.25 * UU + BR;
  if (!crossed) return -1;
  return b.p.z > 0 ? 0 : 1;
}
let overT = 0, botT = 0;`
  },
  {
    before: `    const scored = hoopsOn ? (ball.hoop === 0 || ball.hoop === 1 ? ball.hoop : -1) : dropOn ? (ball.p.y < -BR * 1.5 ? (ball.p.z > 0 ? 0 : 1) : -1) : Math.abs(ball.p.z) > L + 4.25 * UU + BR ? (ball.p.z > 0 ? 0 : 1) : -1;`,
    after: '    const scored = scoringTeam(ball);'
  },
  {
    before: `  const t = { p: b.p.clone(), v: b.v.clone(), w: (b.w || new V3()).clone() }, keep = bounceImpact;
  for (let i = 0; i < 360; i++) { stepBall(t, STEP); if (t.hoop === 0 || t.hoop === 1) { bounceImpact = keep; return 1 - t.hoop; } if (dropOn) { if (t.p.y < -BR) { bounceImpact = keep; return t.p.z > 0 ? 1 : 0; } continue; } if (Math.abs(t.p.z) > L + 4.25 * UU + BR) { bounceImpact = keep; return t.p.z > 0 ? 1 : 0; } }`,
    after: `  const t = { p: b.p.clone(), v: b.v.clone(), w: b.w.clone(), hsT: b.hsT, hsS: b.hsS };
  const keep = bounceImpact;
  for (let i = 0; i < 360; i++) {
    stepBall(t, STEP);
    const team = scoringTeam(t);
    if (team >= 0) { bounceImpact = keep; return 1 - team; }
  }`
  },
  {
    before: '  BP.gi = -1; BP.gs = 0;',
    after: `  s.hsT = ball.hsT; s.hsS = ball.hsS; s.hoop = -1;
  BP.gi = -1; BP.gs = 0;`
  },
  {
    before: `    if (BP.gi < 0) { stepBall(s, BP_DT); if (Math.abs(s.p.z) > L + BR) { BP.gi = i; BP.gs = Math.sign(s.p.z); } }`,
    after: `    if (BP.gi < 0) {
      stepBall(s, BP_DT);
      if (scoringTeam(s) >= 0) { BP.gi = i; BP.gs = Math.sign(s.p.z); }
    }`
  },
  {
    before: '  modeHostIn(g);',
    after: `  setBallRules();
  modeHostIn(g);`
  },
  {
    before: `    const hp = new V3(g.b[0], g.b[1], g.b[2]), hv = new V3(g.b[3], g.b[4], g.b[5]);
    const age = clamp((performance.now() - (hostSnapT || performance.now())) / 1000, 0, 0.25);
    const gy = heatOn && ball.hsT >= 0 ? 0 : BALL_G0 * gMul;
    hp.addScaledVector(hv, age); hp.y = Math.max(snowOn ? PUCK_HH : dropOn ? -50 : BR, hp.y + 0.5 * gy * age * age); hv.y += gy * age;
    if (match.ph === "countdown" || match.ph === "lobby") { kickBallPos(_kbp); resetBallAt(_kbp.x, _kbp.y, _kbp.z); }
    else if (npBallSettled()) {
      if (match.ph === "play" && hv.distanceTo(ball.v) > 14 && nowS() - me.lastHitSnd > 0.3) { sfx.hit(hv.distanceTo(ball.v) * 0.7); ballFlash(0xffffff); }
      moveBallTo(hp, hv);
      if (okArr(g.b, 9)) ball.w.set(g.b[6], g.b[7], g.b[8]).clampLength(0, BALL_WMAX);
    }`,
    after: `    const age = clamp((performance.now() - (hostSnapT || performance.now())) / 1000 - frameDt, 0, 0.25);
    if (match.ph === "countdown" || match.ph === "lobby") {
      kickBallPos(_kbp); resetBallAt(_kbp.x, _kbp.y, _kbp.z);
    } else if (match.k !== me.kick) {
      const b = predictHostBall(g.b, age);
      resetBallAt(b.p.x, b.p.y, b.p.z);
      ball.v.copy(b.v); ball.w.copy(b.w);
    } else if (npBallSettled()) {
      const waitingForTouch = !g.kt && ball.duel?.hit && nowS() < ball.duel.until;
      if (!waitingForTouch) {
        const b = predictHostBall(g.b, age);
        if (match.ph === "play" && b.v.distanceTo(ball.v) > 14 && nowS() - me.lastHitSnd > 0.3) { sfx.hit(b.v.distanceTo(ball.v) * 0.7); ballFlash(0xffffff); }
        moveBallTo(b.p, b.v);
        ball.w.copy(b.w);
      }
    }`
  },
  {
    before: `  const onTeam = me.team === 0 || me.team === 1;
  const frozen = !inGamePhase(match.ph) || match.ph === "countdown" || match.ph === "replay" || paused || !onTeam;`,
    after: `  dt = kickoffDriveTime(dt);
  const onTeam = me.team === 0 || me.team === 1;
  const frozen = !inGamePhase(match.ph) || match.ph === "countdown" || match.ph === "replay" || paused || !onTeam;`
  },
  // Release both sides of an online kickoff on the host's countdown deadline.
  {
    before: 'function netPre(now) {',
    after: `// The two players ping the same relay. Half of each round trip estimates
// sender-to-relay-to-receiver travel. snapTime also accounts for jitter.
function relayPing() {
  const ms = game?.connectionInfo?.()?.pingMs;
  return fin(ms) ? clamp(Math.round(ms), 0, 320) : 0;
}
function arrivalMs(received) {
  return performance.now() - (fin(received) ? clamp(Date.now() - received, 0, 200) : 0);
}
function travelMs(pr, measured) {
  const ping = fin(pr.ping) ? (relayPing() + pr.ping) / 2 : 0;
  // The socket ping may not have arrived yet or may predate a reconnect.
  const best = fin(measured) && (!ping || Math.abs(measured - ping) > 16) ? measured : ping;
  return clamp(best, 0, 160);
}
function trackTrip(r, pr, received) {
  if (match.ph !== "countdown" || !fin(pr.echo)) return;
  // echo is in the host's clock, including the guest's wait before sending.
  const leg = (arrivalMs(received) - pr.echo) / 2;
  if (leg < 0 || leg > 500) return;
  if (r.tripKick !== match.k || r.tripGame !== match.mid) {
    r.tripKick = match.k; r.tripGame = match.mid; r.trip = null;
  }
  r.trip = r.trip == null ? leg : Math.min(leg, r.trip + 0.01 * (leg - r.trip));
}
function netPre(now, frameDt = 0) {`
  },
  {
    before: 'netPre(now); simulate(dt, now); netSend(dt);',
    after: 'playFrame(dt, now);'
  },
  {
    before: `    if (g && g !== lastG) { lastG = g; hostSnapT = snapTime(hostClock, h.presence.ts); applyHostState(g); }`,
    after: `    if (g && g !== lastG) {
      lastG = g;
      if (hostClock.peer !== h.peer) {
        hostClock.off = hostClock.trip = hostClock.echo = null;
        hostClock.peer = h.peer;
      }
      if (g.ph === "countdown" && fin(h.presence.ts)) {
        hostClock.echo = h.presence.ts - arrivalMs(h.updatedAt);
        const trip = g.trips?.[myPeerId()];
        hostClock.trip = fin(trip) ? trip : null;
      }
      hostSnapT = snapTime(hostClock, h.presence.ts, h.updatedAt) - travelMs(h.presence, hostClock.trip);
      hostClock.frameDt = frameDt;
      applyHostState(g);
    }`
  },
  {
    before: '      r.raw = pr.c; r.t = now;',
    after: `      r.raw = pr.c; r.t = now;
      if (isAuthority) trackTrip(r, pr, p.updatedAt);
      r.lagMs = travelMs(pr, isAuthority ? r.trip : p.peer === hostPeer?.peer ? hostClock.trip : null);
      r.sentMs = snapTime(r, pr.ts, p.updatedAt);`
  },
  {
    before: 'function applyHostState(g) {',
    after: `function applyHostState(g) {
  const frameDt = hostClock.frameDt || 0;
  if (g.ph === "countdown" && fin(g.pt)) {
    // Don't freeze a player again on a final in-flight countdown packet.
    if (match.ph === "play" && match.k === g.k && match.mid === g.mid) return;
    hostClock.start = hostSnapT + 1000 * clamp(g.pt, 0, 10);
  } else if (g.ph === "play" && !g.kt && match.ph === "countdown" && g.k === match.k &&
             g.mid === match.mid && hostClock.start >= performance.now() - frameDt * 1000 - 1) {
    // If the GO update arrives inside a frame, preserve the fraction
    // since the countdown ended. An early GO can never grant a full frame.
    hostClock.start = Math.min(hostClock.start, performance.now());
    return;
  }`
  },
  {
    before: `  sendT -= dt; if (sendT > 0) return; sendT = window.npRoomMode === "server" ? 1 / 20 : 1 / 30;   // (fewer messages on your own server: its free plan counts them)`,
    after: `  const period = window.npRoomMode === "server" ? 1 / 20 : 1 / 30;
  sendT -= dt;
  if (sendT > 1e-6) return;
  sendT = period + clamp(sendT, -period / 2, 0);`
  },
  {
    before: `sk: me.sk === match.k ? match.k : null, ui: myUid(), t: beat, ts: Math.round(performance.now())`,
    after: `sk: me.sk === match.k ? match.k : null, ui: myUid(), t: beat, ping: relayPing(), ts: Math.round(performance.now())`
  },
  {
    before: 'ph: match.ph, pt: r2(match.pt), k: match.k',
    after: 'ph: match.ph, pt: Math.round(match.pt * 1000) / 1000, k: match.k'
  },
  {
    before: '  if (isAuthority) authorityMatch(dt);',
    after: `  if (isAuthority) authorityMatch(dt);
  else if (mode === "online" && match.ph === "countdown" && (lastG?.ph === "countdown" || lastG?.ph === "play") &&
           lastG.k === match.k && fin(hostClock.start)) {
    // The deadline can fall exactly at the frame boundary between packets.
    match.pt = Math.max(0, (hostClock.start - performance.now()) / 1000);
    if (match.pt <= 0.001) { match.pt = 0; match.ph = "play"; }
  }`
  },
  // Use arrival time and tolerate rounding at zero on slower displays.
  {
    before: `function snapTime(r, ts) {
  const nowMs = performance.now();`,
    after: `function snapTime(r, ts, received) {
  // updatedAt is stamped locally in the socket callback. Exclude the time
  // the packet spent waiting for the next rendered frame.
  const nowMs = arrivalMs(received);`
  },
  {
    before: 'pushSnap(r, snapTime(r, pr.ts), r.tp, r.tq, r.tv);',
    after: 'pushSnap(r, r.sentMs, r.tp, r.tq, r.tv);'
  },
  {
    before: `if (match.pt <= 0 || freePlay) { match.ph = "play"; match.pt = 0; }`,
    after: `if (match.pt <= 1e-6 || freePlay) { match.ph = "play"; match.pt = 0; }`
  },
  // Keep camera, chat, board and driving controls out of menus and rebind dialogs.
  {
    before: `  keys.add(e.code);
  if (inMatchView() && (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(e.code) || ACTIONS.some(a => keyIs(a[0], e.code)))) e.preventDefault();`,
    after: `  const playing = activeMatchControls();
  if (playing) keys.add(e.code);
  if (playing && (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(e.code) || ACTIONS.some(a => keyIs(a[0], e.code)))) e.preventDefault();`
  },
  {
    before: `  if (keyIs("cam", e.code) && inMatchView()) toggleBallCam();
  if (keyIs("help", e.code)) { helpOn = !helpOn; refreshHudVisibility(); }`,
    after: `  if (playing && keyIs("cam", e.code)) toggleBallCam();
  if (playing && keyIs("help", e.code)) { helpOn = !helpOn; refreshHudVisibility(); }`
  },
  {
    before: `  if (e.code === "KeyR" && freePlay && mode === "offline" && inMatchView() && !ACTIONS.some(a => keyIs(a[0], "KeyR"))) freePlayBall();`,
    after: `  if (e.code === "KeyR" && freePlay && mode === "offline" && !ACTIONS.some(a => keyIs(a[0], "KeyR"))) {
    if (screen === "pause" && paused && $("confirm").hidden) $("pReset").click();
    else if (playing) freePlayBall();
    return;
  }
  if (!playing) return;`
  },
  {
    before: '    if (down && !keys.has(c) && onStage) {',
    after: `    if (down && !keys.has(c) && onStage && activeMatchControls()) {`
  },
  {
    before: `  const live = screen !== "settings" && !rebind, e = padEdge;
  const cam = bt(B.cam.p), board = bt(B.board.p), mute = bt(B.mute.p), dp = DPAD.map(bt);
  if (cam && !e.cam && inMatchView() && live) toggleBallCam();
  if (board && !e.board && boardToggle) closeMatchBoard();
  updateBoardHold(held("board") || board);
  if (mute && !e.mute && live) toggleSound();
  if (inMatchView() && live) dp.forEach((d, k) => { if (d && !e.dp[k] && !ACTIONS.some(a => B[a[0]].p === DPAD[k])) chatPress(k); });`,
    after: `  const live = !rebind && activeMatchControls(), e = padEdge;
  const cam = bt(B.cam.p), board = bt(B.board.p), mute = bt(B.mute.p), dp = DPAD.map(bt);
  if (cam && !e.cam && live) toggleBallCam();
  if (live && board && !e.board && boardToggle) closeMatchBoard();
  updateBoardHold(live && (held("board") || board));
  if (mute && !e.mute && screen !== "settings" && !rebind) toggleSound();
  if (live && !spec) dp.forEach((d, k) => { if (d && !e.dp[k] && !ACTIONS.some(a => B[a[0]].p === DPAD[k])) chatPress(k); });`
  },
  {
    before: `  if (rear !== rearView) { rearView = rear; camBlend = Math.max(camBlend, 0.5); }`,
    after: `  if (!live) rear = false;
  if (rear !== rearView) { rearView = rear; camBlend = Math.max(camBlend, 0.5); }`
  },
  {
    before: `function inMatchView() { return mode !== "menu" && inGamePhase(match.ph); }`,
    after: `function inMatchView() { return mode !== "menu" && inGamePhase(match.ph); }
function activeMatchControls() { return inMatchView() && !paused && $("menu").hidden && $("confirm").hidden; }`
  },
  {
    before: '  if (paused) showScreen("pause");',
    after: `  if (paused) { keys.clear(); boardHeld = false; jpLatch = false; showScreen("pause"); }`
  },
  // Reset training shots and free play at the correct height and cancel superseded results.
  {
    before: '  const T = training, sh = T.pk.shots[T.i];',
    after: `  setBallRules();
  const T = training, sh = T.pk.shots[T.i];
  clearTimeout(T.resultsTimer);
  ball.stick = null; ball.frz = 0; ball.duel = null;
  BP.dirty = true; jpLatch = false;`
  },
  {
    before: `  const bx = sh.ball[0], by = Math.max(BR, sh.ball[1]), bz = sh.ball[2], [cx, cz] = sh.car;`,
    after: `  const bx = sh.ball[0], by = Math.max(BR + BALL_MARGIN, sh.ball[1]), bz = sh.ball[2], [cx, cz] = sh.car;`
  },
  {
    before: `  const b = { p: new V3(sh.ball[0], Math.max(BR, sh.ball[1]), sh.ball[2]), v: new V3(T.bv[0], T.bv[1], T.bv[2]), w: new V3() }, keep = bounceImpact, pts = [b.p.clone()];`,
    after: `  const b = { p: new V3(sh.ball[0], Math.max(BR + BALL_MARGIN, sh.ball[1]), sh.ball[2]), v: new V3(T.bv[0], T.bv[1], T.bv[2]), w: new V3() }, keep = bounceImpact, pts = [b.p.clone()];`
  },
  {
    before: `    const sh = T.pk.shots[T.i]; ball.p.set(sh.ball[0], Math.max(BR, sh.ball[1]), sh.ball[2]); ball.v.set(0, 0, 0); ball.w.set(0, 0, 0);`,
    after: `    const sh = T.pk.shots[T.i]; ball.p.set(sh.ball[0], Math.max(BR + BALL_MARGIN, sh.ball[1]), sh.ball[2]); ball.v.set(0, 0, 0); ball.w.set(0, 0, 0);`
  },
  {
    before: `    setTimeout(() => { if (training === T) showTrainingResults(res); }, 1600);`,
    after: `    T.resultsTimer = setTimeout(() => { if (training === T && T.over) showTrainingResults(res); }, 1600);`
  },
  {
    before: `    if (T.cd <= 0) { match.ph = "play"; ball.v.set(T.bv[0], T.bv[1], T.bv[2]); }`,
    after: `    if (T.cd <= 1e-6) { T.cd = 0; match.pt = 0; match.ph = "play"; ball.v.set(T.bv[0], T.bv[1], T.bv[2]); }`
  },
  {
    before: `  const scored = Math.abs(ball.p.z) > L + 4.25 * UU + BR ? (ball.p.z > 0 ? 0 : 1) : -1;`,
    after: '  const scored = scoringTeam(ball);'
  },
  {
    before: `  for (let k = 1; k <= 240; k++) { stepBall(b, STEP); if (k % 4 === 0) pts.push(b.p.clone()); if (Math.abs(b.p.z) > L + 2) break; if (k > 30 && b.v.lengthSq() < 4) break; if (b.p.distanceTo(me.car.p) < 7) break; }`,
    after: `  for (let k = 1; k <= 240; k++) { stepBall(b, STEP); if (k % 4 === 0) pts.push(b.p.clone()); if (scoringTeam(b) >= 0) break; if (k > 30 && b.v.lengthSq() < 4) break; if (b.p.distanceTo(me.car.p) < 7) break; }`
  },
  {
    before: `  const c = me.car;
  _f.set(0, 0, 1).applyQuaternion(c.q).setY(0); if (_f.lengthSq() < 0.01) _f.set(0, 0, 1); _f.normalize();`,
    after: `  if (match.ph === "goal" || match.ph === "replay") {
    match.k++; match.ph = "play"; match.pt = 0; match.kt = 0;
    me.kick = match.k; kickoffReset();
  }
  BP.dirty = true;
  ball.floorT = -9; ball.hoop = -1; ball.hsT = -1; ball.stick = null; ball.frz = 0;
  const c = me.car;
  _f.set(0, 0, 1).applyQuaternion(c.q).setY(0); if (_f.lengthSq() < 0.01) _f.set(0, 0, 1); _f.normalize();`
  },
  {
    before: `  ball.pp.copy(ball.p); ball.off.set(0, 0, 0); ball.w.set(0, 0, 0);`,
    after: `  ball.pp.copy(ball.p); ball.rp.copy(ball.p); ball.off.set(0, 0, 0); ball.w.set(0, 0, 0);`
  },
  // Keep secondary colours and 180-degree rotations in old and new replay clips.
  {
    before: `okPaint(c.paint), okFinish(c.finish), okTop(c.topper), okAnt(c.antenna)]);`,
    after: `okPaint(c.paint), okFinish(c.finish), okTop(c.topper), okAnt(c.antenna), okPaint(c.paint2)]);`
  },
  {
    before: 'paint: okPaint(m[7]), finish: okFinish(m[8]),',
    after: `paint: okPaint(m[7]), paint2: okPaint(m[11]), finish: okFinish(m[8]),`
  },
  {
    before: 'n(a[7]) || 1).normalize()',
    after: 'n(a[7])).normalize()'
  },
  {
    before: 'n(c[7]) || 1).normalize()',
    after: 'n(c[7])).normalize()'
  },
  {
    before: 'e.wheel = c.wheel; e.paint = c.paint; e.finish = c.finish;',
    after: `e.wheel = c.wheel; e.paint = c.paint; e.paint2 = c.paint2; e.finish = c.finish;`
  },
  {
    before: `paint: me.paint, finish: me.finish, topper: me.topper, antenna: me.antenna, label: null, p: me.car.rp`,
    after: `paint: me.paint, paint2: me.paint2, finish: me.finish, topper: me.topper, antenna: me.antenna, label: null, p: me.car.rp`
  },
  {
    before: `    if (match.ph !== "play" || now - this.lastRec < 1 / 30) return;`,
    after: `    if ((paused && mode !== "online") || match.ph !== "play" || now - this.lastRec < 1 / 30) return;`
  },
  // Keep the kickoff clock usable before the first socket ping or after a reconnect.
  {
    before: `  } else patch.g = null;
  game.presence(patch).catch(() => {});`,
    after: `    // Only exchange timing samples during the countdown, in existing packets.
    if (match.ph === "countdown") {
      patch.g.trips = {};
      for (const r of remotes.values()) {
        if (r.tripGame === match.mid && r.tripKick === match.k && fin(r.trip)) patch.g.trips[r.key] = Math.round(r.trip);
      }
    }
  } else {
    patch.g = null;
    const current = match.ph === "countdown" && lastG?.ph === "countdown" && lastG.k === match.k && lastG.mid === match.mid;
    patch.echo = current && fin(hostClock.echo) ? Math.round(patch.ts + hostClock.echo) : null;
  }
  game.presence(patch).catch(() => {});`
  },
  // Shade the ball in its existing draw call and make its rotation easier to follow.
  {
    before: `  const P = (1 + Math.sqrt(5)) / 2;
  sh.uniforms.uC = { value: [[0, 1, P], [0, -1, P], [0, 1, -P], [0, -1, -P], [1, P, 0], [-1, P, 0], [1, -P, 0], [-1, -P, 0], [P, 0, 1], [-P, 0, 1], [P, 0, -1], [-P, 0, -1]].map(v => new THREE.Vector3(...v).normalize()) };`,
    after: ''
  },
  {
    before: 'uniform vec3 uC[12];\\nfloat ballSeam',
    after: 'float ballSeam'
  },
  {
    before: `    vec3 n = normalize(vObjN);
    float c1 = -2.0, c2 = -2.0; int k1 = 0;
    for (int i = 0; i < 12; i++) { float d = dot(n, uC[i]); if (d > c1) { c2 = c1; c1 = d; k1 = i; } else if (d > c2) { c2 = d; } }
    float a1 = acos(clamp(c1, -1.0, 1.0)), e = acos(clamp(c2, -1.0, 1.0)) - a1;   // e: angular distance to the seam
    ballSeam = 1.0 - smoothstep(0.07, 0.09, e);
    vec3 q = n * 34.0;
    float hx = abs(sin(q.x) * sin(q.y) * sin(q.z));
    vec3 meshCol = mix(vec3(0.025, 0.028, 0.035), vec3(0.16, 0.17, 0.2), smoothstep(0.06, 0.3, hx));
    vec3 panelCol = mix(vec3(0.3, 0.32, 0.36), vec3(0.72, 0.74, 0.78), smoothstep(0.09, 0.42, e));
    panelCol *= 1.0 - 0.6 * (1.0 - smoothstep(0.09, 0.11, e));
    ballRing = mod(float(k1), 3.0) < 0.5 ? smoothstep(0.05, 0.06, a1) - smoothstep(0.075, 0.085, a1) : 0.0;
    diffuseColor.rgb = mix(mix(panelCol, meshCol, ballSeam), vec3(0.95), ballRing);`,
    after: ballSurface.trimEnd()
  },
  {
    before: 'roughnessFactor = mix(0.32, 0.85, ballSeam);',
    after: 'roughnessFactor = mix(0.30, 0.84, ballSeam);'
  },
  {
    before: 'totalEmissiveRadiance += vec3(0.7, 0.9, 1.0) * ballRing * 1.2;',
    after: `totalEmissiveRadiance += vec3(0.20, 0.80, 1.0) * ballRing * 1.35;`
  },
  // Bake light into cached bodies, articulate steering and use a simpler distant wheel.
  {
    before: `    black: [0x0b0c0f, 0.3, 0.3], plastic: [0x17181b, 0.72, 0.05], rubber: [0x141517, 0.9, 0], sidewall: [0x1d1e21, 0.8, 0],
    liner: [0x08090a, 0.96, 0], soot: [0x050505, 1, 0], carbon: [0x15171a, 0.2, 0.45],
    chrome: [0xf2f5f9, 0.07, 1], silver: [0xc7cdd5, 0.24, 0.95], gun: [0x41454c, 0.3, 0.9], darkchrome: [0x2a2d33, 0.13, 1],
    gold: [0xe4b04c, 0.2, 1], bronze: [0xb8743f, 0.28, 1], alu: [0xa9b0b9, 0.38, 1], disc: [0x7d8187, 0.42, 0.95], hat: [0x4c4f55, 0.5, 0.8],`,
    after: `    black: [0x171c24, 0.32, 0.24], plastic: [0x232936, 0.58, 0.06], rubber: [0x191b20, 0.86, 0], sidewall: [0x292b31, 0.69, 0],
    liner: [0x0e1015, 0.96, 0], soot: [0x07090b, 1, 0], carbon: [0x222b34, 0.26, 0.36],
    chrome: [0xf2f5f9, 0.1, 0.93], silver: [0xc7cdd5, 0.24, 0.76], gun: [0x545f6f, 0.32, 0.64], darkchrome: [0x364252, 0.18, 0.76],
    gold: [0xe4b04c, 0.2, 0.85], bronze: [0xb8743f, 0.28, 0.85], alu: [0xb5c0d0, 0.35, 0.76], disc: [0x858b96, 0.48, 0.72], hat: [0x545d6b, 0.5, 0.7],`
  },
  {
    before: `      glass: new THREE.MeshPhysicalMaterial({ color: 0x0a1018, roughness: 0.05, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03, envMap: env, envMapIntensity: 1.25 }),`,
    after: `      glass: new THREE.MeshPhysicalMaterial({ color: 0x294259, vertexColors: true, roughness: 0.09, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03, envMap: env, envMapIntensity: 1.25 }),`
  },
  {
    before: `    const base = { roughness: 0.4, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 0.9 };`,
    after: `    const base = { roughness: 0.3, metalness: 0.28, clearcoat: 1, clearcoatRoughness: 0.07, envMapIntensity: 0.9 };`
  },
  {
    before: `    m = new THREE.MeshPhysicalMaterial(Object.assign({ map: t.map, envMap: M.env, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }, finishProps(f, M)));`,
    after: `    m = new THREE.MeshPhysicalMaterial(Object.assign({ map: t.map, vertexColors: true, envMap: M.env, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 }, finishProps(f, M)));`
  },
  {
    before: '  function wheelGeo(r, w, kind, rim, team) {',
    after: carDetails + "\n  function wheelGeo(r, w, kind, rim, team) {"
  },
  {
    before: `    // caliper: a curved block over the disc edge at the upper rear`,
    after: `    hubHardware(xh, rh, rr, xl, add);
    // caliper: a curved block over the disc edge at the upper rear`
  },
  {
    before: '    return { spin: merge(spin), cal: merge(cal) };',
    after: `    return { spin: merge(spin), cal: merge(cal), far: distantWheel(r, w, rr, o, team) };`
  },
  {
    before: '    BODY_CACHE.set(key, d);',
    after: `    shadePanels(d.geos.paint, false);
    shadePanels(d.geos.glass, true);
    BODY_CACHE.set(key, d);`
  },
  {
    before: '      spin.userData = { r: W.r, front, pivot };',
    after: `      spin.userData = { r: W.r, front, pivot, tyre: wm, caliper: cm, near: wg.spin, far: wg.far };`
  },
  {
    before: 'w.spin.dispose(); w.cal.dispose();',
    after: 'w.spin.dispose(); w.cal.dispose(); w.far.dispose();'
  },
  {
    before: `        k.add(k.xf(k.box(0.2, 0.035, 0.02), [s * 0.64, 0.335, -0.957]), "tail");
        k.add(k.xf(k.box(0.1, 0.03, 0.02), [s * 0.3, 0.33, -0.935]), "tail");`,
    after: `        // Recessed light pods with three red segments behind a chrome brow.
        k.add(k.xf(k.box(0.24, 0.084, 0.058), [s * 0.635, 0.33, -0.953]), "gun");
        k.add(k.xf(k.box(0.216, 0.06, 0.012), [s * 0.635, 0.33, -0.984]), "tailLens");
        for (let i = -1; i <= 1; i++) {
          k.add(k.xf(k.box(0.054, 0.033, 0.014), [s * 0.635 + i * 0.068, 0.33, -0.991]), "tail");
        }
        k.add(k.xf(k.box(0.22, 0.012, 0.018), [s * 0.635, 0.364, -0.982]), "silver");
        k.add(k.xf(k.box(0.12, 0.04, 0.032), [s * 0.3, 0.33, -0.94]), "tail");`
  },
  {
    before: `      k.exhaust({ x: 0.09, y: 0.02, z: -0.95, r: 0.038, len: 0.16, mirror: true });`,
    after: `      k.exhaust({ x: 0.105, y: 0.035, z: -0.96, r: 0.058, len: 0.18, mirror: true });
      for (let i = 0; i < 3; i++) k.add(k.xf(k.box(0.47, 0.012, 0.05), [0, 0.16 + i * 0.041, -0.944], [-0.25, 0, 0]), "gun");
      for (const s of [-1, 1]) {
        // Heat shields and floor runners are visible during aerials.
        k.bar([s * 0.26, -0.157, -0.85], [s * 0.26, -0.158, 0.85], 0.023, "gun");
        k.add(k.xf(k.box(0.09, 0.035, 0.28), [s * 0.112, -0.164, -0.66]), "alu");
        for (let i = 0; i < 3; i++) {
          const z = 0.82 + 0.115 * i;
          k.vent(B, { proj: "top", mirror: false, pts: [[s * 0.088, z, 0.012], [s * 0.22, z, 0.012],
            [s * 0.209, z + 0.062, 0.012], [s * 0.09, z + 0.062, 0.012]] });
        }
        k.bar([s * 0.44, 0.41, 0.37], [s * 0.578, 0.505, 0.34], 0.018, "gun");
        k.add(k.xf(k.cyl(0.064, 0.075, 0.073, 8), [s * 0.605, 0.512, 0.34],
          [Math.PI / 2, s * 0.24, 0], [1.12, 1, 0.64]), "carbon");
        k.add(k.xf(k.box(0.124, 0.065, 0.012), [s * 0.602, 0.512, 0.302], [0, s * 0.24, 0]), "silver");
        for (let j = 0; j < 3; j++) {
          k.add(k.xf(k.box(0.16, 0.026, 0.045), [s * 0.135, -0.164, 0.03 + j * 0.125], [0, s * 0.32, 0]), "gun");
        }
      }`
  },
  {
    before: `    let yawRate = inp.steer * lerpTable(STEER_CURVE, Math.abs(s0)) * s0;`,
    after: `    c.steerAngle = -inp.steer * lerpTable(STEER_ANGLE, Math.abs(s0));
    let yawRate = inp.steer * lerpTable(STEER_CURVE, Math.abs(s0)) * s0;`
  },
  {
    before: `  v.spin += spd * dt / (v.wr || 0.3);
  for (const w of v.wheels) w.rotation.x = v.spin;`,
    after: `  const travel = paused && mode !== "online" ? 0 : spd * dt;
  const low = settings.quality === 0 || (settings.quality === 3 && perfLite);
  const range2 = camera.position.distanceToSquared(c.p);
  const far = low && c.k !== "me" && range2 > (v.distant ? 18 * 18 : 22 * 22);
  // When Auto has already reduced resolution, skip subpixel accessories.
  const light = low && (settings.quality === 0 || autoScale < 0.75);
  const extras = !light || c.k === "me" || range2 < 32 * 32;
  if (v.att) {
    if (v.att.antenna) v.att.antenna.g.visible = extras;
    if (v.att.topper) v.att.topper.g.visible = extras;
    if (extras) swayCar(v, c.v, c.q, paused ? 0 : dt);
  }
  const wheels = v.wheels;
  const d0 = wheels[0]?.userData;
  if (wheels.axles && d0?.tyre?.visible && !!v.distant !== far) {
    // Keep independent rim colours. Special bodies hide their original wheels.
    if (far) {
      const axles = wheels.axles;
      axles.material = d0.tyre.material;
      d0.pivot.parent.add(axles);
      for (const w of wheels) axles.parent.remove(w.userData.pivot);
    } else {
      const axles = wheels.axles;
      for (const w of wheels) axles.parent.add(w.userData.pivot);
      axles.parent.remove(axles);
    }
    v.distant = far;
  }
  if (!v.distant) {
    const car = c.k === "me" && !viewer && !replay.active ? me.car : null;
    const steer = car?.ground ? car.steerAngle || 0 : 0;
    for (const w of wheels) {
      const d = w.userData;
      w.rotation.x += travel / (d.r || v.wr || 0.3);
      if (d.front && d.pivot) d.pivot.rotation.y += (steer - d.pivot.rotation.y) * Math.min(1, 18 * dt);
    }
  }`
  },
  {
    before: `      m.envMapIntensity *= m.metalnessMap ? 0.8 : 0.45;
      if (m.clearcoat) m.clearcoat *= 0.5;`,
    after: `      const studio = m.envMapIntensity;
      m.envMapIntensity *= m.metalnessMap ? 0.84 : 0.68;
      if (m.clearcoat) m.clearcoat *= 0.72;
      m.userData.npTone = { env: m.envMapIntensity, cc: m.clearcoat || 0, full: studio };`
  },
  // A last-second equalizer starts overtime on the next kickoff, with the clock held until contact.
  {
    before: '    if (match.ot) match.tl += dt;',
    after: '    if (match.ot) { if (match.kt) match.tl += dt; }'
  },
  {
    before: `      else { match.k++; match.ph = "countdown"; match.pt = 3; match.kt = 0; }`,
    after: `      else {
        if (match.tl <= 0 && match.s[0] === match.s[1]) match.ot = true;
        match.k++; match.ph = "countdown"; match.pt = 3; match.kt = 0;
      }`
  },
  // Batch distant wheels and static arena meshes while keeping nearby accessories animated.
  {
    before: `      g.add(pivot); wheels.push(spin);
    }`,
    after: `      g.add(pivot); wheels.push(spin);
    }
    wheels.axles = wheelSet(D, wi, wheels);`
  },
  {
    before: 'for (const s of [-1, 1]) for (const y of [GH + 2, H - RC - 2]) {',
    after: `const fieldStrips = [0, 1].map(i => new THREE.MeshBasicMaterial({ color: TEAM_COL[i] }));
const goalSurfaces = [];
for (const s of [-1, 1]) for (const y of [GH + 2, H - RC - 2]) {`
  },
  {
    before: `  const m = new THREE.Mesh(new THREE.BoxGeometry(2 * (W - C) - 2, 0.25, 0.25), new THREE.MeshBasicMaterial({ color: TEAM_COL[s > 0 ? 1 : 0] }));`,
    after: `  const m = new THREE.Mesh(new THREE.BoxGeometry(2 * (W - C) - 2, 0.25, 0.25), fieldStrips[s > 0 ? 1 : 0]);`
  },
  {
    before: `  const strip = new THREE.Mesh(new THREE.BoxGeometry(along ? 0.6 : len, 0.6, along ? len : 0.6), along ? stripMat : new THREE.MeshBasicMaterial({ color: TEAM_COL[s > 0 ? 1 : 0] }));`,
    after: `  const strip = new THREE.Mesh(new THREE.BoxGeometry(along ? 0.6 : len, 0.6, along ? len : 0.6), along ? stripMat : fieldStrips[s > 0 ? 1 : 0]);`
  },
  {
    before: `  const seamM = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 });`,
    after: `  const seamM = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85 });
  goalSurfaces.push(back, netMat, seamM);`
  },
  {
    before: `mergeStatic([padBaseMat, rimMat, seamMat, lampMat, standMat, adMat, roofMat, wallMat, rampMat, stripMat]);`,
    after: `mergeStatic([padBaseMat, rimMat, seamMat, lampMat, standMat, adMat, roofMat, wallMat, rampMat, stripMat, ...fieldStrips, ...goalSurfaces]);
hoopGroup.traverse(o => { o.updateMatrix(); o.matrixAutoUpdate = false; });`
  },
  {
    before: '  swayCar(v, c.v, c.q, paused ? 0 : dt);',
    after: ''
  },
];

export function applyGameFixes(html) {
  for (const {before,after} of patches) {
    const index = html.indexOf(before);
    if (index < 0 || html.indexOf(before,index+before.length) !== -1) {
      throw new Error('The game source changed; update the tested game-shell compatibility changes.');
    }
    html = html.slice(0,index)+after+html.slice(index+before.length);
  }
  // New gameplay edits have separate anchors. Find each one in the same
  // source, then assemble the large bundle once, in document order.
  const edits = matchPatches.map(({ before, after }) => {
    const start = html.indexOf(before);
    const end = start + before.length;
    if (start < 0 || html.indexOf(before, end) !== -1) {
      throw new Error('Expected one game anchor for ' + before.slice(0, 90));
    }
    return { start, end, after };
  }).sort((a, b) => a.start - b.start);
  const parts = [];
  let cursor = 0;
  for (const { start, end, after } of edits) {
    if (start < cursor) throw new Error('Overlapping game-shell compatibility changes');
    parts.push(html.slice(cursor, start), after);
    cursor = end;
  }
  parts.push(html.slice(cursor));
  html = parts.join('');
  return html.replace("/* NP_MENU_MUSIC */", () => menuMusic).replace("/* NP_DRIVING_UPDATES */", () => drivingUpdates).replace("/* NP_GRAPHICS */", () => graphics).replace("/* NP_SECURE_PROGRESS */", () => secureProgress).replace("/* NP_PLAYER_FEATURES */", () => playerFeatures).replace("/* NP_GAME_POLISH */", () => gamePolish).replace("/* NP_MATCH_EXPERIENCE */", () => matchExperience).replace("/* NP_PHONE_CONTROLS */", () => phoneControls).replace("/* NP_TOUCH_INPUT */", () => touchInput).replace("/* NP_CLAN_EMBLEMS */", () => clanEmblems).replace("/* NP_MOBILE_MENUS */", () => mobileMenus).replace("/* NP_INVITE_ALERTS */", () => inviteAlerts).replace("/* NP_SEASON_UPDATE */", () => [seasonUpdate, seasonRewards, seasonTools, snowdrift, margay, paintsUi, adminMmr, adminRestore, saveWarning, moderationScript, moderationUi, privateMessages, menuLayout, blastzonePromo, shopCatalogScript, shopUi, "/* NP2D-START (website only: the CrazyGames build removes this block) */", gameAds, gameHub, sideswipe, sideswipeMenu, "/* NP2D-END */"].join("\n"));
}
