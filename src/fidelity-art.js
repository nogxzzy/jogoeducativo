    // Original Chronos art. These are color ramps for lit, half-lit and occluded surfaces.
    const fidelityGround = {
      spring:['#5a8050','#5c8251','#648950','#476e4a'],summer:['#668a46','#759747','#719049','#507849'],
      fall:['#8b814d','#a39057','#997f4b','#695f46'],winter:['#9db9ba','#b6c8c5','#a9c1c5','#6b94a1'],
      forest:['#3a6250','#3d6553','#406950','#284e47'],court:['#6b8769','#789673','#718e70','#536f61'],
      farm:['#778747','#819250','#819851','#546d42'],cemetery:['#545363','#5b586a','#665c70','#403c52'],
      haunted:['#405165','#414f61','#4a5a69','#34394c'],swamp:['#41685d','#476b59','#507463','#34564e'],
      ruin:['#6c7763','#78806b','#828b71','#575d52'],snow:['#a7bbd0','#bccdda','#c3d1da','#6f95b2'],
      ash:['#684858','#704b59','#7e5260','#493744'],cave:['#424a64','#4b506e','#4f5675','#333a53'],
      path:['#ae8e66','#b9976b','#b59365','#876a56'],plaza:['#a49785','#b0a391','#baaa95','#7c726b'],
      bank:['#9b946b','#b0a473','#a6a26f','#5d795b'],glen:['#315a42','#3b6848','#406a47','#204c40'],
      ridge:['#a4bbcf','#bdd1e1','#a9c5d7','#7596b5'],edge:['#344b4a','#354947','#3c514d','#293b3e']
    };
    const foliagePalettes={
      spring:['#173b39','#25524a','#326848','#4b8152','#6d9c60','#96ad64','#bbc486'],
      summer:['#203f39','#305646','#476a42','#5b824a','#819350','#a9aa5e','#c6bd83'],
      fall:['#4b3740','#69443a','#895537','#ab6a3b','#c5894c','#d7a961','#e5c581'],
      winter:['#284553','#40596a','#577987','#7294a0','#a2b9ba','#bbcbd1','#dee1d5'],
      pine:['#203d45','#2b5057','#3b6266','#537c7b','#74968a','#91a99d','#bcc5ac'],
      dark:['#203845','#294752','#365866','#4b6e76','#6b8b84','#88a298','#bbc6a4'],
      blossom:['#3d414a','#4d515c','#6f576b','#916c83','#b68296','#d6a3ae','#e9c3b3']
    };
    const fidelityGrass = new Set(['spring','summer','fall','forest','court','farm','swamp','ruin','glen']);
    const fidelityWater=[
      ['#1d4558','#204b60','#23516c','#366e83'],
      ['#2e6671','#356e77','#3d7e80','#619591'],
      ['#668d7c','#749584','#899c86','#a1b497']
    ];
    const harborFidelityWater=[
      ['#174158','#1d4c65','#225772','#397d91'],
      ['#2e7785','#36838c','#439195','#73a4a0'],
      ['#539f98','#66ac9c','#78b6aa','#a2c6ab']
    ];

    function paintFidelityGround(ctx,kind,tx,tz,x,y,random) {
      if (kind==='path') {
        const ox=3+(random>>>6)%10,oy=3+(random>>>10)%10;
        pixelRect(ctx,'#80695580',x+ox,y+oy,3,2);
        pixelRect(ctx,'#d6b985ba',x+ox,y+oy-1,3,1);
        if (random%3===0) pixelRect(ctx,'#866e5b66',x+2,y+13,5,1);
        return;
      }
      if (!fidelityGrass.has(kind) || random%8>2) return;
      // Grass clusters use a correlated seed, so the field reads as small meadows rather than tile noise.
      const field=seededPixel(Math.floor(tx/3),Math.floor(tz/3),77);
      const sx=(random>>>6)%10+3,sy=(random>>>12)%9+4;
      const tone=fidelityGround[kind][3];
      pixelRect(ctx,tone,x+sx-2,y+sy,5,1);
      pixelRect(ctx,tone,x+sx,y+sy-2,1,3);
      pixelRect(ctx,tone,x+sx+2,y+sy-1,1,2);
      if (field%4===0) {
        pixelRect(ctx,kind==='fall'?'#d3a563':'#b3b97e',x+sx,y+sy-3,1,1);
        pixelRect(ctx,kind==='glen'?'#e1bda8':'#e1cf9d',x+sx+4,y+sy-1,1,1);
      }
    }

    function makeFidelityTree(family,variant) {
      const canvas=document.createElement('canvas');
      canvas.width=112;canvas.height=118;
      const ctx=canvas.getContext('2d');
      const colors=foliagePalettes[family];
      let seed=649183+variant*24841+Object.keys(foliagePalettes).indexOf(family)*34579;
      const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
      const pine=family==='pine'||family==='winter';
      const X=55,base=109,lean=variant%2?-7:7;
      const bark=family==='winter'?['#364653','#53646a','#899790']:['#303936','#504a3b','#756249'];
      const branch=(pts,depth)=>{
        for(let i=1;i<pts.length;i++){
          const [x,y]=pts[i-1],[nx,ny]=pts[i];
          pixelLine(ctx,bark[0],x-depth/2,y,nx-depth/2,ny,depth);
          pixelLine(ctx,bark[1],x-depth/2+1,y,nx-depth/2+1,ny,Math.max(1,depth-3));
          pixelLine(ctx,bark[2],x-depth/2+1,y,nx-depth/2+1,ny,1);
        }
      };
      branch([[X,base],[X-3,86],[X+lean,58],[X+lean-2,37]],9);
      branch([[X-2,base-1],[X-10,base+3],[X-20,base+4]],4);
      branch([[X+2,base-2],[X+10,base-2],[X+17,base+2]],4);
      branch([[X-2,83],[X-12,64],[X-27,51]],5);
      branch([[X+2,74],[X+16,64],[X+31,51]],5);
      const crowns=pine
        ? [[55,72,30,16],[55,56,25,17],[55,41,21,16],[55,27,15,15],[55,13,8,11]]
        : [[31,62,20,18],[74,62,25,21],[53,67,28,17],[18,47,16,17],[42,40,22,24],[70,42,22,23],[88,49,17,17],[30,28,15,16],[55,22,23,20],[70,20,17,14]];
      // Model each tuft with a jagged silhouette and nested shaded planes.
      const tuft=(cx,cy,rx,ry,tone)=>{
        const points=[];
        for(let i=0;i<16;i++){
          const angle=i*Math.PI/8,scale=.82+random()*.26;
          points.push([Math.round(cx+Math.cos(angle)*rx*scale),Math.round(cy+Math.sin(angle)*ry*scale)]);
        }
        pixelPolygon(ctx,tone,points);
      };
      for (const [ox,oy,rx,ry] of crowns) {
        const cx=ox+Math.round((random()-.5)*9)+lean/3;
        const cy=oy+Math.round((random()-.5)*8);
        tuft(cx,cy,rx+1,ry+1,colors[0]);
        tuft(cx-1,cy-2,rx-1,ry-1,colors[1]);
        tuft(cx-4,cy-5,rx*.83,ry*.77,colors[2]);
        tuft(cx-5,cy-7,rx*.66,ry*.52,colors[3]);
        for (let i=0;i<17;i++) {
          const angle=random()*Math.PI*2, r=Math.sqrt(random())*.82;
          const dx=Math.cos(angle)*rx*r,dy=Math.sin(angle)*ry*r;
          const inset=(dy<-ry*.16&&dx<rx*.18);
          const w=2+Math.floor(random()*5), h=1+Math.floor(random()*3);
          const tx=cx+dx-w/2,ty=cy+dy-h/2;
          pixelRect(ctx,colors[inset?4:2],tx,ty,w,h);
          if (inset && i%2===0) pixelRect(ctx,colors[i%6?5:6],tx+1,ty-1,Math.max(1,w-2),1);
        }
      }
      return canvas;
    }

    function fidelityTreeArt(painter,tree,season) {
      const seed=seededPixel(Math.floor(tree.x),Math.floor(tree.z),73);
      const family=tree.style==='pine'?(season===3?'winter':'pine'):tree.style==='dark'?'dark':
        season===0&&tree.z>26&&seed%5===0?'blossom':['spring','summer','fall','winter'][season];
      const variant=seed%4,key='fidelity/'+family+'/'+variant;
      if (!painter.treeArt.has(key)) painter.treeArt.set(key,makeFidelityTree(family,variant));
      return painter.treeArt.get(key);
    }

    function drawFidelityTree(painter,tree,x,y,season,time) {
      const art=fidelityTreeArt(painter,tree,season), ctx=painter.ctx;
      const scale=Math.max(.48,tree.size*.74),step=uiSettings.environment&&!reducedMotion;
      const phase=time*(.82+(tree.x*tree.x%5)*.14)+tree.z*.3;
      const sway=step?Math.round(Math.sin(phase)*(weatherState==='Brisa do Vale'?3:1.8)):0;
      const left=Math.round(x-55*scale), top=Math.round(y-109*scale);
      ctx.drawImage(art,0,80,112,38,left,top+Math.round(80*scale),Math.round(112*scale),Math.round(38*scale));
      ctx.drawImage(art,0,0,112,80,left+sway,top,Math.round(112*scale),Math.round(80*scale));
    }

    function paintFidelityRoof(ctx,left,top,w,depth,house,season) {
      const [mid,light,dark,edge]=roofPalettes[house.id]||['#82634b','#af8b5b','#5b4b46','#423a38'];
      const gable=house.prop==='keep'||house.prop==='chapel'||house.prop==='books';
      const state=seededPixel(Math.floor(house.x),Math.floor(house.z),162);
      const ridge=Math.round(w*(gable?.43:.54));
      const y0=Math.round(top-12), y1=Math.round(top+depth-22);
      const yPeak=y0-(gable?11:6),x=Math.round(left),height=y1-yPeak;
      if (height<12) return;
      const span=(y)=>{
        const f=Math.min(1,(y-yPeak)/Math.max(1,y0-yPeak+7));
        return [Math.floor(x+ridge-(ridge+5)*f),Math.ceil(x+ridge+(w-ridge+6)*f)];
      };
      for(let y=yPeak;y<y1;y++){
        const [a,b]=span(y);
        pixelRect(ctx,edge,a,y,b-a,1);
        if (b-a<5 || y===y1-1) continue;
        const seam=x+ridge+Math.round((y-yPeak)*.12);
        const shadeStart=Math.min(b-2,seam);
        pixelRect(ctx,mid,a+2,y,shadeStart-a-2,1);
        if (b>shadeStart) pixelRect(ctx,dark,shadeStart,y,b-shadeStart-1,1);
        if((y-yPeak)%4===0){
          const row=(y-yPeak)>>2;
          for (let xx=a+3+row%2;xx<b-3;xx+=7){
            const tile=seededPixel(xx-x,row,state%120);
            const tone=season===3&&tile%11<3?'#c3d4d3':xx<seam&&tile%11<7?light:mid;
            pixelRect(ctx,tone,xx,y,Math.min(4,b-xx-2),1);
          }
        }
      }
      pixelLine(ctx,light,x+ridge,yPeak,x+ridge+Math.round(height*.12),y1-4);
      pixelRect(ctx,edge,x-6,y1,w+12,3);
      pixelRect(ctx,dark,x-5,y1+1,w+10,1);
      const chimneyX=x+Math.round(w*.72);
      pixelRect(ctx,'#4c4a46',chimneyX,y0-3,11,18);
      pixelRect(ctx,'#837666',chimneyX,y0-2,6,16);
      pixelRect(ctx,'#a39273',chimneyX-1,y0-4,13,3);
      pixelRect(ctx,'#393a38',chimneyX+2,y0-4,7,1);
    }

    function paintFidelityFacade(ctx,left,top,width,depth,house,night) {
      const floor=top+depth,half=left+width/2;
      const stone=house.prop==='keep'||house.prop==='chapel'||house.id==='h_blacksmith';
      if(stone) {
        for(let j=0;j<2;j++) for(let i=4+j*4;i<width-8;i+=12){
          if(Math.abs(left+i-half)<15 || (j===0 && (i<24 || i>width-25))) continue;
          const y=floor-8-j*7;
          pixelRect(ctx,'#8e786b',left+i,y,8,3);
          pixelRect(ctx,'#c4b494',left+i,y-1,7,1);
        }
      } else {
        for (const offset of [4,width-8]){
          pixelRect(ctx,'#59473e',left+offset,floor-20,3,16);
          pixelRect(ctx,'#92795a',left+offset+1,floor-20,1,13);
        }
        pixelRect(ctx,'#5d5047',left+2,floor-5,width-4,2);
        for (const x of [left+8,left+width-23]){
          pixelRect(ctx,'#654939',x-1,floor-4,17,3);
          pixelRect(ctx,'#3e694c',x+1,floor-6,13,3);
          for(let j=0;j<4;j++) pixelRect(ctx,j%2?'#c88892':'#e4b47c',x+2+j*3,floor-7-j%2,2,2);
          if(night) pixelRect(ctx,'#ffffbf',x+4,floor-13,3,1);
        }
      }
    }

    function paintFidelityPlants(painter,add,time,preview) {
      const ctx=painter.ctx;
      const hero=player.pos;
      const firstX=Math.floor(painter.left/tilePixels/3),lastX=Math.ceil((painter.left+painter.width)/tilePixels/3);
      const firstZ=Math.floor(painter.top/tilePixels/3),lastZ=Math.ceil((painter.top+painter.height)/tilePixels/3);
      for(let bz=firstZ;bz<=lastZ;bz++) for(let bx=firstX;bx<=lastX;bx++){
        const key=bx+'/'+bz+'/'+painter.groundSeason;
        if(!painter.plantSites.has(key)){
          painter.plantSites.set(key,fidelityPlantSite(bx,bz,painter.groundSeason));
          if(painter.plantSites.size>640) painter.plantSites.delete(painter.plantSites.keys().next().value);
        }
        const site=painter.plantSites.get(key);
        if(!site) continue;
        const {x,z,seed,isBank}=site;
        const art=fidelityTuft(painter,seed,isBank);
        add(x,z,(px,py)=>{
          const lean=!preview&&Math.abs(hero.x-x)<1.3&&Math.abs(hero.z-z)<1.1?2:0;
          const wind=uiSettings.environment&&!reducedMotion?Math.round(Math.sin(time*1.8+seed%93)*1.5):0;
          ctx.drawImage(art,0,14,28,6,px-14,py-4,28,6);
          ctx.drawImage(art,0,0,28,14,px-14+lean+wind,py-18,28,14);
        },14);
      }
    }

    function paintFidelityShore(ctx,world,cx,cz) {
      const left=cx*chunkPixels,top=cz*chunkPixels,lo=top/tilePixels,hi=lo+tilesPerChunk;
      if(lo>29.5||hi<10.5) return;
      const stone=['#756b61','#888372','#9b9680','#676964'];
      const moss=['#63805a','#7b9365','#9a9f70','#57765e'];
      for(let lx=0;lx<chunkPixels;lx+=2) {
        const wx=(left+lx+1)/tilePixels,wz=world.getRiverZ(wx);
        const half=riverCrossSection(wx), grain=seededPixel((left+lx)>>1,39,39);
        if(half<.15||world.isBridgeAt(wx,wz)) continue;
        const scarp=10+Math.sin(wx*.46)*4+Math.cos(wx*.91)*3;
        const bank=Math.round((wz-half)*tilePixels)-top;
        if(bank>-25&&bank<chunkPixels+17){
          pixelRect(ctx, '#3d695d',lx,bank-Math.round(scarp)-4,2,Math.round(scarp)+5);
          pixelRect(ctx, moss[grain%4],lx,bank-Math.round(scarp)-2,2,4+(grain>>>8)%4);
          pixelRect(ctx, stone[(Math.floor((left+lx)/9)+grain%2)%4],lx,bank-Math.round(scarp)+3,2,Math.round(scarp)+1);
          pixelRect(ctx, '#455e5a',lx,bank,2,2);
          if(grain%7<4) pixelRect(ctx,'#a0c8b486',lx,bank+2,2,1);
        }
        const lip=Math.round((wz+half)*tilePixels)-top;
        if(lip>-12&&lip<chunkPixels+8) {
          pixelRect(ctx,'#548883',lx,lip-2,2,3);
          pixelRect(ctx,'#a7aa82',lx,lip+1,2,2+grain%5);
          if(grain%7===0) pixelRect(ctx,'#d4c39b',lx,lip+2+grain%5,2,2);
        }
      }
      for(let lx=8;lx<chunkPixels;lx+=13) {
        const wx=(left+lx)/tilePixels,wz=world.getRiverZ(wx),half=riverCrossSection(wx);
        const seed=seededPixel(Math.round(wx*6),19,57);
        if(half<.5||world.isBridgeAt(wx,wz)||seed%7>3) continue;
        const y=Math.round((wz-half)*tilePixels)-top;
        if(y< -12||y>=chunkPixels||lx>=chunkPixels-8) continue;
        const r=4+seed%5;
        pixelPolygon(ctx,'#455d59',[[lx-r,y],[lx-r+2,y-4],[lx+1,y-6],[lx+6,y-3],[lx+r,y+2],[lx+2,y+4],[lx-r,y+2]]);
        pixelRect(ctx,'#9ca08b',lx-r+2,y-3,r+3,2);
        pixelRect(ctx,'#6d876c',lx-r+3,y-4,4,2);
      }
    }

    function fidelityPlantSite(bx,bz,season){
      const seed=seededPixel(bx,bz,81);
      if(seed%5>1) return null;
      const x=bx*3+.2+(seed%17)*.15,z=bz*3+.1+((seed>>>7)%17)*.14;
      const kind=groundAt(world,x,z,season);
      if((!fidelityGrass.has(kind)&&kind!=='bank')||world.isPointBlocked(x,z,.15)) return null;
      return {x,z,seed,isBank:kind==='bank'};
    }

    function fidelityTuft(painter,seed,isBank) {
      const id='tuft/'+seed%16+'/'+isBank;
      if(painter.treeArt.has(id)) return painter.treeArt.get(id);
      const canvas=document.createElement('canvas');canvas.width=28;canvas.height=20;
      const ctx=canvas.getContext('2d'), leaf=isBank?'#93aa74':'#8a9e63';
      for(let i=-2;i<=2;i++){
        const height=(isBank?10:5)+((seed>>(i+3))&3);
        const base=14+i*3,tip=base+i;
        pixelLine(ctx,'#35574a',base,18,tip,18-height,2);
        pixelLine(ctx,leaf,base,16,tip,18-height);
        if(isBank) pixelRect(ctx,'#8b684e',tip,15-height,2,4);
        else if ((seed>>>(i+3))%3===0) {
          pixelRect(ctx,'#ca9294',tip-1,16-height,3,2);
          pixelRect(ctx,'#f4d7a9',tip,15-height,1,1);
        }
      }
      painter.treeArt.set(id,canvas);
      return canvas;
    }

    function makeRiverWheel(frame) {
      const art=document.createElement('canvas');
      art.width=64;art.height=63;
      const ctx=art.getContext('2d'),x=32,y=28,r=20;
      pixelEllipse(ctx,'#182b36a0',x,51,25,6);
      pixelEllipse(ctx,'#382d30',x,y,r,r);
      pixelEllipse(ctx,'#8a6044',x-1,y-1,r-2,r-2);
      pixelEllipse(ctx,'#af8155',x-1,y-1,r-3,r-3);
      pixelEllipse(ctx,'#557773',x,y,r-6,r-6);
      pixelEllipse(ctx,'#416866',x+1,y+1,r-7,r-7);
      for(let j=0;j<8;j++){
        const angle=j*Math.PI/4+frame*Math.PI/96;
        const cos=Math.cos(angle),sin=Math.sin(angle);
        const px=Math.round(x+cos*(r+1)),py=Math.round(y+sin*(r+1));
        pixelLine(ctx,'#563d37',x,y,px,py,3);
        pixelLine(ctx,'#c49b6e',x-1,y-1,px-1,py-1);
        pixelLine(ctx,'#4c3936',px+sin*2,py-cos*2,px-sin*3,py+cos*3,3);
        pixelRect(ctx,'#e0be83',px,py,2,2);
      }
      pixelEllipse(ctx,'#493635',x,y,6,6);
      pixelEllipse(ctx,'#b28b67',x-1,y-1,4,4);
      pixelRect(ctx,'#e2bc84',x-1,y-2,2,2);
      pixelRect(ctx,'#b1c9b3a0',14,50,8,1);
      pixelRect(ctx,'#e3d7b0a0',37,54,9,1);
      return art;
    }

    function addFidelityWaterwheel(painter,add,time) {
      add(18.6,25.9,(x,y)=>{
        const frame=uiSettings.environment&&!reducedMotion?Math.floor(time*10)%24:0;
        const key='riverWheel/'+frame;
        const art=harborCanvas(painter,key,()=>makeRiverWheel(frame));
        const c=painter.ctx;
        pixelLine(c,'#403b37',x-38,y-11,x-1,y-11,9);
        pixelLine(c,'#91694d',x-36,y-11,x,y-11,4);
        pixelRect(c,'#75543e',x-33,y-12,4,20);
        pixelRect(c,'#ad8761',x-33,y-11,1,17);
        c.drawImage(art,x-32,y-40);
        if (uiSettings.environment&&!reducedMotion){
          c.globalAlpha=.6;
          c.fillStyle='#b8d2b6';
          c.beginPath();
          for(let i=0;i<5;i++){
            const seed=seededPixel(i,15,62);
            const age=(time*.8+i*.212)%1;
            c.rect(Math.round(x-9+seed%20+age*20),Math.round(y+10+age*10),3+Math.floor(age*6),1);
          }
          c.fill();c.globalAlpha=1;
        }
      },60);
    }

    function makeFidelityBridge() {
      const art=document.createElement('canvas');art.width=118;art.height=153;
      const ctx=art.getContext('2d');
      const stone=['#8d8175','#a89b80','#b9aa8c','#988f80','#b5ab96'];
      pixelRect(ctx,'#23394171',9,5,109,146);
      pixelRect(ctx,'#635e5d',4,3,107,144);
      for(let y=4;y<146;y+=8){
        for(let x=6-7*(y%16<8);x<109;x+=13){
          const h=seededPixel(x,y,41);
          const a=Math.max(6,x), b=Math.min(109,x+12);
          if(b<=a) continue;
          pixelRect(ctx,stone[h%stone.length],a,y,b-a,7);
          pixelRect(ctx,'#e0c9a980',a,y,b-a,1);
          if(h%3===0) pixelRect(ctx,'#8e8d71',a+1,y+5,Math.min(4,b-a-1),1);
        }
      }
      for(const side of [4,104]) {
        pixelRect(ctx,'#5d5756',side,2,7,146);
        pixelRect(ctx,'#c2b698',side,1,6,143);
        pixelRect(ctx,'#998774',side+4,2,2,143);
        for(let y=7;y<147;y+=19){
          pixelRect(ctx,'#6d6767',side-3,y,11,9);
          pixelRect(ctx,'#b5ab90',side-3,y,11,6);
          pixelRect(ctx,'#e8d5b1',side-2,y,9,2);
          pixelRect(ctx,'#7f7667',side+5,y+2,3,4);
        }
      }
      return art;
    }

    function paintFidelityLakeBank(ctx,cx,cz) {
      const left=cx*tilesPerChunk,top=cz*tilesPerChunk;
      if (left>=48 || left+tilesPerChunk<22 || top>=59 || top+tilesPerChunk<37) return;
      for(let y=0;y<chunkPixels;y+=2) for(let x=0;x<chunkPixels;x+=2) {
        const wx=left+(x+1)/tilePixels,wz=top+(y+1)/tilePixels;
        const relief=lakeRelief(wx,wz);
        if (relief<.89||relief>1.14) continue;
        const seed=seededPixel(Math.floor(wx*13),Math.floor(wz*9),114);
        const coast=Math.abs(Math.sin(wx*1.7+wz*.53))*.04;
        const palette=relief<.98-coast?['#41918e','#418686','#68a19b']:
          relief<1.04+coast?['#94afa1','#80a397','#9aa88b']:['#aaa375','#a59d78','#8e9a72'];
        pixelRect(ctx,palette[seed%3],x,y,2,2);
        if(seed%29===0)pixelRect(ctx,'#c7c9a5',x,y,2,1);
      }
    }
