    const fidelitySun={
      x:.6,z:.25,length:20,alpha:.25,low:0,
      tone:'#edd7a0',color:'#f8d790'
    };
    const fidelityLocalLights=[
      [-11,31.5,'#ffd184',78], [21.3,28.9,'#89eac8',43], [35,40.4,'#b4dfb8',50],
      [-19.7,54.1,'#ffbb65',54], [132,-19,'#a4c3fa',75], [10,-74,'#caabf4',56],
      [65,48,'#ffd993',68]
    ];

    function sampleFidelitySun(hour,preview) {
      const h=preview?8.3:hour,azimuth=Math.max(-1,Math.min(1,(h-12.25)/6.25));
      fidelitySun.x=azimuth;
      fidelitySun.z=.28+Math.abs(azimuth)*.13;
      fidelitySun.length=16+Math.abs(azimuth)*42;
      fidelitySun.alpha=.18+(preview?1:daylight)*.25;
      fidelitySun.low=Math.max(0,1-Math.abs(h-(h<12?6.7:17.8))/3.3);
      fidelitySun.tone=h>18.7||h<5.5?'#112248':h>15||h<8?'#e4aa74':'#e8d39a';
      fidelitySun.color=h>12?'#ffcb8d':'#f5e0a4';
    }

    function actorShadowVisible(entry) {
      return combatEffectTier<2&&(uiSettings.shadows===2 || entry===player||entry===partyCompanion||entry.boss);
    }

    function fidelityShadow(ctx,x,y,w,h,kind) {
      if (!uiSettings.shadows) return;
      const {x:angle,z,length,alpha}=fidelitySun;
      const d=length*h/73,k=kind==='tree'?.85:1;
      const tx=x+angle*d,tz=y+z*d;
      ctx.save();
      ctx.globalAlpha=alpha*(kind==='actor'?.72:1);
      ctx.fillStyle='#253e44';
      ctx.beginPath();
      if(kind==='house'){
        ctx.moveTo(Math.round(x-w/2),Math.round(y));ctx.lineTo(Math.round(x+w/2),Math.round(y));
        ctx.lineTo(Math.round(tx+w*.59),Math.round(tz+3));ctx.lineTo(Math.round(tx-w*.54),Math.round(tz+3));
      }
      else{
        const a=w*.26,b=w*.53,c=w*.39;
        ctx.moveTo(Math.round(x-a),Math.round(y));ctx.lineTo(Math.round(x+a),Math.round(y));
        ctx.lineTo(Math.round(tx+b),Math.round(tz-4*k));ctx.lineTo(Math.round(tx+c),Math.round(tz+2*k));
        ctx.lineTo(Math.round(tx-c),Math.round(tz+3*k));ctx.lineTo(Math.round(tx-b),Math.round(tz-1*k));
      }
      ctx.closePath();ctx.fill();ctx.restore();
    }

    function paintFidelityGroundShadows(painter,world,preview) {
      if(!uiSettings.shadows) return;
      const ctx=painter.ctx;
      for (const tree of world.trees) if(painter.visible(tree.x,tree.z,45))
        fidelityShadow(ctx,Math.round(tree.x*tilePixels-painter.left),Math.round(tree.z*tilePixels-painter.top),34*tree.size,72*tree.size,'tree');
      for (const h of world.houses) if(painter.visible(h.x,h.z,105)&&
        (preview || player.pos.x<=h.minX||player.pos.x>=h.maxX||player.pos.z<=h.minZ||player.pos.z>=h.maxZ))
        fidelityShadow(ctx,h.x*tilePixels-painter.left,h.maxZ*tilePixels-painter.top,h.w*tilePixels,84,'house');
    }

    // Water contour uses the original navigable geometry. The main river clip uses vertical strips
    // and the irregular lake is traced once at half-tile resolution.
    let fidelityLakeEdges;
    function fidelityWaterMask(painter,world) {
      const {left,top,width,height}=painter;
      const prior=painter.waterMask;
      if(prior&&prior.left===left&&prior.top===top&&prior.width===width&&prior.height===height&&prior.crystal===world.invisibleIslandUnlocked)
        return prior.path;
      const path=new Path2D();
      const minX=Math.max(-riverSourceX,Math.floor(left/tilePixels)),maxX=Math.min(riverOutletX,Math.ceil((left+width)/tilePixels));
      if (top/tilePixels<33 && (top+height)/tilePixels>7) {
        for(let wx=minX;wx<maxX;wx+=.5){
          const mid=wx+.25,center=world.getRiverZ(mid),half=riverCrossSection(mid);
          if(half>0&&!world.isBridgeAt(mid,center)&&!world.isCrystalCrossing(mid,center))
            path.rect(wx*tilePixels-left,Math.round((center-half)*tilePixels-top),8,Math.round(half*tilePixels*2));
        }
      }
      if (painter.visible(35,48,190)) {
        if (!fidelityLakeEdges) {
          fidelityLakeEdges=[];
          for(let z=38;z<58;z+=.25){
            let start=null,end=null;
            for(let x=23;x<47;x+=.25) if(lakeRelief(x+.125,z+.125)<1){
              start??=x;end=x+.25;
            }
            if(start!==null) fidelityLakeEdges.push([start,z,end]);
          }
        }
        for(const [a,z,b] of fidelityLakeEdges) path.rect(a*tilePixels-left,z*tilePixels-top,(b-a)*tilePixels,4);
      }
      painter.waterMask={left,top,width,height,crystal:world.invisibleIslandUnlocked,path};
      return path;
    }

    function paintFidelityWater(painter,world,time,preview) {
      const {ctx,left,top,width,height}=painter;
      if (!(top/tilePixels<29.1&&(top+height)/tilePixels>11)&&!painter.visible(35,48,190)) return;
      const swaying=uiSettings.environment&&!reducedMotion,t=swaying?time:5;
      const waves=uiSettings.reflections>0&&combatEffectTier<2;
      ctx.save();
      ctx.clip(fidelityWaterMask(painter,world));
      ctx.globalAlpha=.3;
      const gradient=ctx.createLinearGradient(0,0,width*.65,height);
      gradient.addColorStop(0,'#97bdab');
      gradient.addColorStop(.5,'#193e61');
      gradient.addColorStop(1,'#447c8c');
      ctx.fillStyle=gradient;
      ctx.fillRect(0,0,width,height);
      if (waves && combatEffectTier===0 && uiSettings.reflections===2) {
        ctx.globalAlpha=.28;
        for (const tree of world.trees) {
          if(!painter.visible(tree.x,tree.z,16)) continue;
          if (!world.isWaterAt(tree.x,tree.z+1.8)&&!world.isWaterAt(tree.x,tree.z+3.2)) continue;
          const a=fidelityTreeArt(painter,tree,painter.groundSeason), s=tree.size*.69;
          const x=Math.round(tree.x*tilePixels-left+Math.sin(t*1.3+tree.x)*1.5);
          const y=Math.round(tree.z*tilePixels-top);
          ctx.save();ctx.translate(x,y);ctx.scale(1,-.51);
          ctx.drawImage(a,Math.round(-55*s),Math.round(-109*s),Math.round(112*s),Math.round(118*s));
          ctx.restore();
        }
        for (const h of world.houses) {
          if ((!world.isWaterAt(h.x,h.maxZ+2.5)&&!world.isWaterAt(h.x,h.maxZ+4.5))||!painter.visible(h.x,h.maxZ,24)) continue;
          const w=h.w*tilePixels,x=h.x*tilePixels-left,y=h.maxZ*tilePixels-top;
          ctx.fillStyle=roofPalettes[h.id]?.[2]||'#4e4e60';
          ctx.fillRect(Math.round(x-w*.45),Math.round(y+4),Math.round(w*.9),18);
          ctx.fillStyle=roofPalettes[h.id]?.[0]||'#708083';
          ctx.fillRect(Math.round(x-w*.31),Math.round(y+19),Math.round(w*.62),9);
        }
      }
      const x0=Math.floor(left/24),x1=Math.ceil((left+width)/24),z0=Math.floor(top/9),z1=Math.ceil((top+height)/9);
      const night=!preview&&daylight<.42;
      const nearlight=Math.round(width*(.43+fidelitySun.x*.16));
      if (daylight<.44){
        const reflection=ctx.createLinearGradient(nearlight-width*.30,0,nearlight+width*.30,0);
        reflection.addColorStop(0,'#b7c7f000');reflection.addColorStop(.48,'#83b5e275');
        reflection.addColorStop(.54,'#d6def3b4');reflection.addColorStop(1,'#83b5e200');
        ctx.globalAlpha=(.44-daylight)*1.28;ctx.fillStyle=reflection;ctx.fillRect(0,0,width,height);
      }
      ctx.globalAlpha=night?.45:.62;
      for (let layer=0;layer<(waves?(combatEffectTier===1?2:3):1);layer++){
        ctx.fillStyle=[night?'#81aec2':'#77acac',night?'#a7d0e0':'#b0d4bd',night?'#c4d9ef':'#f5d996'][layer];
        ctx.beginPath();
        for(let j=z0;j<z1;j++) for(let i=x0;i<x1;i++){
          const seed=seededPixel(i,j,69+layer);
          if(seed%(2+layer)!==0) continue;
          const wy=j*9+(seed>>>15)%7,wx=i*24+seed%23;
          const wz=wy/tilePixels;
          if (!((wz>11&&wz<30)||(wz>38&&wz<58))) continue;
          const dx=Math.floor(t*(layer+1)*5+(seed>>>6)%17)%22;
          const x=wx-left+dx-10,y=wy-top;
          if(layer===2 && (Math.abs(x-nearlight)>width*.22||seed%7>3)) continue;
          const line=4+(seed>>>20)%16;
          ctx.rect(x,y,line,1);
          if (layer===1&&seed%4===0) ctx.rect(x+7,y+1,5,1);
        }
        ctx.fill();
      }
      ctx.restore();
    }

    function paintFidelityAtmosphere(painter,time,preview,interior) {
      if (!uiSettings.lighting) return;
      const {ctx,width,height,left,top}=painter;
      const low=fidelitySun.low;
      const night=preview?0:Math.max(0,1-daylight);
      const biome=groundAt(world,(left+width*.5)/tilePixels,(top+height*.5)/tilePixels,painter.groundSeason);
      const woods=['glen','forest','haunted','swamp'].includes(biome);
      ctx.save();
      ctx.globalCompositeOperation='multiply';
      ctx.globalAlpha=night*(biome==='water'?.48:.61);
      ctx.fillStyle='#6885b4';
      ctx.fillRect(0,0,width,height);
      ctx.globalCompositeOperation='source-over';
      ctx.globalAlpha=night*.27+low*.06;
      ctx.fillStyle=fidelitySun.tone;
      ctx.fillRect(0,0,width,height);
      if (uiSettings.lighting===2 && low>.28 && night<.58) {
        const sunSize=Math.round(width*.73);
        ctx.globalCompositeOperation='screen';
        ctx.globalAlpha=low*(woods?.45:.66)*(1-night);
        const lx=Math.round(width*(fidelitySun.x<0?.09:.84));
        ctx.drawImage(lightStencil(painter,fidelitySun.color),lx-sunSize/2,-height*.52,sunSize,height);
        ctx.globalCompositeOperation='source-over';
      }
      if(uiSettings.lighting===2) {
        const shade=ctx.createLinearGradient(0,0,width*.7,height);
        shade.addColorStop(0,woods?'#a4be8056':'#ffdb9c6e');
        shade.addColorStop(.38,'#00000000');
        shade.addColorStop(.76,'#00000000');
        shade.addColorStop(1,'#1728384c');
        ctx.globalAlpha=.8;
        ctx.fillStyle=shade;
        ctx.fillRect(0,0,width,height);
      }
      ctx.globalCompositeOperation='screen';
      if (interior) {
        ctx.globalAlpha=.32;ctx.fillStyle='#f6d098';
        const x=Math.round(player.pos.x*tilePixels-left),y=Math.round(player.pos.z*tilePixels-top);
        ctx.drawImage(lightStencil(painter,'#f2b773'),x-92,y-78,150,103);
      }
      const lampStrength=night*.9+(interior?.53:0);
      if(lampStrength>.08) {
        for(const [wx,wz,color,r] of fidelityLocalLights) {
          if(!painter.visible(wx,wz,r)) continue;
          const x=Math.round(wx*tilePixels-left),y=Math.round(wz*tilePixels-top);
          const flicker=uiSettings.environment&&!reducedMotion?1+Math.sin(time*4.2+wx)*.08:1;
          ctx.globalAlpha=Math.min(1,lampStrength*flicker);
          ctx.drawImage(lightStencil(painter,color),x-r,y-Math.round(r*.62),r*2,Math.round(r*1.45));
        }
      }
      if(uiSettings.lighting===2 && combatEffectTier<2 && (woods||low>.35||interior) && night<.65) {
        const rayCount=combatEffectTier===0?3:1;
        for(let i=0;i<rayCount;i++){
          const spacing=width*.28,parallax=Math.floor(-left*.18)%spacing;
          const stem=width*.12+i*spacing+parallax,fall=width*.31;
          const beam=ctx.createLinearGradient(stem,0,stem+fall,height*.82);
          beam.addColorStop(0,woods?'#f8e8a264':'#fff0b837');
          beam.addColorStop(.58,'#efdaa726');beam.addColorStop(1,'#dcc9a900');
          ctx.globalAlpha=(woods?.83:.44)*(1-night);
          ctx.fillStyle=beam;
          ctx.beginPath();
          ctx.moveTo(stem-7,0);ctx.lineTo(stem+12,0);
          ctx.lineTo(stem+fall+40,height*.84);ctx.lineTo(stem+fall-10,height*.84);
          ctx.fill();
        }
      }
      if (mistAmount>.03&&uiSettings.lighting===2&&!interior) {
        const band=ctx.createLinearGradient(0,0,0,height*.68);
        band.addColorStop(0,woods?'#a8c5cc8a':'#a2c5cc69');
        band.addColorStop(.45,'#87a6b641');
        band.addColorStop(1,'#8da7b300');
        ctx.fillStyle=band;ctx.globalAlpha=mistAmount*2;
        ctx.fillRect(0,0,width,height*.68);
      }
      ctx.restore();
    }
