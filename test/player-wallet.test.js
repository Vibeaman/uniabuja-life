import test from 'node:test';
import assert from 'node:assert/strict';
import {amount,recipient,mountWallet,walletEntry} from '../src/player-wallet.js';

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
    if(path.includes('/otp')) return {};
    if(path.includes('/verify')) return {access_token:'test',user:{id:'one'}};
    assert.equal(token,'test');
    calls.push(data);
    if(data.operation==='lookup') return {username:data.username};
    if(data.operation==='send'){
      if(timeout){timeout=false;throw Error('No network');}
      return {...view,balance:4300,history:[{amount:-700,username:'ada',ticket:data.ticket,sent_at:'2026-12-22'}]};
    }
    return view;
  }
  const open=()=>mountWallet(screen,String,request);
  const flush=()=>new Promise(resolve=>setImmediate(resolve));
  const submit=async(op,fields)=>{root.onsubmit({preventDefault(){},target:{dataset:{do:op},fields}});await flush();};
  const click=op=>root.onclick({target:{closest:()=>({dataset:{do:op}})}});
  let close=open();
  await submit('email',{email:'test@example.invalid'});
  await submit('verify',{code:'123456'});
  await submit('review',{username:'@Daisy',amount:'50'});
  assert.match(notice.textContent,/another player/);
  await submit('review',{username:'@Ada',amount:'700'});
  assert.match(root.innerHTML,/From @daisy to @ada/);
  assert.equal(calls.at(-1).operation,'lookup');
  click('cancel');await flush();
  assert.equal(values.size,0);
  await submit('review',{username:'@Ada',amount:'700'});
  click('send');click('send');await flush();
  assert.equal(calls.filter(c=>c.operation==='send').length,1);
  assert.match(root.innerHTML,/Retry same transfer/);
  close();close=open();await flush();
  assert.match(root.innerHTML,/Retry same transfer/);
  click('send');await flush();
  const sends=calls.filter(c=>c.operation==='send');
  assert.equal(sends.length,2);
  assert.deepEqual(sends[0],sends[1]);
  assert.deepEqual(Object.keys(sends[0]).sort(),['operation','quantity','ticket','username']);
  assert.equal(values.size,0);
  assert.match(root.innerHTML,/Sent ₦700 to @ada/);
  assert.match(root.innerHTML,/₦4,300/);
  click('logout');await flush();close();
});

test('email link uses the requesting browser proof once and rejects missing or stale proofs',async()=>{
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
