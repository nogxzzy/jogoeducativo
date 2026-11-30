    const battleColors = {
      wind:['#426a73','#a0dfcf','#f4ffe2'], shadow:['#4d315f','#dc8ae7','#ffe2ff'],
      earth:['#70432f','#edac6c','#ffeeb1'], sun:['#77532b','#facc6b','#fff8c9'],
      rain:['#313e7c','#90adff','#e9faff'], rune:['#5e3686','#bc94ff','#fff0ff'],
      fire:['#7f324a','#ff8958','#ffebad'], ice:['#35558c','#8de1ff','#e5f9ff']
    };
    const battleParticles=[];
    const battlePool=Array.from({length:24},()=>({x:0,z:0,age:0}));
    const artTAU=Math.PI*2;

    function emitBattleArt(kind,pos,facing=0,radius=2,shape='disk') {
      const effect=battlePool.pop();
      if(!effect) return;
      effect.x=pos.x; effect.z=pos.z; effect.kind=kind; effect.facing=facing;
      effect.radius=radius; effect.shape=shape; effect.age=0;
      effect.life=(kind==='rain'||kind==='rune') ? .57 : .43;
      battleParticles.push(effect);
    }

    function ageBattleArt(dt) {
      for(let i=battleParticles.length-1;i>=0;i--) {
        const effect=battleParticles[i];
        effect.age+=dt;
        if(effect.age>=effect.life) {
          battleParticles[i]=battleParticles.at(-1);
          battleParticles.pop();
          battlePool.push(effect);
        }
      }
    }

    function resetBattleArt() {
      while(battleParticles.length) battlePool.push(battleParticles.pop());
    }

    function pixelPolygon(ctx,color,points) {
      ctx.fillStyle=color;
      ctx.beginPath();
      ctx.moveTo(Math.round(points[0][0]),Math.round(points[0][1]));
      for(let i=1;i<points.length;i++) ctx.lineTo(Math.round(points[i][0]),Math.round(points[i][1]));
      ctx.closePath();
      ctx.fill();
    }

    function battleGem(ctx,colors,x,y,width,height) {
      pixelPolygon(ctx,colors[0],[[x-width,y],[x,y-height],[x+width,y],[x,y+height*.5]]);
      pixelPolygon(ctx,colors[1],[[x-width+1,y],[x,y-height+2],[x+width-1,y],[x,y+height*.35]]);
      pixelLine(ctx,colors[2],x,y-height+3,x-1,y+height*.15,1);
    }

    function drawBattleTelegraphs(painter) {
      const ctx=painter.ctx;
      for(const enemy of enemies) {
        const cast=enemy.cast, move=cast?.move;
        if(enemy.state!=='WINDUP'||!move||!enemy.sprite.visible||!painter.visible(cast.center.x,cast.center.z,190)) continue;
        const x=Math.round(cast.center.x*tilePixels-painter.left),y=Math.round(painter.groundPlaneY(cast.center.x,cast.center.z));
        const r=move.radius*tilePixels;
        const colors=battleColors[move.art];
        const fill=1-Math.max(0,cast.remaining)/(cast.duration||move.wind);
        ctx.save();
        ctx.globalAlpha=.82;
        if(move.shape==='line') {
          const sx=Math.sin(cast.facing),sz=Math.cos(cast.facing);
          const px=sz*r,py=-sx*r,dx=sx*move.length*tilePixels,dz=sz*move.length*tilePixels;
          pixelPolygon(ctx,colors[0]+'75',[[x+px,y+py],[x-px,y-py],[x+dx-px,y+dz-py],[x+dx+px,y+dz+py]]);
          pixelLine(ctx,colors[1],x+px,y+py,x+dx+px,y+dz+py,2);
          pixelLine(ctx,colors[1],x-px,y-py,x+dx-px,y+dz-py,2);
          for(let i=1;i<=5;i++) {
            const u=i/6,bx=x+u*dx,by=y+u*dz;
            pixelLine(ctx,u<=fill?colors[2]:colors[1],bx-px*.28,by-py*.28,bx+sx*6,by+sz*6,2);
            pixelLine(ctx,u<=fill?colors[2]:colors[1],bx+px*.28,by+py*.28,bx+sx*6,by+sz*6,2);
          }
        } else {
          ctx.fillStyle=colors[0]+'58';
          ctx.beginPath();ctx.arc(x,y,r,0,artTAU);
          if(move.shape==='ring') {
            ctx.moveTo(x+move.inner*tilePixels,y);
            ctx.arc(x,y,move.inner*tilePixels,0,artTAU);
          }
          ctx.fill('evenodd');
          ctx.strokeStyle=colors[1];
          ctx.lineWidth=2;
          ctx.setLineDash([5,5]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.beginPath();ctx.arc(x,y,r,-Math.PI/2,-Math.PI/2+artTAU*fill);
          ctx.strokeStyle=colors[2];ctx.lineWidth=3;ctx.stroke();
          for(let i=0;i<4;i++) {
            const a=i*artTAU/4;
            battleGem(ctx,colors,x+Math.cos(a)*r,y+Math.sin(a)*r,4,6);
          }
        }
        ctx.restore();
      }
    }

    const battleLightCache = new Map();

    function battleLight(ctx,color,x,y,radius) {
      let tile=battleLightCache.get(color);
      if(!tile) {
        tile=document.createElement('canvas');
        tile.width=tile.height=64;
        const light=tile.getContext('2d');
        const halo=light.createRadialGradient(32,32,4,32,32,32);
        halo.addColorStop(0,color+'43');
        halo.addColorStop(1,color+'00');
        light.fillStyle=halo;
        light.fillRect(0,0,64,64);
        battleLightCache.set(color,tile);
      }
      const diameter=Math.round(radius*2);
      ctx.drawImage(tile,Math.round(x-radius),Math.round(y-radius),diameter,diameter);
    }

    function drawBattleArt(painter,time) {
      const ctx=painter.ctx;
      const count=Math.max(4,(uiSettings.particles>1?12:uiSettings.particles?8:4)-combatEffectTier*3);
      const motion=uiSettings.camera && uiSettings.environment;
      for(const fx of battleParticles) {
        if(!painter.visible(fx.x,fx.z,175)) continue;
        const x=fx.x*tilePixels-painter.left,y=painter.groundPlaneY(fx.x,fx.z);
        const t=fx.age/fx.life,r=fx.radius*tilePixels;
        const colors=battleColors[fx.kind];
        ctx.save();
        ctx.globalAlpha=Math.min(1,(1-t)*1.65)*.92;
        if(uiSettings.lighting===2 && uiSettings.particles && !reducedMotion && combatEffectTier===0) {
          battleLight(ctx,colors[1],x,y,Math.max(16,Math.min(66,r*.52)));
        }
        for(let i=0;i<count;i++) {
          const a=fx.facing+i*artTAU/count;
          const ring=fx.shape==='ring'?.61+.38*t:.28+.69*t;
          const dx=Math.sin(a),dz=Math.cos(a);
          let px=x+dx*r*ring,pz=y+dz*r*ring;
          if(fx.shape==='line') {
            const k=(i+.5)/count;
            px=x+Math.sin(fx.facing)*r*k+Math.cos(fx.facing)*(i%2?15:-15)*t;
            pz=y+Math.cos(fx.facing)*r*k-Math.sin(fx.facing)*(i%2?15:-15)*t;
          }
          if(fx.kind==='rune'||fx.kind==='ice') {
            const lift=(5+10*Math.sin(Math.PI*t))*(i%3+2)/3;
            battleGem(ctx,colors,px,pz-lift,3+i%3,8+lift*.65);
            if(uiSettings.particles) pixelRect(ctx,colors[2],px+4,pz-lift-4,2,2);
          } else if(fx.kind==='rain') {
            const fall=(1-t)*(16+i%4*8);
            pixelLine(ctx,colors[0],px-4,pz-fall-18,px,pz-fall,3);
            pixelLine(ctx,colors[1],px-3,pz-fall-14,px,pz-fall,1);
            pixelRect(ctx,colors[2],px-1,pz-fall,3,2);
          } else if(fx.kind==='earth') {
            pixelLine(ctx,colors[0],x+dx*r*.25,y+dz*r*.25,px,pz,3);
            pixelLine(ctx,colors[1],x+dx*r*.45,y+dz*r*.45,px-dz*4,pz+dx*4,2);
            battleGem(ctx,colors,px,pz-(1-t)*(12+i%4),4,6);
          } else if(fx.kind==='fire'||fx.kind==='shadow') {
            const length=(1-t)*14+5,height=6+(i%3)*3;
            const drift=motion?Math.sin(time*4+i)*3:0;
            pixelPolygon(ctx,colors[0],[[px-7,pz],[px+drift,pz-height-length],[px+7,pz-4],[px+3,pz+3]]);
            pixelPolygon(ctx,colors[1],[[px-3,pz],[px+drift,pz-height],[px+4,pz-3],[px+1,pz+2]]);
            pixelRect(ctx,colors[2],px,pz-3,2,4);
          } else {
            const tail=a-.46*(1-t);
            const speed=(.5+t)*r;
            pixelPolygon(ctx,colors[0],[[px+dz*6,pz-dx*6],[x+Math.sin(tail)*speed,y+Math.cos(tail)*speed],[px-dz*12,pz+dx*5],[px-dx*5,pz-dz*5]]);
            pixelLine(ctx,colors[1],px-dz*9,pz+dx*7,px+dz*5,pz-dx*6,3);
            pixelRect(ctx,colors[2],px-1,pz-1,3,2);
          }
        }
        ctx.restore();
      }
    }

    const ruinsArena = {x:0,z:-88};
    let ruinsFloor=null;

    function makeRuinsFloor() {
      const tile=document.createElement('canvas');
      tile.width=352;tile.height=272;
      const ctx=tile.getContext('2d');
      for(let tz=-7;tz<=7;tz++) for(let tx=-9;tx<=9;tx++) {
        const seed=seededPixel(tx,tz,41);
        if(tx*tx+tz*tz*1.65>83-(seed%6) || seed%41===0) continue;
        const x=176+tx*17+(tz%2?8:0),y=136+tz*16;
        const slab=['#657463','#73786a','#646b65','#7a7966'][seed%4];
        pixelRect(ctx,'#4a554f',x-1,y-1,17,16);
        pixelRect(ctx,slab,x,y,15,14);
        pixelRect(ctx,'#989683',x+1,y+1,seed%7+5,1);
        pixelRect(ctx,'#565f54',x+2,y+12,11,1);
        if(seed%13===0) {
          pixelLine(ctx,'#454e53',x+7,y+2,x+4,y+6);
          pixelLine(ctx,'#454e53',x+4,y+6,x+9,y+9);
          pixelLine(ctx,'#454e53',x+9,y+9,x+8,y+13);
        }
        if(seed%9===0) {
          pixelRect(ctx,'#819069',x+2,y+7,3,2);
          pixelRect(ctx,'#9da377',x+5,y+6,2,1);
        }
      }
      return tile;
    }

    function drawRuinsArena(painter) {
      if(!painter.visible(ruinsArena.x,ruinsArena.z,192)) return;
      const ctx=painter.ctx;
      if(!ruinsFloor) ruinsFloor=makeRuinsFloor();
      const cx=ruinsArena.x*tilePixels-painter.left,cy=ruinsArena.z*tilePixels-painter.top;
      ctx.drawImage(ruinsFloor,cx-176,cy-136);
      const rune=harborCanvas(painter,'ruinsInlay',()=>makeSquareInlay());
      ctx.save();
      ctx.globalAlpha=.52;
      ctx.drawImage(rune,Math.round(cx-107),Math.round(cy-78),214,156);
      ctx.restore();
      const active=Boolean(currentBossHud?.id==='grakthar'&&currentBossHud.phase2);
      const colors=active?battleColors.rune:battleColors.earth;
      ctx.save();
      ctx.globalAlpha=.78;
      for(let i=0;i<12;i++) {
        const a=i*artTAU/12;
        const x=cx+Math.sin(a)*71,y=cy+Math.cos(a)*49;
        pixelLine(ctx,'#4a534a',x-4,y+1,x+5,y+1,2);
        pixelLine(ctx,colors[1],x-4,y,x,y-3);
        pixelLine(ctx,colors[1],x,y-3,x+4,y);
        if(i%3===0) pixelRect(ctx,colors[2],x,y+1,2,2);
      }
      ctx.restore();
    }

    function queueRuinsBraziers(painter,add,time) {
      if(!painter.visible(ruinsArena.x,ruinsArena.z,240)) return;
      const ctx=painter.ctx;
      const active=currentBossHud?.id==='grakthar'&&currentBossHud.phase2;
      const colors=active?battleColors.rune:battleColors.earth;
      for(const [dx,dz] of [[-7.5,-3],[7.5,-3],[-7.5,4],[7.5,4]]) {
        add(ruinsArena.x+dx,ruinsArena.z+dz,(x,y)=>{
          const tick=uiSettings.environment?Math.floor(time*6+dx*1.3)%3:0;
          pixelEllipse(ctx,'#3949458e',x,y+2,13,4);
          pixelRect(ctx,'#485458',x-9,y-3,18,5);
          pixelRect(ctx,'#758080',x-8,y-5,16,3);
          pixelPolygon(ctx,'#535465',[[x-7,y-13],[x-4,y-6],[x+4,y-6],[x+7,y-14]]);
          pixelLine(ctx,'#b2a88c',x-7,y-14,x+7,y-14,2);
          battleGem(ctx,colors,x,y-15,4,8+tick);
        });
      }
    }
