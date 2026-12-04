    const riverSourceX=150;
    const riverOutletX=212;

    function riverCrossSection(x) {
      if(x<=-riverSourceX||x>=riverOutletX)return 0;
      if(x< -144.5)return 3.35*Math.sqrt((x+riverSourceX)/5.5);
      if(x>115){
        const estuary=Math.min(1,(x-115)/54);
        return (3.35+3.2*estuary*estuary*(3-2*estuary))*(1+.046*estuary*Math.sin(x*.48));
      }
      // The navigable decks and all quest landmarks retain their existing banks.
      const shoulder=Math.min(1,Math.max(0,(Math.abs(x)-76)/13),Math.max(0,(x+144.5)/8),Math.max(0,(115-x)/12));
      return 3.35+shoulder*(.66*Math.sin(x*.137)+.31*Math.cos(x*.386));
    }

    function riverDepth(world,x,z) {
      // Beyond the maximum meander and its widest bank, the river cannot cover the point.
      if (Math.abs(z-20)>13) return Infinity;
      const width=riverCrossSection(x);
      return width>0?Math.abs(z-world.getRiverZ(x))/width:Infinity;
    }

    function inspectWorldWater() {
      const problems=[];
      let samples=0;
      for (let x=-149.75;x<150;x+=.25) {
        const middle=world.getRiverZ(x);
        const deck=world.isBridgeAt(x,middle)||world.isCrystalCrossing(x,middle);
        const continuous=world.isWaterAt(x,middle);
        const tile=groundAt(world,x,middle,currentSeasonIdx);
        if (!deck && (!continuous||tile!=='water')) problems.push({x,z:middle,error:'continuidade'});
        if (deck && continuous) problems.push({x,z:middle,error:'travessia submersa'});
        if (Math.abs(world.getRiverZ(x+.25)-middle)>.1) problems.push({x,z:middle,error:'salto na margem'});
        samples++;
      }
      const bridges=bridgeCenters.map(x=>{
        const center=world.getRiverZ(x);
        const traversable=Array.from({length:33},(_,i)=>center-4+i*.25).every(z=>
          world.isBridgeAt(x,z)&&!world.isWaterAt(x,z)&&!world.isPointBlocked(x,z,.42));
        if (!traversable) problems.push({x,z:center,error:'ponte bloqueada'});
        return {x,traversable};
      });
      return {samples,bridges,problems};
    }

    function paintRiverCurrents(painter,time) {
      if (!uiSettings.environment || !uiSettings.reflections) return;
      const ctx=painter.ctx,first=Math.max(-149,Math.floor(painter.left/tilePixels)-1);
      const last=Math.min(riverOutletX,Math.ceil((painter.left+painter.width)/tilePixels));
      if (painter.top/tilePixels>33 || (painter.top+painter.height)/tilePixels<7) return;
      const phase=time*.46;
      ctx.beginPath();
      for (let cell=first;cell<=last;cell++) {
        const random=seededPixel(cell,93,23);
        const offset=((phase+(random%99)/99)%1);
        const x=cell+offset;
        const middle=world.getRiverZ(x);
        const z=middle+(random%7-3)*.72;
        if (riverDepth(world,x,z)>.76 || !world.isWaterAt(x,z)) continue;
        ctx.rect(Math.round(x*tilePixels-painter.left),Math.round(z*tilePixels-painter.top),Math.round(3+offset*5),1);
      }
      ctx.fillStyle=daylight>.5?'#96cfc44b':'#9dd7ed55';
      ctx.fill();
    }

    function paintWaterSilhouette(painter,entry,x,y,time) {
      if (uiSettings.reflections!==2 || combatEffectTier>=2 || !entry.sprite?.visible) return;
      if (!world.isWaterAt(entry.pos.x,entry.pos.z+.5) && !world.isWaterAt(entry.pos.x,entry.pos.z+1.15)) return;
      const ctx=painter.ctx, width=22;
      ctx.save();
      ctx.beginPath();
      for (let dy=2;dy<=24;dy+=3) {
        for (let dx=-width;dx<width;dx+=4) {
          const wx=(x+dx+painter.left)/tilePixels,wz=(y+dy+painter.top)/tilePixels;
          if (world.isWaterAt(wx,wz)) ctx.rect(x+dx,y+dy,4,2);
        }
      }
      ctx.clip();
      ctx.globalAlpha=.2;
      ctx.translate(x+Math.round(Math.sin(time*2.3)),y+1);
      ctx.scale(1,-.68);
      entry.sprite.draw(ctx,0,0,tilePixels);
      ctx.restore();
    }
