    const ambientPalettes = {
      village: '#f9dbad', farmers:'#e6da9a', knights_kingdom:'#d9e0d7', goblin_forest:'#c7d6a1',
      haunted_forest:'#b8bedb', cemetery:'#bec8dd', swamp:'#cfdfb3', caverns:'#b5d5df',
      ruins:'#ddd0b4', frozen_mountains:'#c6e0e4', dragons_territory:'#efc09d'
    };
    const solarKeyframes=[
      {hour:0,name:'Madrugada',light:0.06,color:[21,29,58],tone:0.41,shadow:0.35},
      {hour:5,name:'Amanhecer',light:0.24,color:[90,67,100],tone:0.32,shadow:0.9},
      {hour:7.5,name:'Manhã',light:0.89,color:[244,214,148],tone:0.09,shadow:0.75},
      {hour:12,name:'Meio-dia',light:1,color:[240,231,174],tone:0.025,shadow:0.23},
      {hour:15,name:'Tarde',light:0.97,color:[242,214,159],tone:0.055,shadow:0.58},
      {hour:18,name:'Entardecer',light:0.74,color:[226,153,105],tone:0.14,shadow:1},
      {hour:19.65,name:'Crepúsculo',light:0.48,color:[93,65,107],tone:0.3,shadow:0.6},
      {hour:21.1,name:'Noite',light:0.16,color:[22,45,80],tone:0.4,shadow:0.44},
      {hour:24,name:'Madrugada',light:0.06,color:[21,29,58],tone:0.41,shadow:0.35}
    ];
    const townTorches=[[-5.5,47.8],[5.5,47.8],[-7,51],[7,51],[2.9,28],[-3,25],[64,45],[-59,48]];
    let daylight=1,mistAmount=0,sunShade=0,skyOpacity=0.05,skyColor='#e9cfa4';
    let ambientRegion='village',lightingMinute=-1;
    let solarTarget={light:1,shadow:0,tone:0};
    let solarName='Manhã';

    function updateAtmosphere(dt,weather) {
      const minute=Math.floor(worldClockMinutes);
      const hour=worldClockMinutes/60;
      if(minute!==lightingMinute){
        lightingMinute=minute;
        const next=solarKeyframes.findIndex(frame=>frame.hour>hour);
        const a=solarKeyframes[next-1],b=solarKeyframes[next];
        const part=(hour-a.hour)/(b.hour-a.hour);
        const blend=(x,y)=>x+(y-x)*part;
        solarTarget={light:blend(a.light,b.light),shadow:blend(a.shadow,b.shadow),tone:blend(a.tone,b.tone)};
        solarName=a.name;
        const tint=[[1,-3,5],[9,2,-9],[11,-5,-10],[-16,-3,19]][currentSeasonIdx];
        skyColor='rgb('+a.color.map((v,i)=>Math.max(0,Math.min(255,Math.round(blend(v,b.color[i])+tint[i])))).join(',')+')';
      }
      const factor=1-Math.exp(-dt*2.7);
      daylight+=(solarTarget.light-daylight)*factor;
      sunShade+=(solarTarget.shadow-sunShade)*factor;
      skyOpacity+=(solarTarget.tone-skyOpacity)*factor;
      mistAmount+=((weather==='Névoa Mística'?0.21:weather==='Nevasca'?0.15:weather==='Chuva Suave'?0.10:0)-mistAmount)*factor;
      ambientRegion=currentRegionId;
    }

    function lightStencil(painter,color) {
      if(painter.lightArt.has(color)) return painter.lightArt.get(color);
      const canvas=document.createElement('canvas');
      canvas.width=98;canvas.height=66;
      const ctx=canvas.getContext('2d');
      const gradient=ctx.createRadialGradient(49,33,2,49,33,46);
      for(const [stop,alpha] of [[0,'86'],[0.15,'62'],[0.35,'3b'],[0.64,'19'],[1,'00']]) gradient.addColorStop(stop,color+alpha);
      ctx.fillStyle=gradient;
      ctx.fillRect(0,0,canvas.width,canvas.height);
      painter.lightArt.set(color,canvas);
      return canvas;
    }

    function drawBuildingShadow(ctx,x,y,w,h,preview) {
      if(!uiSettings.shadows || preview) return;
      const hour=worldClockMinutes/60;
      const shift=(hour<12?-1:1)*Math.round(5+sunShade*9);
      pixelRect(ctx,'#293d3a26',x+shift,y+4,w+7,h+3+Math.round(sunShade*5));
      if(uiSettings.shadows>1) pixelRect(ctx,'#2d403927',x+Math.round(shift/2),y+7,w+2,h);
    }

    function drawTreeShadow(painter,x,y,size,preview) {
      const ctx=painter.ctx;
      const radius=Math.max(3,Math.round(19*size));
      ctx.fillStyle='#283a3460';
      ctx.fillRect(Math.round(x-radius/2),Math.round(y-4),radius,4);
      if(!uiSettings.shadows) return;
      const hour=worldClockMinutes/60;
      const shift=preview?0:(hour<12?-1:1)*sunShade*13;
      ctx.save();
      ctx.globalAlpha=uiSettings.shadows>1?0.61:0.36;
      const art=lightStencil(painter,'#192f25');
      const w=Math.round(radius*(2.55+sunShade*0.5));
      ctx.drawImage(art,Math.round(x+shift-w/2),Math.round(y-12),w,Math.round(20*size));
      ctx.restore();
    }

    function drawSkyAndLights(painter,time,preview,localOnly=false) {
      const {ctx,width,height}=painter;
      const shadow=preview?0:1-daylight;
      if(!localOnly && uiSettings.lighting && !preview) {
        ctx.save();
        ctx.globalAlpha=skyOpacity;
        pixelRect(ctx,skyColor,0,0,width,height);
        if(mistAmount>0.005){
          ctx.globalAlpha=mistAmount;
          pixelRect(ctx,'#c8dddd',0,0,width,height);
        }
        ctx.restore();
      }
      if(!localOnly && uiSettings.lighting>1 && uiSettings.environment && shadow<0.32){
        const y=Math.round(height*0.34);
        for(let i=0;i<3;i++){
          const x=Math.floor((time*(2+i*0.45)+i*177+180)%(width+180)-90);
          const art=lightStencil(painter,'#36583e');
          ctx.save();
          ctx.globalAlpha=0.16;
          ctx.drawImage(art,x,y+i*62,115+i*9,41+i*5);
          ctx.restore();
        }
      }
      if(shadow<0.32 || !uiSettings.lighting) return;
      const tint=ambientPalettes[ambientRegion]||'#ffde9c';
      const flicker=uiSettings.environment?0.94+Math.sin(time*6)*0.06:1;
      const glow=(x,y,color,alpha,radius)=>{
        ctx.globalAlpha=alpha*flicker;
        const size=uiSettings.lighting>1?radius:radius*0.73;
        ctx.drawImage(lightStencil(painter,color),Math.round(x-size),Math.round(y-size*0.68),Math.round(size*2),Math.round(size*1.35));
      };
      ctx.save();
      ctx.globalCompositeOperation='screen';
      for(const [x,z] of townTorches){
        if(!painter.visible(x,z,38)) continue;
        glow(x*tilePixels-painter.left,z*tilePixels-painter.top-9,tint,shadow,34);
      }
      for(const [x,z] of harborLamps){
        if(!painter.visible(x,z,60)) continue;
        const px=x*tilePixels-painter.left,py=z*tilePixels-painter.top-19;
        glow(px,py,'#ffc479',shadow*1.02,43);
        if(uiSettings.reflections && z<30) glow(px,py-17,'#dbbe88',shadow*0.56,22);
      }
      if(world.festivalDecorated && painter.visible(0,44,45)) glow(-painter.left,44*tilePixels-painter.top,'#efac69',shadow,44);
      ctx.restore();
      for(const [x,z] of townTorches){
        if(!painter.visible(x,z,25)) continue;
        const px=x*tilePixels-painter.left,py=z*tilePixels-painter.top;
        pixelRect(ctx,'#675242',px-1,py-14,2,13);
        pixelRect(ctx,'#d2854d',px-3,py-16,6,4);
        pixelRect(ctx,'#f3cb78',px-1,py-18-Math.round(flicker*2),3,5);
      }
      if(world.festivalDecorated && painter.visible(0,44,32)){
        const x=-painter.left,y=44*tilePixels-painter.top;
        pixelRect(ctx,'#7e5548',x-7,y-2,14,3);
        pixelRect(ctx,'#d98252',x-5,y-7,10,5);
        pixelRect(ctx,'#ffcf7d',x-2,y-10-Math.floor(flicker*6)%3,5,7);
      }
    }

    function drawChimneySmoke(ctx,x,y,time,phase) {
      if(!uiSettings.particles) return;
      ctx.save();
      for(let i=0;i<uiSettings.particles+1;i++){
        const age=(time*0.64+i*0.34+phase)%1;
        const cx=x+age*11+Math.sin((age+phase)*5)*2;
        const cy=y-Math.floor(age*24);
        ctx.globalAlpha=0.29*(1-age);
        pixelEllipse(ctx,'#e8e2c2',cx,cy,2+Math.floor(age*5),1+Math.floor(age*3));
      }
      ctx.restore();
    }
