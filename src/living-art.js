    const groundLifeColors=[
      ['#33634c','#86b569','#f69fb9','#fce0bc'],
      ['#547341','#b1c868','#ffad76','#f6dc85'],
      ['#886147','#c7834c','#f5bf69','#a65343'],
      ['#779ac1','#b5d8e5','#e0f4f8','#a9a5cc']
    ];
    const exposedGrass = new Set(['forest','spring','summer','fall','winter','farm','glen','court','ridge','snow']);

    // These marks are baked into the existing terrain chunks. They have no collision.
    function paintSeasonGround(ctx,kind,tx,tz,x,y,season,random) {
      if(random%5!==0 || (!exposedGrass.has(kind) && !(kind==='path' && season>=2))) return;
      if(isClimateShelteredRegion(tx,tz) && season===3) return;
      const frozen=kind==='snow'||kind==='ridge';
      const [shade,stem,petal,pale]=groundLifeColors[frozen?3:season];
      const px=x+3+(random>>>7)%9,py=y+4+(random>>>12)%8;
      if(season===3 || frozen) {
        pixelRect(ctx,shade,px-2,py+1,6,2);
        pixelRect(ctx,stem,px-1,py-1,6,2);
        pixelRect(ctx,petal,px,py-2,3,2);
        if(random%7===0) {
          pixelRect(ctx,stem,px+4,py-5,2,6);
          pixelRect(ctx,pale,px+6,py-3,2,4);
          pixelRect(ctx,petal,px+4,py-6,1,2);
        }
      } else if(season===2) {
        pixelRect(ctx,shade,px-1,py+1,6,1);
        pixelRect(ctx,stem,px,py,3,2);
        pixelRect(ctx,petal,px+2,py-1,2,2);
        pixelRect(ctx,pale,px+5,py+2,2,1);
      } else if(kind!=='path') {
        pixelRect(ctx,shade,px-2,py+1,7,1);
        pixelRect(ctx,stem,px,py-4,1,5);
        pixelRect(ctx,stem,px+3,py-2,1,4);
        pixelRect(ctx,petal,px-2,py-5,5,2);
        pixelRect(ctx,pale,px,py-6,2,2);
        pixelRect(ctx,pale,px+3,py-3,2,1);
      }
    }

    const treeDressings = new Map();
    function seasonCanopy(pick,season,variant,w,h) {
      const key=pick+'/'+season+'/'+variant;
      if(treeDressings.has(key)) return treeDressings.get(key);
      const canvas=document.createElement('canvas');
      canvas.width=w; canvas.height=h;
      const ctx=canvas.getContext('2d');
      const [sx,sy]=landscapeCells[pick];
      const [dark,mid,bright]=season===3?['#86aeca','#b0daeb','#ebf5fc']:['#aa567d','#e88eab','#ffd5ce'];
      const needles=pick==='pine'||pick==='bluePine';
      for(let i=0;i<(season===3?49:38);i++){
        const seed=seededPixel(i,variant*37+w,season*29+4);
        const y=7+(seed>>>11)%(h-15);
        const span=needles ? Math.min(w*.44,(y+4)*.30) : w*(y<22?.27:y>h-15?.31:.46);
        const x=Math.round(w*.5+((seed%101)/50-1)*span);
        const width=season===3?3+seed%10:2+seed%5;
        pixelRect(ctx,dark,x,y+2,width,3);
        pixelRect(ctx,mid,x,y,width,2);
        pixelRect(ctx,bright,x+1,y-1,Math.max(1,width-2),1);
        if(season===0) pixelRect(ctx,'#b4577a',x+2,y+1,1,1);
      }
      ctx.globalCompositeOperation='destination-in';
      ctx.drawImage(landscapeAtlas,sx,sy,w,h,0,0,w,h);
      treeDressings.set(key,canvas);
      return canvas;
    }

    const roofFrost = new Map();
    function paintRoofFrost(ctx,left,top,w,depth) {
      const key=w+'/'+depth;
      let cap=roofFrost.get(key);
      if(!cap){
        cap=document.createElement('canvas');
        cap.width=w; cap.height=Math.max(12,Math.floor(depth*.30));
        const c=cap.getContext('2d');
        for(let x=6;x<w-6;x+=3) {
          const hash=seededPixel(x,w,315);
          const y=5+Math.round(Math.abs(w/2-x)*.11);
          const drift=4+hash%5;
          pixelRect(c,'#8da7ba',x,y,3,drift);
          pixelRect(c,'#c1deeb',x,y,3,drift-2);
          pixelRect(c,'#e8f2f6',x,y,3,2);
        }
        if(roofFrost.size>=24) roofFrost.delete(roofFrost.keys().next().value);
        roofFrost.set(key,cap);
      }
      ctx.drawImage(cap,left,top-5);
    }

    function isClimateShelteredRegion(x,z) {
      return x>55 && z<-85 || x>116 && z>-61 && z< -8;
    }

    function livingWeatherAt(x,z,season,preview=false) {
      if(preview) return season===3?'Neve Leve':season===2?'Vento Forte':'Céu Limpo';
      if(isClimateShelteredRegion(x,z) && ['Neve Leve','Nevasca','Chuva Suave'].includes(weatherState)) return 'Céu Limpo';
      return weatherState==='Chuva Suave' && z<-68 && x<-55 ? 'Neve Leve' : weatherState;
    }

    function drawLivingWeather(painter,season,time,preview) {
      const {ctx,left,top,width,height}=painter;
      if(!uiSettings.environment || !uiSettings.particles) return;
      const x=(left+width/2)/tilePixels,z=(top+height/2)/tilePixels;
      if(!preview && isClimateShelteredRegion(x,z)) return;
      const weather=livingWeatherAt(x,z,season,preview);
      const rain=weather==='Chuva Suave',storm=weather==='Nevasca',snow=storm||weather==='Neve Leve'||season===3;
      if(!rain&&!snow&&season===1&&weather!=='Brisa do Vale') return;
      const gust=weather==='Vento Forte'||storm;
      const count=(rain||storm?28:snow?18:13)*uiSettings.particles;
      const motion=rain?-38:gust?31:snow?11:16;
      const ink=rain?'#d0edee7c':snow?'#ecfbffc1':season===2?'#ffbd78b8':'#ffc8ddd2';
      ctx.fillStyle=ink;
      ctx.beginPath();
      for(let i=0;i<count;i++) {
        const seed=seededPixel(i,12,57);
        const x=((seed>>>9)+Math.floor(time*motion+Math.sin(i+time*1.1)*10))%width;
        const y=((seed>>>3)+Math.floor(time*(rain?115:storm?39:snow?16:10)))%height;
        ctx.rect(x<0?x+width:x,y,rain?1:2,rain?5:2);
        if(!rain && i%3===0) ctx.rect((x<0?x+width:x)+2,y+1,1,1);
      }
      ctx.fill();
    }

    function paintSeasonHouse(ctx,house,left,top,width,depth,season,inside,night,time) {
      const base=top+depth;
      if(inside){
        if(width<55 || depth<39) return;
        const x=left+width-18,y=base-16;
        pixelRect(ctx,'#574d3f',x,y,9,9);
        pixelRect(ctx,'#a67a55',x+1,y+1,7,6);
        pixelRect(ctx,'#cfa171',x+1,y+1,7,2);
        pixelRect(ctx,'#efcc79',x+5,y+4,2,2);
        if(house.prop==='books'){
          pixelRect(ctx,'#6f5245',left+8,base-18,17,9);
          pixelRect(ctx,'#c29b70',left+9,base-18,15,3);
          pixelRect(ctx,'#efe0b2',left+15,base-19,6,3);
          pixelRect(ctx,'#907b68',left+18,base-19,1,3);
        }
        return;
      }
      if(season===3) paintRoofFrost(ctx,left,top,width,depth);
      if(width<45 || house.prop==='keep' || house.prop==='warehouse' || house.id==='h_abandoned') return;
      const colors=groundLifeColors[season];
      for(const x of [left+10,left+width-22]){
        const y=base-6;
        pixelRect(ctx,'#6e4e3a',x,y,12,3);
        pixelRect(ctx,'#c29268',x+1,y,10,1);
        for(let i=0;i<3;i++){
          const sway=uiSettings.environment&&Math.sin(time*1.9+x*.25+i)>.68?1:0;
          pixelRect(ctx,colors[0],x+2+i*3,y-3,1,4);
          pixelRect(ctx,night?colors[2]:colors[3],x+1+i*3+sway,y-4,2,2);
        }
      }
    }
