import test from 'node:test';
import assert from 'node:assert/strict';
import { studentDraft, studioTabs } from '../src/student-studio.js';
import { ensureWardrobe, lookFor, CLOTHES, residenceAllowed } from '../src/wardrobe.js';

test('every studio choice survives the first wardrobe check without granting paid clothes',()=>{
  const base={gender:'female',look:lookFor('female')};
  const draft=studentDraft(base);
  for(const section of studioTabs) for(const group of section.groups) for(const item of group.options) {
    draft.choose(group.key,item.id);
    if(group.key==='gender') {assert.equal(draft.value.gender,item.id);continue;}
    const player={appearance:{...draft.value.look},money:0};
    ensureWardrobe(player);
    assert.equal(player.appearance[group.key],item.id,group.key+' '+item.id);
    assert.equal(player.money,0);
  }
  for(const [slot,options] of Object.entries(CLOTHES)){
    for(const item of options.filter(o=>o.price>0 && !studioTabs.some(t=>t.groups.some(g=>g.key===slot && g.options.includes(o))))) {
      const old=draft.value;
      draft.choose(slot,item.id);
      assert.equal(draft.value,old);
    }
  }
});

test('studio edits are drafts and gender changes preserve the chosen look',()=>{
  const initial={gender:'male',look:lookFor('male')},original=structuredClone(initial);
  const draft=studentDraft(initial);
  draft.choose('hat','hijab');
  draft.choose('hair',initial.look.hair==='afro'?'short':'afro');
  assert.equal(draft.value.look.hat,'none');
  const look={...draft.value.look};
  draft.choose('gender','female');
  assert.equal(residenceAllowed('hostel-ob',draft.value.gender),false);
  // Same face, hair and clothes; only the body underneath and any beard change.
  // A kaftan becomes the matching day dress.
  const same=({gender,body,beard,full,...rest})=>rest;
  assert.deepEqual(same(draft.value.look),same(look));
  assert.equal(draft.value.look.full,look.full==='kaftan'?'daydress':look.full);
  assert.equal(draft.value.look.gender,'female'); assert.equal(draft.value.look.beard,'none');
  draft.undo();assert.equal(draft.value.gender,'male');
  draft.undo();assert.equal(draft.value.look.hat,'hijab');
  draft.randomise();draft.reset();
  assert.deepEqual(draft.value,original);
  assert.deepEqual(initial,original);
});

test('portrait presets preserve identity and clothing, can be undone and use the saved rig',async()=>{
  const {portraits}=await import('../src/student-studio.js');
  const {makeCharacter,applyCharacterAppearance}=await import('../src/character.js');
  const original={gender:'female',look:lookFor('female')};
  const draft=studentDraft(original);
  const model=makeCharacter();
  const heads=new Set();
  for(const [i,face] of portraits.entries()){
    draft.preset(i);
    const {gender,look}=draft.value;
    assert.equal(gender,original.gender);
    for(const k of ['topColor','shoes','height','body','bag']) assert.equal(look[k],original.look[k]);
    const player={appearance:look};
    ensureWardrobe(player);
    for(const [key,value] of Object.entries(face)) if(key!=='gender') assert.equal(player.appearance[key],value);
    applyCharacterAppearance(model,look);
    const {headMesh,faceG}=model.userData.appearanceParts;
    heads.add(headMesh.geometry);
    for(const m of [headMesh,...faceG.children]){
      assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
      assert.ok(m.geometry.attributes.normal.array.every(Number.isFinite));
    }
    draft.undo();
    assert.deepEqual(draft.value,original);
  }
  assert.ok(heads.size>=4);
});

test('styled hair follows each head above the temples and does not cover the brows',async()=>{
  const {makeCharacter,applyCharacterAppearance}=await import('../src/character.js');
  const model=makeCharacter();
  const {hairGroup,headMesh}=model.userData.appearanceParts;
  for (const faceShape of ['oval','round','long','square']) for (const hair of ['short','boxbraids','fade','cornrows']){
    applyCharacterAppearance(model,{faceShape,hair});
    const roots=hairGroup.getObjectByName('scalp').geometry.attributes.position;
    const head=headMesh.geometry.attributes.position;
    const mid=24;
    assert.ok(roots.getY(mid)>.09 && roots.getY(mid)<.125);
    for(const j of [1,2,3,4,5,6]){
      const pos=49*j+mid;
      const y=roots.getY(pos);
      let z=-1;
      for(let i=mid;i<head.count;i+=49){
        if(head.getY(i)>=y) {const t=(y-head.getY(i-49))/(head.getY(i)-head.getY(i-49)); z=head.getZ(i-49)*(1-t)+head.getZ(i)*t;break;}
      }
      assert.ok(roots.getZ(pos)>z,faceShape+' '+hair+' at '+y);
    }
  }
});

import { makeCharacter, applyCharacterAppearance } from '../src/character.js';
import { setExpression, expressionForMood } from '../src/face.js';

test('expressions stay local, reuse meshes and leave saved features alone',()=>{
  const actor=makeCharacter(), other=makeCharacter();
  const look=Object.freeze({...lookFor('female'),lips:'full'});
  applyCharacterAppearance(actor,look);
  applyCharacterAppearance(other,look);
  const p=actor.userData.appearanceParts, q=other.userData.appearanceParts;
  const neutral=p.faceKey;
  const meshes=()=>p.faceG.children.map(child=>child.geometry);
  const calm=meshes();
  for(const pose of ['Smile','Worried','Focus','Sleepy','Asleep']){
    setExpression(actor,pose);
    assert.notEqual(p.faceKey,neutral);
    assert.equal(q.faceKey,neutral);
    const first=p.faceG.children[0];
    setExpression(actor,pose);
    assert.equal(p.faceG.children[0],first);
    for(const g of meshes()) assert.ok(g.attributes.position.array.every(Number.isFinite));
  }
  assert.ok(meshes().length<calm.length);
  setExpression(actor,'Calm');
  assert.equal(p.faceKey,neutral);
  assert.ok(meshes().every((g,i)=>g===calm[i]));
  setExpression(actor,'Smile');
  applyCharacterAppearance(actor,{...look,nose:'wide'});
  assert.equal(p.expression,'Smile');
  setExpression(actor);
  assert.equal(p.faceAppearance.nose,'wide');
  assert.equal(p.faceAppearance.lips,'full');
  assert.equal(look.expression,undefined);
});

test('textures share storage while colours remain personal',()=>{
  const parts=['deep','golden'].map(skin=>{
    const ch=makeCharacter();
    applyCharacterAppearance(ch,{...lookFor('male'),skin,top:'tee',bottom:'jeans',full:'none'});
    return ch.userData.appearanceParts;
  });
  const [p,q]=parts;
  assert.equal(p.headMesh.material.map.name,'complexion');
  assert.equal(p.headMesh.material.map,q.headMesh.material.map);
  assert.equal(p.headMesh.material.color,p.skinM.color);
  assert.notEqual(p.skinM.color.getHex(),q.skinM.color.getHex());
  assert.equal(p.headMesh.geometry.attributes.uv.count,p.headMesh.geometry.attributes.position.count);
  assert.equal(p.shirtM.map.name,'cotton');
  assert.equal(p.shirtM.map,q.shirtM.map);
  assert.equal(p.pantsM.map.name,'denim');
});

test('sleep takes precedence over mood and waking restores it',()=>{
  assert.equal(expressionForMood('Happy',true),'Asleep');
  assert.equal(expressionForMood('Happy',false),'Smile');
  assert.equal(expressionForMood('Tired'),'Sleepy');
  assert.equal(expressionForMood('Stressed'),'Worried');
  assert.equal(expressionForMood('Okay'),'Calm');
});
