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
test('Google can find the game, and only at its new address', () => {
  const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8'), html = read('index.html');
  assert.match(html, /<link rel="canonical" href="https:\/\/uniabujalife\.xyz\/" \/>/); assert.match(read('public/robots.txt'), /Allow: \/\n[\s\S]*Sitemap: https:\/\/uniabujalife\.xyz\/sitemap\.xml/); assert.match(read('public/sitemap.xml'), /<loc>https:\/\/uniabujalife\.xyz\/<\/loc>/);
  assert.equal(JSON.parse(/ld\+json">([\s\S]*?)<\/script>/.exec(html)[1]).name, 'UniAbuja Life: Main Campus'); assert.ok(/name="description" content="([^"]+)"/.exec(html)[1].length <= 160); assert.doesNotMatch(html, /noindex/);
  assert.equal(read('public/googlebf80e4c4ce9e7927.html'), 'google-site-verification: googlebf80e4c4ce9e7927.html'); // stays, or Google forgets who owns the site
});
test('the builder is credited on the page and to search engines', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), who = JSON.parse([...html.matchAll(/ld\+json">([\s\S]*?)<\/script>/g)][1][1]).author;
  for (const link of ['https://www.instagram.com/vibeamann/', 'https://x.com/0xvibeaman']) { assert.ok(who.sameAs.includes(link)); assert.ok(html.includes(`<a href="${link}" target="_blank" rel="me noopener">`)); }
});
test('the about page is light, names the game and links to privacy, as Google asks', () => {
  const html = readFileSync(new URL('../public/about.html', import.meta.url), 'utf8');
  assert.match(html, /<h1>UniAbuja Life<i>:<\/i> <span>Main Campus<\/span><\/h1>/); assert.match(html, /href="\/privacy\.html"/); assert.doesNotMatch(html, /<script/); assert.match(readFileSync(new URL('../index.html', import.meta.url), 'utf8'), /href="\/about\.html"/);
});

test('nobody can mistake the game for the university or a login page', () => {
  const page = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  assert.match(page('index.html'), /This is a game<\/b>[^<]*not the University of Abuja/); assert.match(page('src/player-wallet.js'), /game by Vibeaman, not the university/);
  assert.match(page('public/about.html'), /We never ask for your portal login/); assert.match(page('index.html'), /href="\/favicon\.ico"/); assert.doesNotMatch(page('index.html'), /type="password"/);
});
