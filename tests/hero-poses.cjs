const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { withBrowser, start, root } = require('./browser.cjs');

process.env.CHRONOS_WEBGL = '1';
const html = process.argv[2] || path.join(root, 'dist/chronos.html');
const gallery = process.argv[3];

withBrowser(html, async (open, errors) => {
  const { page, context } = await open({ viewport: { width: 1080, height: 720 } }, () =>
    localStorage.setItem('chronos.settings', JSON.stringify({ renderer: 'webgl', muted: true, adaptiveEffects: false })));
  await page.locator('[data-outfit="duo"]').click();
  await start(page);
  const report = await page.evaluate(() => {
    const require = (condition, detail) => { if (!condition) throw Error(detail); };
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const bytes = () => ctx.getImageData(0, 0, 64, 64).data;
    const clear = () => ctx.clearRect(0, 0, 64, 64);
    const hash = array => array.reduce((n, x) => (Math.imul(n, 31) + x) | 0, 0);
    // Intermediate canvas copies can round low-alpha RGB differently on the GPU.
    // Compare premultiplied channels and the independent alpha mask.
    const sameStamp = (a,b) => {
      let difference=0, alpha=0;
      for(let i=0;i<a.length;i+=4){
        const aa=a[i+3],ab=b[i+3];
        alpha=Math.max(alpha,Math.abs(aa-ab));
        for(let c=0;c<3;c++) difference+=Math.abs(a[i+c]*aa-b[i+c]*ab)/255;
      }
      return {difference,alpha};
    };
    const identity = new Set();
    const modes = heroPoseLayout.modes;
    const equipment = ['sword', 'greatsword', 'dagger', 'bow', 'axe', 'hammer', 'staff', 'club', 'special'];
    const stats = { bodies: 0, grips: 0, combat: 0, field: 0, distinctWeapons: 0,
      minFoot: 64, maxFoot: 0, perHero: {}, modes: modes.length };
    for (const hero of ['bjorn', 'agnes']) {
      const atlas = heroPoseImages.get(hero);
      require(atlas.naturalWidth === 4096 && atlas.naturalHeight === modes.length * 64, hero);
      const fieldSheet = sprites.getSheet(hero);
      require(fieldSheet.illustratedHero === hero && fieldSheet.heroSource === atlas, hero+' integration');
      for (let row = 0; row < 8; row++) {
        for (const [m, mode] of modes.entries()) {
          const poses = new Set();
          for (let i = 0; i < 8; i++) {
            const col = row * 8 + i;
            clear();
            ctx.drawImage(atlas, col * 64, m * 64, 64, 64, 0, 0, 64, 64);
            const raw = bytes();
            let minX = 64, maxX = -1, top = 64, foot = -1;
            for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
              if (raw[(y * 64 + x) * 4 + 3] < 96) continue;
              minX = Math.min(minX, x); maxX = Math.max(maxX, x);
              top = Math.min(top, y); foot = Math.max(foot, y);
            }
            require(minX > 0 && maxX < 63 && top > 0 && foot + 1 === heroPoseLayout.pivot[1], hero+'/'+mode+'/'+col+' pivot');
            const grip = heroPoseLayout.grips[hero][m][col];
            for (const [x, y] of [[grip[0],grip[1]], [grip[2],grip[3]]]) {
              require(raw[(Math.round(y)*64+Math.round(x))*4+3] >= 80, hero+'/'+mode+'/'+col+' grip');
              stats.grips++;
            }
            stats.minFoot = Math.min(stats.minFoot, foot);
            stats.maxFoot = Math.max(stats.maxFoot, foot);
            const body = hash(raw);
            poses.add(body);
            if (mode === 'field' && i === 0) identity.add(body);
            clear();
            require(drawIllustratedHero(ctx, hero, row, mode, i, null), hero+' drawing');
            const illustrated = hash(bytes());
            if (!['block','victory','support'].includes(mode)) require(illustrated === body, hero+' body');
            if (mode === 'field') {
              clear();
              ctx.drawImage(fieldSheet,i*64,row*64,64,64,0,0,64,64);
              const stamp=sameStamp(raw,bytes());
              require(stamp.difference<250 && stamp.alpha<=2, hero+' field atlas '+row+'/'+i+' '+JSON.stringify(stamp));
              stats.field++;
            } else {
              clear();
              ctx.drawImage(makeJointFrame(hero,null,row,mode,i),0,0);
              require(hash(bytes()) === illustrated, hero+' combat '+mode);
              stats.combat++;
            }
            stats.bodies++;
          }
          if (['stride','attack','heavy','bow','idle'].includes(mode)) require(poses.size >= 6, hero+' '+mode+' '+poses.size);
        }
      }
      for (const [mode,i] of [['field',0],['attack',4],['cast',5]]) for (let row=0;row<8;row++) {
        const weapons = new Set();
        for (const weapon of equipment) {
          clear();drawIllustratedHero(ctx,hero,row,mode,i,weapon);weapons.add(hash(bytes()));
        }
        require(weapons.size===equipment.length, hero+' '+mode+' gear '+row);
        stats.distinctWeapons += weapons.size;
      }
      stats.perHero[hero] = modes.length * 64;
    }
    require(identity.size===16, 'direction/identity');
    const facing=50*Math.PI/180;
    const scene=painter.remaster;
    require(!scene.canvas.hidden && scene.gl.getError()===0, 'WebGL');
    require(spriteDirection(facing,scene.atlasContext)===0 && spriteDirection(facing,ctx)===2,'camera yaw');
    // World billboards and classic actors execute the same draw callback against
    // their own context. Verify the actor reaches it in both renderers.
    const samples=[];
    const real=player.sprite.draw;
    player.sprite.draw=function(surface,...args){
      samples.push(surface===scene.atlasContext?'WebGL':'Canvas');
      return real.call(this,surface,...args);
    };
    try {
      for(const route of ['webgl','classic']){
        uiSettings.renderer=route;
        painter.render(world,player.pos,0,147.25);
      }
    } finally { player.sprite.draw=real; }
    require(samples.includes('WebGL')&&samples.includes('Canvas'),'render paths '+samples);
    stats.paths=[...new Set(samples)];
    // A substituted/unavailable atlas must invalidate both sheets and joint
    // cache entries. The original paintings and the procedural mode are viable.
    const outfit='bjorn', src=heroPoseImages.get(outfit);
    const generator=new SpriteGenerator(), current=generator.getSheet(outfit,'sword');
    heroPoseImages.delete(outfit);
    try {
      const fallback=generator.getSheet(outfit,'sword');
      require(fallback!==current&&!fallback.illustratedHero && fallback.heroSource===heroReferenceImages.get(outfit),'fallback cache');
      clear();ctx.drawImage(makeJointFrame(outfit,'sword',0,'attack',4),0,0);
      require(bytes().some(v=>v),'fallback combat');
    } finally { heroPoseImages.set(outfit,src); }
    require(generator.getSheet(outfit,'sword').illustratedHero===outfit,'restored cache');
    return stats;
  });
  assert.deepEqual(report.perHero,{bjorn:832,agnes:832});
  assert.deepEqual([report.bodies,report.grips,report.field,report.combat],[1664,3328,128,1536]);
  if (gallery) {
    const png = await page.evaluate(() => {
      const board=document.createElement('canvas');
      board.width=840;board.height=300;
      const ctx=board.getContext('2d');
      ctx.fillStyle='#26352f';ctx.fillRect(0,0,840,300);
      const modes=[['field',0,'sword','Sul'],['stride',1,'sword','Oeste'],['stride',2,'axe','Leste'],['field',3,'staff','Norte'],
        ['heavy',0,'greatsword','Golpe'],['block',2,'sword','Guarda'],['bow',1,'bow','Arco'],['hurt',0,'dagger','Reação']];
      ['bjorn','agnes'].forEach((hero,j)=>{
        ctx.fillStyle='#f1e3c9';ctx.font='bold 16px sans-serif';ctx.fillText(j?'Agnes':'Björn',12,22+j*145);
        for(const [i,[mode,d,w,label]] of modes.entries()){
          ctx.save();ctx.translate(12+i*102,22+j*145);ctx.scale(1.55,1.55);drawIllustratedHero(ctx,hero,d,mode,4,w);ctx.restore();
          ctx.fillStyle='#e4dfce';ctx.font='13px sans-serif';ctx.fillText(label,42+i*102,135+j*145);
        }
      });
      return board.toDataURL('image/png').split(',')[1];
    });
    fs.writeFileSync(gallery,Buffer.from(png,'base64'));
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify(report,null,2));
  await context.close();
}).catch(error=>{console.error(error);process.exitCode=1;});
