    function paintRemasterEffects(painter,scene,time,preview) {
      if(!uiSettings.particles||reducedMotion||combatEffectTier>=2) return;
      const {ctx,width,height}=painter;
      const visibility=uiSettings.particles===2?1:.59;
      ctx.save();
      if (scene.inForest&&uiSettings.lighting>1&&scene.sunlight>.64&&uiSettings.environment) {
        const glen=projectRelief(-23,-34,scene.x,scene.z,reliefSurfaceAt(scene.world,-23,-34));
        const destinationX=width*.5+glen.x*tilePixels,destinationY=height*.5+glen.z*tilePixels;
        const endpoint=Math.max(height*.18,Math.min(height*.83,destinationY));
        const glow=ctx.createLinearGradient(0,0,0,endpoint);
        glow.addColorStop(0,'#f7db9045');
        glow.addColorStop(.45,'#edd79124');
        glow.addColorStop(1,'#edda9500');
        ctx.fillStyle=glow;
        ctx.globalCompositeOperation='screen';
        for(let i=0;i<3;i++) {
          const origin=destinationX-height*.46+i*width*.065;
          ctx.beginPath();
          ctx.moveTo(origin,-6);
          ctx.lineTo(origin+5+i*4,-6);
          ctx.lineTo(origin+endpoint*.73+22,endpoint);
          ctx.lineTo(origin+endpoint*.73-18,endpoint);
          ctx.fill();
        }
        ctx.globalCompositeOperation='source-over';
      }
      if(uiSettings.environment) for(const [location,x,z,count] of [['forest',-19,-28,22],['forge',14,57,10]]) {
        if(!painter.visible(x,z,145)) continue;
        const n=Math.round(count*visibility);
        for(let i=0;i<n;i++) {
          const seed=seededPixel(i,count,419);
          const cycle=(time*(location==='forge'?.83:.27)+(seed%878)/878)%1;
          const across=location==='forge'?2.25:10.8, rise=location==='forge'?2.9:1.73;
          const a=x+(seed%74/74-.5)*across+Math.sin(time*.37+i)*cycle*.48;
          const b=z+((seed>>>9)%615/615-.5)*across*.77;
          const view=projectRelief(a,b,scene.x,scene.z);
          const px=width*.5+view.x*tilePixels,py=height*.5+(view.z-rise*cycle)*tilePixels;
          const opacity=Math.sin(cycle*Math.PI)*visibility;
          ctx.fillStyle=location==='forge'?'#ffc072':'#dfcb97';
          ctx.globalAlpha=opacity*.45;
          ctx.fillRect(Math.round(px),Math.round(py),i%4===0?2:1,1);
        }
      }
      if (!preview) for(const burst of battleParticles) {
        const phase=burst.age/burst.life;
        const colors=battleColors[burst.kind];
        if(!colors||phase>.83||!painter.visible(burst.x,burst.z,100)) continue;
        const view=projectRelief(burst.x,burst.z,scene.x,scene.z,reliefFoot(scene.world,burst.x,burst.z));
        const x=width*.5+view.x*tilePixels,y=height*.5+view.z*tilePixels-8;
        const radius=8+phase*Math.min(burst.radius*tilePixels,37);
        ctx.globalAlpha=(1-phase)*.47*visibility;
        ctx.strokeStyle=colors[1];
        ctx.lineWidth=1;
        ctx.beginPath();
        ctx.ellipse(x,y,radius,radius*.44,0,.12+burst.facing,Math.PI*1.57+burst.facing);
        ctx.stroke();
        ctx.fillStyle=colors[2];
        for(let i=0;i<8;i++){
          const angle=i*Math.PI/4+burst.facing;
          const dx=Math.cos(angle)*radius,dz=Math.sin(angle)*radius*.46;
          const lift=Math.sin(phase*Math.PI)*(3+i*.44);
          ctx.fillRect(Math.round(x+dx),Math.round(y+dz-lift),i%3===0?2:1,1);
        }
      }
      ctx.restore();
    }
