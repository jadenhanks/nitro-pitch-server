import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {html} from './served-game.mjs';

function display(userAgent, devicePixelRatio = 1) {
  const ctx = vm.createContext({
    navigator: {userAgent}, devicePixelRatio, innerWidth:1366, innerHeight:768,
    settings:{quality:3}, document:{hidden:false}, isTouch:false,
    renderer:{getPixelRatio:()=>ctx.ratio}, beams:{}, crowd:{mesh:{}},
    sfx:{setVolume(){},setMusic(){}}, changes:0
  });
  const part = (from,to) => html.slice(html.indexOf(from),html.indexOf(to,html.indexOf(from)));
  vm.runInContext([
    part('const chromeOS =', 'const renderer = new THREE.WebGLRenderer'),
    'let displayReady = false; function resize(){globalThis.ratio=displayRatio(); changes++;}',
    part('let perfLite = chromeOS','const SLIDERS ='),
    part('// Auto graphics: shed','function frame(t)'),
    'applyDisplaySettings();'
  ].join('\n'),ctx);
  ctx.seconds = (fps,n) => { for(let i=0;i<fps*n;i++)ctx.autoQuality(1/fps); };
  return ctx;
}

test('Chromebook Auto starts light, backs off under load and recovers only after sustained headroom',()=>{
  const d=display('Mozilla/5.0 (X11; CrOS x86_64 16093.0.0)',2);
  assert.equal(d.crowd.mesh.visible,false);
  assert.equal(d.ratio,0.8);
  d.seconds(32,5);
  assert.ok(d.ratio>0.6 && d.ratio<0.65);
  const changes=d.changes;
  d.seconds(32,3);
  d.seconds(64,5);
  assert.equal(d.changes,changes);
  d.seconds(64,15);
  assert.ok(d.ratio>0.9 && d.ratio<=1);
  d.innerWidth=1920; d.innerHeight=1080;
  assert.equal(d.displayRatio(),2/3);
});

test('manual graphics stay fixed and desktop Auto handles sustained slow frames',()=>{
  const d=display('X11; Linux x86_64',2);
  assert.equal(d.crowd.mesh.visible,true);
  d.document.hidden=true; d.seconds(32,4); assert.equal(d.ratio,1.5);
  d.document.hidden=false; d.seconds(32,2);
  assert.equal(d.crowd.mesh.visible,false);
  for(const [quality,ratio] of [[2,2],[1,1.5],[0,Math.sqrt(960*540/(1366*768))]]){
    d.settings.quality=quality; d.applyDisplaySettings(); d.seconds(32,4);
    assert.equal(d.ratio,ratio);
    assert.equal(d.beams.visible,quality!==0);
  }
});
