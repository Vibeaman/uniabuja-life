import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { phoneHeader, storyShelf } from '../src/phone-design.js';
import { STORIES } from '../src/stories.js';

const icon = key => {
  assert.ok(existsSync(new URL('../public/icons/'+key+'.webp',import.meta.url)),key);
  return key + '.webp';
};
test('app titles keep navigation, icons and theme colours', () => {
  for (const id of 'missions stories map timetable keke chow hustle bank wallet gist portal messages online wrapped news me jobs biz friends nelfund sug style wardrobe room family memories chats unigram ladder album games cases courses health events whatsapp wallpaper'.split(' ')) {
    const props = {};
    const head = phoneHeader({style:{setProperty:(k,v)=>props[k]=v}},id,icon);
    assert.match(head('Title'), /data-app="home".*Back/s);
    assert.match(props['--app-mid'],/^#[a-f0-9]{6}$/);
  }
});
test('story cards respect completed and active stories and retain their actions', () => {
  const shelf=s=>storyShelf(STORIES,s,icon,String);
  const a=shelf({storiesDone:[STORIES[0].id]});
  assert.equal(a.match(/disabled/g).length,1);
  assert.equal(a.match(/data-story=/g).length,STORIES.length);
  const b=shelf({story:{id:STORIES[1].id}});
  assert.equal(b.match(/disabled/g).length,STORIES.length);
  assert.equal(b.match(/Playing/g).length,1);
});
