const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const {withBrowser, start, root} = require('./browser.cjs');

const baseline = path.join(root, 'docs/ultimate-studio-2');
const official = JSON.parse(fs.readFileSync(path.join(baseline, 'evidencias/qa.json'))).after;
const source = path.resolve(process.argv[2] || path.join(root, 'dist/chronos.html'));
const output = path.resolve(process.argv[3] || path.join(root, 'docs/reconstrucao/capturas'));
const only = process.env.CHRONOS_SCENES?.split(',');
const viewport = {width:1280, height:800};
const frameTime = 204.25;
process.env.CHRONOS_WEBGL ||= '1';

const scenes = Object.entries(official).map(([id, scene]) => ({
  id, baseline:id, center:scene.at, hour:scene.hour, weather:scene.weather, season:scene.season
}));
scenes.push(
  {id:'fachada', center:[-23,42.3], player:[-22.8,46.3], height:235, hour:10, weather:'Limpo', season:0},
  {id:'movimento', center:[0,51.8], player:[-1.4,52.2], height:235, hour:10, weather:'Limpo', season:0, walk:true}
);
const selected = only ? only.map(id => {
  const scene = scenes.find(item => item.id === id);
  assert.ok(scene, 'Cena desconhecida: '+id);
  return scene;
}) : scenes;
const cleanScenes = new Set(['praca','residencial','floresta','comercio','fachada','movimento','trilha','interior']);

function configure() {
  // Fix only simulation randomness. All models, shaders and paints are those of the loaded game.
  let seed = 0x4a93c021;
  Math.random = () => {
    seed = (Math.imul(1664525,seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  localStorage.setItem('chronos.settings',JSON.stringify({
    muted:true, renderer:'webgl', camera:false, adaptiveEffects:false, shadows:2, reflections:2, lighting:2, fps:60
  }));
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = cb => raf(now => {
    if (cb.name !== 'animate' || !window.freezeGameForCapture) cb(now);
  });
}

function renderScene({scene,frameTime}) {
  const [x,z] = scene.center;
  setViewHeight(scene.height || 365);
  const position = scene.player || [x,z+1.6];
  const target = {x:position[0],z:position[1]};
  const spawn = nearestWayfinderLand(target) || target;
  player.pos.set(spawn.x,spawn.z);
  partyCompanion.pos.set(spawn.x+1.05,spawn.z+.2);
  if (scene.id === 'interior') {
    const house = world.houses.find(entry => entry.id === 'h_studio_glazier');
    player.pos.set(house.x,house.z+.65);
    partyCompanion.pos.set(house.x+1,house.z+.6);
  }
  currentSeasonIdx = scene.season;
  weatherState = scene.weather;
  worldClockMinutes = scene.hour*60;
  updateRegion();
  updateLandmarks();
  // Step normal game controls so the walking frames really move both actors.
  const first = [player.pos.x,player.pos.z];
  if (scene.walk) {
    partyCompanion.pos.set(player.pos.x-2.4,player.pos.z+.8);
    keys.KeyD = true;
    for (let i=0; i<12; i++) updateSimulation(1/60);
    keys.KeyD = false;
  } else {
    updateSimulation(1/60);
  }
  worldClockMinutes = scene.hour*60;
  for (let i=0; i<4; i++) updateAtmosphere(2,scene.weather);
  updateHUD();
  drawMinimap();
  cameraFocus.set(x,z);
  painter.render(world,cameraFocus,currentSeasonIdx,frameTime);
  syncCharacterLabels();
  const remaster = painter.remaster;
  const actors = [player,partyCompanion].map(actor => ({
    name:actor.name, position:[actor.pos.x,actor.pos.z], state:actor.sprite.state,
    screen:painter.screenPosition(actor.pos)
  }));
  return {
    center:[x,z], hour:scene.hour, weather:scene.weather, season:scene.season,
    height:viewHeight, frameTime, region:currentRegionId, first, actors,
    webgl:!!remaster && !remaster.canvas.hidden, glError:remaster?.gl.getError(),
    framebuffer:remaster && [remaster.canvas.width,remaster.canvas.height],
    stats:remaster && {...remaster.stats}
  };
}

(async () => {
  fs.mkdirSync(output,{recursive:true});
  const report = {
    sourceSha256:crypto.createHash('sha256').update(fs.readFileSync(source)).digest('hex'),
    captureRecipeOriginRevision:'08d00a2c5c644fc3fbca56cb586a967bfea251d3', viewport, dpr:1,
    seed:0x4a93c021, scenes:{}
  };
  await withBrowser(source,async (open,errors) => {
    const {page,context} = await open({viewport,deviceScaleFactor:1},configure);
    await page.locator('[data-outfit="duo"]').click();
    await start(page);
    await page.evaluate(() => {
      window.freezeGameForCapture = true;
      document.getElementById('discovery-banner').style.visibility = 'hidden';
    });
    report.browser = context.browser().version();
    const session = await context.newCDPSession(page);
    async function capture(id) {
      // Allow the compositor to present the last real frame, independent of the simulation clock.
      await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
      const {data} = await session.send('Page.captureScreenshot',{format:'jpeg',quality:92,fromSurface:true});
      const file = id+'.jpg';
      fs.writeFileSync(path.join(output,file),Buffer.from(data,'base64'));
      return file;
    }
    for (const scene of selected) {
      const result = await page.evaluate(renderScene,{scene,frameTime});
      assert.ok(result.webgl && result.glError === 0 && result.stats.triangles > 1000 && result.stats.billboards > 0,
        JSON.stringify({scene:scene.id,result}));
      if (scene.walk) {
        assert.ok(result.actors[0].position[0] > result.first[0]+.25,JSON.stringify(result));
        assert.equal(result.actors[0].state,'walk');
      }
      if (scene.baseline) {
        const input = fs.readFileSync(path.join(baseline,'capturas/depois',scene.baseline+'.jpg'));
        result.archivedSha256 = crypto.createHash('sha256').update(input).digest('hex');
      }
      result.withHud = await capture(scene.id);
      if (cleanScenes.has(scene.id)) {
        await page.evaluate(() => document.body.classList.add('infinity-photo'));
        result.withoutHud = await capture(scene.id+'-limpa');
        await page.evaluate(() => document.body.classList.remove('infinity-photo'));
      }
      report.scenes[scene.id] = result;
      console.log(scene.id, result.framebuffer.join('×'), result.stats.triangles);
    }
    await session.detach();
    await context.close();
    assert.deepEqual(errors,[]);
    fs.writeFileSync(path.join(output,'capturas.json'),JSON.stringify(report,null,2)+'\n');
  });
})().catch(error => {console.error(error);process.exitCode=1;});
