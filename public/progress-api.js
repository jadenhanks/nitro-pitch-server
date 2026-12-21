(() => {
 'use strict';
 // older browsers (school Chromebooks, older iPhones) don't have AbortSignal.timeout: add it so sign-in and saving work there too
 if(typeof AbortSignal!=='undefined'&&typeof AbortSignal.timeout!=='function')AbortSignal.timeout=ms=>{const c=new AbortController();setTimeout(()=>c.abort(new DOMException('The request timed out.','TimeoutError')),ms);return c.signal;};
 const revisions=new Map(),profiles=new Map(),listeners=new Set();
 function account(){return window.npAccounts?.user();}
 function checkOwner(owner){
  if(!owner||account()?.uid!==owner)throw new Error('Your account changed. Please reload your profile.');
 }
 function completeProfile(p,rev){
  return Number.isSafeInteger(rev)&&rev>0&&p?.rev===rev&&Number.isFinite(p.xp)&&Number.isInteger(p.coins)&&
   Array.isArray(p.own?.body)&&Array.isArray(p.own?.decal)&&Array.isArray(p.drops)&&
   Array.isArray(p.rk)&&p.rk.length===3&&p.rk.every(r=>r&&Number.isFinite(r.m)&&Number.isInteger(r.p));
 }
 async function call(action,data={},retry=true){
  const A=window.npAccounts,u=account();if(!u)throw new Error('Sign in to save rewards to your account.');
  const token=await A.token(false);
  checkOwner(u.uid);
  const response=await fetch('/api/progress',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action,...data}),signal:AbortSignal.timeout(18000)});
  if(response.status===401&&retry){checkOwner(u.uid);await A.token(true);checkOwner(u.uid);return call(action,data,false);}
  const body=await response.json().catch(()=>{throw new Error('Progress service could not be reached. Please try again.');});
  if(!response.ok){const e=new Error(body.error||'Could not save progress. Try again.');e.status=response.status;throw e;}
  checkOwner(u.uid);
  if((action==='load'||action==='save'||body.profile)&&!completeProfile(body.profile,body.rev)){
   throw new Error('The server returned an incomplete save. Please reload your profile.');
  }
  if(body.profile&&(body.rev||0)>=(revisions.get(u.uid)||0)){
   revisions.set(u.uid,body.rev||0);profiles.set(u.uid,body.profile);for(const listener of listeners)listener(body.profile,body.rev,u.uid);
  }
  if(body.profile&&body.rev<revisions.get(u.uid)){body.profile=profiles.get(u.uid);body.rev=revisions.get(u.uid);}
  return body;
 }
 window.NPProgressAPI={call,revision:()=>revisions.get(account()?.uid)||0,listen(fn){listeners.add(fn);return()=>listeners.delete(fn);},
  store(){const owner=account()?.uid;return {load:async()=>{checkOwner(owner);return (await call('load')).profile;},save:async profile=>{
   checkOwner(owner);
   try {
    const result=await call('save',{profile});
    if(owner && account()?.uid===owner)window.dispatchEvent(new CustomEvent('np-profile-save',{detail:{owner,ok:true}}));
    return result;
   } catch(error) {
    if(owner && account()?.uid===owner)window.dispatchEvent(new CustomEvent('np-profile-save',{detail:{owner,ok:false}}));
    throw error;
   }
  }};}};
 const A=window.npAccounts;if(!A)return;
 const originalGet=A.leaderboard.get,originalTop=A.leaderboard.top;
 A.leaderboard.post=async()=>{}; // Rankings derive from committed server profiles.
 A.leaderboard.top=async(field,n)=>account()?(await call('leaderboard',{field,limit:n})).rows:originalTop(field,n);
 A.leaderboard.get=async uid=>account()?(await call('leaderboard-get',{uid})).row||originalGet(uid):originalGet(uid);
})();
