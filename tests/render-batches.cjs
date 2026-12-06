const assert = require('node:assert/strict');
const path = require('node:path');
const { withBrowser, start, root } = require('./browser.cjs');

process.env.CHRONOS_WEBGL = '1';

const locations = [
  ['praça', 0, 47, 690], ['vila', -20, 46, 595], ['cais', 22, 30, 1060],
  ['bosque', -25, -33, 490], ['montanhas', -100, -115, 810], ['castelo', 67, 34, 1070],
];

withBrowser(process.argv[2] || path.join(root, 'dist/chronos.html'), async (open, errors) => {
  const { page, context } = await open({ viewport: { width: 1280, height: 720 } }, () => {
    localStorage.setItem('chronos.settings', JSON.stringify({
      renderer: 'webgl', adaptiveEffects: false, shadows: 2, reflections: 2, camera: false, muted: true,
    }));
  });
  await page.locator('[data-outfit="duo"]').click();
  await start(page);
  const { scenes, shadowRefreshed, bytesWhileMoving, stableMotionBytes, candidateCount } = await page.evaluate(sites => {
    window.requestAnimationFrame = () => 0;
    const scene = painter.remaster;
    const { gl, batchModels, modelVisible } = scene;
    const scenes = sites.map(([name, x, z, clock]) => {
      worldClockMinutes = clock;
      player.pos.set(x, z + 1);
      partyCompanion.pos.set(x + 1, z + 1);
      const camera = new WorldPoint(x, z);
      function capture(optimized) {
        scene.batchModels = optimized ? batchModels : () => null;
        scene.modelVisible = optimized ? modelVisible : () => true;
        for (let i = 0; i < 3; i++) {
          scene.shadowKey = '';
          painter.render(world, camera, 0, 147.1);
        }
        const { width, height } = scene.canvas;
        const pixels = new Uint8Array(width * height * 4);
        gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        return { pixels, stats: { ...scene.stats }, error: gl.getError() };
      }
      const original = capture(false);
      const optimized = capture(true);
      let changedPixels = 0;
      for (let i = 0; i < original.pixels.length; i += 4) {
        if (original.pixels[i] !== optimized.pixels[i] || original.pixels[i + 1] !== optimized.pixels[i + 1] ||
            original.pixels[i + 2] !== optimized.pixels[i + 2] || original.pixels[i + 3] !== optimized.pixels[i + 3]) {
          changedPixels++;
        }
      }
      return { name, changedPixels, original: original.stats, optimized: optimized.stats,
        errors: [original.error, optimized.error], batchBytes: scene.batchBytes, sourceBytes: scene.batchSourceBytes };
    });
    const door = world.doors.find(door => door.id === 'door_h_elder');
    const camera = new WorldPoint(door.x, door.z + 5);
    player.pos.set(camera.x, camera.z);
    painter.render(world, camera, 0, 147.1);
    const closed = scene.shadowKey;
    door.isOpen = true;
    painter.render(world, camera, 0, 147.1);
    const shadowRefreshed = scene.shadowKey !== closed && scene.stats.shadows > 0;
    const cacheBefore = scene.batchBytes;
    for (let i = 0; i < 4; i++) painter.render(world, new WorldPoint(camera.x - 6 - i, camera.z), 0, 147.1);
    const bytesWhileMoving=scene.batchBytes-cacheBefore;
    for(let i=0;i<6;i++)painter.render(world,new WorldPoint(camera.x+.001*i,camera.z),0,147.1);
    const warmBytes=scene.batchBytes;
    for(let i=6;i<14;i++)painter.render(world,new WorldPoint(camera.x+.001*i,camera.z),0,147.1);
    return { scenes, shadowRefreshed, bytesWhileMoving, stableMotionBytes:scene.batchBytes-warmBytes,candidateCount:scene.batchCandidates.size };
  }, locations);
  for (const { name, changedPixels, original, optimized, errors, batchBytes, sourceBytes } of scenes) {
    console.log(name, `${original.drawCalls} → ${optimized.drawCalls} chamadas`,
      `${original.triangles} → ${optimized.triangles} triângulos`, `${changedPixels} pixels diferentes`);
    assert.equal(changedPixels, 0, name);
    assert.deepEqual(errors, [0, 0], name);
    assert.equal(original.billboards, optimized.billboards, name);
    assert.ok(optimized.triangles <= original.triangles, name);
    assert.ok(optimized.drawCalls < original.drawCalls, name);
    assert.ok(batchBytes <= 16 * 1024 * 1024, name);
    assert.ok(sourceBytes <= 24 * 1024 * 1024, name);
  }
  assert.ok(shadowRefreshed, 'A abertura da porta deve invalidar a sombra no mesmo instante.');
  assert.ok(bytesWhileMoving<=16*1024*1024,'Lotes durante movimento permanecem no orçamento.');
  assert.equal(stableMotionBytes,0,'Movimento com conjunto estável deve reutilizar os lotes aquecidos.');
  assert.ok(candidateCount<=128,'Candidatos possuem limite de memória.');
  console.log(JSON.stringify({bytesWhileMoving,stableMotionBytes,candidateCount}));
  assert.deepEqual(errors, []);
  await context.close();
}).catch(error => { console.error(error); process.exitCode = 1; });
