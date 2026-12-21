import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {read,html} from './served-game.mjs';

const script=await read('public/progress-api.js');
test('a broken load after refresh cannot install a partial profile or save through another account',async()=>{
 let uid='player-a',result,requests=0;
 const window={npAccounts:{user:()=>({uid}),token:async()=>uid,leaderboard:{}}};
 vm.runInNewContext(script,{window,AbortSignal,fetch:async()=>{requests++;return Response.json(result)}});
 const api=window.NPProgressAPI,store=api.store(),updates=[];
 api.listen(p=>updates.push(p));
 const profile={rev:18,xp:72000,coins:4312,own:{body:[512],decal:[100]},drops:[4],rk:Array.from({length:3},()=>({m:1980,p:56}))};
 result={profile,rev:18};assert.deepEqual(await store.load(),profile);
 for(const response of [{},{profile:{xp:0},rev:19},{profile:{...profile,coins:null},rev:18}]){
  result=response;await assert.rejects(store.load(),/incomplete save/);
 }
 assert.equal(updates.length,1);assert.equal(api.revision(),18);
 uid='player-b';const before=requests;
 await assert.rejects(store.save(profile),/account changed/);assert.equal(requests,before);
});
test('production releases keep the account database, mirror, and existing browser save keys',async()=>{
 const config=JSON.parse((await read('wrangler.jsonc')).replace(/^\s*\/\/.*$/gm,''));
 assert.equal(config.name,'nitropitch');
 assert(config.durable_objects.bindings.some(b=>b.name==='PROGRESS'&&b.class_name==='Progress'));
 assert(config.migrations.some(m=>m.tag==='v3'&&m.new_sqlite_classes.includes('Progress')));
 const worker=await read('src/progress.js');
 for(const id of ['accounts-v1','accounts-backup-v1'])assert(worker.includes("idFromName('"+id+"')"));
 assert(html.includes('localStorage.getItem("np-profile")'));
 assert(html.includes('localStorage.setItem("np-profile", JSON.stringify(profile))'));
});
test('the website account store requires the progress service even when an old Firestore save exists',()=>{
 assert.match(html,/if \(!window\.NPProgressAPI\) throw new Error\([^\n]+\);\s+return window\.NPProgressAPI\.store\(\);/);
 assert(!html.includes('const ref = fs.collection("players").doc(fu.uid);'));
});
