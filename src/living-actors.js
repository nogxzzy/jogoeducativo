    function actorBreathProfile(id) {
      let seed=2166136261;
      for(let i=0;i<id.length;i++) seed=Math.imul(seed^id.charCodeAt(i),16777619)>>>0;
      return {seed, phase:(seed%997)/997, period:3.2+(seed%97)/70, lastCycle:-Infinity};
    }

    function actorIdlePose(profile,time,state,tools=false) {
      if(!profile || !uiSettings.environment || state!=='idle') return 0;
      const cycle=time/profile.period+profile.phase;
      const blink=(time+profile.phase*9)%(4.4+(profile.seed%17)/5);
      if(blink<.13) return 2;
      if(tools && (time+profile.phase*29)%(15+profile.seed%9)<.32) return 3;
      const rhythm=cycle-Math.floor(cycle);
      return rhythm>=.19 && rhythm<.50 ? 1 : 0;
    }

    function drawBreathingSprite(ctx,sheet,sx,sy,sw,sh,x,y,w,h,cut) {
      // Animate the shoulder stripe between stable head and waist anchors.
      const head=Math.round(h*(cut-5)/sh),shoulder=Math.round(h*cut/sh),lower=Math.round(h*(cut+5)/sh);
      ctx.drawImage(sheet,sx,sy,sw,cut-5,x,y,w,head);
      ctx.drawImage(sheet,sx,sy+cut-5,sw,5,x,y+head,w,shoulder-head-1);
      ctx.drawImage(sheet,sx,sy+cut,sw,5,x,y+shoulder-1,w,lower-shoulder+1);
      ctx.drawImage(sheet,sx,sy+cut+5,sw,sh-cut-5,x,y+lower,w,h-lower);
    }

    const breathClouds=Array.from({length:48},()=>({until:-Infinity}));

    function clearBreathClouds() {
      for(const cloud of breathClouds) cloud.until=-Infinity;
    }

    function coldBreathStrength(x,z,season,hour,weather) {
      if(isClimateShelteredRegion(x,z)) return 0;
      if(x<-55 && z<-68) return weather==='Nevasca'?1:.87;
      if(weather==='Nevasca') return 1;
      if(weather==='Neve Leve') return .82;
      const dark=hour>=20||hour<6;
      if(season===3) return dark?.91:.66;
      if(dark && season===2 && z<-13) return .46;
      return 0;
    }

    function breathDirection(quarter,resident,size) {
      return {x:[0,1,0,-1][quarter], y:[1,0,-1,0][quarter],
        offset:Math.round(size*(resident?.12:.18)), mouth:Math.round(size*(resident?.44:.39))};
    }

    function drawActorClimate(painter,entry,profile,x,y,time,season,hour,preview,swimming) {
      if(!profile || swimming) return;
      const sprite=entry.sprite;
      if(sprite.state==='dead') return;
      const {ctx,width,height}=painter;
      if(x< -16 || y< -15 || x>width+16 || y>height+54) return;
      const weather=livingWeatherAt(entry.pos.x,entry.pos.z,season,preview);
      const cold=coldBreathStrength(entry.pos.x,entry.pos.z,season,hour,weather);
      if(!cold && weather!=='Chuva Suave' && weather!=='Calor Dourado') return;
      if(!preview) {
        const {x:wx,z:wz}=entry.pos;
        for(const house of world.houses) if(wx>house.minX && wx<house.maxX && wz>house.minZ && wz<house.maxZ) return;
      }
      const quarter=((Math.round(sprite.facing/(Math.PI/2))%4)+4)%4;
      const size=Math.round(sprite.size*tilePixels);
      const dir=breathDirection(quarter,Boolean(sprite.castFrame),size);
      const wind=weather==='Vento Forte'||weather==='Nevasca'?14:weather==='Brisa do Vale'?8:4;
      const idle=sprite.state==='idle'||sprite.state==='gesture';
      const interval=time/profile.period+profile.phase;
      if(cold && idle && quarter!==2) {
        const scarfY=y-Math.round(size*(sprite.castFrame?.39:.34));
        const pos=x+dir.x*3;
        const scarf=profile.seed%2===0?'#c39b72':'#9ab6cf';
        const tail=uiSettings.environment && Math.sin(time*2+profile.phase*12)>.43?2:1;
        pixelRect(ctx,'#334551',pos-3,scarfY+1,7,2);
        pixelRect(ctx,scarf,pos-3,scarfY,7,2);
        pixelRect(ctx,scarf,pos-(quarter===3?-3:3),scarfY+2,tail+1,2);
      } else if(weather==='Chuva Suave' && idle && sprite.castFrame && profile.seed%5===0) {
        const top=y-Math.round(size*.74);
        pixelRect(ctx,'#28394a',x-6,top+1,12,3);
        pixelRect(ctx,'#6d8994',x-4,top-1,8,2);
        pixelRect(ctx,'#516e80',x+4,top+1,2,5);
      } else if(weather==='Calor Dourado' && idle && uiSettings.environment && interval%5>.1 && interval%5<.22) {
        pixelRect(ctx,'#b5e1e3',x+8,y-Math.round(size*.68),2,2);
      }
      if(!cold || !uiSettings.environment || !uiSettings.particles || (!idle&&sprite.state!=='walk'&&sprite.state!=='work')) return;
      const cycle=Math.floor(interval), part=interval-cycle;
      if(part<.52 || part>.70 || cycle<=profile.lastCycle) return;
      profile.lastCycle=cycle;
      const limit=uiSettings.particles===2?breathClouds.length:20;
      for(let i=0;i<limit;i++) {
        const cloud=breathClouds[i];
        if(cloud.until>time) continue;
        cloud.since=time;
        cloud.until=time+.62+cold*.38;
        cloud.x=x+painter.left+dir.x*(dir.offset+3);
        cloud.y=y+painter.top-dir.mouth+dir.y*4;
        cloud.vx=dir.x*10+wind;
        cloud.vy=dir.y*6-6;
        cloud.cold=cold;
        cloud.flip=dir.x<0?-1:1;
        break;
      }
    }

    function paintBreathClouds(painter,time) {
      if(!uiSettings.environment || !uiSettings.particles) {
        clearBreathClouds();
        return;
      }
      const {ctx}=painter;
      ctx.fillStyle='#e4f6ff';
      const original=ctx.globalAlpha;
      const limit=uiSettings.particles===2?breathClouds.length:20;
      for(let i=0;i<limit;i++){
        const cloud=breathClouds[i];
        if(cloud.until<=time || cloud.since>time) continue;
        const age=time-cloud.since;
        const fade=age/(cloud.until-cloud.since);
        const x=Math.round(cloud.x-painter.left+age*cloud.vx);
        const y=Math.round(cloud.y-painter.top+age*cloud.vy);
        if(x< -12||y< -8||x>painter.width+12||y>painter.height+8) continue;
        ctx.globalAlpha=original*cloud.cold*.77*Math.min(1,fade*7)*(1-fade)**1.2;
        const size=1+Math.floor(fade*3);
        ctx.fillRect(x,y,2+size,2);
        ctx.fillRect(x+cloud.flip*(2+size),y-1,2+size,2);
        if(fade>.28) ctx.fillRect(x+cloud.flip*(4+size),y-3,2,1);
      }
      ctx.globalAlpha=original;
    }

    const emotionArt={
      joy:['Alegria','#ffda81','star'], sad:['Tristeza','#9ec8ef','tear'], anger:['Irritação','#ffc2a3','anger'],
      surprise:['Surpresa','#ffe4b2','spark'], confusion:['Confusão','#e2c8ff','question'],
      shy:['Timidez','#ffb7d0','heart'], curious:['Curiosidade','#c3eadc','question'],
      neutral:['Indiferença','#d1d7d6','dots'], distrust:['Desconfiança','#d9cbf0','dots'],
      gratitude:['Gratidão','#f9cd9c','heart'], disappointed:['Desapontamento','#b9c5e4','tear'],
      worried:['Preocupação','#b6e0dd','spark'], enthusiasm:['Entusiasmo','#ffde89','star'],
      relief:['Alívio','#ade4c4','heart'], irony:['Ironia','#f3d2ff','dots']
    };
    const emotionByMood={
      afetuoso:['joy','gratitude','sad','relief','worried'],
      preciso:['curious','gratitude','anger','relief','curious'],
      brincalhao:['enthusiasm','joy','irony','joy','curious'],
      sonhador:['surprise','shy','disappointed','relief','confusion'],
      reservado:['curious','shy','distrust','worried','neutral'],
      diplomatico:['joy','gratitude','neutral','gratitude','curious']
    };
    const emotionActions={greet:0,praise:1,insult:2,apology:3,chat:4,work:4,region:4,farewell:0};
    const emotionGlyphs={
      star:[[4,0,1,9],[0,4,9,1],[2,2,5,5]], tear:[[4,0,2,3],[3,3,4,2],[2,5,6,3],[3,8,4,1]],
      anger:[[0,2,3,2],[2,0,2,4],[6,2,3,2],[6,0,2,4],[2,6,2,3],[6,6,2,3]],
      spark:[[4,0,2,6],[4,8,2,2],[1,2,1,2],[8,2,1,2]],
      question:[[2,0,6,2],[7,1,2,3],[4,3,4,2],[4,5,2,2],[4,8,2,2]],
      heart:[[1,1,3,5],[6,1,3,5],[2,3,6,4],[3,7,4,1],[4,8,2,1]],
      dots:[[0,4,2,2],[4,4,2,2],[8,4,2,2]]
    };

    function drawEmotionGlyph(ctx,emotion,x,y,scale=1) {
      const [,color,glyph]=emotionArt[emotion];
      for(const [dx,dy,w,h] of emotionGlyphs[glyph]) pixelRect(ctx,color,x+dx*scale,y+dy*scale,w*scale,h*scale);
    }

    function residentEmotion(npc,action,before,time=performance.now()/1000) {
      const mood=npc.social.mood;
      const emphatic=action==='insult' && mood==='preciso' && !(before[1]&4) && before[0]<=1;
      let emotion=emotionByMood[mood][emotionActions[action]];
      if(action==='greet' && before[0]<0) emotion='distrust';
      if(action==='praise' && before[0]<0) emotion=mood==='diplomatico'?'neutral':'surprise';
      if(action==='greet' && festivalState.phase==='active' && before[0]>=2) emotion='enthusiasm';
      if(action==='apology' && before[0]<=-5 && mood==='reservado') emotion='distrust';
      if(action==='chat' && before[0]<0 && (before[1]&4)) emotion='worried';
      npc.livingReaction={emotion,time,until:time+1.45,emphatic};
      npc.sprite.facing=Math.atan2(player.pos.x-npc.pos.x,player.pos.z-npc.pos.z);
      if(npc.sprite.state!=='walk') npc.sprite.setState('gesture',.65);
      if(emphatic) player.livingReaction={emotion:'surprise',time,until:time+.68,emphatic:false};
      const portrait=document.getElementById('dialogue-portrait');
      const status=document.getElementById('dlg-reaction');
      const dialog=document.getElementById('dialogue-box');
      renderCastPortrait(portrait,npc.id,npc.type);
      const ctx=portrait.getContext('2d');
      for(const [x,y] of [[48,4],[50,2],[52,0]]) pixelRect(ctx,'#253440',x,y,72-x,22);
      drawEmotionGlyph(ctx,emotion,51,3,2);
      status.style.setProperty('--emotion-ink',emotionArt[emotion][1]);
      dialog.dataset.emotion=emotion;
      return emotionArt[emotion][0];
    }

    function paintActorReaction(ctx,entry,x,y,size,time) {
      const reaction=entry.livingReaction;
      if(!reaction || reaction.until<time || reaction.time>time || !uiSettings.environment) return;
      const lift=Math.min(4,Math.max(0,Math.floor((time-reaction.time)*8)));
      const top=y-size-5-lift;
      pixelRect(ctx,'#233243',x-7,top-2,15,13);
      drawEmotionGlyph(ctx,reaction.emotion,x-4,top);
      if(reaction.emphatic && time<reaction.time+.35) {
        pixelRect(ctx,'#e5bb9b',x-10,y-4,4,1);
        pixelRect(ctx,'#e5bb9b',x+6,y-3,4,1);
      }
    }

    const heroEyePixels = {
      agnes:[[[26,25,'#c29573'],[33,25,'#c29573']],[[24,25,'#cca47f']],[[38,25,'#c79d79']],[]],
      bjorn:[[[26,26,'#c49a75'],[34,26,'#c49a75']],[[25,26,'#c79d77']],[[38,26,'#c79d77']],[]]
    };
    function drawHeroBlink(ctx,eyes,row,x,y,size) {
      for(const [px,py,skin] of eyes[row]) {
        const left=Math.round(x+px*size/64),top=Math.round(y+py*size/64);
        pixelRect(ctx,skin,left,top,Math.round(size*4/64),1);
        pixelRect(ctx,'#61473e',left,top+1,Math.round(size*4/64),1);
      }
    }
