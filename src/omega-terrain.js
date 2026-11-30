    const riverPalette=[
      ['#316886','#306d89','#33748c','#407d93'],
      ['#3a858f','#3b8d94','#44959a','#508f96'],
      ['#579e9b','#5fa5a0','#67aaa3','#79b8a8']
    ];
    const harborWater=[
      ['#196486','#1c6d8e','#237595','#32849c'],
      ['#238f9e','#2c9ba5','#2fa4a8','#51b8b2'],
      ['#59bcb0','#60c4b4','#69cabb','#8bd9c6']
    ];
    const lakeWater=[
      ['#2b628a','#2d6b92','#32759b','#4185a3'],
      ['#288fa7','#3398ad','#40a5b3','#61bbbc'],
      ['#61bdb4','#73c9bc','#7ed0bd','#a0dcc5']
    ];
    function waterColors(x,z,depth){
      return (x>13 && x<42 && z<31 ? harborWater : x>23 && x<47 && z>39 ? lakeWater : riverPalette)[depth];
    }
    const floraPalettes={
      glen:['#205147','#70aa66','#edc77e','#d884a1'],
      ridge:['#829eca','#c7e8df','#ecfff4','#a5a9cd'],
      court:['#53846d','#a3bd83','#e7de9a','#ad96bc'],
      cemetery:['#454055','#818299','#b7b0b8','#9c8aae'],
      spring:['#517a50','#9db56a','#eccc8c','#b3758e'],
      summer:['#627e45','#a8b965','#eaca85','#c28f67'],
      fall:['#83704e','#b8a566','#ddad73','#b77954'],
      winter:['#809b9c','#c0d8c4','#e6e6d5','#a2acb2'],
      forest:['#355e4d','#739e67','#cabc78','#ab755e'],
      farm:['#597a48','#b0b672','#dacc8b','#ba7862'],
      haunted:['#395556','#6f9080','#bac7a1','#927590'],
      swamp:['#456350','#7c9677','#c2ba83','#8f8f78'],
      ruin:['#6a7557','#a4a684','#c6bf9f','#a08969'],
      snow:['#84a5a9','#c2d9cc','#e4ecdb','#9eaab0'],
      ash:['#53484d','#966d61','#d4966f','#a15c5a'],
      cave:['#495866','#7e91a0','#aebabd','#7a7292']
    };

    function getBankKind(world,x,z){
      const lake=lakeRelief(x,z);
      const river=riverDepth(world,x,z);
      if(lake<0.49 || river<.57) return 0;
      if(lake<0.74 || river<.84) return 1;
      if(lake<1 || river<1) return 2;
      return -1;
    }

    function paintTerrainDetails(ctx,kind,tx,tz,x,y,random){
      const flora=floraPalettes[kind];
      const dry=kind==='path' || kind==='bank';
      const cluster=seededPixel(Math.floor(tx/3),Math.floor(tz/3),42)%11;
      const ox=x+2+(random>>>9)%10,oy=y+5+(random>>>14)%10;
      if(dry){
        pixelRect(ctx,kind==='bank'?'#8e987f':'#a69774',ox,oy,random%4+2,1);
        if(random%4===0) pixelRect(ctx,'#dac698',ox+1,oy-1,2,1);
        if(kind==='bank' && cluster<4){
          pixelRect(ctx,'#607c59',ox+1,oy-4,1,4);
          pixelRect(ctx,'#859763',ox+2,oy-2,2,2);
        }
        return;
      }
      if(!flora) return;
      const [shade,leaf,pale,accent]=flora;
      if(cluster<3 || random%5===0){
        pixelRect(ctx,shade,ox-2,oy+1,5,1);
        pixelRect(ctx,shade,ox,oy-3,1,5);
        pixelRect(ctx,leaf,ox+1,oy-1,2,2);
        pixelRect(ctx,leaf,ox-1,oy-3,2,1);
        if(random%4===0 && cluster<6){
          pixelRect(ctx,accent,ox-2,oy-4,4,2);
          pixelRect(ctx,pale,ox-1,oy-5,2,2);
          pixelRect(ctx,accent,ox+4,oy,2,2);
        }
      } else if(random%8===1){
        pixelRect(ctx,shade,ox-1,oy,5,2);
        pixelRect(ctx,leaf,ox,oy-1,3,1);
      }
    }

    function paintWaterPatterns(painter,time){
      if(!uiSettings.environment || uiSettings.reflections===0) return;
      const frame=Math.floor(time*11);
      const {ctx,left,top}=painter;
      const spanX=Math.floor((left+painter.width)/chunkPixels);
      const spanZ=Math.floor((top+painter.height)/chunkPixels);
      const margin=uiSettings.reflections===2;
      ctx.fillStyle=daylight>0.55?seasonLooks[painter.groundSeason].water:'#8cc1c84b';
      ctx.beginPath();
      for(let cz=Math.floor(top/chunkPixels);cz<=spanZ;cz++){
        for(let cx=Math.floor(left/chunkPixels);cx<=spanX;cx++){
          const chunk=painter.chunks.get(`${painter.groundSeason}/${cx}/${cz}`);
          const dx=cx*chunkPixels-left,dz=cz*chunkPixels-top;
          for(const mark of chunk.waterMarks){
            const phase=(frame+mark.phase)%48;
            if(phase>20 || (!margin && mark.extra)) continue;
            const x=mark.x+dx+Math.floor(phase/3);
            const y=mark.y+dz+(phase>10?1:0);
            ctx.rect(x,y,mark.w-Math.floor(Math.abs(phase-10)/4),1);
          }
        }
      }
      ctx.fill();
      if(!margin || !weatherState.startsWith('Chuva')) return;
      ctx.fillStyle='#b4d9d676';
      ctx.beginPath();
      for(const ripple of painter.rainRipples){
        const phase=(Math.floor(time*12)+ripple.phase)%13;
        if(phase>=6) continue;
        const x=ripple.x-left,y=ripple.y-top;
        ctx.rect(x-phase,y,3+phase*2,1);
        if(phase>2) ctx.rect(x-phase+1,y+2,1+phase*2,1);
      }
      ctx.fill();
    }

    function makeGroundChunk(world,cx,cz,season){
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=chunkPixels;
      const ctx=canvas.getContext('2d');
      canvas.waterMarks=[];
      canvas.rainRipples=[];
      for(let tz=0;tz<tilesPerChunk;tz++){
        for(let tx=0;tx<tilesPerChunk;tx++){
          const x=cx*tilesPerChunk+tx,z=cz*tilesPerChunk+tz;
          drawGroundTile(ctx,world,x,z,tx*tilePixels,tz*tilePixels,season);
          const random=seededPixel(x,z,3);
          const px=tx*tilePixels+3+(random>>>8)%6;
          const pz=tz*tilePixels+2+(random>>>14)%11;
          if(random%3!==0 || (getBankKind(world,x+0.5,z+0.5)<0 || world.isBridgeAt(x+0.5,z+0.5))) continue;
          canvas.waterMarks.push({x:px,y:pz,w:5+random%5,phase:random%48,extra:random%2===0});
          canvas.rainRipples.push({x:cx*chunkPixels+px,y:cz*chunkPixels+pz,phase:random%13});
        }
      }
      paintFrontierChunk(ctx,cx,cz,season);
      return canvas;
    }
