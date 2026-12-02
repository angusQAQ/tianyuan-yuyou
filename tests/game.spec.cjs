const { test, expect } = require('@playwright/test');
const levels = ['L1_typo', 'L2_reorder_sentence', 'L3_paragraph', 'L4_measure', 'L5_picture_sentence'];
const snapshot = page => page.evaluate(() => window.__TYY_PLAYTEST.snapshot());
const item = page => page.evaluate(() => window.__TYY_PLAYTEST.getItem());
async function activate(page, locator) {
  if (await page.evaluate(() => navigator.maxTouchPoints > 0)) await locator.tap();
  else await locator.click();
}
async function boot(page) {
  await page.goto('./');
  await page.waitForFunction(() => window.__TYY_PLAYTEST);
  await expect(page.locator('#loading')).toBeHidden();
}
async function start(page, diff = 'easy', tutorial = false) {
  await boot(page);
  await activate(page, page.locator('#btn-start'));
  await activate(page, page.locator(`[data-diff="${diff}"]`));
  if (!tutorial) await activate(page, page.locator('#btn-tip-skip'));
}
async function enter(page, id) {
  await activate(page, page.locator(`[data-level-id="${id}"]`));
  await expect(page.locator('#level-panel')).toBeVisible();
  await expect.poll(async () => (await snapshot(page)).levelId).toBe(id);
}
async function poolWord(page, word) {
  return page.locator('#tiles').getByRole('button', { name: word, exact: true }).first();
}
async function answer(page, current) {
  if (current.levelId === 'L1_typo') {
    await activate(page, page.locator(`.char-btn[data-index="${current.wrongIndex}"]`));
  } else if (current.levelId === 'L4_measure') {
    await activate(page, await poolWord(page, current.choices.find(c => c.correct).text));
  } else {
    for (const word of current.order) await activate(page, await poolWord(page, word));
  }
  await expect(page.locator('#fx-pop')).toBeVisible();
  await activate(page, page.locator('#btn-fx-ok'));
}
test.beforeEach(async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.__qaErrors = errors;
});
test.afterEach(async ({ page }) => expect(page.__qaErrors).toEqual([]));

for (const diff of ['easy', 'medium', 'hard']) {
  test(`finish all five levels (${diff}), every question and final stamps`, async ({ page }) => {
    await start(page, diff);
    for (const id of levels) {
      await enter(page, id);
      for (let q = 0; q < 6; q++) {
        const current = await item(page);
        expect(current.itemIndex).toBe(q);
        if (id === 'L5_picture_sentence') {
          await expect.poll(() => page.locator('#story-pic').evaluate(img => img.complete && img.naturalWidth > 0 && !img.classList.contains('is-loading'))).toBe(true);
          const size = page.viewportSize();
          if (size.width >= 600 && size.width <= 900 && size.height <= 500) {
            expect((await page.locator('#story-pic').boundingBox()).width).toBeGreaterThan(160);
          }
        }
        await answer(page, current);
      }
      await expect(page.locator('#level-clear')).toBeVisible();
      await activate(page, page.locator('#btn-level-clear-map'));
    }
    await expect(page.locator('#win')).toBeVisible();
    expect(Object.values((await snapshot(page)).done).every(Boolean)).toBe(true);
    await expect.poll(() => page.locator('#win-art').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
    await activate(page, page.locator('#btn-win-home'));
    await expect(page.locator('.hotspot-label.done')).toHaveCount(5);
    await expect(page.locator('#win')).toBeHidden();
  });
}

test('wrong answers and hints stay on the question; all five types can recover', async ({ page }) => {
  await start(page, 'hard');
  for (const id of levels) {
    await enter(page, id);
    const current = await item(page);
    // Reopen immediately to catch stale click suppression and stuck overlays.
    for (let i = 0; i < 3; i++) {
      await activate(page, page.locator('#btn-hint'));
      await expect(page.locator('#wrong-tip')).toBeVisible();
      await activate(page, page.locator('#btn-wrong-tip-ok'));
    }
    if (id === 'L1_typo') {
      await activate(page, page.locator(`.char-btn:not([data-index="${current.wrongIndex}"])`).first());
    } else if (id === 'L4_measure') {
      await activate(page, await poolWord(page, current.choices.find(c => !c.correct).text));
    } else {
      for (const word of [...current.order].reverse()) await activate(page, await poolWord(page, word));
    }
    await expect(page.locator('#wrong-tip')).toBeVisible();
    await page.waitForTimeout(2300);
    expect((await item(page)).itemIndex).toBe(0);
    await activate(page, page.locator('#btn-wrong-tip-ok'));
    while (await page.locator('#slots .tile').count()) await activate(page, page.locator('#slots .tile').first());
    await answer(page, await item(page));
    expect((await item(page)).itemIndex).toBe(1);
    await activate(page, page.locator('#btn-back'));
  }
  await activate(page, page.locator('#btn-wrongbook'));
  await expect(page.locator('.wb-item')).toHaveCount(5);
  await activate(page, page.locator('#btn-wb-close'));
  await page.reload(); await page.waitForFunction(() => window.__TYY_PLAYTEST);
  await activate(page, page.locator('#btn-wrongbook'));
  await expect(page.locator('.wb-item')).toHaveCount(5);
  await activate(page, page.locator('#btn-wb-clear'));
  await expect(page.locator('#wb-empty')).toBeVisible();
  await expect(page.locator('#wb-list')).toBeHidden();
  await activate(page, page.locator('#btn-wb-close'));
});

test('tutorial, wrongbook, sound controls, keyboard navigation and restart', async ({ page }) => {
  await start(page, 'easy', true);
  await expect(page.locator('#btn-tip-prev')).toBeDisabled();
  for (let i = 1; i < 4; i++) await activate(page, page.locator('#btn-tip-next'));
  await expect(page.locator('#tut-page')).toHaveText('4 / 4');
  await activate(page, page.locator('#btn-tip-prev'));
  await expect(page.locator('#tut-page')).toHaveText('3 / 4');
  await activate(page, page.locator('#btn-tip-next'));
  await activate(page, page.locator('#btn-tip-ok'));
  await activate(page, page.locator('#btn-mute'));
  await expect(page.locator('#volume-panel')).toBeVisible();
  await page.locator('#vol-mute-all').check();
  await page.locator('#vol-bgm').focus();
  await page.keyboard.press('Home'); await page.keyboard.press('ArrowRight');
  await page.locator('#vol-sfx').focus();
  await page.keyboard.press('End'); await page.keyboard.press('ArrowLeft');
  expect(await page.evaluate(() => window.__TYY_AUDIO.getState().muted)).toBe(true);
  expect(await page.evaluate(() => window.__TYY_AUDIO.getState().bgmVolume)).toBe(0.01);
  expect(await page.evaluate(() => window.__TYY_AUDIO.getState().sfxVolume)).toBe(0.99);
  await activate(page, page.locator('#btn-mute'));
  await activate(page, page.locator('#btn-wrongbook'));
  await expect(page.locator('#btn-wb-close')).toBeFocused();
  expect(await page.locator('#topbar').evaluate(el => el.inert)).toBe(true);
  expect(await page.locator('html').evaluate(el => getComputedStyle(el).overflowY)).toBe('hidden');
  await activate(page, page.locator('#btn-wb-close'));
  const hotspot = page.locator('[data-level-id="L4_measure"]');
  await hotspot.scrollIntoViewIfNeeded(); await hotspot.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#level-panel')).toBeVisible();
  const current = await item(page);
  const correct = await poolWord(page, current.choices.find(c => c.correct).text);
  await correct.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('#fx-pop')).toBeVisible();
  await activate(page, page.locator('#btn-fx-ok'));
  await activate(page, page.locator('#btn-restart'));
  expect((await item(page)).itemIndex).toBe(0);
  await activate(page, page.locator('#btn-back'));
  await activate(page, page.locator('#btn-home-map'));
  await expect(page.locator('#title')).toBeVisible();
});

test('late background cannot cover the map; failed image retries', async ({ page }) => {
  let release;
  const gate = new Promise(resolve => release = resolve);
  await page.route('**/art/bg/bg_l1_veg.jpg', async route => { await gate; await route.continue(); });
  await start(page);
  await enter(page, levels[0]);
  await activate(page, page.locator('#btn-back'));
  release();
  await page.evaluate(() => window.__TYY_PLAYTEST.backgroundReady('L1_typo'));
  expect((await snapshot(page)).backgroundVisible).toBe(false);
  await expect(page.locator('#scene-background')).toHaveAttribute('src', /hub_bg_/);
  let failed = false;
  await page.route('**/art/bg/bg_l4_barn.jpg', async route => {
    if (!failed) { failed = true; await route.abort(); } else await route.continue();
  });
  await enter(page, 'L4_measure');
  await expect.poll(() => page.locator('#scene-background').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  expect(failed).toBe(true);
  await answer(page, await item(page));
});

test('WebGL unavailable keeps the game and its backgrounds playable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, ...args) {
      if (/webgl/.test(type)) return null;
      return original.call(this, type, ...args);
    };
  });
  await start(page);
  expect((await snapshot(page)).noWebgl).toBe(true);
  await expect.poll(() => page.locator('#scene-background').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  await enter(page, 'L4_measure');
  await answer(page, await item(page));
});

test('rotation and touch scrolling do not select tiles accidentally', async ({ page, browserName }, testInfo) => {
  await start(page, 'hard');
  await enter(page, 'L3_paragraph');
  if (browserName === 'chromium' && testInfo.project.name.startsWith('iphone')) {
    await page.locator('#tiles .tile').first().scrollIntoViewIfNeeded();
    const box = await page.locator('#tiles .tile').first().boundingBox();
    const oldScroll = await page.locator('#level-content').evaluate(el => el.scrollTop);
    expect(oldScroll).toBeGreaterThan(0);
    const cdp = await page.context().newCDPSession(page);
    const x = box.x + box.width / 2, y = box.y + Math.min(box.height / 2, 22);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 6; i++) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y + i * 20 }] });
      await page.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(page.locator('#slots .tile')).toHaveCount(0);
    await expect.poll(() => page.locator('#level-content').evaluate(el => el.scrollTop)).toBeLessThan(oldScroll);
    // Wait for native touch momentum to finish before starting a new gesture.
    await page.locator('#level-content').evaluate(el => new Promise(resolve => {
      let last = el.scrollTop, changed = performance.now();
      const check = () => {
        const now = performance.now();
        if (Math.abs(el.scrollTop - last) > 0.5) { last = el.scrollTop; changed = now; }
        if (now - changed > 150) resolve(); else requestAnimationFrame(check);
      };
      requestAnimationFrame(check);
    }));
    await cdp.detach();
  }
  await page.setViewportSize({ width: 844, height: 390 });
  await expect.poll(() => page.evaluate(() => {
    const panel = document.getElementById('level-panel').getBoundingClientRect();
    const bar = document.getElementById('topbar').getBoundingClientRect();
    return Math.abs(panel.top - bar.bottom);
  })).toBeLessThan(4);
  await activate(page, page.locator('#btn-wrongbook'));
  await expect(page.locator('#btn-wb-close')).toBeInViewport();
  await activate(page, page.locator('#btn-wb-close'));
  await activate(page, page.locator('#btn-back'));
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of levels) {
    await enter(page, id);
    await activate(page, page.locator('#btn-back'));
  }
});

test('failed application module offers a reload and recovers', async ({ page }) => {
  let failed = false;
  await page.route('**/js/main.js*', async route => {
    if (!failed) { failed = true; await route.abort(); } else await route.continue();
  });
  await page.goto('./');
  await expect(page.locator('#startup-error')).toBeVisible();
  await expect(page.locator('#loading')).toBeHidden();
  await activate(page, page.locator('#startup-error button'));
  await page.waitForFunction(() => window.__TYY_PLAYTEST);
  await expect(page.locator('#startup-error')).toBeHidden();
  await expect(page.locator('#btn-start')).toBeVisible();
});

test('all referenced illustrations decode in the browser', async ({ page }) => {
  const fs = require('node:fs');
  const paths = new Set();
  for (const file of ['index.html', 'style.css', 'js/main.js', 'js/balance.js', 'manifest.webmanifest']) {
    for (const m of fs.readFileSync(file, 'utf8').matchAll(/art\/[^'"\s)<>`]+\.(?:png|jpe?g|webp)/g)) paths.add(m[0]);
  }
  for (const path of [...paths]) {
    if (path.startsWith('art/story/') && /\.jpg$/.test(path)) paths.add(path.replace(/\.jpg$/, '.png'));
  }
  await boot(page);
  const failures = await page.evaluate(async (paths) => {
    const failed = [];
    for (let i = 0; i < paths.length; i += 8) {
      await Promise.all(paths.slice(i, i + 8).map(async path => {
        const img = new Image(); img.src = path;
        try { await img.decode(); if (!img.naturalWidth) failed.push(path); }
        catch (_) { failed.push(path); }
      }));
    }
    return failed;
  }, [...paths]);
  expect(failures).toEqual([]);
});

test('success explanation and complete button wait for the student', async ({ page }) => {
  await start(page);
  await enter(page, 'L4_measure');
  const current = await item(page);
  await activate(page, await poolWord(page, current.choices.find(c => c.correct).text));
  await expect(page.locator('#fx-pop')).toBeVisible();
  await page.waitForTimeout(2500);
  expect((await item(page)).itemIndex).toBe(0);
  await expect(page.locator('#btn-fx-ok')).toBeVisible();
  await activate(page, page.locator('#btn-fx-ok'));
  expect((await item(page)).itemIndex).toBe(1);
});

test('different questions with the same prompt remain in the wrongbook', async ({ page }) => {
  await start(page, 'hard');
  await enter(page, 'L2_reorder_sentence');
  for (let q = 0; q < 2; q++) {
    const current = await item(page);
    for (const word of [...current.order].reverse()) await activate(page, await poolWord(page, word));
    await expect(page.locator('#wrong-tip')).toBeVisible();
    await activate(page, page.locator('#btn-wrong-tip-ok'));
    while (await page.locator('#slots .tile').count()) await activate(page, page.locator('#slots .tile').first());
    await answer(page, await item(page));
  }
  await activate(page, page.locator('#btn-wrongbook'));
  await expect(page.locator('.wb-item')).toHaveCount(2);
  await activate(page, page.locator('#btn-wb-close'));
});

test('context-loss and restore events preserve backgrounds and answers', async ({ page }) => {
  await start(page);
  await enter(page, 'L4_measure');
  const initiallyFallback = (await snapshot(page)).noWebgl;
  await page.locator('#game').evaluate(canvas => canvas.dispatchEvent(new Event('webglcontextlost', { cancelable: true })));
  expect((await snapshot(page)).noWebgl).toBe(true);
  await expect.poll(() => page.locator('#scene-background').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  await answer(page, await item(page));
  await page.locator('#game').evaluate(canvas => canvas.dispatchEvent(new Event('webglcontextrestored')));
  expect((await snapshot(page)).noWebgl).toBe(initiallyFallback);
  await answer(page, await item(page));
});

test('failed story illustration blocks blind answers and can be retried', async ({ page }) => {
  await page.route('**/art/story/**', route => route.abort());
  await start(page);
  await enter(page, 'L5_picture_sentence');
  await expect(page.locator('#btn-story-retry')).toBeVisible();
  expect(await page.locator('#pool-zone').evaluate(el => el.inert)).toBe(true);
  await expect(page.locator('#story-pic')).toBeHidden();
  await page.unroute('**/art/story/**');
  await activate(page, page.locator('#btn-story-retry'));
  await expect(page.locator('#story-status')).toBeHidden();
  expect(await page.locator('#pool-zone').evaluate(el => el.inert)).toBe(false);
  await expect.poll(() => page.locator('#story-pic').evaluate(img => img.complete && img.naturalWidth > 0)).toBe(true);
  await answer(page, await item(page));
});

test('normal-motion map buttons keep their position while pressed', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await start(page);
  const hotspot = page.locator('[data-level-id="L1_typo"]');
  await hotspot.scrollIntoViewIfNeeded();
  const before = await hotspot.boundingBox();
  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(100);
  const pressed = await hotspot.boundingBox();
  expect(Math.abs(pressed.x + pressed.width / 2 - before.x - before.width / 2)).toBeLessThan(6);
  expect(Math.abs(pressed.y + pressed.height / 2 - before.y - before.height / 2)).toBeLessThan(6);
  await page.mouse.up();
  await expect(page.locator('#level-panel')).toBeVisible();
});
