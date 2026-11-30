const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

process.env.CHRONOS_WEBGL = '1';
const { withBrowser, start, root } = require('./browser.cjs');
const [output, baseline] = process.argv.slice(2);

const scenes = [
  ['vila', 0, 46, 10, 'Limpo'],
  ['cais', 26, 25.5, 16.7, 'Limpo'],
  ['bosque', -18, -29, 8.5, 'Névoa Mística'],
  ['ponte', 0, 20, 7.5, 'Limpo'],
  ['lago', 36, 49, 21.5, 'Limpo'],
  ['chuva', 24, 28, 12, 'Chuva Suave'],
  ['arquivo', -10, 31, 20, 'Limpo'],
  ['montanhas', -98, -126, 16.5, 'Limpo'],
  ['caverna', 134, -24, 17, 'Névoa Mística'],
];

function installSettings() {
  localStorage.setItem('chronos.settings', JSON.stringify({
    muted: true, camera: false, shadows: 2, reflections: 2, lighting: 2, fps: 60, adaptiveEffects: false, renderer: 'webgl',
  }));
}

async function measureLive(page) {
  return page.evaluate(async () => {
    const samples = [];
    const begin = performance.now();
    let previous = begin;
    const frames = painter.frame;
    let handle;
    const measure = now => {
      samples.push(now - previous);
      previous = now;
      handle = requestAnimationFrame(measure);
    };
    handle = requestAnimationFrame(measure);
    await new Promise(resolve => setTimeout(resolve, 2750));
    cancelAnimationFrame(handle);
    const elapsed = performance.now() - begin;
    const fps = (painter.frame - frames) * 1000 / elapsed;
    samples.sort((a, b) => a - b);
    return { fps: +fps.toFixed(2), frames: painter.frame - frames, elapsedMs: Math.round(elapsed),
      p95Ms: samples.length ? +samples[Math.floor((samples.length-1)*.95)].toFixed(2) : null,
      jsHeapMiB: +(performance.memory.usedJSHeapSize / 2 ** 20).toFixed(2) };
  });
}

async function freeze(page, scene) {
  return page.evaluate(([, x, z, hour, weather]) => {
    window.requestAnimationFrame = () => 0;
    const y = z < 0 ? z + 1.4 : z === 31 ? z : z + 2.2;
    player.pos.set(x, y);
    player.sprite.facing = 0;
    worldClockMinutes = hour * 60;
    weatherState = weather;
    currentSeasonIdx = z < -100 ? 3 : 0;
    if (duoEnabled) partyCompanion.pos.set(x + 1.8, y + .26);
    const center = new WorldPoint(x, z);
    updateRegion();
    for (let frame = 0; frame < 4; frame++) updateAtmosphere(2, weather);
    document.body.classList.add('infinity-photo');
    const time = 204.25;
    const samples = [];
    for (let i = 0; i < 8; i++) {
      const start = performance.now();
      painter.render(world, center, currentSeasonIdx, time + (i - 7) / 60);
      if (i >= 2) samples.push(performance.now() - start);
    }
    samples.sort((a, b) => a - b);
    const gl = painter.remaster?.gl;
    const capture = gl && !painter.remaster.canvas.hidden
      ? painter.remaster.canvas : painter.canvas;
    return {
      width: capture.width, height: capture.height, center: [x, z], hour, weather,
      enqueueMedianMs: +samples[2].toFixed(2), enqueueP95Ms: +samples[5].toFixed(2),
      resolution: gl ? painter.remaster.stats.resolution : uiSettings.resolution,
      stats: gl ? { ...painter.remaster.stats } : null,
      error: gl ? gl.getError() : 0,
    };
  }, scene);
}

async function verifyGame(page) {
  assert.equal(await page.evaluate(() => painter.remaster?.canvas.hidden), false);
  await page.locator('#intro-echo-button').click();
  await page.waitForFunction(() => wayfinder.status === 'ready');
  const projection = await page.evaluate(() => {
    const points = [[0, 52], [-2.6, 49], [5.1, 55], [21.3, 28.9]];
    return points.map(([x, z]) => {
      const projected = painter.screenPosition(new WorldPoint(x, z));
      const position = painter.worldPosition(projected.x, projected.y);
      return Math.hypot(x - position.x, z - position.z);
    });
  });
  assert.ok(projection.every(error => error < .025), JSON.stringify(projection));

  await page.keyboard.press('Escape');
  await page.getByText('Gráficos', { exact: true }).click();
  const renderer = page.locator('#pref-renderer');
  const quality = page.locator('#pref-quality');
  await renderer.selectOption('classic');
  await page.waitForFunction(() => painter.remaster.canvas.hidden);
  await renderer.selectOption('auto');
  await page.waitForFunction(() => painter.remaster.canvas.hidden===painter.remaster.software);
  await renderer.selectOption('webgl');
  await page.waitForFunction(() => !painter.remaster.canvas.hidden);
  for (const level of ['low', 'medium', 'high', 'ultra', 'auto']) {
    await quality.selectOption(level);
    await page.waitForFunction(level => {
      const factor = { low: 61.5, medium: 86, high: 92, ultra: 100,
        auto: painter.remaster.software ? 57.4 : 92 }[level];
      const scale = painter.remaster.software ? 820 / innerWidth : 1;
      return Math.abs(painter.remaster.stats.resolution - factor * scale) <= 1;
    }, level);
  }
  await quality.selectOption('ultra');
  await page.keyboard.press('Escape');
  const route = await page.evaluate(() => {
    player.pos.set(echoPlaces.river.x, echoPlaces.river.z);
    syncPlayerPosition();
    return atEchoPlace(echoesById.get('river'));
  });
  assert.ok(route);
  await page.locator('#intro-echo-button').click();
  const lens = page.locator('#echo-modal .echo-detail');
  await lens.getByRole('button', { name: 'Passado', exact: true }).click();
  await lens.getByRole('button', { name: 'Presente', exact: true }).click();
  await lens.locator('select').first().selectOption({ label: 'O nível da cheia em relação ao canal.' });
  await lens.getByRole('button', { name: 'Registrar interpretação' }).click();
  assert.ok(await lens.getByText('Fragmento recuperado', { exact: true }).isVisible());
  await page.keyboard.press('Escape');

  const photo = await page.evaluate(async () => {
    enterPhotoMode();
    captureInfinityPhoto();
    const data = photoAlbum.at(-1)?.data;
    const pic = new Image();
    pic.src = data;
    await pic.decode();
    const frame = document.createElement('canvas');
    frame.width = pic.width;
    frame.height = pic.height;
    const ctx = frame.getContext('2d');
    ctx.drawImage(pic, 0, 0);
    const samples = [0, .2, .35, .55, .8].map(p => Array.from(ctx.getImageData(Math.round(pic.width * p), 90, 1, 1).data));
    leavePhotoMode();
    return { size: pic.width, opaque: samples.every(s => s[3] === 255), colors: new Set(samples.map(s => s.join('/'))).size };
  });
  assert.ok(photo.size >= 790 && photo.opaque && photo.colors > 2, JSON.stringify(photo));

  const contextTest = await page.evaluate(() => {
    const lose = painter.remaster.gl.getExtension('WEBGL_lose_context');
    if (!lose) return false;
    window.restoreGraphicsTest = () => lose.restoreContext();
    lose.loseContext();
    return true;
  });
  if (contextTest) {
    await page.waitForFunction(() => painter.remaster.lost && painter.remaster.canvas.hidden);
    await page.evaluate(() => window.restoreGraphicsTest());
    await page.waitForFunction(() => !painter.remaster.lost && !painter.remaster.canvas.hidden);
  }
  return { projection, photo, contextRestored: contextTest };
}

async function run(file, folder, verify) {
  const evidence = await withBrowser(file, async (open, errors) => {
    const { page, context } = await open({ viewport: { width: 1280, height: 800 } }, installSettings);
    const bootMs = await page.evaluate(() => Math.round(performance.now()));
    if (folder) {
      fs.mkdirSync(folder, { recursive: true });
      await page.screenshot({ path: path.join(folder, 'menu.png') });
    }
    await page.locator('[data-outfit="duo"]').click();
    await start(page);
    const live = await measureLive(page);
    console.log(file, JSON.stringify({ bootMs, live }));
    if (verify) {
      await page.evaluate(() => { Object.assign(uiSettings, qualityPresets.low); applySettings(); });
      live.low = await measureLive(page);
      await page.evaluate(() => {
        Object.assign(uiSettings, qualityPresets.high, { adaptiveEffects: true });
        applySettings();
      });
      live.auto = await measureLive(page);
      await page.evaluate(() => {
        Object.assign(uiSettings, qualityPresets.ultra, { adaptiveEffects: false, fps: 60 });
        applySettings();
      });
    }
    const captures = {};
    for (const scene of scenes) {
      const meta = await freeze(page, scene);
      if (verify) {
        assert.equal(meta.error, 0, scene[0]);
        assert.ok(meta.stats?.triangles > 1800 && meta.stats.billboards > 0, scene[0]);
        if (scene[0] === 'cais') assert.ok(meta.stats.reflections > 0, JSON.stringify(meta.stats));
      }
      if (folder) await page.screenshot({ path: path.join(folder, scene[0] + '.png') });
      captures[scene[0]] = meta;
    }
    await context.close();
    let verification = null;
    if (verify) {
      const desktop = await open({ viewport: { width: 1280, height: 800 } }, installSettings);
      await desktop.page.locator('[data-outfit="duo"]').click();
      await start(desktop.page);
      verification = await verifyGame(desktop.page);
      await desktop.context.close();
      const mobile = await open({ viewport: { width: 390, height: 800 }, isMobile: true, hasTouch: true }, installSettings);
      await start(mobile.page);
      assert.equal(await mobile.page.evaluate(() => painter.remaster?.canvas.hidden), false);
      await mobile.page.locator('#intro-echo-button').tap();
      await mobile.page.getByRole('button', { name: 'Menu', exact: true }).tap();
      await mobile.page.getByRole('button', { name: 'Configurações' }).tap();
      assert.ok(await mobile.page.locator('#pause-modal').isVisible());
      assert.ok(await mobile.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await mobile.context.close();
    }
    assert.deepEqual(errors, []);
    return { bootMs, live, verification, captures };
  });
  if (folder) fs.writeFileSync(path.join(folder, 'medicoes.json'), JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify(evidence, null, 2));
}

(async () => {
  if (baseline) await run(baseline, output && path.join(output, 'antes'), false);
  await run(path.join(root, 'dist/chronos.html'), output && path.join(output, 'depois'), true);
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
