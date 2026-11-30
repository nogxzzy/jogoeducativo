const path = require('node:path');
const { writeFileSync } = require('node:fs');

process.env.CHRONOS_WEBGL = '1';
const { withBrowser, start, root } = require('../tests/browser.cjs');
const stages = [['clássico','classic','high'], ['baixo','webgl','low'], ['automático','webgl','auto'], ['ultra','webgl','ultra']];

(async () => {
  const records = await withBrowser(path.join(root,'dist/chronos.html'), async open => {
    const { page } = await open({viewport:{width:1280,height:800}},()=> {
      localStorage.setItem('chronos.settings',JSON.stringify({renderer:'classic',muted:true,camera:false,adaptiveEffects:false}));
    });
    await start(page);
    return page.evaluate(stages => {
      window.requestAnimationFrame = () => 0;
      const center = new WorldPoint(0,46);
      worldClockMinutes=600;
      weatherState='Limpo';
      player.pos.set(0,48.2);
      for(let i=0;i<4;i++) updateAtmosphere(2,weatherState);
      return stages.map(([name,renderer,quality]) => {
        Object.assign(uiSettings,qualityPresets[quality==='auto'?'high':quality],{renderer,adaptiveEffects:quality==='auto'});
        applySettings();
        const times=[];
        for(let i=0;i<12;i++){
          const t=performance.now();
          painter.render(world,center,0,220+i/60);
          if(renderer==='webgl') painter.remaster.gl.finish();
          else painter.ctx.getImageData(0,0,1,1);
          if(i>=4) times.push(performance.now()-t);
        }
        times.sort((a,b)=>a-b);
        const scene=painter.remaster;
        const canvas=renderer==='webgl'?scene.canvas:painter.canvas;
        return {name,width:canvas.width,height:canvas.height,samples:times.length,
          medianMs:+((times[3]+times[4])/2).toFixed(2),maxMs:+times.at(-1).toFixed(2),
          softwareWebGL:renderer==='webgl'?scene.software:null,error:renderer==='webgl'?scene.gl.getError():null};
      });
    },stages);
  });
  const data=JSON.stringify(records,null,2);
  if(process.argv[2]) writeFileSync(process.argv[2],data+'\n');
  console.log(data);
})().catch(error => { console.error(error); process.exitCode = 1; });
