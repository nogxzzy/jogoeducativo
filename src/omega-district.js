    function makeSquareInlay() {
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=216;
      const ctx=canvas.getContext('2d');
      const M=108;
      const palette=['#827e70','#a79e84','#dfcda4','#bcb29e','#837369'];
      for(let y=-106;y<=106;y+=2){
        for(let x=-106;x<=106;x+=2){
          const radius=x*x+y*y;
          const ring=(radius>=103*103 && radius<106*106) || (radius>=94*94 && radius<97*97);
          if(ring) pixelRect(ctx,palette[(Math.floor(Math.atan2(y,x)*19)+120)%2],M+x,M+y,2,2);
          const innerRing=radius>=47*47 && radius<51*51;
          if(innerRing) pixelRect(ctx,palette[1],M+x,M+y,2,2);
          if(radius>52*52 || radius<11*11) continue;
          const r=Math.sqrt(radius), angle=Math.atan2(y,x);
          if(r>41&&r<48) pixelRect(ctx,Math.sin(angle*14)>.26?'#617d77':'#85968a',M+x,M+y,2,2);
          if(r>17&&r<34&&Math.cos(angle*4+(r-25)*.07)>.43)
            pixelRect(ctx,Math.sin(angle*12)>.65?palette[2]:'#657d75',M+x,M+y,2,2);
          if(Math.abs(x)<8-Math.abs(y)*0.145 || Math.abs(y)<8-Math.abs(x)*0.145) {
            pixelRect(ctx,palette[x+y<0?2:4],M+x,M+y,2,2);
          }
          if(radius<33*33 && Math.abs(Math.abs(x)-Math.abs(y))<3) pixelRect(ctx,palette[0],M+x,M+y,2,2);
        }
      }
      return canvas;
    }

    function paintMarketInlay(painter) {
      if(!painter.visible(0,48,112)) return;
      if(!painter.squareArt) painter.squareArt=makeSquareInlay();
      painter.ctx.drawImage(painter.squareArt,-108-painter.left,48*tilePixels-108-painter.top);
    }

    function houseFacade(painter,house,door,inside,night,left,top,width,depth) {
      const ctx=painter.ctx;
      if(inside || (door?.isOpen && performance.now()/1000-(door.openChangedAt??0)<0.23)){
        drawHouse(ctx,left,top,width,depth,house,door,inside,night);
        return;
      }
      const key=painter.groundSeason+'|'+house.id+'|'+Number(Boolean(door?.isOpen))+'|'+Number(night);
      let facade=painter.facadeArt.get(key);
      if(!facade){
        facade=document.createElement('canvas');
        facade.width=width+48;facade.height=depth+48;
        drawHouse(facade.getContext('2d'),24,24,width,depth,house,door,false,night);
        painter.facadeArt.set(key,facade);
        if(painter.facadeArt.size>68) painter.facadeArt.delete(painter.facadeArt.keys().next().value);
      }
      ctx.drawImage(facade,Math.round(left)-24,Math.round(top)-24);
    }

    function paintHarborBirds(painter,time){
      if(uiSettings.particles===0 || !uiSettings.environment || daylight<0.52 || !painter.visible(26,25,320)) return;
      const ctx=painter.ctx;
      const birdCount=uiSettings.particles===2?3:2;
      ctx.beginPath();
      for(let i=0;i<birdCount;i++){
        const phase=(time*(0.21+i*0.019)+i*1.9)%6.28;
        const x=Math.round((24+Math.sin(phase)*12)*tilePixels-painter.left+i*14);
        const y=Math.round((21.6+Math.cos(phase)*1.7)*tilePixels-painter.top+i*11);
        const flap=Math.round(Math.sin(time*8.6+i*2.3)*2);
        const facing=Math.sign(Math.cos(phase))*Math.PI/2;
        if(drawFaunaFrame(ctx,'gaivota',x,y,facing,Math.floor(time*8.6+i*2.3)%6,26)) continue;
        ctx.rect(x-4,y+flap,3,1);
        ctx.rect(x-1,y,3,1);
        ctx.rect(x+2,y+flap,3,1);
        ctx.rect(x,y+1,2,1);
      }
      ctx.fillStyle='#e5e4cf';
      ctx.fill();
    }
