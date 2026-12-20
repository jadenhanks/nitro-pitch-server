import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import { Quaternion, Vector3 } from 'three';
import { html } from './served-game.mjs';

// Exercise the shipped physics at its 120 Hz timestep, without a renderer.
function part(start, end) {
  const i = html.indexOf(start), j = html.indexOf(end, i);
  assert.ok(i >= 0 && j > i, start);
  return html.slice(i, j);
}
const physics = [
  part('const UU = 0.02;\nconst W =', 'const DECALS = CarLib.DECALS'),
  part('function rng(seed) { return ()', 'const xpNeed ='),
  part('const SURF = [];', 'const puckMesh ='),
  part('const _pk = new V3()', 'const dsView ='),
  part('const DKICK =', 'const RU = [null'),
  part('function modeFlags(gm)', 'function modeShow(gm)'),
  part('function scoringTeam(b)', 'let overT ='),
  part('const NPDrive = (() =>', 'const npPreviousCamera='),
  part('const STEP = 1 / 120;', 'const MAX_FRAME ='),
  '({makeBall, makeCar, resetCar, stepCar, kickSpot, kickBallPos, stepBall, resolveBallContacts, kickoffDriveTime, playFrame,',
  '  setBallRules, predictHostBall, scoringTeam, W, L, H, GW, GH, BR, BALL_MARGIN, BALL_MAX, BALL_WMAX, STEP})'
].join('\n');

function fixture() {
  const context = {
    V3: Vector3, Q: Quaternion, CarLib: { BODIES: [{ hb: 'Octane' }] },
    clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
    match: { mut: [0,0,0,0,0,0,0], ph: 'play', s: [0,0] }, ball: {}, me: {},
    okArr: (a, n) => Array.isArray(a) && a.length >= n, nowS: () => 2, ballFlash() {}
  };
  return Object.assign(context, vm.runInNewContext(physics, context));
}
function carAt(f, key, z, yaw, speed) {
  const car = f.makeCar();
  f.resetCar(car, 0, z, yaw);
  car.v.set(0, 0, speed);
  return { key, car };
}
function restingBall(f) {
  const b = f.makeBall();
  b.p.y = f.BR + f.BALL_MARGIN;
  return b;
}

test('all standard starts are mirrored and driving straight reaches the kickoff ball', () => {
  const f = fixture();
  const input = { thr: 1, boost: true, steer: 0, roll: 0, pitch: 0 };
  for (const team of [0, 1]) for (let slot = 0; slot < 5; slot++) {
    const b = restingBall(f), player = { key: 'a', car: f.makeCar() };
    const spot = f.kickSpot(team, slot, 3);
    const opposite = f.kickSpot(1-team, slot, 3);
    assert.equal(spot[0] + opposite[0], 0);
    assert.equal(spot[1] + opposite[1], 0);
    f.resetCar(player.car, ...spot);
    for (let tick = 0; tick < 480; tick++) {
      f.stepCar(player.car, input, f.STEP, false);
      f.stepBall(b, f.STEP);
      if (f.resolveBallContacts(b, [player])) break;
    }
    assert.ok(b.v.z * (team ? -1 : 1) > 15, 'slot ' + slot);
  }
});

test('a simultaneous challenge is independent of which car is simulated first', () => {
  const f = fixture();
  for (const speed of [25, 46]) {
    const shot = reverse => {
      const b = restingBall(f);
      const players = [carAt(f, 'blue', -3.09, 0, 46), carAt(f, 'orange', 3.09, Math.PI, -speed)];
      f.resolveBallContacts(b, reverse ? players.reverse() : players);
      return b;
    };
    const a = shot(false), b = shot(true);
    for (const key of ['p', 'v', 'w']) assert.ok(a[key].distanceTo(b[key]) < 1e-8);
    assert.ok(a.v.y > 0);
    if (speed === 46) assert.ok(Math.abs(a.v.z) < 1e-8);
    else assert.ok(a.v.z > 0);
  }
});

test('rolling contact settles, a turf pinch stays above the field and a skim stays gentle', () => {
  const f = fixture(), b = restingBall(f);
  for (let i = 0; i < 120; i++) f.stepBall(b, f.STEP);
  assert.equal(b.v.length(), 0);
  const player = carAt(f, 'blue', 0, 0, 46), c = player.car;
  c.ground = false;
  c.p.y = 5 - c.ho[1]; c.v.x = 0.025;
  b.p.set(c.h[0] + f.BR - 0.0001, 5, c.ho[2]);
  f.resolveBallContacts(b, [player]);
  assert.ok(b.v.length() < 0.1);
  const floor = restingBall(f);
  c.p.y = floor.p.y + f.BR - c.ho[1] + c.h[1] - 0.1;
  c.v.set(0, -30, 0);
  f.resolveBallContacts(floor, [player]);
  assert.ok(floor.p.y >= f.BR + f.BALL_MARGIN && floor.v.y >= 0);
});

test('a fast shot clips either post, a clear shot scores, and a delayed snapshot rebounds off the wall', () => {
  const f = fixture();
  for (const side of [-1, 1]) {
    const b = restingBall(f);
    b.p.set(side * (f.GW - f.BR - f.BALL_MARGIN + 0.05), f.GH / 2, f.L - 3.6);
    b.v.z = f.BALL_MAX;
    for (let i = 0; i < 6; i++) f.stepBall(b, f.STEP);
    assert.ok(b.v.x * side < -10);
    assert.ok(b.w.length() <= f.BALL_WMAX + 1e-8);
    b.p.set(0, 4, side * (f.L + f.BR + 0.09));
    assert.equal(f.scoringTeam(b), side > 0 ? 0 : 1);
  }
  const p = f.predictHostBall([f.W - 3, 12, 0, 60, 0, 0, 0, 0, 0], 0.1);
  assert.ok(p.p.x < f.W - f.BR && p.v.x < -25);
  assert.equal(f.ball.floorFrame, undefined);
});

test('a ceiling rebound uses the actual arena height for both the match and the remote prediction', () => {
  const f = fixture(), b = restingBall(f);
  b.p.set(0, f.H - f.BR - 1, 0);
  b.v.set(14, 48, 3);
  const packet = [...b.p.toArray(), ...b.v.toArray(), ...b.w.toArray()];
  f.stepBall(b, f.STEP);
  assert.ok(b.v.y > 0, 'the ball still has room to rise');
  for (let i = 1; i < 8; i++) f.stepBall(b, f.STEP);
  assert.ok(b.p.y < f.H - f.BR && b.v.y < -15);
  const remote = f.predictHostBall(packet, f.STEP * 8);
  for (const key of ['p', 'v', 'w']) assert.ok(b[key].distanceTo(remote[key]) < 1e-7);
});

test('an online frame straddling GO gives both sides only the time left to drive', () => {
  const f = fixture();
  Object.assign(f, {
    mode: 'online', fin: Number.isFinite, lastG: { k: 3, mid: 'same' },
    hostClock: { start: 5000 }, performance: { now: () => 5000 }
  });
  for (const fps of [15, 20, 24, 30, 60, 120]) for (const host of [true, false]) {
    const dt = 1 / fps;
    Object.assign(f.match, { k: 3, mid: 'same', ph: 'countdown', kt: 0, pt: dt * 0.4 });
    f.performance.now = () => 5000 + dt * 600;
    f.isAuthority = host;
    f.acc = f.STEP / 2;
    assert.ok(Math.abs(f.kickoffDriveTime(dt) - dt * 0.6) < 1e-8);
    assert.deepEqual([f.match.ph, f.match.pt, f.match.kt, f.acc], ['play', 0, 0, 0]);
    assert.equal(f.kickoffDriveTime(dt), dt, 'the following frame runs normally');
  }
  f.match.ph = 'countdown';
  f.lastG.mid = 'earlier';
  f.performance.now = () => 6100;
  assert.equal(f.kickoffDriveTime(0.02), 0.02);
  assert.equal(f.match.ph, 'countdown', 'ignore an old deadline');
  f.lastG.mid = 'same';
  f.performance.now = () => 4999;
  f.kickoffDriveTime(0.04);
  assert.equal(f.match.ph, 'countdown', 'no driving before GO');
});

test('an early kickoff packet lets the local car finish contact before acknowledgment', () => {
  const f = fixture(), order = [];
  const home = carAt(f, 'blue', -4, 0, 40);
  const data = { tm: 1, h: { k: 8, n: 1 }, g: { mid: 'test', k: 8, kt: 1 } };
  const remote = { peer: 'orange', presence: data };
  f.me.car = home.car; f.me.team = 0;
  Object.assign(f.match, { ph: 'play', mid: 'test', k: 8, kt: 0 });
  Object.assign(f, {
    mode: 'online', acc: 0, ball: restingBall(f), hostPeer: remote, game: { peers: () => [remote] },
    remotes: new Map([['orange', {}]]), hitSeen: new Map([['orange', 0]]),
    netPre(now, dt = 0) { order.push(dt ? 'read' : 'ack'); },
    simulate() { order.push('drive'); }, netSend() { order.push('send'); }
  });
  function run(expected) {
    order.length = 0;
    f.playFrame(1 / 24, 2);
    assert.deepEqual(order, expected);
  }
  for (const host of [true, false]) {
    f.isAuthority = host;
    run(['drive', 'ack', 'send']);
    const normal = ['read', 'drive', 'send'];
    f.match.kt = 1; run(normal); f.match.kt = 0;
    f.match.k = 9; run(normal); f.match.k = 8;
    home.car.p.x = 2; run(normal); home.car.p.x = 0;
    home.car.p.z = -16; run(normal); home.car.p.z = -4;
    data.tm = 0; run(normal); data.tm = 1;
  }
});

test('online kickoffs use the oncoming car once, accounting for the trip via the relay', () => {
  for (const lagMs of [15, 50, 100, 150]) for (const path of ['straight', 'wide', 'stopped', 'stale']) {
    const f = fixture();
    const home = carAt(f, 'blue', -3.09, 0, 40);
    home.team = 0;
    const away = carAt(f, 'orange', 3.09 + 40 * lagMs / 1000, Math.PI, -40);
    const r = { key: away.key, team: 1, body: 0, lagMs, sentMs: path === 'stale' ? 1520 : 2000,
      tp: away.car.p, tq: away.car.q, tv: away.car.v };
    if (path === 'wide') r.tp.x = 4;
    if (path === 'stopped') r.tv.z = 0;
    const original = r.tp.clone();
    const b = restingBall(f);
    Object.assign(f, { mode: 'online', isAuthority: true, acc: 0, ball: b, remotes: new Map([[r.key, r]]) });
    f.resolveBallContacts(b, [home]);
    if (path === 'straight') {
      assert.equal(b.duel.key, 'orange');
      assert.ok(b.duel.hit && b.v.y > 0);
      assert.ok(Math.abs(b.v.z) < 1e-7);
    } else {
      assert.ok(b.v.z > 30, path);
      assert.equal(b.duel, undefined);
    }
    assert.ok(r.tp.equals(original), 'prediction must leave the last remote snapshot intact');
  }
});

test('the ball must fully cross the line and the right side scores in either direction', () => {
  const f = fixture(), b = restingBall(f);
  for (const side of [-1, 1]) {
    b.p.set(0, 3, side * (f.L + f.BR + 0.0849));
    assert.equal(f.scoringTeam(b), -1);
    b.v.set(0, 0, side * 40);
    f.stepBall(b, f.STEP);
    assert.equal(f.scoringTeam(b), side === 1 ? 0 : 1);
  }
});

test('a new kickoff clears a previous car touch and uses the new ball size and mode', () => {
  const f = fixture(), c = f.makeCar(0), p = new Vector3();
  c.touchT = 1.99; c.hitCD = 0.05;
  f.resetCar(c, 0, -5, 0);
  assert.equal(c.hitCD, 0);
  assert.ok(c.touchT < 0);
  for (const [size, scale] of [[1, 1.5], [2, 0.75], [0, 1]]) {
    f.match.mut[3] = size;
    f.setBallRules();
    f.kickBallPos(p);
    assert.equal(p.y, f.BR * scale + f.BALL_MARGIN);
    const b = f.makeBall();
    b.p.copy(p);
    f.stepBall(b, f.STEP);
    assert.ok(b.p.equals(p) && b.v.lengthSq() === 0);
  }
  f.match.mut[6] = 1;
  f.setBallRules();
  f.match.s = [1, 0];
  for (const last of [0, 1]) {
    f.match.lg = last;
    f.kickBallPos(p);
    assert.ok(last === 0 ? p.z > 0 : p.z < 0);
    for (const team of [0, 1]) {
      const [x, z, yaw] = f.kickSpot(team, 0, 4);
      assert.ok(Math.abs(x * Math.cos(yaw) - (z - p.z) * Math.sin(yaw)) < 1e-8);
    }
  }
});

test('the travel estimate tolerates a missing ping, render queue delay, jitter and clock differences', () => {
  const game = { connectionInfo: () => ({ pingMs: 0 }) };
  const ctx = {
    game, fin: Number.isFinite, clamp: (x,a,b) => Math.max(a, Math.min(b,x)),
    match: { ph: 'countdown', k: 2, mid: 'round-two' },
    performance: { now: () => 6200 }, Date: { now: () => 36000 }
  };
  const {trackTrip, travelMs, snapTime} = vm.runInNewContext([
    part('function snapTime(', 'function pushSnap('),
    part('function relayPing()', 'function netPre('),
    '({trackTrip, travelMs, snapTime})'
  ].join('\n'), ctx);
  const r = {}, pr = { ping: 0, echo: 6020 };
  trackTrip(r, pr, 35980);
  assert.equal(travelMs(pr, r.trip), 80, 'twenty ms in the render queue do not count towards the trip');
  assert.equal(snapTime(r, 782733, 35980), 6180, 'a different performance clock is mapped to local time');
  trackTrip(r, {echo: 5940}, 35980);
  assert.ok(Math.abs(r.trip - 80) < 1, 'one slow packet cannot move the countdown by a frame');
  assert.equal(travelMs({ping: 1e9}, 1e9), 160);
  ctx.match.k++;
  trackTrip(r, {echo: 5920}, 35980);
  assert.equal(r.trip, 130, 'the previous leg is not reused after a connection change');
});

test('a kickoff has one clock edge for a last-second equalizer, including overtime', () => {
  const ctx = {
    match: { ph:'replay', pt:0.01, tl:0, kt:1, k:4, s:[2,2], ot:false },
    viewer: false, training: null, freePlay: false, mode:'offline',
    manageBots() {}, skipVotes: () => [0,0], mercyWin: () => false,
    ball: {p:new Vector3(0,2,0),v:new Vector3()}, kickBallPos() {},
    snowOn:false, hoopsOn:false, dropOn:false, BR:1.825, L:102.4, UU:0.02
  };
  const update = vm.runInNewContext(part('function ballGrounded()', '// ---------- replay recorder') + '\n authorityMatch', ctx);
  update(1/60);
  assert.deepEqual([ctx.match.k,ctx.match.ph,ctx.match.pt,ctx.match.ot,ctx.match.kt],[5,'countdown',3,true,0]);
  for (let i=0;i<90;i++) update(1/30);
  assert.equal(ctx.match.ph,'play');
  update(1/30);
  assert.equal(ctx.match.tl,0);
  ctx.match.kt=1;
  update(1/30);
  assert.equal(ctx.match.tl,1/30);
});

test('the replay format preserves half turns and still reads clips saved before trim paint', () => {
  const ctx = {
    V3:Vector3, Q:Quaternion, DS_TILES:[], fin:Number.isFinite, cleanName:String,
    clamp:(v,lo,hi)=>Math.max(lo,Math.min(hi,v)),
    okPaint:x=>Number.isFinite(x)?x:-1,okFinish:x=>x||0,okTop:x=>x||0,okAnt:x=>x||0,
    CARS:[{}],TRAILS:[{}],DECALS:[{}],WHEELS:[{}],RU:[null]
  };
  const {packClip,unpackClip} = vm.runInNewContext(part('function packClip(', 'function saveReplay()') + '\n({packClip,unpackClip})', ctx);
  const q=new Quaternion(0,1,0,0);
  const clip=packClip([{t:1,b:[0,2,0],bq:q,cars:[{k:'me',p:new Vector3(),q,paint:0,paint2:0x124a81}]}]);
  const frame=unpackClip(clip)[0];
  assert.ok(frame.bq.equals(q) && frame.cars[0].q.equals(q));
  assert.equal(frame.cars[0].paint2,0x124a81);
  clip.meta[0].pop();
  assert.equal(unpackClip(clip)[0].cars[0].paint2,-1);
});
