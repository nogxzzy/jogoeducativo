const fs=require('node:fs');
const path=require('node:path');
const crypto=require('node:crypto');
const assert=require('node:assert/strict');
const {withBrowser,start}=require('../tests/browser.cjs');
const [before,after,output]=process.argv.slice(2);
assert.ok(before&&after&&output,'Informe as builds anterior e atual e o diretório de capturas.');
process.env.CHRONOS_WEBGL='1';
fs.mkdirSync(output,{recursive:true});

async function capture(file,revision){
  const report={htmlSha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),actors:{}};
  await withBrowser(file,async(open,errors)=>{
    const {page,context}=await open({viewport:{width:1100,height:800}},()=>{
      localStorage.setItem('chronos.settings',JSON.stringify({renderer:'webgl',muted:true,camera:false,adaptiveEffects:false,shadows:2,lighting:2}));
      const raf=window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame=cb=>raf(now=>{
        if(cb.name!=='animate'||!window.componentCapture)cb(now);
      });
    });
    await page.locator('[data-outfit="bjorn"]').click();
    await start(page);
    await page.evaluate(()=>{
      window.componentCapture=true;
      document.body.classList.add('infinity-photo');
    });
    const session=await context.newCDPSession(page);
    for(const [id,name] of [['bjorn','Björn'],['agnes','Agnes'],['elder','Ancião Aldric'],
      ['resident-flor-de-fita','Elowen da Fita'],['adventurer','Aventureiro Kael']]){
      for(const direction of ['frente','costas']){
        const result=await page.evaluate(({id,direction})=>{
          for(const entity of [...npcs,...enemies,partyCompanion,spectralAlly])if(entity?.sprite)entity.sprite.visible=false;
          player.sprite.visible=false;
          let actor;
          if(id==='bjorn'||id==='agnes'){
            player.outfit=id;
            refreshPlayerSpriteAppearance();
            actor=player;
          }else actor=residentDirectory.get(id)||npcs.find(entry=>entry.id===id);
          if(!actor)throw Error('Personagem ausente '+id);
          actor.pos.set(0,52);
          actor.sprite.visible=true;
          actor.sprite.setState('walk');
          actor.sprite.timer=.3;
          actor.sprite.facing=direction==='frente'?0:Math.PI;
          player.facing=actor.sprite.facing;
          worldClockMinutes=600;
          weatherState='Limpo';
          currentSeasonIdx=0;
          for(let n=0;n<4;n++)updateAtmosphere(2,weatherState);
          cameraFocus.set(0,52);
          setViewHeight(170);
          painter.render(world,cameraFocus,0,147.25);
          syncCharacterLabels();
          return {position:[actor.pos.x,actor.pos.z],height:viewHeight,glError:painter.remaster.gl.getError(),
            billboards:painter.remaster.stats.billboards,framebuffer:[painter.remaster.canvas.width,painter.remaster.canvas.height]};
        },{id,direction});
        assert.equal(result.glError,0);assert.ok(result.billboards>0);
        await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
        const image=await session.send('Page.captureScreenshot',{format:'jpeg',quality:94,fromSurface:true});
        const filename=id+'-'+direction+'-'+revision+'.jpg';
        fs.writeFileSync(path.join(output,filename),Buffer.from(image.data,'base64'));
        report.actors[id+'/'+direction]={name,...result,file:filename};
      }
    }
    assert.deepEqual(errors,[]);
    await session.detach();await context.close();
  });
  return report;
}
(async()=>{
  const reports={before:await capture(before,'antes'),after:await capture(after,'depois'),
    note:'Inspeção isolada dos sprites no motor. Os demais personagens estão ocultos apenas durante este ensaio.'};
  fs.writeFileSync(path.join(output,'capturas.json'),JSON.stringify(reports,null,2)+'\n');
  console.log('Cinco personagens, duas direções e duas builds capturadas no motor.');
})().catch(error=>{console.error(error);process.exitCode=1});
