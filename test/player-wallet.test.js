import test from 'node:test';
import assert from 'node:assert/strict';
import {amount,recipient,mountWallet,walletEntry,completeLink as login} from '../src/player-wallet.js';
// Sign in the way Google's return does: swap the returned code for a session.
const googleReturn = async (login, id) => {
  const m = new Map([['uniabuja:link-proof', JSON.stringify({ verifier: 'mock', time: Date.now() })]]);
  await login('code', { getItem: k => m.get(k) ?? null, removeItem: k => m.delete(k) }, async () => ({ access_token: 'test', user: { id } }));
};

test('recipient must be an exact handle and amounts are whole, positive and within funds',()=>{
  assert.equal(recipient('  @DaISy_123 '),'daisy_123');
  for(const bad of ['@','@@ada','a','ada@a.com','1abc','<player>','Daisy D']) assert.throws(()=>recipient(bad));
  for(const bad of ['5e2','-50','1000001','0','+50','1.5',' 10','1,000']) assert.throws(()=>amount(bad,2000000));
  assert.throws(()=>amount('501',500));
  assert.equal(amount('500',500),500);
  assert.equal(walletEntry(),'');
});

test('mock verified account confirms first, retries one ticket, keeps solo save out of requests',async t=>{
  const values=new Map(),calls=[],notice={};
  const root={innerHTML:'',querySelector:()=>notice,querySelectorAll:()=>[]};
  const screen={querySelector:()=>root};
  const old=globalThis.sessionStorage;
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
    getItem:k=>values.get(k), setItem:(k,v)=>values.set(k,v), removeItem:k=>values.delete(k)
  }});
  t.after(()=>{Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:old});});
  t.mock.method(globalThis,'FormData',function(form){return new Map(Object.entries(form.fields));});
  const view={username:'daisy',balance:5000,history:[]};
  let timeout=true;
  async function request(path,data,token){
    if(path.includes('/logout')) return {};
    assert.equal(token,'test');
    calls.push(data);
    if(data.operation==='lookup') return {username:data.username};
    if(data.operation==='send'){
      if(timeout){timeout=false;throw Error('No network');}
      return {...view,balance:4300,history:[{amount:-700,username:'ada',ticket:data.ticket,sent_at:'2026-12-22'}]};
    }
    return view;
  }
  const open=()=>mountWallet(screen,String,request,undefined,{opay:true});
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  const submit=(op,fields)=>root.onsubmit({preventDefault(){},target:{dataset:{do:op},fields}});
  const click=op=>root.onclick({target:{closest:()=>({dataset:{do:op}})}});
  await googleReturn(login,'one');
  let close=open();await flush();
  await submit('review',{username:'@Daisy',amount:'50'});
  assert.match(notice.textContent,/another player/);
  await submit('review',{username:'@Ada',amount:'700'});
  assert.match(root.innerHTML,/From @daisy to @ada/);
  assert.equal(calls.at(-1).operation,'lookup');
  await click('cancel');
  assert.equal(values.size,0);
  await submit('review',{username:'@Ada',amount:'700'});
  await Promise.all([click('send'),click('send')]);
  assert.equal(calls.filter(c=>c.operation==='send').length,1);
  assert.match(root.innerHTML,/Retry same transfer/);
  close();close=open();await flush();
  assert.match(root.innerHTML,/Retry same transfer/);
  await click('send');
  const sends=calls.filter(c=>c.operation==='send');
  assert.equal(sends.length,2);
  assert.deepEqual(sends[0],sends[1]);
  assert.deepEqual(Object.keys(sends[0]).sort(),['operation','quantity','ticket','username']);
  assert.equal(values.size,0);
  assert.match(root.innerHTML,/Sent ₦700 to @ada/);
  assert.match(root.innerHTML,/₦4,300/);
  await click('logout');close();
});

test('sign-in return uses the requesting browser proof once and rejects missing or stale proofs',async()=>{
  const {linkProof,completeLink}=await import('../src/player-wallet.js');
  const {verifier,challenge}=await linkProof();
  assert.match(challenge,/^[\w-]{43}$/);
  assert.notEqual(challenge,verifier);
  let stored=null;
  const storage={getItem:()=>stored,removeItem:()=>stored=null};
  const request=async(path,data)=>{
    assert.equal(path,'/auth/v1/token?grant_type=pkce');
    assert.deepEqual(data,{auth_code:'test',code_verifier:verifier});
    return {access_token:'test-token',user:{id:'player'}};
  };
  await assert.rejects(completeLink('test',storage,request));
  stored=JSON.stringify({time:Date.now()-4000000,verifier});
  await assert.rejects(completeLink('test',storage,request));
  stored=JSON.stringify({time:Date.now(),verifier});
  await completeLink('test',storage,request);
  assert.equal(stored,null);
  await assert.rejects(completeLink('test',storage,request));
});

test('Google authorization returns to the game with only the PKCE challenge exposed',async()=>{
  const {googleLoginUrl,completeLink}=await import('../src/player-wallet.js');
  const map=new Map();
  const storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  const target=new URL(await googleLoginUrl('https://example.supabase.co','https://game.example',storage));
  assert.equal(target.origin+target.pathname,'https://example.supabase.co/auth/v1/authorize');
  assert.equal(target.searchParams.get('provider'),'google');
  assert.equal(target.searchParams.get('redirect_to'),'https://game.example/');
  assert.equal(target.searchParams.get('code_challenge_method'),'s256');
  const {verifier}=JSON.parse(map.get('uniabuja:link-proof'));
  assert.ok(!target.href.includes(verifier));
  const {createHash}=await import('node:crypto');
  assert.equal(target.searchParams.get('code_challenge'),createHash('sha256').update(verifier).digest('base64url'));
  await completeLink('returned',storage,async(path,data)=>{
    assert.deepEqual(data,{auth_code:'returned',code_verifier:verifier});
    return {access_token:'mock',user:{id:'player'}};
  });
  assert.equal(map.size,0);
});

test('callback removes sign-in codes and cancellation data but preserves ordinary game URLs',async()=>{
  const {readCallback}=await import('../src/player-wallet.js');
  for (const suffix of ['&error=access_denied&error_description=cancelled','#error=denied','&code=bad#error_code=failed']){
    const location=new URL('https://game.example/?play=1'+suffix);
    assert.ok(readCallback(location).failed);
    assert.equal(location.href,'https://game.example/?play=1');
  }
  const url=new URL('https://game.example/?code=test');
  assert.deepEqual(readCallback(url),{code:'test',failed:false});
  assert.equal(url.href,'https://game.example/');
  assert.equal(readCallback(url),null);
});

test('game account registration opens a tour, returning players see a profile and only OPay shows transfers',async t=>{
  const root={innerHTML:'',querySelector:()=>({}),querySelectorAll:()=>[]};
  const screen={querySelector:()=>root};
  let done=false, username=null;
  const request=async(path,data)=>{
    if(data.operation==='register') username=data.username;
    return {username,balance:5000,history:[]};
  };
  t.mock.method(globalThis,'FormData',function(form){return new Map(Object.entries(form.fields));});
  const click=op=>root.onclick({target:{closest:()=>({dataset:{do:op}})}});
  const submit=(op,fields)=>root.onsubmit({preventDefault(){},target:{dataset:{do:op},fields}});
  const check=pattern=>{
    assert.match(root.innerHTML,pattern);
    assert.doesNotMatch(root.innerHTML,/₦|money|balance|wallet|transfer|recipient|amount/i);
  };
  const open=()=>mountWallet(screen,String,request,undefined,{finish:()=>{done=true;}});
  let close=open();
  await new Promise(resolve=>setImmediate(resolve));
  // Earlier PKCE tests leave a mock session in memory.
  if(root.innerHTML.includes('data-do="logout"')) await click('logout');
  check(/Sign in to your game/);
  assert.doesNotMatch(root.innerHTML,/email|team|type="email"/i);
  close();await googleReturn(login,'new');
  close=open();await new Promise(resolve=>setImmediate(resolve));
  check(/Choose your username/);
  await submit('register',{username:'@Ada'});
  check(/Welcome, @ada/);
  await click('plan0');check(/Which app/);
  await click('back');check(/Welcome, @ada/);
  await click('plan1');await click('stories');check(/Plenty of gist/);
  await click('schedule');await click('faculty');check(/room is empty/);
  await click('hall');check(/Pitch regular/);
  await click('finish');assert.ok(done);close();
  close=open();await new Promise(resolve=>setImmediate(resolve));
  check(/Welcome back, @ada/);
  await click('tour');check(/Welcome, @ada/);
  await click('logout');close();
});

test('quick send uses a verified handle, requires confirmation and keeps the receipt private',async t=>{
  const {mountWallet:mount,completeLink:login}=await import('../src/player-wallet.js?quick');
  const values=new Map(),calls=[],amountField={},notice={};
  const storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  const old=globalThis.sessionStorage;
  Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:storage});
  t.after(()=>Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:old}));
  t.mock.method(globalThis,'FormData',function(form){return new Map(Object.entries(form.fields));});
  storage.setItem('uniabuja:link-proof',JSON.stringify({verifier:'mock',time:Date.now()}));
  await login('test',storage,async()=>({access_token:'mock',user:{id:'daisy'}}));
  const root={querySelector:q=>q==='input[name=amount]'?amountField:notice,querySelectorAll:()=>[]};
  let finished=false;
  const close=mount({querySelector:()=>root},String,async(path,data,token)=>{
    assert.equal(path,'/rest/v1/rpc/campus_wallet_v1');
    assert.equal(token,'mock');
    calls.push(data);
    if(data.operation==='lookup') return {username:data.username};
    return {username:'daisy',balance:5000,history:[]};
  },undefined,{quick:true,finish:()=>{finished=true;}});
  await new Promise(resolve=>setImmediate(resolve));
  const click=op=>root.onclick({target:{closest:()=>({dataset:{do:op}})}});
  const review=username=>root.onsubmit({preventDefault(){},target:{dataset:{do:'review'},fields:{username,amount:'500'}}});
  assert.match(root.innerHTML,/Review transfer/);
  assert.doesNotMatch(root.innerHTML,/Recent transfers/);
  root.onclick({target:{closest:()=>({dataset:{amount:'500'}})}});
  assert.equal(amountField.value,'500');
  await review('Student A12345');
  await review('@daisy');
  assert.deepEqual(calls.map(x=>x.operation),['view']);
  await review('@Ada');
  assert.match(root.innerHTML,/From @daisy to @ada/);
  await click('cancel');
  assert.equal(calls.some(x=>x.operation==='send'),false);
  await review('@Ada');
  await Promise.all([click('send'),click('send')]);
  assert.equal(calls.filter(x=>x.operation==='send').length,1);
  assert.match(root.innerHTML,/Sent ₦500 to @ada/);
  await click('finish');
  assert.ok(finished);
  close();
});

test('campus tour supports all welcome cards, gentle retries and a clean replay',async()=>{
  const {campusTour}=await import('../src/campus-tour.js');
  for (const [index,name] of ['Social butterfly','Pitch regular','Bookworm'].entries()){
    const tour=campusTour('student123','Set up my student');
    assert.match(tour.view(),/Skip tour/);
    tour.choose('plan'+index);
    assert.match(tour.choose('food'),/Breakfast/);
    assert.match(tour.choose('schedule'),/Venue changed/);
    assert.match(tour.choose('cafe'),/jollof/);
    assert.doesNotMatch(tour.choose('back'),/jollof/);
    tour.choose('schedule');
    const card=tour.choose('hall');
    assert.ok(card.includes(name));
    assert.match(card,/@student123/);
    assert.match(card,/Set up my student/);
    assert.doesNotMatch(card,/₦|wallet|money|transfer/i);
  }
});

// A browser's storage plus a server that swaps each renewal token once, like Supabase.
async function player(t,name,shared=new Map()) {
  const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    getItem:k=>shared.get(k)??null, setItem:(k,v)=>shared.set(k,v), removeItem:k=>shared.delete(k)
  }});
  t.after(()=>old ? Object.defineProperty(globalThis,'localStorage',old) : delete globalThis.localStorage);
  const root={innerHTML:'',querySelector:()=>({}),querySelectorAll:()=>[]};
  const wallet=await import('../src/player-wallet.js?'+name);
  return {wallet,shared,root,
    open:async request=>{
      const close=wallet.mountWallet({querySelector:()=>root},String,request);
      for (let i=0;i<8;i++) await new Promise(resolve=>setImmediate(resolve));
      return close;
    },
    click:op=>root.onclick({target:{closest:()=>({dataset:{do:op}})}})};
}
const keep=(refresh,id='one')=>JSON.stringify({id,refresh});
const refused=status=>Object.assign(Error('no'),{status,expired:status===401});
const view={username:'ada',balance:5000,history:[]};

test('a reload renews the saved sign-in, saves the next token and signing out removes it',async t=>{
  const p=await player(t,'reload',new Map([['uniabuja:session',keep('r1')]]));
  assert.ok(p.wallet.signedIn());
  const tokens=[];
  const close=await p.open(async(path,data,token)=>{
    if (path.includes('logout')) return {};
    if (path.includes('refresh_token')) {
      assert.deepEqual(data,{refresh_token:'r1'});
      return {access_token:'fresh',refresh_token:'r2',expires_in:3600,user:{id:'one'}};
    }
    tokens.push(token);
    return view;
  });
  assert.match(p.root.innerHTML,/Welcome back, @ada/);
  assert.deepEqual(tokens,['fresh']);
  assert.equal(p.shared.get('uniabuja:session'),keep('r2'));
  assert.ok(!JSON.stringify([...p.shared]).includes('\\"fresh\\"'));
  await p.click('logout');
  assert.equal(p.shared.size,0);
  assert.ok(!p.wallet.signedIn());
  close();
});

test('a lost connection keeps the sign-in, a refused token ends it',async t=>{
  const p=await player(t,'offline',new Map([['uniabuja:session',keep('r1')]]));
  (await p.open(async()=>{throw Error('No network');}))();
  assert.match(p.root.innerHTML,/Try again/);
  assert.ok(p.wallet.signedIn());
  (await p.open(async()=>{throw refused(400);}))();
  assert.match(p.root.innerHTML,/Sign in to your game/);
  assert.equal(p.shared.size,0);
});

test('when another tab renewed first, its newer token is used instead of signing out',async t=>{
  const p=await player(t,'tabs',new Map([['uniabuja:session',keep('r1')]]));
  const used=[];
  (await p.open(async(path,data)=>{
    if (!path.includes('refresh_token')) return view;
    used.push(data.refresh_token);
    if (data.refresh_token==='r1') { p.shared.set('uniabuja:session',keep('r2')); throw refused(400); }
    return {access_token:'fresh',refresh_token:'r3',expires_in:3600,user:{id:'one'}};
  }))();
  assert.deepEqual(used,['r1','r2']);
  assert.match(p.root.innerHTML,/Welcome back, @ada/);
});

test('an expired session renews quietly, but never switches to an account from another tab',async t=>{
  const p=await player(t,'expiry');
  p.shared.set('uniabuja:link-proof',JSON.stringify({verifier:'mock',time:Date.now()}));
  await p.wallet.completeLink('x',globalThis.localStorage,async()=>({access_token:'old',refresh_token:'r1',expires_in:3600,user:{id:'one'}}));
  let renewals=0;
  const request=async(path,data,token)=>{
    if (path.includes('refresh_token')) { renewals++; return {access_token:'fresh',refresh_token:'r2',expires_in:1,user:{id:'one'}}; }
    if (token==='old') throw refused(401);
    return view;
  };
  (await p.open(request))();
  assert.match(p.root.innerHTML,/Welcome back, @ada/);
  assert.equal(renewals,1);
  p.shared.set('uniabuja:session',keep('other','two'));
  (await p.open(request))();
  assert.match(p.root.innerHTML,/Sign in to your game/);
  assert.equal(renewals,1);
  assert.equal(p.shared.get('uniabuja:session'),keep('other','two'));
});

test('every kind of indoor action has an icon',async()=>{
  const {readFileSync}=await import('node:fs');
  const read=f=>readFileSync(new URL('../src/'+f,import.meta.url),'utf8');
  const icons=read('main.js').match(/const choiceIcons = \{(.*?)\}/)[1];
  const kinds=read('routines.js').split('export function routineKind')[1].split('\n}')[0].matchAll(/return '(\w+)'/g);
  for (const [,kind] of kinds) assert.match(icons,new RegExp('\\b'+kind+':'),kind);
});

test('on the live game Google returns to our own address, and only this browser can finish',async()=>{
  const {directLoginUrl,completeDirect,readCallback,signedIn}=await import('../src/player-wallet.js?direct'), {createHash}=await import('node:crypto');
  const map=new Map(), storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
  const start=async()=>new URL(await directLoginUrl('https://uniabujalife.xyz',storage)).searchParams;
  let q=await start(); const kept=JSON.parse(map.get('uniabuja:link-proof'));
  assert.equal(q.get('redirect_uri'),'https://uniabujalife.xyz/'); assert.equal(q.get('response_type'),'id_token'); assert.equal(q.get('scope'),'openid email');
  assert.equal(q.get('nonce'),createHash('sha256').update(kept.nonce).digest('hex')); assert.ok(!q.toString().includes(kept.nonce)); assert.notEqual(kept.nonce,kept.state);
  const back=state=>{ const url=new URL('https://uniabujalife.xyz/?play=1#state='+state+'&id_token=JWT&authuser=0'), c=readCallback(url); assert.equal(url.href,'https://uniabujalife.xyz/?play=1'); return c; };
  const never=()=>assert.fail('asked the server');
  await assert.rejects(completeDirect(back('someone-elses'),storage,never)); assert.equal(map.size,0);
  await assert.rejects(completeDirect(back(kept.state),storage,never)); // already used
  q=await start(); const good=JSON.parse(map.get('uniabuja:link-proof')); map.set('uniabuja:link-proof',JSON.stringify({...good,time:0})); await assert.rejects(completeDirect(back(good.state),storage,never));
  q=await start(); const asked=[]; const now=JSON.parse(map.get('uniabuja:link-proof'));
  await completeDirect(back(q.get('state')),storage,async(...a)=>{asked.push(a);return {access_token:'a',expires_in:3600,user:{id:'one'}};});
  assert.deepEqual(asked,[['/auth/v1/token?grant_type=id_token',{provider:'google',id_token:'JWT',nonce:now.nonce}]]); assert.ok(signedIn());
  assert.ok(readCallback(new URL('https://uniabujalife.xyz/#error=access_denied&state=x')).failed);
});
