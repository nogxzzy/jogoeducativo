    function makeSquareInlay() {
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=216;
      const ctx=canvas.getContext('2d');
      const M=108;
      const palette=['#8e9279','#a0a081','#cfc6a1','#b4ab8d','#a08570'];
      for(let y=-106;y<=106;y+=2){
        for(let x=-106;x<=106;x+=2){
          const radius=x*x+y*y;
          const ring=(radius>=103*103 && radius<106*106) || (radius>=94*94 && radius<97*97);
          if(ring) pixelRect(ctx,palette[(Math.floor(Math.atan2(y,x)*19)+120)%2],M+x,M+y,2,2);
          const innerRing=radius>=47*47 && radius<51*51;
          if(innerRing) pixelRect(ctx,palette[1],M+x,M+y,2,2);
          if(radius>52*52 || radius<11*11) continue;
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
      const key=house.id+'|'+Number(Boolean(door?.isOpen))+'|'+Number(night);
      let facade=painter.facadeArt.get(key);
      if(!facade){
        facade=document.createElement('canvas');
        facade.width=width+32;facade.height=depth+32;
        drawHouse(facade.getContext('2d'),16,16,width,depth,house,door,false,night);
        painter.facadeArt.set(key,facade);
      }
      ctx.drawImage(facade,Math.round(left)-16,Math.round(top)-16);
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
        ctx.rect(x-4,y+flap,3,1);
        ctx.rect(x-1,y,3,1);
        ctx.rect(x+2,y+flap,3,1);
        ctx.rect(x,y+1,2,1);
      }
      ctx.fillStyle='#e5e4cf';
      ctx.fill();
    }
