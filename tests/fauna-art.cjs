const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { withBrowser, start, root } = require('./browser.cjs');

const file = process.argv[2] || path.join(root, 'dist/chronos.html');
const evidence = process.argv[3];
const views = [
  ['fazenda', -61, 40], ['quintal', -38, 44], ['gato', -8, 44], ['cavalo', 64, 61], ['lago', 27, 48],
  ['goblin', -12, -10], ['arqueira', -16, -38], ['capitao', 0, -48], ['grakthar', 0, -88],
  ['cavaleiro', -64, -12], ['morveth', -92, -42], ['espectro', -126, -12], ['edran', -98, -18],
  ['pantano', 68, -12], ['cristal', 132, -14], ['yeti', -88, -118], ['draconico', 88, -118], ['ignis', 100, -144],
];

async function run(renderer) {
  if (renderer === 'webgl') process.env.CHRONOS_WEBGL = '1';
  else delete process.env.CHRONOS_WEBGL;
  return withBrowser(file, async (open, errors) => {
    const {page, context} = await open({viewport:{width:1280,height:800}}, () => {
      localStorage.setItem('chronos.settings', JSON.stringify({renderer:'webgl', camera:false, muted:true,
        adaptiveEffects:false, lighting:1, shadows:0, reflections:0}));
    });
    await start(page);
    await page.waitForFunction(() => faunaAtlasImage.naturalWidth > 0);
    await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
    const coverage = await page.evaluate(() => {
      const animals = world.animals.map(animal => animal.species);
      const enemiesOnField = enemies.map(enemy => enemy.id === 'ignis' || enemy.id === 'sem-cabeca' ? enemy.id : enemy.kind);
      const entries = [...new Set([...animals, ...enemiesOnField, 'Pato', 'GalinhaClara'])];
      const ambient = ['peixe','borboleta','vagalume','gaivota'];
      const {cell,columns,rows,frames,pivot} = faunaAtlasLayout;
      const ctx = document.createElement('canvas').getContext('2d', {willReadFrequently:true});
      const canvas = ctx.canvas;
      canvas.width = canvas.height = cell * 2;
      const observations = {};
      for (const name of [...entries,...ambient]) {
        const signature = (angle, pose) => {
          ctx.clearRect(0,0,canvas.width,canvas.height);
          if (!drawFaunaFrame(ctx,name,80,80,angle,pose,cell)) return null;
          const rgba = ctx.getImageData(0,0,canvas.width,canvas.height).data;
          let hash=2166136261, visible=0, partial=0, bottom=0;
          for (let i=3;i<rgba.length;i+=4) {
            if (!rgba[i]) continue;
            hash = Math.imul(hash^rgba[i]^rgba[i-1]^((i&65535)<<8),16777619);
            visible++;
            if (rgba[i]>100) bottom=Math.floor(i/4/canvas.width);
            if (rgba[i]<255) partial++;
          }
          return {hash,visible,partial,bottom};
        };
        const directions = Array.from({length:8}, (_,i)=>signature(i*Math.PI/4,0));
        const poses = Array.from({length:frames[name][1]}, (_,i)=>signature(Math.PI/2,i));
        observations[name] = {directions,poses};
      }
      return {dimensions:[faunaAtlasImage.naturalWidth,faunaAtlasImage.naturalHeight], expected:[cell*columns,cell*rows],
        pivot, entries, ambient, observations, render:!painter.remaster?.canvas.hidden&&Boolean(painter.remaster?.gl)?'webgl':'classic'};
    });
    assert.equal(coverage.render,renderer);
    assert.deepEqual(coverage.dimensions,coverage.expected);
    assert.equal(coverage.entries.length,22);
    for (const name of coverage.entries) {
      const {directions,poses} = coverage.observations[name];
      assert.ok(directions.every(frame=>frame.visible>50&&frame.partial>0),name);
      assert.equal(new Set(directions.map(frame=>frame.hash)).size,8,name);
      assert.ok(new Set(poses.map(frame=>frame.hash)).size>=Math.min(8,poses.length),name);
      assert.ok(poses.every(frame=>frame.bottom<=83),name);
    }
    for (const name of coverage.ambient) {
      const {poses} = coverage.observations[name];
      assert.equal(poses.length,6,name);
      assert.ok(poses.every(frame=>frame.visible>10&&frame.partial>0),name);
      assert.ok(new Set(poses.map(frame=>frame.hash)).size>=4,name);
    }
    const observed = new Set();
    for (const [label,x,z] of views) {
      const capture = async (legacy = false) => page.evaluate(({x,z,legacy}) => {
        setViewHeight(235);
        document.body.classList.add('infinity-photo');
        worldClockMinutes = 10*60;
        for (const enemy of enemies) if (enemy.nocturnalOnly) enemy.sprite.visible = true;
        const animal = world.animals.find(item=>Math.hypot(item.pos.x-x,item.pos.z-z)<6);
        if (animal) animal.facing=1;
        player.pos.set(x+2,z+3);
        cameraFocus.set(x,z);
        updateRegion();
        updateHUD();
        drawMinimap();
        const seen=[];
        const animalArt=drawRemasterAnimal, enemyArt=drawRemasterEnemy, faunaFrame=drawFaunaFrame;
        if(legacy)drawFaunaFrame=()=>false;
        drawRemasterAnimal=(...args)=>{
          if(legacy)return false;
          const painted=animalArt(...args);
          if(painted)seen.push(args[2]);
          return painted;
        };
        drawRemasterEnemy=(...args)=>{
          if(legacy)return false;
          const painted=enemyArt(...args);
          if(painted)seen.push(args[1].id);
          return painted;
        };
        try { painter.render(world,new WorldPoint(x,z),0,141.16); syncCharacterLabels(); }
        finally { drawRemasterAnimal=animalArt; drawRemasterEnemy=enemyArt; drawFaunaFrame=faunaFrame; }
        return {seen,error:painter.remaster?.gl.getError()||0};
      },{x,z,legacy});
      if(evidence&&renderer==='webgl') {
        await capture(true);
        await page.screenshot({path:path.join(evidence,`${label}-antes.jpg`),quality:88});
      }
      const result=await capture();
      assert.equal(result.error,0,label);
      result.seen.forEach(id=>observed.add(id));
      if(evidence&&renderer==='webgl') await page.screenshot({path:path.join(evidence,`${label}-depois.jpg`),quality:88});
    }
    for (const name of ['Galinha','Vaca','Ovelha','Porco','Cavalo','Cachorro','Gato','Pato','triz','neri','brak',
      'grakthar','orven','morveth','soren','sem-cabeca','sarga','azur','boreal','valkar','ignis']) assert.ok(observed.has(name),name);
    assert.deepEqual(errors,[]);
    await context.close();
    return {renderer, entries:Object.keys(coverage.observations).length, visible:[...observed], sceneCount:views.length};
  });
}

(async()=>{
  if (evidence) fs.mkdirSync(evidence,{recursive:true});
  const summary=[await run('classic'),await run('webgl')];
  if(evidence)fs.writeFileSync(path.join(evidence,'qa.json'),JSON.stringify(summary,null,2)+'\n');
  console.log(JSON.stringify(summary));
})().catch(error=>{ console.error(error); process.exitCode=1; });
