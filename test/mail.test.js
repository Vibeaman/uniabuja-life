import test from 'node:test';
import assert from 'node:assert/strict';
import { mailbox } from '../src/mail.js';
import { createInbox } from '../src/players.js';

function phone(name,call) {
  const inbox=createInbox({getItem:()=>null,setItem(){}});
  inbox.use(name);
  let fallback=0;
  const mail=mailbox({call,inbox,player:()=>name,apply:()=>{},notify:()=>{},received:()=>{},
    prefs:()=>({blocked_names:['blocked'],invisible:false}),legacy:async()=>{fallback++;return 'away';}});
  return {mail,inbox,get fallback(){return fallback;}};
}
test('retry uses the same ticket, merges the echo and restores on a second device',async()=>{
  const row={who:'bola',ticket:'one',mine:true,id:'9',text:'Hello',at:100};
  let attempts=0;
  const call=async p=>{
    if(p.operation==='send'){
      assert.equal(p.request_id,'one');
      if(++attempts===1) throw Error('dropped reply');
      return row;
    }
    return {name:'ada',lines:[row,{...row,id:'10',who:'blocked',mine:false}]};
  };
  const a=phone('ada',call),b=phone('ada',call);
  a.inbox.add('bola','Hello',true,'',{ticket:'one',pending:true});
  assert.equal(await a.mail.send('bola','Hello','one'),'');
  await a.mail.sync(); await b.mail.sync();
  assert.equal(a.fallback,0);
  for(const p of [a,b]){
    assert.equal(p.inbox.log('bola').length,1);
    assert.equal(p.inbox.log('bola')[0].id,'9');
    assert.equal(p.inbox.unread,0);
    assert.deepEqual(p.inbox.log('blocked'),[]);
  }
});
test('mail received while away appears once and advances the cursor',async()=>{
  let cursor;
  const a=phone('ada',async p=>{
    cursor=p.after_id;
    return {name:'ada',lines:[{id:'4',who:'bola',text:'See you',mine:false,at:2}]};
  });
  await a.mail.sync();await a.mail.sync();
  assert.equal(cursor,'4');assert.equal(a.inbox.unread,1);
});
test('only a missing migration or legacy account falls back to live messaging',async()=>{
  for(const [err,result,fallback] of [[{missing:true},'away',1],[{},'uncertain',0],[{status:403},'lost',0]]){
    const a=phone('ada',async()=>{throw err;});
    assert.equal(await a.mail.send('bola','Hi','t'),result);
    assert.equal(a.fallback,fallback);
  }
});

test('live text and a history sync in either order count as one unread message',()=>{
  const line={who:'bola',text:'At the gate',ticket:'receipt',mine:false,at:22};
  for(const first of [true,false]){
    const p=phone('ada',async()=>{}),stored={...line,id:'77',at:20};
    assert.equal(p.inbox.merge(first?line:stored),true);
    assert.equal(p.inbox.merge(first?stored:line),false);
    assert.equal(p.inbox.merge(stored),false);
    assert.equal(p.inbox.unread,1);
    assert.equal(p.inbox.log('bola').length,1);
    assert.equal(p.inbox.log('bola')[0].id,'77');
  }
});

test('a slow history fetch does not hold up a new send', async()=>{
  let resolve;
  const wait=new Promise(done=>{resolve=done;});
  const p=phone('ada',async params=>params.operation==='sync'?wait:
    {who:'bola',mine:true,id:'11',at:6,text:'Hi',ticket:'one'});
  const syncing=p.mail.sync();
  try {
    assert.equal(await Promise.race([p.mail.send('bola','Hi','one'),
      new Promise(done=>setTimeout(()=>done('late'),500))]),'');
  } finally {
    resolve({name:'ada',lines:[]});
    await syncing;
  }
});
