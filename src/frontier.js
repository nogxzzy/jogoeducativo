    const frontierPalettes={
      tundra:['#364457','#607b99','#899eb5','#d0e4e7','#9cbeca'],
      crag:['#403942','#695968','#937566','#cba98b','#a17b6b'],
      coast:['#354b54','#526d72','#688683','#a9b4a0','#80a99e'],
      upland:['#364c48','#526e61','#778b67','#bcc293','#7ba36a']
    };

    function frontierKind(x,z) {
      if(x< -50&&z< -70) return 'tundra';
      if(z< -70&&x>28) return 'crag';
      if(x>126&&z>25) return 'coast';
      return 'upland';
    }

    // The same contour defines the rock contact line, map drawing and collisions.
    function frontierDistance(x,z) {
      const amplitude=1.26;
      const east=Math.abs(x)-(161.85+amplitude*Math.sin(z*.092+(x>0?2:0))+.51*Math.cos(z*.207));
      const north=Math.abs(z)-(161.85+amplitude*Math.sin(x*.081+(z>0?4:1))+.57*Math.cos(x*.227));
      return Math.max(east,north);
    }

    function frontierBlocked(x,z,radius) {
      if(Math.max(Math.abs(x),Math.abs(z))<159.5-radius) return false;
      return frontierDistance(x,z)+Math.min(.58,Math.max(0,radius))>0;
    }

    function frontierArrival(x,z) {
      const limit=worldLimit;
      if(Math.max(Math.abs(x),Math.abs(z))<159) return null;
      for(let retreat=1;retreat<=8;retreat++){
        const cx=Math.max(-limit+retreat,Math.min(limit-retreat,x));
        const cz=Math.max(-limit+retreat,Math.min(limit-retreat,z));
        const safe=nearestPassable(cx,cz,.42);
        if(safe) return safe;
      }
      return null;
    }

    function paintFrontierChunk(ctx,chunkX,chunkZ,season) {
      const block=tilesPerChunk;
      const baseX=chunkX*block,baseZ=chunkZ*block;
      if(Math.max(Math.abs(baseX+block/2),Math.abs(baseZ+block/2))<worldLimit-block/2-7) return;
      const step=4;
      for(let pz=0;pz<chunkPixels;pz+=step){
        for(let px=0;px<chunkPixels;px+=step){
          const x=baseX+(px+2)/tilePixels,z=baseZ+(pz+2)/tilePixels;
          const offset=frontierDistance(x,z);
          if(offset< -3.5||offset>17) continue;
          const kind=frontierKind(x,z);
          const [shadow,face,light,ridge,green]=frontierPalettes[kind];
          const orientation=Math.abs(x)>Math.abs(z);
          const t=orientation?z:x;
          const crinkle=Math.sin(t*.7+offset*.54)+Math.cos(t*.38-offset*.93)*.78;
          const horn=Math.sin(t*.25)+Math.cos(t*.34+offset*.61);
          const seed=seededPixel(Math.floor(x*4),Math.floor(z*4),143)%11;
          const snow=(season===3||kind==='tundra')&&offset>1.45&&crinkle+.5*horn>-.22;
          const ridgeLine=crinkle+.16*offset+seed*.055;
          let color;
          if(offset<0) {
            if(offset< -1.2 && seed>2) continue;
            color=seed<3?light:season===2?'#9d8054':green;
            if(offset< -2.5 && season===0&&seed===0) color='#d3a68a';
          } else if(snow && ridgeLine>.61) color=seed>2?'#c8e3e5':'#9fc0cf';
          else if(ridgeLine>1.02) color=offset>3&&seed>5?ridge:light;
          else if(ridgeLine>-.18) color=face;
          else color=shadow;
          ctx.fillStyle=color;
          ctx.fillRect(px,pz,step,step);
          if(offset>=0&&seed<3){
            ctx.fillStyle=crinkle>0?shadeFrontier(color,9):shadeFrontier(color,-13);
            ctx.fillRect(px+(seed%2),pz+(seed%3),seed===0?3:2,1);
          }
        }
      }
    }

    function shadeFrontier(hex,amount) {
      const rgb=parseInt(hex.slice(1),16);
      const channel=shift=>Math.max(0,Math.min(255,((rgb>>shift)&255)+amount));
      return 'rgb('+channel(16)+','+channel(8)+','+channel(0)+')';
    }

    const frontierPeaks=new Map();

    function frontierPeak(kind,season,variant,distant) {
      const key=[kind,season,variant,distant].join('/');
      if(frontierPeaks.has(key)) return frontierPeaks.get(key);
      const [shade,stone,sun,crest,green]=frontierPalettes[kind];
      const snowy=season===3||kind==='tundra';
      const art=document.createElement('canvas');
      art.width=140;art.height=113;
      const ctx=art.getContext('2d');
      const peak=53+variant*5,top=3+variant*4;
      const rim=[[0,109],[14,96],[24,86],[29,72],[40,64],[44,49],[peak-8,39],[peak-9,27],[peak,top],
        [peak+9,top+14],[peak+15,44],[83,48],[92,61],[101,62],[108,83],[121,90],[139,111]];
      const fill=(points,color)=>{
        ctx.fillStyle=color;ctx.beginPath();
        for(const [i,[x,y]] of points.entries()) i?ctx.lineTo(x,y):ctx.moveTo(x,y);
        ctx.closePath();ctx.fill();
      };
      fill(rim,'#202c35');
      ctx.save();ctx.clip();
      ctx.fillStyle=distant?stone:shade;ctx.fillRect(0,0,140,113);
      fill([[0,112],[peak,top],[peak+5,28],[peak+3,40],[peak+16,53],[peak+10,61],
        [peak+18,72],[peak+11,82],[peak+23,93],[peak+34,112]],distant?sun:stone);
      fill([[11,114],[32,84],[peak,top],[peak+3,25],[peak-2,39],[peak+7,49],[peak-5,54],
        [peak-4,64],[peak-18,75],[peak-19,83],[peak-14,88],[peak-28,101],[peak-25,112]],sun);
      fill([[65,105],[72,94],[82,88],[77,76],[85,70],[89,60],[98,67],[111,91],[137,113]],stone);
      fill([[4,113],[18,100],[33,101],[45,91],[49,98],[60,97],[67,106],[81,102],[88,109],[96,106],[111,109],[139,112]],
        snowy?'#728fa5':season===2?'#916d54':green);
      if(snowy){
        fill([[peak-31,81],[peak,top],[peak+11,top+17],[peak+12,39],[peak+28,55],
          [peak+35,65],[peak+22,59],[peak+16,64],[peak+9,53],[peak+7,55],[peak-1,70],
          [peak-7,58],[peak-13,67],[peak-18,66]],'#a9c7d6');
        fill([[peak-25,70],[peak,top],[peak+8,top+13],[peak+5,31],[peak+9,42],[peak,52],
          [peak-4,44],[peak-13,58],[peak-15,53]],'#e1ece7');
      } else {
        fill([[peak-27,69],[peak,top],[peak+6,top+13],[peak+5,33],[peak-4,37],
          [peak-6,50],[peak-14,52]],crest);
        fill([[5,113],[20,99],[36,102],[48,92],[44,104],[61,104],[75,113]],season===2?'#af8656':green);
      }
      for(let j=0;j<147;j++){
        const hash=seededPixel(j,variant,69),x=hash%140,y=(hash>>>10)%112;
        ctx.fillStyle=j%3===0?'#fff5dc36':'#172a432a';
        ctx.fillRect(x&~1,y&~1,((hash>>>23)%3+1)*2,j%4===0?3:1);
      }
      for(let i=0;i<6;i++){
        const x=15+i*19+variant,y=101+i%3*3;
        ctx.fillStyle=snowy?'#3b5364':'#314938';ctx.fillRect(x,y,7,4);
        ctx.fillStyle=snowy?'#c0d7db':season===2?'#e0b468':'#9db075';ctx.fillRect(x+1,y-1,4,2);
      }
      ctx.restore();
      // Rasterize the silhouette itself to the same pixel grid as the land.
      const ink=ctx.getImageData(0,0,art.width,art.height);
      for(let i=3;i<ink.data.length;i+=4) ink.data[i]=ink.data[i]<150?0:255;
      ctx.putImageData(ink,0,0);
      if(frontierPeaks.size>=64) frontierPeaks.delete(frontierPeaks.keys().next().value);
      frontierPeaks.set(key,art);
      return art;
    }

    function drawFrontierPeaks(painter,season){
      const ctx=painter.ctx;
      const near=painter.top/tilePixels,far=(painter.top+painter.height)/tilePixels;
      const left=painter.left/tilePixels,right=(painter.left+painter.width)/tilePixels;
      if(near> -155 && far<155 && left> -155 && right<155) return;
      for(const [edge,active,first,last] of [
        ['north',near< -155,left,right],['west',left< -155,near,far],
        ['east',right>155,near,far],['south',far>155,left,right]
      ]){
        if(!active) continue;
        for(const distant of [true,false]){
          const axis=edge==='north'||edge==='south';
          for(let slot=Math.floor((first-10)/6);slot<=Math.ceil((last+10)/6);slot++){
            const random=seededPixel(slot,edge.charCodeAt(0),distant?81:126);
            const along=slot*6+(random%23)*.1+(distant?2.8:0);
            if(Math.abs(along)>168) continue;
            const boundary=edge==='north'||edge==='west'?-164:164;
            const toward=Math.sign(boundary);
            const outer=boundary-toward*2.7;
            const real=axis?frontierDistance(along,outer):frontierDistance(outer,along);
            const base=outer-toward*real+toward*(distant?4.2:.58);
            const x=axis?along:base,z=axis?base:along;
            const region=frontierKind(x,z);
            const scale=(distant?1.32:1)*(.80+(random>>>13)%11*.043);
            const w=Math.round(140*scale),h=Math.round((edge==='south'?71:113)*scale);
            const foot=Math.round(z*tilePixels)-painter.top;
            const offset=axis?0:toward*w*.34;
            ctx.globalAlpha=distant?.84:1;
            ctx.drawImage(frontierPeak(region,season,random%5,distant),
              Math.round(x*tilePixels-w/2+offset)-painter.left,foot-h,w,h);
          }
        }
      }
      ctx.globalAlpha=1;
    }
