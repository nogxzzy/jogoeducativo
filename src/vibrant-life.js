    const wingMeadows=[
      [0,47,19,9],[34,47,17,7],[-19,-29,13,9],[-52,49,13,8],[25,29,10,5],[81,-23,11,8]
    ];
    const regionalFish=[
      {x:35,z:48,spread:6.7,depth:4.5,count:7},
      {x:26,z:24.8,spread:8.5,depth:.85,count:5}
    ];

    function paintLivingWater(painter,world,time){
      if(!landscapeReady() || !uiSettings.environment || !uiSettings.reflections) return;
      const {ctx,left,top}=painter;
      const full=uiSettings.reflections===2;
      for(const school of regionalFish){
        if(!painter.visible(school.x,school.z,145)) continue;
        for(let i=0;i<(full?school.count:3);i++){
          const phase=time*(.48+i*.013)+i*2.33;
          const x=school.x+Math.sin(phase)*school.spread;
          const z=school.z+Math.cos(phase*.8+i)*school.depth;
          if(!world.isWaterAt(x,z)) continue;
          const sx=Math.round(x*tilePixels-left), sy=Math.round(z*tilePixels-top);
          const frame=Math.floor(time*7+i)%4;
          ctx.globalAlpha=daylight>.45?.84:.44;
          const facing=Math.sign(Math.cos(phase))*Math.PI/2;
          const painted=drawFaunaFrame(ctx,'peixe',sx,sy,facing,Math.floor(time*6+i)%6,21);
          if(!painted&&facing<0){
            ctx.save();
            ctx.translate(sx,0);
            ctx.scale(-1,1);
            landSprite(ctx,'fish',0,sy,1.15,[frame*12,0,12,12]);
            ctx.restore();
          }else if(!painted) landSprite(ctx,'fish',sx,sy,1.15,[frame*12,0,12,12]);
          ctx.globalAlpha=1;
          if(full && i%2===0) pixelRect(ctx,'#c9f5be8f',sx-1,sy-9,4+(frame%3)*2,1);
        }
      }
    }

    function paintFlyingLife(painter,time,preview){
      if(!landscapeReady() || !uiSettings.environment || !uiSettings.particles) return;
      const {ctx,left,top}=painter;
      const night=!preview&&daylight<.49;
      for(const [x,z,rx,rz] of wingMeadows){
        if(!painter.visible(x,z,rx*tilePixels)) continue;
        const n=uiSettings.particles===2?7:3;
        ctx.fillStyle=night?'#fff09ca5':'#ffc4a298';
        ctx.beginPath();
        for(let i=0;i<n;i++){
          const phase=time*(.22+i*.024)+i*2.37+x*1.12;
          const px=Math.round((x+Math.sin(phase)*rx*.83)*tilePixels-left);
          const py=Math.round((z+Math.sin(phase*.8+i)*rz)*tilePixels-top-5-Math.sin(time*1.4+i)*8);
          if(night){
            const lit=Math.sin(time*2.3+i*3.1);
            if(lit>.12&&!drawFaunaFrame(ctx,'vagalume',px,py,Math.PI/2,Math.min(3,Math.floor(lit*4)),18)){
              ctx.rect(px,py,lit>.72?3:2,2);
              if(lit>.72) ctx.rect(px+1,py-1,1,4);
            }
          }else if(i%2===0){
            const f=Math.floor(time*(7+i*.23)+i*3);
            const facing=Math.sign(Math.cos(phase))*Math.PI/2;
            if(!drawFaunaFrame(ctx,'borboleta',px,py,facing,f%6,19))
              landSprite(ctx,'butterfly',px,py,1.13,[f%4*12,0,12,14]);
          }else ctx.rect(px,py,3,1+Math.floor(i%3===0));
        }
        ctx.fill();
      }
    }

    function drawForestShafts(painter,time,preview){
      if(preview || uiSettings.lighting<2 || !painter.visible(-19,-29,166)) return;
      if(daylight<.64 || weatherState==='Chuva Suave') return;
      const {ctx,left,top}=painter;
      const fog=weatherState==='Névoa Mística'?.6:1;
      const base=-23*tilePixels-left, y=-38.7*tilePixels-top;
      ctx.save();
      ctx.globalCompositeOperation='screen';
      const ripple=uiSettings.environment?Math.sin(time*.57)*.016:0;
      ctx.globalAlpha=(.068+ripple)*fog;
      ctx.fillStyle='#e5da80';
      ctx.beginPath();
      for (const [x,w,offset] of [[-4,19,111],[58,11,125],[85,20,120],[138,8,105]]){
        ctx.moveTo(base+x,y);
        ctx.lineTo(base+x+w,y);
        ctx.lineTo(base+x+w+offset,y+186);
        ctx.lineTo(base+x+offset-7,y+182);
        ctx.closePath();
      }
      ctx.fill();
      ctx.restore();
    }

    function paintIceSky(painter,time,preview){
      if(preview || daylight>.48 || uiSettings.lighting<2 || !painter.visible(-95,-133,170)) return;
      const {ctx,left,top}=painter;
      const offset=uiSettings.environment?time*.63:0;
      const baseX=-111*tilePixels-left, baseY=-138*tilePixels-top;
      ctx.save();
      ctx.globalCompositeOperation='screen';
      for(const [band,col,alpha] of [[0,'#59d6c8',.18],[1,'#a388e5',.14],[2,'#7eefd1',.11]]){
        ctx.globalAlpha=alpha;
        ctx.fillStyle=col;
        ctx.beginPath();
        ctx.moveTo(baseX,baseY+band*18);
        for(let i=0;i<=24;i++){
          const x=baseX+i*22, y=baseY+Math.sin(i*.34+band+offset)*20+band*17;
          ctx.lineTo(x,y);
        }
        for(let i=24;i>=0;i--){
          const x=baseX+i*22,y=baseY+Math.sin(i*.34+band+offset)*20+band*17+12+Math.sin(i*.7)*5;
          ctx.lineTo(x,y);
        }
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    function paintPlazaBunting(painter,time,add){
      if(!painter.visible(0,46.5,220)) return;
      const ctx=painter.ctx;
      for(const [x,z,span,offset] of [[-7.6,46,96,2],[6.7,44.4,89,5],[6.4,52,68,1]]){
        add(x,z,(px,py)=>{
          const phase=(Math.floor(uiSettings.environment?time*3.44:0)+offset)%8;
          const art=harborCanvas(painter,'pennants'+span+'/'+phase,()=>makeHarborPennants(span,phase));
          ctx.drawImage(art,px-Math.floor(span/2),py-41);
        },130);
      }
    }
