import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('a shared link shows a picture that exists, at the size it promises', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), tag = (p) => new RegExp(`property="og:${p}" content="([^"]+)"`).exec(html)?.[1];
  assert.equal(tag('image'), 'https://uniabujalife.xyz/share.jpg'); assert.equal(tag('url'), 'https://uniabujalife.xyz/'); assert.ok(tag('title') && tag('description').length < 160); assert.match(html, /summary_large_image/);
  const j = readFileSync(new URL('../public/share.jpg', import.meta.url)); assert.ok(j.length < 300000, 'WhatsApp skips heavy pictures');
  let i = 2; while (![0xc0, 0xc2].includes(j[i + 1])) i += 2 + j.readUInt16BE(i + 2);
  assert.deepEqual([j.readUInt16BE(i + 7), j.readUInt16BE(i + 5)], [+tag('image:width'), +tag('image:height')]);
});
