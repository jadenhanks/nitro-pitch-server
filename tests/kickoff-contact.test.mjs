import assert from 'node:assert/strict';
import test from 'node:test';
import vm from 'node:vm';
import {Quaternion, Vector3} from 'three';
import {html} from './served-game.mjs';

const claimCode = html.slice(html.indexOf('if (!hitSeen.has(p.peer))'), html.indexOf('    }\n  }\n  for (const k of [...remotes.keys()]') + 5);
function claim({delay, team = 1, kick = 7, distance = 4}) {
  const ball = {p: new Vector3(0, 2, distance), v: new Vector3(0, 0, 28), w: new Vector3()};
  const hitSeen = new Map([['guest', 1]]);
  let touchesApplied = 0;
  const ctx = {p: {peer:'guest'}, pr: {h:{p:[0,2,0], v:[0,0,-28], k:kick}}, hn:2,
    r:{team}, match:{ph:'play', k:7}, ball, hitSeen, isAuthority:true, W:82,L:102,GD:15,BR:1.84,
    BALL_MAX:120, V3:Vector3, _t:new Vector3(), touches:[{key:'host', team:0,t:1-delay}],
    nowS:()=>1, performance:{now:()=>1000}, snapTime:()=>1000-delay*1000,
    clamp:(x,a,b)=>Math.max(a,Math.min(b,x)), okArr:(a,n)=>Array.isArray(a)&&a.length>=n,
    onTouch:()=>touchesApplied++, sfx:{hit(){}}, moveBallTo:(p,v)=>{ball.p.copy(p);ball.v.copy(v);}};
  vm.runInNewContext(claimCode, ctx);
  return {ball,touchesApplied,ack:hitSeen.get('guest')};
}
for (const delay of [0.04,0.14,0.18,0.24]) {
  for (const team of [0,1]) test('Remote contact keeps ball position at '+delay+' s, team '+team, ()=>{
    const result=claim({delay,team});
    assert.equal(result.touchesApplied,1);
    assert.equal(result.ball.p.z,4);
    assert.ok(result.ball.v.length()<=120);
  });
}
test('A late hit from the previous kickoff is acknowledged and discarded',()=>{
  const r=claim({delay:0.18,kick:6});
  assert.equal(r.ack,2);assert.equal(r.touchesApplied,0);assert.equal(r.ball.v.z,28);
});
test('A distant hit cannot relocate the ball',()=>{
  const r=claim({delay:0.18,distance:75});
  assert.equal(r.touchesApplied,0);assert.equal(r.ball.p.z,75);
});

const carBallSource = html.slice(html.indexOf('function hitboxCentre('), html.indexOf('// a = attacker'));
for (const [name, local, normal] of [
  ['centre', [0,0,0], [0,1,0]], ['side', [-0.98,0,0], [-1,0,0]],
  ['nose', [0,0,1.99], [0,0,1]], ['underbody', [0,-0.38,0], [0,-1,0]]
]) test('Embedded ball clears the rotated car in one step at the '+name, ()=>{
  const ctx = {snowOn:false,BR:1.84,_qi:new Quaternion(),clamp:(v,a,b)=>Math.max(a,Math.min(b,v))};
  for (const key of ['_hc','_l','_cl','_n','_t','_bp1','_bp2','_bp3']) ctx[key]=new Vector3();
  const car = {ground:true,h:[1,.4,2],ho:[0,.3,.2],q:new Quaternion().setFromAxisAngle(new Vector3(1,0,0),0.7),
    p:new Vector3(5,8,3),v:new Vector3(),w:new Vector3()};
  const center = new Vector3(...car.ho).applyQuaternion(car.q).add(car.p);
  const ball = {p:new Vector3(...local).applyQuaternion(car.q).add(center),v:new Vector3(),w:new Vector3()};
  const hit = vm.runInNewContext(carBallSource+'\ncarBall',ctx);
  hit(car,ball);
  const localPos = ball.p.clone().sub(center).applyQuaternion(car.q.clone().invert());
  const n = new Vector3(...normal);
  assert.ok(Math.abs(localPos.dot(n) - (Math.abs(n.x)*car.h[0]+Math.abs(n.y)*car.h[1]+Math.abs(n.z)*car.h[2]+ctx.BR))<1e-8);
  const after=ball.p.clone();hit(car,ball);assert.ok(ball.p.distanceTo(after)<1e-8);
});
