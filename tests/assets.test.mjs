import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { LEVELS, getLevelItems, resolveItem } from '../js/balance.js';

test('every statically referenced game asset exists', async () => {
  const files = ['index.html', 'style.css', 'js/main.js', 'js/balance.js', 'manifest.webmanifest'];
  const refs = new Set();
  for (const file of files) {
    for (const match of (await readFile(file, 'utf8')).matchAll(/(?:art|audio)\/[^'"\s)<>`]+\.(?:png|jpe?g|webp|mp3|wav)/g)) refs.add(match[0]);
  }
  for (const path of [...refs]) {
    if (path.startsWith('art/story/') && /\.jpg$/.test(path)) refs.add(path.replace(/\.jpg$/, '.png'));
  }
  assert.ok(refs.size > 1000);
  await Promise.all([...refs].map(path => access(path)));
});

test('every picture question has a resolvable illustration and a playable answer pool', async () => {
  for (const diff of ['easy', 'medium', 'hard']) {
    const level = LEVELS.L5_picture_sentence;
    const items = getLevelItems(level, diff);
    assert.ok(items.length >= 50);
    for (const raw of items) {
      const item = resolveItem(level, raw, diff);
      await access(item.pic);
      const pool = [...item.pool];
      for (const word of item.order) {
        const i = pool.indexOf(word);
        assert.notEqual(i, -1, `${diff}: missing answer tile ${word} in ${item.pic}`);
        pool.splice(i, 1);
      }
    }
  }
});

test('runtime has no external CDN dependency', async () => {
  const main = await readFile('js/main.js', 'utf8');
  const html = await readFile('index.html', 'utf8');
  assert.ok(main.includes("'./vendor/three.module.js'"));
  assert.ok(!html.includes('unpkg.com'));
  const version = html.match(/name="app-version" content="([^"]+)"/)[1];
  assert.ok(html.includes(`style.css?v=${version}`));
  assert.ok(html.includes('js/main.js?v='));
  await access('js/vendor/THREE-LICENSE.txt');
});

test('all question and difficulty combinations have selectable, unambiguous answers', () => {
  let checked = 0;
  for (const diff of ['easy', 'medium', 'hard']) {
    for (const [id, level] of Object.entries(LEVELS)) {
      for (const raw of getLevelItems(level, diff)) {
        const item = resolveItem(level, raw, diff);
        const label = `${id}/${diff}/${raw.id || checked}`;
        checked++;
        if (id === 'L1_typo') {
          const chars = Array.from(item.sentence);
          assert.ok(Number.isInteger(item.wrongIndex), label);
          assert.ok(chars[item.wrongIndex] && !/[。，！？、；：\s]/.test(chars[item.wrongIndex]), label);
          if (item.wrongChar) assert.equal(chars[item.wrongIndex], item.wrongChar, label);
        } else if (id === 'L4_measure') {
          assert.equal(item.choices.filter(c => c.correct).length, 1, label);
          assert.equal(new Set(item.choices.map(c => c.text)).size, item.choices.length, label);
        } else {
          for (const accepted of item.answers || [item.order]) {
            assert.equal(accepted.length, item.order.length, label);
            const pool = [...(item.pool || item.order)];
            for (const word of accepted) {
              const i = pool.indexOf(word);
              assert.notEqual(i, -1, `${label}: missing tile ${word}`);
              pool.splice(i, 1);
            }
          }
        }
      }
    }
  }
  assert.ok(checked > 400);
});

test('active image extensions match their encoded format', async () => {
  const images = new Set();
  for (const file of ['index.html', 'style.css', 'js/main.js', 'js/balance.js', 'manifest.webmanifest']) {
    for (const m of (await readFile(file, 'utf8')).matchAll(/art\/[^'"\s)<>`]+\.(?:png|jpe?g|webp)/g)) images.add(m[0]);
  }
  for (const path of [...images]) {
    if (path.startsWith('art/story/') && /\.jpg$/.test(path)) images.add(path.replace(/\.jpg$/, '.png'));
  }
  for (const path of images) {
    const bytes = await readFile(path);
    if (path.endsWith('.png')) assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', path);
    else if (/\.jpe?g$/.test(path)) assert.equal(bytes.subarray(0, 3).toString('hex'), 'ffd8ff', path);
    else assert.equal(bytes.toString('ascii', 8, 12), 'WEBP', path);
  }
});
