import {DurableObject} from 'cloudflare:workers';
import {ApiError,reply,identify,readJson,firebaseDoc,ADMIN_UID} from './firebase-auth.js';
import {catalog,Ranked,economy,levelInfo} from './reward-rules.js';
import {questDropRar,MATCH_DROP_CHANCE,matchDropRar} from './quest-drops.js';
import {cleanEv,snowQuests,openChristmasDrop,claimAdvent} from './snowdrift.js';
import {paintedDrop,PAINTED_DROP_CHANCE,migratePainted,PAINTS} from './paints.js';
import {badName,safeName,filterText} from './moderation.js';
import {MATCH_SECONDS} from './room-guard.js';
import {shopNow} from './shop-catalog.js';
const ID=/^[A-Za-z0-9_-]{1,128}$/, midOK=/^[A-Za-z0-9_-]{1,80}$/;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const n=(v,max=1e9)=>Number.isFinite(v)?clamp(Math.trunc(v),0,max):0;
const cosmetics={body:'body',decal:'decal',wheel:'wheel',trail:'boost',boom:'boom',finish:'paint',topper:'topper',antenna:'antenna',title:'title',banner:'banner'};
function usableAccount(p){
 return Number.isSafeInteger(p?.rev)&&p.rev>0&&Number.isFinite(p.xp)&&Array.isArray(p.own?.body)&&
  Array.isArray(p.own?.decal)&&Array.isArray(p.drops)&&Array.isArray(p.rk)&&p.rk.length===3&&
  p.rk.every(rank=>Array.isArray(rank)&&rank.length===5&&rank.every(Number.isFinite));
}
export function cleanProfile(raw={}){
 const p={xp:0,pxp:0,pxc:0,qn:0,games:0,wins:0,goals:0,saves:0,mvps:0,dlv:0,cm:500,rt:-1,rk:[0,1,2].map(()=>[500,0,0,0,-1]),own:{},drops:[],qs:null,ab:null,cv:2,paint:-1,name:'',fr:[]};
 for(const key of ['xp','pxp','pxc','qn','games','wins','goals','saves','mvps','dlv'])p[key]=n(raw[key]);
 p.cm=Number.isFinite(raw.cm)?n(raw.cm,4000):500;p.rt=Number.isFinite(raw.rt)?clamp(Math.trunc(raw.rt),-1,7):-1;
 p.rk=[0,1,2].map(i=>{let r=raw.rk?.[i];if(r&&!Array.isArray(r))r=[r.m,r.p,r.w,r.l,r.pk];return Array.isArray(r)?[n(r[0],4000),n(r[1]),n(r[2]),n(r[3]),clamp(Number.isFinite(r[4])?Math.trunc(r[4]):-1,-1,21)]:[500,0,0,0,-1];});
 for(const[k,list]of Object.entries(catalog))p.own[k]=Array.isArray(raw.own?.[k])?[...new Set(raw.own[k].filter(i=>Number.isInteger(i)&&list[i]&&!list[i].admin&&!list[i].shop))]:[];
 p.drops=Array.isArray(raw.drops)?raw.drops.filter(i=>Number.isInteger(i)&&i>=2&&i<=6).slice(0,200):[];
 if(raw.qs&&typeof raw.qs==='object')p.qs=economy(p).cleanQuests(raw.qs);
 p.name=typeof raw.name==='string'?raw.name.slice(0,14):'';p.settings=typeof raw.settings==='string'?raw.settings.slice(0,20000):'';
 for(const[field,kind]of Object.entries(cosmetics))p[field]=catalog[kind][raw[field]]?raw[field]:0;
 if(Number.isInteger(raw.paint))p.paint=clamp(raw.paint,-1,0xffffff);
 if(Number.isInteger(raw.paint2))p.paint2=clamp(raw.paint2,-1,0xffffff);
 p.fr=Array.isArray(raw.fr)?raw.fr.filter(x=>typeof x==='string').slice(0,50):[];
 p.ev=cleanEv(raw.ev);
 if(Array.isArray(raw.pp)){p.pp=raw.pp;migratePainted(p,catalog);}
 return p;
}
function cloud(p){return {...p,rk:p.rk.map(([m,p,w,l,pk])=>({m,p,w,l,pk})),level:levelInfo(p.xp).lv};}
function publicRow(p,uid){const best=p.rk.filter(r=>r[1]>=5).sort((a,b)=>b[0]-a[0])[0];return {uid,saveRev:p.rev,saveGeneration:p.migratedAt,name:p.name||p.username||'Player',mmr:best?.[0]??0,rank:best?Ranked.info(best[0]).idx:-1,wins:p.wins,goals:p.goals,level:levelInfo(p.xp).lv,ti:p.title,bn:p.banner,clanId:p.clanId||''};}
function permission(p,k,i,uid){const it=catalog[k]?.[i];if(!it)return false;if(it.admin)return uid===ADMIN_UID||(p.adminItems||[]).includes(k+':'+i);if(p.own[k]?.includes(i))return true;if(it.ev||it.shop)return false;if(it.lead)return !!p.clanId&&p.clanRole==='owner';if(it.clan)return !!p.clanId; // Clan level visuals are additionally vetted by the Firebase clan client.
 if(it.tier>=0)return p.rt>=it.tier;if(it.qn)return p.qn>=it.qn;if(it.pass)return economy(p).passTier()>=it.pass;if(it.drop)return false;return levelInfo(p.xp).lv>=(it.lv||1);}
// trading: drop items, painted cars, and anything else you own only because it was given to you (an admin gift).
// Not admin designs, event or clan items, or items your level / rank / quests / pass would unlock anyway (trading
// those away would copy them).
function tradeOK(p,k,i){const it=catalog[k]?.[i];if(!it||it.admin||it.ev||it.clan||it.lead||!p.own[k]?.includes(i))return false;if(it.drop||it.painted)return true;
 if(it.tier>=0)return !(p.rt>=it.tier);if(it.qn)return !((p.qn|0)>=it.qn);if(it.pass)return !(economy(p).passTier()>=it.pass);return levelInfo(p.xp).lv<(it.lv||1);}
export function awardMatch(p,e,now=Date.now(),averages=[500,500],random=Math.random){
 const E=economy(p,now);E.ensureQuests();const qBefore=[...p.qs.dq,...p.qs.wq].map(q=>q.d);const before=levelInfo(p.xp),passFrom=E.passTier(),st=e.st;
 const k=e.online?1:.5,part=Math.round(150*k),wb=e.won?Math.round(200*k):0,perf=Math.round(st[0]*k),mv=e.mvp?Math.round(100*k):0;
 const tier=p.rk.filter(r=>r[1]>=5).reduce((a,r)=>Math.max(a,Ranked.info(r[0]).tier),-1),mult=Ranked.xpMult(tier),base=part+wb+perf+mv,bonus=Math.round(base*(mult-1));
 const lines=[['Match played',part],['Win bonus',wb],['Performance',perf]];if(mv)lines.push(['MVP',mv]);if(bonus)lines.push(['Rank bonus ×'+mult,bonus,true]);
 p.xp+=base+bonus;p.games++;if(e.won)p.wins++;p.goals+=st[1];p.saves+=st[3];if(mv)p.mvps++;
 const quests=E.advanceQuests({...e,mvp:!!mv});for(const q of quests){p.xp+=q.xp;lines.push([q.text,q.xp,true]);}
 // a drop for every quest finished in this match (harder quests: better drops), and sometimes a bonus drop
 const extraDrops=[];[...p.qs.dq.map(q=>[q,false]),...p.qs.wq.map(q=>[q,true])].forEach(([q,weekly],n)=>{if(q.d&&!qBefore[n]){const rar=questDropRar(q.k,q.t,weekly);E.addDrop(rar);extraDrops.push([(weekly?'Weekly':'Daily')+' quest reward!',rar]);}});
 if(random()<MATCH_DROP_CHANCE){const rar=matchDropRar(random);E.addDrop(rar);extraDrops.push(['Lucky drop from this match!',rar]);}
 const xp0=p.xp,px=base+bonus+quests.reduce((s,q)=>s+q.px,0),tiers=E.addPassXp(px);if(p.xp>xp0)lines.push(['Nitro Pass rewards',p.xp-xp0,true]);
 const snow=snowQuests(p,now,quests.length);
 let rank=null;
 if(e.ranked&&[1,2,3].includes(e.playlist)){
  const r=p.rk[e.playlist-1],b={mmr:r[0],played:r[1],info:Ranked.info(r[0])},rt0=p.rt,d=Ranked.delta(averages[e.team],averages[1-e.team],e.won,r[1]);
  r[0]=clamp(r[0]+d,0,4000);r[1]++;r[e.won?2:3]++;const after={mmr:r[0],played:r[1],info:Ranked.info(r[0])};
  if(r[1]>=5){r[4]=Math.max(r[4],after.info.idx);p.rt=Math.max(p.rt,after.info.tier);}
  rank={pl:e.playlist,d,won:e.won,before:b,after,placedNow:b.played<5&&after.played>=5,newTiers:Array.from({length:Math.max(0,p.rt-rt0)},(_,i)=>rt0+i+1)};
  // a rank-up drop for each rank tier reached for the first time (Bronze/Silver Rare ... Supersonic Legend Black Market)
  for(const t of rank.newTiers)E.addDrop([2,2,3,3,4,4,5,6][t]??2);
 }else if(e.online&&e.kind==='casual')p.cm=clamp(p.cm+Math.round(15*((e.won?1:0)-1/(1+10**((averages[1-e.team]-averages[e.team])/400)))),0,4000);
 p.ab=null;const drops=E.grantLevelDrops();
 // Nitro Coins: a match (half offline), a win, goals (up to 5), MVP, each quest finished (50 daily, 200 weekly), each level
 const cMatch=Math.round((20+(e.won?20:0)+5*Math.min(5,st[1]|0)+(mv?10:0))*k),cQuest=quests.reduce((s,q)=>s+(/^Weekly/.test(q.text)?200:50),0),cLevel=100*Math.max(0,levelInfo(p.xp).lv-before.lv),coinsEarned=cMatch+cQuest+cLevel;p.coins=(p.coins|0)+coinsEarned;
 return {coins:{total:coinsEarned,match:cMatch,quests:cQuest,levels:cLevel},snow,before,after:levelInfo(p.xp),xpGain:lines.reduce((s,l)=>s+l[1],0),lines,kind:e.kind,rank,mid:e.mid,pass:{from:passFrom,tiers,px},quests,drops,extraDrops,clanContribution:{xp:(e.won?100:0)+20*st[1],wins:e.won?1:0,goals:st[1],cvw:0,cvl:0}};
}
/** Crossover gift (see the 'crossover' action): XP, Rocket Pass XP and three drops (rarity 4, 5 and 6). */
/** Item Shop rewarded-ad ladder (Nitro Coins per ad; starts over 2 UTC days after a run's first ad) and the shortest an ad can take. */
export const AD_LADDER=[10000,50000,100000,200000,300000],AD_DAYS=2,AD_MIN_MS=5000;
export const CROSSOVER={xp:10000,px:5000,drops:[4,5,6]};
export async function progressFetch(req,env){
 const url=new URL(req.url);if(!url.pathname.startsWith('/api/progress'))return null;
 try{
  if(req.method!=='POST')throw new ApiError('POST required',405);
  if(req.headers.get('Origin')!==url.origin)throw new ApiError('Not allowed',403);
  const body=await readJson(req),token=req.headers.get('Authorization')?.replace(/^Bearer /,'');const user=await identify(token);
  return env.PROGRESS.get(env.PROGRESS.idFromName('accounts-v1')).fetch(new Request('https://progress/action',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({body,token,user})}));
 }catch(e){return reply({error:e instanceof ApiError?e.message:'Progress service is unavailable. Please retry.'},e.status||503);}
}
export class Progress extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.tail=Promise.resolve();this.banCache=new Map();}
 async fetch(req){const run=this.tail.then(()=>this.run(req));this.tail=run.catch(()=>{});try{return await run;}catch(e){return reply({error:e instanceof ApiError?e.message:'Could not save progress. Please retry.'},e.status||503);}}
 // A rebuilt profile can still exist at p:uid with the rating from its old Firebase import.
 // Recover only playlists that still exactly match that import, using the same UID's earlier server checkpoint.
 async recoverRanks(uid,token,p){
  if(!p.migratedAt||p.rankCheckedFor===p.migratedAt)return;
  const prior=await this.backup('rank-source',uid,{migratedAt:p.migratedAt});
  if(prior===false)return; // Mirror unavailable: keep the current profile and retry on a later load.
  let changed=false;
  if(prior){
   let legacy;
   try{legacy=p.imported?await firebaseDoc('players/'+uid,token):{};}catch{return;}
   if(!legacy)return; // Retry if the original import cannot be verified.
   const baseline=cleanProfile(legacy);
   for(let i=0;i<3;i++){
    const current=p.rk[i],saved=prior.rk?.[i];
    if(!Array.isArray(saved)||saved.length!==5||!saved.every(Number.isInteger))continue;
    if(!current.every((v,j)=>v===baseline.rk[i][j]))continue;
    if(p.mmrGift?.pl===i+1&&p.mmrGift.at>=p.migratedAt)continue;
    if(saved[1]<=current[1]||saved[0]<=current[0]||saved[2]<current[2]||saved[3]<current[3])continue;
    p.rk[i]=saved.slice();p.rt=Math.max(p.rt,Math.floor(saved[4]/3));
    changed=true;
   }
  }
  p.rankCheckedFor=p.migratedAt;
  if(changed){p.rankRecoveredAt=Date.now();await this.save(uid,p);}
  else await this.ctx.storage.put('p:'+uid,p);
 }
 async load(user,token){
  const {uid}=user,key='p:'+uid;
  const until=this.banCache.get(uid)||0;if(until<Date.now()){if(await firebaseDoc('bans/'+uid,token)){const rec=await this.ctx.storage.get('ban:'+uid);throw new ApiError('This account is banned'+(rec?.reason?': '+rec.reason:''),403);};this.banCache.set(uid,Date.now()+60000);}
  let p=await this.ctx.storage.get(key);
  const damaged=p!=null&&!usableAccount(p);
  const lastRev=p?.rev||0;
  if(damaged)p=null;
  if(p&&migratePainted(p,catalog))await this.ctx.storage.put(key,p);
  // an admin-locked name always applies; an offensive saved name becomes a neutral Player1234
  if(p&&(p.nameLock&&p.name!==p.nameLock||!p.nameLock&&p.name&&badName(p.name))){p.name=p.nameLock||safeName(p.name);await this.ctx.storage.put(key,p);}
  if(!p){
   // A write that has not reached the remote mirror still has a transactional local checkpoint.
   const pending=await this.ctx.storage.get('pending-copy:'+uid);
   const row=await this.ctx.storage.get('lb:'+uid);
   const bk=pending || await this.backup('get',uid);
   if((!bk && (row||damaged)) || (bk && (!usableAccount(bk) || bk.rev<Math.max(row?.saveRev||0,lastRev) ||
      (row?.saveGeneration && bk.migratedAt!==row.saveGeneration)))){
    throw new ApiError('Your existing save is awaiting recovery. Please try again later.',503);
   }
   if(bk){
    p={...bk,rev:(bk.rev||0)+1,healedAt:Date.now()};
    await this.ctx.storage.transaction(tx=>this.writeAccount(tx,uid,p));
   }
  }
  if(!p){const raw=await firebaseDoc('players/'+uid,token);p=cleanProfile(raw||{});p.username=user.username;p.rev=1;p.migratedAt=Date.now();p.imported=!!raw;p.adminItems=(await firebaseDoc('adminItems/'+uid,token))?.items||[];const E=economy(p);E.ensureQuests();E.payPassXp();E.grantLevelDrops();await this.ctx.storage.transaction(tx=>this.writeAccount(tx,uid,p));}
  if(!p.clanChecked||Date.now()-p.clanChecked>60000){const membership=await firebaseDoc('clanMembers/'+uid,token);p.clanId=membership?.clanId||'';p.clanRole=membership?.role||'';p.clanChecked=Date.now();await this.ctx.storage.put(key,p);}
  if(!Number.isInteger(p.coins)){p.coins=500;await this.ctx.storage.put(key,p);}   // everyone starts with 500 Nitro Coins
  await this.recoverRanks(uid,token,p);
  if(p.bkRev!==p.rev)await this.checkpoint(uid,p);
  return p;
 }
 // The primary transaction commits first. Retry a failed mirror on the next load,
 // including for players who leave immediately after earning or spending items.
 async writeAccount(tx,uid,p){
  await tx.put('p:'+uid,p);
  await tx.put('lb:'+uid,publicRow(p,uid));
  await tx.put('pending-copy:'+uid,p);
 }
 async checkpoint(uid,p){
  if(await this.backup('put',uid,p)){
   p.bkRev=p.rev;
   await this.ctx.storage.transaction(async tx=>{
    await tx.put('p:'+uid,p);
    await tx.put('pending-copy:'+uid,null);
   });
  }
 }
 async backup(op,uid,p){
  try{
   const stub=this.env.PROGRESS.get(this.env.PROGRESS.idFromName('accounts-backup-v1'));
   const r=await stub.fetch(new Request('https://progress/bk-'+op,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid,p})}));
   if(!r.ok)throw new Error('Backup unavailable');
   const d=await r.json();
   if(op==='put')return d.ok===true;
   if(d.p===null || (d.p && Number.isFinite(d.p.xp)))return d.p;
   throw new Error('Invalid backup response');
  }catch{
   if(op==='get')throw new ApiError('Account backup unavailable. Please retry loading your save.',503);
   return false;
  }
 }
 async save(uid,p){p.rev=(p.rev||0)+1;await this.ctx.storage.transaction(async tx=>{await this.writeAccount(tx,uid,p);});await this.checkpoint(uid,p);}
 async run(req){
  const path=new URL(req.url).pathname;
  if(path==='/bk-put'||path==='/bk-get'||path==='/bk-rank-source'){
   const {uid,p}=await req.json();if(!ID.test(uid||''))return reply({error:'Invalid account'},400);
   if(path==='/bk-get')return reply({p:await this.ctx.storage.get('bk:'+uid)||null});
   if(path==='/bk-rank-source'){
    const active=await this.ctx.storage.get('bk:'+uid);
    const fromEarlier=q=>q&&q.migratedAt>0&&q.migratedAt<p?.migratedAt&&q.bkAt>0&&q.bkAt<=p.migratedAt;
    const source=fromEarlier(active)?active:await this.ctx.storage.get('previous:'+uid+':'+p?.migratedAt);
    return reply({p:fromEarlier(source)?source:null});
   }
   if(!p||typeof p!=='object'||!Number.isFinite(p.xp))return reply({error:'Invalid copy'},400);
   const old=await this.ctx.storage.get('bk:'+uid);
   // never let an emptier copy replace a fuller one (a rebuilt level-1 account can't overwrite the real backup)
   if(old && old.rev>p.rev)return reply({ok:false,kept:true});
   if(old&&(old.xp||0)>(p.xp||0)+50000&&(p.games||0)<(old.games||0))return reply({ok:false,kept:true});
   if(old?.migratedAt>0&&p.migratedAt>old.migratedAt&&old.bkAt<=p.migratedAt){
    // Preserve the last checkpoint from before the rebuild even after the new profile gains revisions.
    await this.ctx.storage.transaction(async tx=>{
     await tx.put('previous:'+uid+':'+p.migratedAt,old);
     await tx.put('bk:'+uid,{...p,bkAt:Date.now()});
    });
    return reply({ok:true});
   }
   await this.ctx.storage.put('bk:'+uid,{...p,bkAt:Date.now()});return reply({ok:true});
  }
  if(path==='/forfeit'){
   const {uid,room,mid,playlist}=await req.json();if(!ID.test(uid||'')||!/^np-m-[a-z0-9-]{1,50}$/.test(room||'')||!midOK.test(mid||'')||![1,2,3].includes(playlist))throw new ApiError('Invalid departure');
   const p=await this.ctx.storage.get('p:'+uid),key='match:'+uid+':'+room+':'+mid;if(!p||await this.ctx.storage.get(key))return reply({ok:true});
   const r=p.rk[playlist-1],d=Ranked.delta(r[0],r[0],false,r[1]);r[0]=Math.max(0,r[0]+d);r[1]++;r[3]++;p.ab=null;p.rev++;
   await this.ctx.storage.transaction(async tx=>{await this.writeAccount(tx,uid,p);await tx.put(key,{forfeit:true,at:Date.now()});});await this.checkpoint(uid,p);return reply({ok:true});
  }
  const {body:b,token,user}=await req.json();if(!user||!ID.test(user.uid))throw new ApiError('Invalid account',401);
  const uid=user.uid,p=await this.load(user,token),now=Date.now();const response=(extra={})=>reply({profile:cloud(p),rev:p.rev,...extra});
  // when the account last played (kept to the hour, for the admin's player list)
  if(!(p.seen>now-3600000)){p.seen=now;await this.ctx.storage.put('p:'+uid,p);}
  if(b.action==='load'){const E=economy(p);if(E.ensureQuests())await this.save(uid,p);return response();}
  // ---- admin: account restore. Accounts that go missing are rebuilt from the old Firestore baseline (load above), so a
  // loss shows up as many accounts (re)created in a short time. admin-accounts lists when accounts were created, per hour;
  // admin-restore rolls this whole store back to a moment in the last 30 days (Durable Object point-in-time recovery)
  // and returns a bookmark that undoes the restore.
  if(b.action==='admin-accounts'){
   if(uid!==ADMIN_UID)throw new ApiError('Only the admin can do that',403);
   const hours={},recentIds=[];let total=0,oldest=null,after;
   do{const page=await this.ctx.storage.list({prefix:'p:',limit:500,...(after?{startAfter:after}:{})});
    for(const[key,q]of page){after=key;total++;const t=+q?.migratedAt||0;if(t&&(oldest===null||t<oldest))oldest=t;
     if(t&&now-t<72*3600000){recentIds.push([key.slice(2),q.name||'',t]);const h=Math.floor(t/3600000)*3600000;const e=hours[h]||(hours[h]={n:0,first:t});e.n++;if(t<e.first)e.first=t;}}
    if(page.size<500)break;}while(true);
   let oldestMatch=null,after2;
   do{const page=await this.ctx.storage.list({prefix:'match:',limit:1000,...(after2?{startAfter:after2}:{})});
    for(const[key,r]of page){after2=key;const t=+r?.at||0;if(t&&(oldestMatch===null||t<oldestMatch))oldestMatch=t;}
    if(page.size<1000)break;}while(true);
   let bookmark=null;try{bookmark=await this.ctx.storage.getCurrentBookmark();}catch{}
   return reply({total,oldest,oldestMatch,hours:Object.entries(hours).map(([h,e])=>({hour:+h,n:e.n,first:e.first})).sort((x,y)=>x.hour-y.hour),pitr:!!bookmark,recent:b.ids?recentIds:undefined});
  }
  // admin-lookup: the stored records of some accounts (to find lost progress at an earlier restore point);
  // admin-put-back: write saved records back for accounts that were rebuilt after a loss (only rebuilt accounts, so a
  // newer real profile is never overwritten); the records come from admin-lookup at an earlier point in time
  // admin-players: every account that has ever signed in (the admin's Players tab)
  if(b.action==='admin-players'){
   if(uid!==ADMIN_UID)throw new ApiError('Only the admin can do that',403);
   const rows=[];let after;
   do{const page=await this.ctx.storage.list({prefix:'p:',limit:500,...(after?{startAfter:after}:{})});
    for(const[key,q]of page){after=key;if(!q)continue;
     const mmr=Math.round(Math.max(q.cm||0,...(q.rk||[]).map(r=>r?.[0]||0)));
     rows.push([key.slice(2),String(q.name||q.username||'').slice(0,30),levelInfo(q.xp||0).lv,q.wins|0,q.goals|0,mmr,q.games|0,+q.seen||0,+q.migratedAt||0,String(q.username||'').slice(0,30)]);}
    if(page.size<500)break;}while(true);
   return reply({players:rows});
  }
  if(b.action==='admin-lookup'){
   if(uid!==ADMIN_UID)throw new ApiError('Only the admin can do that',403);
   const ids=(Array.isArray(b.uids)?b.uids:[]).filter(x=>ID.test(String(x))).slice(0,200);
   const out={};for(const id of ids){const q=await this.ctx.storage.get('p:'+id);out[id]=q?(b.full?q:{xp:q.xp,games:q.games,wins:q.wins,name:q.name,rev:q.rev,migratedAt:q.migratedAt,imported:q.imported,own:Object.fromEntries(Object.entries(q.own||{}).map(([k,v])=>[k,v.length]))}):null;}
   return reply({accounts:out});
  }
  if(b.action==='admin-put-back'){
   if(uid!==ADMIN_UID)throw new ApiError('Only the admin can do that',403);
   const recs=b.records&&typeof b.records==='object'?b.records:{},since=Number(b.since)||0,done=[],skipped=[];
   for(const[id,rec]of Object.entries(recs).slice(0,200)){
    if(!ID.test(id)||!rec||typeof rec!=='object'||!Number.isFinite(rec.xp)){skipped.push(id);continue;}
    const cur=await this.ctx.storage.get('p:'+id);
    if(cur&&!(cur.migratedAt>=since)){skipped.push(id);continue;}       // only accounts rebuilt after the loss
    const q={...rec,rev:Math.max(rec.rev||0,cur?.rev||0)+1};
    await this.ctx.storage.transaction(async tx=>{await this.writeAccount(tx,id,q);});await this.checkpoint(id,q);done.push(id);
   }
   return reply({done,skipped});
  }
  if(b.action==='admin-restore'){
   if(uid!==ADMIN_UID)throw new ApiError('Only the admin can do that',403);
   const at=Number(b.at);let target=typeof b.bookmark==='string'&&b.bookmark.length<400?b.bookmark:null;
   if(!target&&!(at>now-30*86400000&&at<now))throw new ApiError('Pick a time in the last 30 days');
   let undo;
   try{undo=await this.ctx.storage.getCurrentBookmark();if(!target)target=await this.ctx.storage.getBookmarkForTime(at);await this.ctx.storage.onNextSessionRestoreBookmark(target);}
   catch(e){throw new ApiError('Restore is not available: '+String(e?.message||e).slice(0,160),503);}
   // restart the store so the restore takes effect (after this reply is sent)
   setTimeout(()=>{try{this.ctx.abort('account restore');}catch{}},250);
   return reply({ok:true,restoredTo:target,undo});
  }
  if(b.action==='save'){
   const d=b.profile||{};for(const[field,k]of Object.entries(cosmetics))if(Number.isInteger(d[field])&&permission(p,k,d[field],uid))p[field]=d[field];
   if(Number.isInteger(d.paint))p.paint=clamp(d.paint,-1,0xffffff);
   if(Number.isInteger(d.paint2))p.paint2=clamp(d.paint2,-1,0xffffff);
   if(typeof d.name==='string'&&!p.nameLock){const nm=d.name.replace(/[^\p{L}\p{N} _.\-]/gu,'').slice(0,14);if(!badName(nm))p.name=nm;}
   if(typeof d.settings==='string'&&d.settings.length<=20000){try{const v=JSON.parse(d.settings);if(v&&typeof v==='object'&&!Array.isArray(v))p.settings=d.settings;}catch{}}
   await this.save(uid,p);return response();
  }
  if(b.action==='leaderboard'){
   if(!['mmr','wins','goals','level'].includes(b.field))throw new ApiError('Unknown leaderboard');
   // Existing rankings remain visible as a frozen baseline. Once migrated, an account's server row always wins.
   const legacyKey=b.field==='level'?'legacy-level-leaderboard':'legacy-leaderboard';
   let legacy=await this.ctx.storage.get(legacyKey);
   if(!legacy){legacy=[];for(const field of b.field==='level'?['level']:['mmr','wins','goals']){
    const r=await fetch('https://firestore.googleapis.com/v1/projects/nitro-pitch/databases/(default)/documents:runQuery',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({structuredQuery:{from:[{collectionId:'leaderboard'}],orderBy:[{field:{fieldPath:field},direction:'DESCENDING'}],limit:100}}),signal:AbortSignal.timeout(12000)});
    if(!r.ok)throw new ApiError('Could not load rankings. Please retry.',503);
    for(const row of await r.json()){if(!row.document)continue;const f=row.document.fields||{},get=k=>f[k]?.stringValue??Number(f[k]?.integerValue??f[k]?.doubleValue??0);legacy.push({uid:row.document.name.split('/').at(-1),name:get('name'),mmr:get('mmr'),rank:get('rank'),wins:get('wins'),goals:get('goals'),level:get('level'),ti:get('ti'),bn:get('bn'),clanId:get('clanId')||''});}
   }await this.ctx.storage.put(legacyKey,legacy);}
   const field=b.field;const rows=new Map(legacy.map(x=>[x.uid,x]));let after;
   do{const page=await this.ctx.storage.list({prefix:'lb:',limit:1000,...(after?{startAfter:after}:{})});for(const[key,row]of page){rows.set(row.uid,row);after=key;}if(page.size<1000)break;}while(true);
   return reply({rows:[...rows.values()].filter(row=>field!=='level'||Number.isInteger(row.level)&&row.level>=1&&row.level<=100).sort((a,b)=>b[field]-a[field]||a.uid.localeCompare(b.uid)).slice(0,clamp(n(b.limit,100),1,100))});
  }
  // ---- private messages between accounts (pm-send, pm-inbox, pm-thread). Threads keep the last 100 messages per pair;
  // the inbox keeps the last 60 conversations. Swears are filtered; 1 message a second, 20 a minute.
  if(b.action==='pm-send'||b.action==='pm-inbox'||b.action==='pm-thread'){
   const ibKey=u=>'pmi:'+u,tKey=(x,y)=>'pmt:'+[x,y].sort().join('|');
   if(b.action==='pm-inbox'){const ib=await this.ctx.storage.get(ibKey(uid))||{};const peers=Object.entries(ib).map(([id,v])=>({id,...v})).sort((x,y)=>y.at-x.at);return reply({peers,unread:peers.reduce((n,x)=>n+(x.unread|0),0)});}
   const other=String(b.to||b.with||'');if(!ID.test(other)||other===uid)throw new ApiError('Pick someone to message');
   if(b.action==='pm-thread'){const msgs=await this.ctx.storage.get(tKey(uid,other))||[];const ib=await this.ctx.storage.get(ibKey(uid))||{};if(ib[other]?.unread){ib[other].unread=0;await this.ctx.storage.put(ibKey(uid),ib);}return reply({msgs});}
   const raw=String(b.text||'').replace(/\s+/g,' ').trim().slice(0,300);if(!raw)throw new ApiError('Write a message first');
   const q=await this.ctx.storage.get('p:'+other);if(!q)throw new ApiError("That player can't get messages yet",404);
   const sent=(this.pmRate||(this.pmRate=new Map())).get(uid)||[],recent=sent.filter(t=>now-t<60000);
   if(recent.length&&now-recent[recent.length-1]<1000||recent.length>=20)throw new ApiError('Slow down a little before sending more messages',429);
   recent.push(now);this.pmRate.set(uid,recent);
   const text=filterText(raw),msg=[uid,text,now],myName=String(p.name||'Player').slice(0,24),theirName=String(q.name||'Player').slice(0,24);
   const msgs=(await this.ctx.storage.get(tKey(uid,other))||[]).concat([msg]).slice(-100);
   const mine=await this.ctx.storage.get(ibKey(uid))||{},theirs=await this.ctx.storage.get(ibKey(other))||{};
   const trim=ib=>Object.fromEntries(Object.entries(ib).sort((x,y)=>y[1].at-x[1].at).slice(0,60));
   mine[other]={n:theirName,last:text,at:now,unread:0,me:true};theirs[uid]={n:myName,last:text,at:now,unread:Math.min(99,(theirs[uid]?.unread|0)+1),me:false};
   await this.ctx.storage.transaction(async tx=>{await tx.put(tKey(uid,other),msgs);await tx.put(ibKey(uid),trim(mine));await tx.put(ibKey(other),trim(theirs));});
   return reply({ok:true,msg});
  }
  if(b.action==='shop'){const sh=shopNow(catalog,now,PAINTS);return reply({...sh,now,coins:p.coins|0});}
  if(b.action==='leaderboard-get'){if(!ID.test(b.uid||''))throw new ApiError('Invalid player');return reply({row:await this.ctx.storage.get('lb:'+b.uid)||null});}
  // Idempotency keys survive refreshes and retrying a lost response.
  if(!midOK.test(b.id||''))throw new ApiError('Missing action ID');
  const receiptKey='paid:'+uid+':'+b.id,prior=await this.ctx.storage.get(receiptKey);
  if(prior){
   if(prior.action!==b.action || (b.action==='admin-coins' && (prior.result.recipient!==b.uid || prior.result.amount!==b.amount)))throw new ApiError('Action ID already used',409);
   return response(prior.result);
  }
  let result={},extraWrites={};
  if(b.action==='session-start'){
   if(!midOK.test(b.mid||''))throw new ApiError('Invalid match');
   if(p.session&&p.session.mid!==b.mid&&now-p.session.started<20000)throw new ApiError('A match is already starting',429);
   p.session={mid:b.mid,started:now,last:now,active:0,mut:Array.isArray(b.mut)?b.mut.slice(0,7):[0,0,0,0,0,0,0],rk:b.rk===1&&[1,2,3].includes(b.pl)?b.pl:0};
  }else if(b.action==='session-tick'){
   if(!p.session||p.session.mid!==b.mid||now-p.session.started>7200000)throw new ApiError('This practice session expired',409);
   p.session.active+=Math.min(20000,Math.max(0,now-p.session.last));p.session.last=now;
  }else if(b.action==='match'){
   let e;
   if(typeof b.room==='string'&&/^np-[mp]-[a-z0-9-]{1,50}$/.test(b.room)){
    const r=await this.env.ROOMS.get(this.env.ROOMS.idFromName(b.room)).fetch(new Request('https://room/_result',{method:'POST',body:JSON.stringify({uid,mid:b.mid})}));
    const data=await r.json();if(!r.ok)throw new ApiError(data.error||'Waiting for match confirmation',r.status);e=data;
   }else{
    const s=p.session;if(!s||s.mid!==b.mid||now-s.started>7200000)throw new ApiError('Practice session was not registered',409);
    const elapsed=(s.active+Math.min(20000,now-s.last))/1000,score=b.score,st=b.st;
    if(elapsed<20||!Array.isArray(score)||score.length!==2||!score.every(x=>Number.isInteger(x)&&x>=0&&x<=99)||!Array.isArray(st)||st.length!==6||!st.every(x=>Number.isInteger(x)&&x>=0)||st[0]>elapsed*25+500||st[1]>Math.max(...score)||st.slice(1).some(x=>x>elapsed/2+10))throw new ApiError('Practice result failed validation',422);
    // a ranked match ends early when a team leads by 5 (the mercy rule): every goal takes a kickoff, the goal and its replay
    const mercy=!!s.rk&&Math.abs(score[0]-score[1])>=5&&elapsed>=20+6*(score[0]+score[1]);
    const length=MATCH_SECONDS[s.mut[0]];if(!length||elapsed+20<length&&!mercy)throw new ApiError('Finish the practice match to earn rewards',422);
    // a ranked match filled with bots (not enough players online) still counts for rank, against bots at your own MMR
    e={mid:b.mid,st,score,won:score[0]>score[1],mvp:!!b.mvp,online:false,extra:!!s.mut[6],kind:s.rk?'ranked':'exhibition',ranked:!!s.rk,playlist:s.rk||0,team:0,elapsed};p.session=null;
   }
   // A room/match may be claimed only once, even with a fresh HTTP action ID.
   const key='match:'+uid+':'+(b.room||'practice')+':'+e.mid;if(await this.ctx.storage.get(key))throw new ApiError('This match has already been saved',409);
   const averages=[500,500];if(!e.roster&&e.ranked){const own=p.rk[e.playlist-1]?.[0]??500;averages[0]=averages[1]=own;}if(e.roster){for(const t of [0,1]){const players=e.roster.filter(x=>x.team===t&&x.uid),values=[];for(const m of players){const other=m.uid===uid?p:await this.ctx.storage.get('p:'+m.uid);values.push(e.ranked?other?.rk?.[e.playlist-1]?.[0]??500:other?.cm??500);}if(values.length)averages[t]=values.reduce((a,b)=>a+b,0)/values.length;}}if(e.roster){const hasAccount=[0,1].map(t=>e.roster.some(x=>x.team===t&&x.uid));for(const t of [0,1])if(!hasAccount[t]&&hasAccount[1-t])averages[t]=averages[1-t];}// a guest-only team is rated at the other team's MMR
   
   const avgKey='averages:'+(b.room||uid)+':'+e.mid;const savedAverages=await this.ctx.storage.get(avgKey);extraWrites[avgKey]=savedAverages||averages;
   result={result:awardMatch(p,e,now,savedAverages||averages)};extraWrites[key]={at:now};
  }else if(b.action==='drop'||b.action==='trade-in'){
   if(b.rev!==p.rev)throw new ApiError('Your inventory changed in another tab. Try again.',409);
   const E=economy(p,now);
   if(b.action==='drop'){if(!Number.isInteger(b.index))throw new ApiError('Invalid drop');
    // one drop in four is a painted car instead (Crimson Breakout ... Titanium White Octane)
    const roll=()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296;
    let got=null;if(b.index in p.drops&&roll()<PAINTED_DROP_CHANCE){const painted=paintedDrop(p,catalog,roll);if(painted){p.drops.splice(b.index,1);got=painted;}}
    if(!got)got=E.openDrop(b.index);if(!got)throw new ApiError('That drop is no longer available',409);E.grantLevelDrops();result={got};}
   else{
    const keys=b.keys,r=b.rarity;if(!Array.isArray(keys)||keys.length!==5||new Set(keys).size!==5||!Number.isInteger(r)||r<2||r>=6)throw new ApiError('Pick five different items of the same rarity');
    const picked=keys.map(key=>{const [kind,v]=String(key).split(':'),i=Number(v);if(!Number.isInteger(i)||i<0)throw new ApiError('Invalid item');if(kind==='drop'){if(p.drops[i]!==r)throw new ApiError('Drop is no longer available',409);return {key,drop:true,k:i,name:r+' Drop'};}const it=catalog[kind]?.[i];if(!it?.drop||it.admin||it.rar!==r||!p.own[kind]?.includes(i))throw new ApiError('Item is no longer available',409);return {key,kind,i,name:it.name};});
    for(const i of picked.filter(x=>x.drop).map(x=>x.k).sort((a,b)=>b-a))p.drops.splice(i,1);
    for(const x of picked.filter(x=>!x.drop))p.own[x.kind]=p.own[x.kind].filter(i=>i!==x.i);
    const pool=E.dropPool(r+1);let got;if(pool.length){got={...pool[crypto.getRandomValues(new Uint32Array(1))[0]%pool.length],rar:r+1};p.own[got.kind].push(got.i);}else{E.addDrop(r+1);got={drop:r+1};}result={got,picked};
   }
  }else if(b.action==='admin-ban'||b.action==='admin-name'){
   if(uid!==ADMIN_UID)throw new ApiError('Only the admin can do that',403);
   const to=String(b.uid||'');if(!ID.test(to))throw new ApiError('Invalid player');
   if(b.action==='admin-ban'){
    // the reason is shown to the player in the jail screen; Firebase's bans list is what actually blocks them
    if(b.on){const reason=String(b.reason||'').trim().slice(0,200);if(!reason)throw new ApiError('Write a reason for the ban');await this.ctx.storage.put('ban:'+to,{reason,at:now,by:uid});this.banCache.delete(to);}
    else{await this.ctx.storage.delete('ban:'+to);this.banCache.delete(to);}
    return response({ok:true});
   }
   // a permanent name: the admin sets it and the player can't change it back (null unlocks)
   const q=to===uid?p:await this.ctx.storage.get('p:'+to);if(!q)throw new ApiError("That player hasn't opened the game since accounts moved to the new server",404);
   if(b.name==null){delete q.nameLock;}
   else{const nm=String(b.name).replace(/[^\p{L}\p{N} _.\-]/gu,'').trim().slice(0,14);if(nm.length<3)throw new ApiError('Names are 3 to 14 letters or numbers');if(badName(nm))throw new ApiError("That name isn't allowed");q.nameLock=nm;q.name=nm;}
   if(q!==p){q.rev=(q.rev||0)+1;await this.ctx.storage.transaction(async tx=>{await this.writeAccount(tx,to,q);await tx.put(receiptKey,{action:b.action,result:{name:q.name},at:now});});await this.checkpoint(to,q);return response({name:q.name,locked:!!q.nameLock});}
   result={name:q.name,locked:!!q.nameLock};
  }else if(b.action==='admin-coins'){
   if(uid!==ADMIN_UID)throw new ApiError('Only the admin can give Nitro Coins',403);
   const to=b.uid,amount=b.amount;
   if(typeof to!=='string'||!ID.test(to)||!Number.isSafeInteger(amount)||amount<1||amount>1000000)throw new ApiError('Choose a player and a whole amount from 1 to 1,000,000');
   const target=to===uid?p:await this.ctx.storage.get('p:'+to);
   if(!target)throw new ApiError('That player needs to load their account before receiving coins',404);
   if(!usableAccount(target)||!Number.isSafeInteger(target.coins)||target.coins<0)throw new ApiError('The player’s save must be available before granting coins',409);
   if(target.coins+amount>2147483647)throw new ApiError('This grant would exceed the coin balance limit',409);
   target.coins+=amount;
   result={recipient:to,amount,balance:target.coins};
   if(target!==p){
    target.rev++;
    await this.ctx.storage.transaction(async tx=>{
     await this.writeAccount(tx,to,target);
     await tx.put(receiptKey,{action:b.action,result,at:now});
    });
    await this.checkpoint(to,target);
    return response(result);
   }
  }else if(b.action==='admin-mmr'){
   // the admin gives (or takes away) MMR in one ranked playlist; it lands in that player's account straight away
   if(uid!==ADMIN_UID)throw new ApiError('Only the admin can change MMR',403);
   const to=String(b.uid||''),pl=Number(b.pl),amount=Math.trunc(Number(b.amount));
   if(!ID.test(to)||![1,2,3].includes(pl)||!Number.isFinite(amount)||!amount||Math.abs(amount)>4000)throw new ApiError('Pick a playlist and an MMR amount from 1 to 4000');
   const q=to===uid?p:await this.ctx.storage.get('p:'+to);if(!q)throw new ApiError("That player hasn't opened the game since accounts moved to the new server",404);
   const r=q.rk[pl-1];r[0]=clamp(r[0]+amount,0,4000);if(r[1]>=5){r[4]=Math.max(r[4],Ranked.info(r[0]).idx);q.rt=Math.max(q.rt,Ranked.info(r[0]).tier);}
   q.mmrGift={amount,pl,mmr:r[0],note:String(b.note||'').slice(0,120),at:now};
   if(q!==p){q.rev=(q.rev||0)+1;await this.ctx.storage.transaction(async tx=>{await this.writeAccount(tx,to,q);await tx.put(receiptKey,{action:b.action,result:{mmr:r[0]},at:now});});await this.checkpoint(to,q);return response({mmr:r[0]});}
   result={mmr:r[0]};
  }else if(b.action==='admin-inventory'||b.action==='admin-take'){
   // the admin looks at a player's items (admin-inventory) and takes one away (admin-take {uid, kind, i})
   if(uid!==ADMIN_UID)throw new ApiError('Only the admin can do that',403);
   const to=String(b.uid||'');if(!ID.test(to))throw new ApiError('Invalid player');
   const q=to===uid?p:await this.ctx.storage.get('p:'+to);if(!q)throw new ApiError("That player hasn't opened the game since accounts moved to the new server",404);
   if(b.action==='admin-inventory')return response({own:q.own,drops:q.drops});
   const k=String(b.kind||''),i=Number(b.i);if(!catalog[k]?.[i]||!Array.isArray(q.own[k])||!q.own[k].includes(i))throw new ApiError("They don't have that item",409);
   q.own[k]=q.own[k].filter(v=>v!==i);q.itemTaken={kind:k,i,at:now};
   if(q!==p){q.rev=(q.rev||0)+1;await this.ctx.storage.transaction(async tx=>{await this.writeAccount(tx,to,q);await tx.put(receiptKey,{action:b.action,result:{taken:true},at:now});});await this.checkpoint(to,q);return response({taken:true,own:q.own});}
   result={taken:true,own:q.own};
  }else if(b.action==='shop-buy'){
   // buy an item that is in the shop now (or was, up to 90 s ago: a purchase started just before the change still counts)
   const k=String(b.kind||''),i=Number(b.i),offer=[...shopNow(catalog,now,PAINTS).items,...shopNow(catalog,now-90000,PAINTS).items].find(x=>x.kind===k&&x.i===i);
   if(!offer)throw new ApiError("That item isn't in the shop any more",409);
   const it=catalog[k]?.[i];if(!it||!(it.shop||it.painted))throw new ApiError('Invalid item');if(!Array.isArray(p.own[k]))p.own[k]=[];
   if(p.own[k].includes(i))throw new ApiError('You already own that',409);
   if((p.coins|0)<offer.price)throw new ApiError('Not enough Nitro Coins',409);
   p.coins=(p.coins|0)-offer.price;p.own[k].push(i);result={bought:{kind:k,i,name:it.name,price:offer.price}};
  }else if(b.action==='ad-reward-start'||b.action==='ad-reward'){
   // Item Shop "watch an ad" ladder: 10k, 50k, 100k, 200k, 300k Nitro Coins; it starts over 2 days after its first ad
   // (adDay = the day that run started). The ad plays in the browser (Google H5 rewarded ad): a ticket is taken just
   // before it starts and pays once, never faster than an ad.
   const day=Math.floor(now/86400000),live=p.adDay>0&&day<p.adDay+AD_DAYS,step=live?(p.adStep|0):0,next=AD_LADDER[step];
   if(next===undefined)throw new ApiError('You watched every reward ad. They come back every other day!',409);
   if(b.action==='ad-reward-start'){p.adT={id:b.id,at:now};result={ticket:b.id,step,next};}
   else{
    if(!p.adT||p.adT.id!==b.ticket)throw new ApiError('That ad was not started here. Try again.',409);
    if(now-p.adT.at<AD_MIN_MS)throw new ApiError('Watch the whole ad to get the coins.',409);
    const fresh=now-p.adT.at<=600000;p.adT=null;
    if(!fresh)throw new ApiError('That ad expired. Watch another one.',409);
    p.adDay=step===0?day:p.adDay;p.adStep=step+1;p.coins=(p.coins|0)+next;result={coins:next,step:step+1,next:AD_LADDER[step+1]??null};
   }
  }else if(b.action==='holiday-drop'){const got=openChristmasDrop(p,catalog,()=>crypto.getRandomValues(new Uint32Array(1))[0]/4294967296,now);if(!got)throw new ApiError('You have no Christmas Drops to open',409);result={got};
  }else if(b.action==='advent'){const got=claimAdvent(p,catalog,now,b.day);if(!got)throw new ApiError('That door can\u2019t be opened',409);result=got;
  }else if(b.action==='crossover'){
   // Jaden's Games Crossover gift: you opened Nitro Pitch from one of our other games. Once per account.
   const from=['blastzone','redline','l1s'].includes(b.from)?b.from:'';if(!from)throw new ApiError('Invalid gift');const key='xo:'+uid;
   if(await this.ctx.storage.get(key))return response({claimed:false});
   const E=economy(p,now),before=levelInfo(p.xp);p.xp+=CROSSOVER.xp;E.addPassXp(CROSSOVER.px);for(const r of CROSSOVER.drops)E.addDrop(r);E.grantLevelDrops();
   result={claimed:true,before,after:levelInfo(p.xp),xp:CROSSOVER.xp,px:CROSSOVER.px,drops:CROSSOVER.drops,from};extraWrites[key]={from,at:now};
  }else if(b.action==='reroll'){if(!economy(p,now).rerollQuest(b.index))throw new ApiError('You have used today’s reroll',409);
  }else if(b.action==='gift'){
   if(!midOK.test(b.gift||''))throw new ApiError('Invalid gift');const key='gift:'+b.gift;
   if(await this.ctx.storage.get(key))return response({claimed:false});
   const g=await firebaseDoc('gifts/'+b.gift,token);if(!g||g.to!==uid||g.claimed)throw new ApiError('Gift already claimed',409);
   const E=economy(p,now),before=levelInfo(p.xp);let got=null;
   if(g.item){const [kind,v]=g.item.split(':'),i=Number(v),it=catalog[kind]?.[i];if(!it)throw new ApiError('Invalid gift');if(it.admin){p.adminItems=(await firebaseDoc('adminItems/'+uid,token))?.items||[];if(!permission(p,kind,i,uid))throw new ApiError('This item was not granted to your account',403);}else if(!p.own[kind].includes(i))p.own[kind].push(i);got={kind,i,name:it.name,rar:it.rar};}
   p.xp=Math.max(0,p.xp+clamp(Math.trunc(Number(g.xp)||0),-1e6,1e6));const px=clamp(Math.trunc(Number(g.px)||0),-1e6,1e6);if(px>0)E.addPassXp(px);else p.pxp=Math.max(0,p.pxp+px);E.grantLevelDrops();
   result={claimed:true,got,before,after:levelInfo(p.xp),xp:g.xp||0,px,note:String(g.note||'').slice(0,120)};extraWrites[key]={uid,at:now};
  }else if(b.action==='trade-cancel'){
   if(!ID.test(b.other||'')||!midOK.test(b.trade||''))throw new ApiError('Invalid trade');const key='trade:'+[uid,b.other].sort().join(':')+':'+b.trade,existing=await this.ctx.storage.get(key);
   if(!existing?.done)await this.ctx.storage.put(key,{cancelled:true,at:now});return response({cancelled:!existing?.done});
  }else if(b.action==='trade'){
   const other=b.other;if(!ID.test(other||'')||other===uid||!midOK.test(b.trade||''))throw new ApiError('Invalid trade');
   const offer=list=>{if(!Array.isArray(list)||list.length>8)throw new ApiError('Invalid offer');const keys=list.map(x=>Array.isArray(x)&&x.length===2?x[0]+':'+x[1]:'');if(new Set(keys).size!==keys.length||keys.some(k=>!k))throw new ApiError('Invalid offer');for(const [k,i]of list){const it=Number.isInteger(i)&&catalog[k]?.[i];if(!it||it.admin||it.ev||it.clan||it.lead)throw new ApiError("That item can't be traded");}return list;};
   const mine=offer(b.mine),theirs=offer(b.theirs),pair=[uid,other].sort(),key='trade:'+pair.join(':')+':'+b.trade,existing=await this.ctx.storage.get(key),want=JSON.stringify(uid===pair[0]?[mine,theirs]:[theirs,mine]);
   if(existing?.done)return response({traded:true});if(existing?.cancelled)throw new ApiError('This trade was cancelled',409);
   if(existing&&existing.want!==want)throw new ApiError('The trade offer changed. Confirm it again.',409);
   const tr=existing&&now-existing.at<120000?existing:{at:now,want,approvals:[]};if(!tr.approvals.includes(uid))tr.approvals.push(uid);
   if(tr.approvals.length<2){await this.ctx.storage.put(key,tr);return response({waiting:true});}
   const q=await this.ctx.storage.get('p:'+other);if(!q)throw new ApiError('Other player needs to refresh their inventory',409);
   const owns=(p,list)=>list.every(([k,i])=>p.own[k]?.includes(i));if(!owns(p,mine)||!owns(q,theirs))throw new ApiError('An offered item is no longer owned',409);if(!mine.every(([k,i])=>tradeOK(p,k,i))||!theirs.every(([k,i])=>tradeOK(q,k,i)))throw new ApiError("That item can't be traded: it's unlocked by level or rank",409);
   for(const [from,to,list]of [[p,q,mine],[q,p,theirs]])for(const[k,i]of list){from.own[k]=from.own[k].filter(v=>v!==i);if(!Array.isArray(to.own[k]))to.own[k]=[];if(!to.own[k].includes(i))to.own[k].push(i);}
   p.rev++;q.rev++;await this.ctx.storage.transaction(async tx=>{await this.writeAccount(tx,uid,p);await this.writeAccount(tx,other,q);await tx.put(key,{done:true,at:now});});await this.checkpoint(uid,p);await this.checkpoint(other,q);return response({traded:true});
  }else throw new ApiError('Unknown progress action');
  // Write the state and the receipt atomically: a dropped response cannot duplicate a reward.
  p.rev++;await this.ctx.storage.transaction(async tx=>{await this.writeAccount(tx,uid,p);await tx.put(receiptKey,{action:b.action,result,at:now});for(const[key,value]of Object.entries(extraWrites))await tx.put(key,value);});
  await this.checkpoint(uid,p);
  return response(result);
 }
}
