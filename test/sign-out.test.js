import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('every sign-out button in the game goes to the start screen', () => {
  const main = readFileSync(new URL('../src/main.js', import.meta.url), 'utf8'), wallet = readFileSync(new URL('../src/player-wallet.js', import.meta.url), 'utf8');
  const mounts = main.match(/mountWallet\(scr[^;]*;/g); assert.ok(mounts.length >= 2);
  for (const m of mounts) assert.match(m, /leave:askSignOut/);
  assert.match(main, /k === 'signout'\) \{\s+toggleMore\(false\);\s+return askSignOut\(\)/);
  assert.match(main, /signOut\(\), sleep\(3000\)\]\)\.finally\(\(\) => location\.reload\(\)\)/);
  assert.match(wallet, /leave:\(\)=>\{ void signOut\(\); dialog\.close\(\)/);
});
