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
    for(const item of options.filter(o=>o.price>0 && o.id!==draft.value.look[slot])) {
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
  assert.deepEqual(draft.value.look,look);
  draft.undo();assert.equal(draft.value.gender,'male');
  draft.undo();assert.equal(draft.value.look.hat,'hijab');
  draft.randomise();draft.reset();
  assert.deepEqual(draft.value,original);
  assert.deepEqual(initial,original);
});
