    // Build embeds original sprites, so the game still works as a single offline HTML.
    const landscapeCells=/* LANDSCAPE_CELLS */ {};
    const landscapeAtlas=new Image();
    landscapeAtlas.addEventListener('error',()=>SafeGuard.log('WARN','Atlas do cenário indisponível. Arte básica preservada.'));
    landscapeAtlas.src=/* LANDSCAPE_PNG */ '';

    function landscapeReady() {
      return landscapeAtlas.complete && landscapeAtlas.naturalWidth>0;
    }

    function landSprite(ctx,id,x,y,scale=1,frame=null){
      const [sx,sy,sw,sh]=landscapeCells[id];
      const source=frame||[0,0,sw,sh];
      const [dx,dy,w,h]=source;
      const dw=Math.round(w*scale),dh=Math.round(h*scale);
      ctx.drawImage(landscapeAtlas,sx+dx,sy+dy,w,h,Math.round(x-dw/2),Math.round(y-dh),dw,dh);
    }

    const landscapeGroups=[
      {x:0,z:48,r:23, fixtures:[
        ['garden',-6.6,42.6,.87],['garden',6.1,42.2,1.03],['garden',6.7,54.7,.82],['garden',-5.5,54.1,.92],
        ['pergola',-9.6,47.4,.88],['flowers',-11.6,49.5,.9],['jugs',-8.5,44.9,.72],['jugs',8.15,49.3,.69],
        ['flowers',-3.6,55.7,.77],['flowers',3.2,57.6,.68],['iris',11,52.8,.72],['fern',6.6,39.6,.52]
      ]},
      {x:26,z:29,r:16, fixtures:[
        ['cargo',17.6,30.7,.86],['cargo',33.7,30.3,.81],['jugs',22.21,29.37,.56],['cargo',31.8,34.47,.73],
        ['garden',21.3,34.2,.64],['garden',35.7,31.35,.72],['flowers',24.4,34.9,.79],['flowers',29.96,34.2,.78],
        ['reeds',16.35,27.4,.74],['reeds',36.3,26.05,.77],['iris',34.8,33.4,.9],['jugs',29.8,31.5,.58]
      ]},
      {x:-18,z:-30,r:24, fixtures:[
        ['mossCliff',-24,-36,1.26],['mossCliff',-14,-39,1.13],['mossCliff',-10.7,-35,.81],
        ['oak',-26,-31,1.22],['oak',-8.85,-34,1.26],['oak',-28,-39,1.18],['oak',-18.4,-40,1.2],
        ['oak',-30,-25,1.1],['oak',-8.7,-23,1.34],['goldOak',-21,-22,.91],['oak',-10.6,-17,1.28],
        ['arch',-15.8,-29.9,1.10],['amethyst',-22.1,-31.6,.81],['amethyst',-14,-33,.77],
        ['fern',-24.5,-28.2,1.1],['fern',-11,-28.6,1.05],['flowers',-21,-26.3,1],
        ['flowers',-18.6,-32.1,.81],['flowers',-25.1,-31.6,.99],['iris',-14.8,-27.8,.88],
        ['mushroom',-16.9,-30.5,.91],['mushroom',-24.3,-29.1,1],['mushroom',-12.3,-25.7,1],
        ['mushroom',-17.1,-24,.92],['fern',-17.3,-26.9,1],['iris',-20.6,-34.95,.88]
      ]},
      {x:-96,z:-125,r:30, fixtures:[
        ['iceCliff',-108.8,-131,1.45],['iceCliff',-102.9,-135,1.6],['iceCliff',-94.8,-135.7,1.65],
        ['iceCliff',-86.4,-133.2,1.62],['iceCliff',-77.4,-131.3,1.27],
        ['iceCliff',-113,-121.7,1.1],['iceCliff',-81,-120.5,1.05],['iceCliff',-88,-114.1,.94],
        ['icePond',-99.9,-118.1,1.15],['icePond',-90.9,-123.8,.87],
        ['bluePine',-104,-126.5,1.23],['pine',-86.6,-129.3,1.25],['bluePine',-83.8,-116.1,1.36],
        ['bluePine',-110.9,-120.2,1.2],['pine',-93.5,-112.8,1.09],
        ['iceGem',-100.8,-124.9,1.2],['iceGem',-88.5,-126.3,1.12],['iceGem',-94.1,-119.4,.88],
        ['iceGem',-92.8,-132.45,1.13],['iceGem',-104.4,-120.8,1.01],['iceGem',-85.5,-122.55,.89]
      ]},
      {x:35,z:48,r:19, fixtures:[
        ['lily',29.4,44.35,.94],['lily',41.1,44.2,.78],['lily',37.1,53.8,1.07],['lily',30.9,52.6,1.02],
        ['lily',40,51.9,.72],['lily',28.5,48.65,.74],['lily',33.15,42.2,.71],['lily',36.9,44.1,.73],
        ['reeds',26.2,44.15,1.08],['reeds',43.1,44.85,.9],['reeds',30.65,54.95,1.17],
        ['reeds',40.9,53.8,.88],['iris',27.55,43.15,.91],['iris',39.6,40.8,.86],['iris',38.3,55.65,.9],
        ['garden',24.4,51.5,.8],['flowers',25.7,52.6,.8],['flowers',43.5,50.5,.89],['reeds',35.1,55.3,.78],
        ['apple',44.5,48.9,1.03],['apple',30.3,41.2,.9]
      ]},
      {x:-53,z:49,r:24, fixtures:[
        ['scarecrow',-58.3,47,.99],['scarecrow',-49.3,57.6,.92],
        ['apple',-41.2,46.1,1.03],['apple',-39.8,52.3,.93],['apple',-40.4,58.8,1.14],['apple',-66.8,48.5,.91],
        ['cargo',-46.9,43.7,.79],['cargo',-61.4,57.5,.71],['jugs',-44.2,43.9,.69],
        ['flowers',-67.5,45,.94],['flowers',-54.72,46.7,.8],['flowers',-48.3,45.85,.94],['garden',-44,45,.8]
      ]},
      {x:82,z:-23,r:19, fixtures:[
        ['mushroom',76.7,-25.6,1.26],['mushroom',87.4,-27,1.26],['mushroom',80,-18,1.05],
        ['amethyst',84.9,-25.5,1.4],['iris',77.4,-20.8,1.08],['fern',89.3,-22.4,1.35],['oak',90.18,-28,1.18]
      ]},
      {x:137,z:-27,r:21, fixtures:[
        ['iceCliff',134,-34,1.11],['iceCliff',144,-34.8,1.13],['amethyst',132,-24,1.22],['iceGem',143,-28.9,1.24],
        ['amethyst',144,-21.1,1.24],['iceGem',129,-30.3,1.39],['amethyst',135,-30.45,1.04]
      ]}
    ];

    const sceneGround=new Set(['iceCliff','mossCliff','icePond','lily']);
    const landscapeTerrain=[
      // These shelves and the stream are scenic layers on top of the unchanged traversable map.
      {x:-18,z:-29,kind:'glen',rx:15,rz:13},
      {x:-95,z:-125,kind:'ridge',rx:24,rz:22}
    ];
    function lakeRelief(x,z){
      const dx=x-35,dz=z-48;
      if(Math.abs(dx)>12.9 || Math.abs(dz)>10.7) return Infinity;
      return ((dx+0.52*Math.sin(dz*0.85)+0.26*Math.cos(dz*1.94))/10.5)**2
        +((dz+0.73*Math.sin(dx*0.53)+0.18*Math.cos(dx*1.54))/8.5)**2;
    }

    function studioPoolRelief(x,z){
      const dx=x+27.1,dz=z+34.6;
      if(Math.abs(dx)>3.2||Math.abs(dz)>4.5)return Infinity;
      return ((dx+.32*Math.sin(dz*1.04)+.11*Math.cos(dz*2.3))/2.32)**2
        +((dz-.31*Math.sin(dx*1.18))/3.78)**2;
    }

    function waterBasinRelief(x,z){
      return Math.min(lakeRelief(x,z),studioPoolRelief(x,z));
    }
    function specialtyGround(x,z){
      for(const t of landscapeTerrain){
        if(Math.abs(x-t.x)<t.rx && Math.abs(z-t.z)<t.rz && ((x-t.x)/t.rx)**2+((z-t.z)/t.rz)**2<1) return t.kind;
      }
      return '';
    }

    const landscapeFloorCache=new Map();

    function buildLandscapeFloor(fixtures){
      const cells=fixtures.map(([id,x,z,scale])=>{
        const [,,,height]=landscapeCells[id];
        const width=landscapeCells[id][2];
        const px=Math.round(x*tilePixels),py=Math.round(z*tilePixels);
        const span=Math.round(width*scale),depth=Math.round(height*scale);
        return {id,px,py,scale,left:px-Math.ceil(span/2),right:px+Math.ceil(span/2),top:py-depth};
      });
      if(!cells.length) return null;
      const left=Math.min(...cells.map(cell=>cell.left));
      const top=Math.min(...cells.map(cell=>cell.top));
      const right=Math.max(...cells.map(cell=>cell.right));
      const bottom=Math.max(...cells.map(cell=>cell.py));
      const canvas=document.createElement('canvas');
      canvas.width=right-left+1;
      canvas.height=bottom-top+1;
      const ctx=canvas.getContext('2d');
      ctx.imageSmoothingEnabled=false;
      for(const cell of cells) landSprite(ctx,cell.id,cell.px-left,cell.py-top,cell.scale);
      return {canvas,left,top};
    }

    function paintLandscapeGround(painter,time){
      if(!landscapeReady()) return;
      const {ctx,left,top}=painter;
      for(const group of landscapeGroups){
        if(!painter.visible(group.x,group.z,group.r*tilePixels)) continue;
        if(!landscapeFloorCache.has(group)){
          landscapeFloorCache.set(group,buildLandscapeFloor(group.fixtures.filter(([id])=>sceneGround.has(id))));
        }
        const floor=landscapeFloorCache.get(group);
        if(floor) ctx.drawImage(floor.canvas,floor.left-left,floor.top-top);
      }
      if(painter.visible(-22,-33,180)) paintGladeStream(painter,time);
    }

    function makeGladeStream(){
      const canvas=document.createElement('canvas');
      canvas.width=260; canvas.height=180;
      const c=canvas.getContext('2d');
      const ribbon=y=>Math.round(92+Math.sin(y/26)*25+y*.3);
      for(let y=6;y<180;y++){
        const x=ribbon(y), d=y<26 ? 11 : 14;
        pixelRect(c,'#143d4a',x-d-4,y,d*2+8,1);
        pixelRect(c,'#34766d',x-d-2,y,d*2+4,1);
        pixelRect(c,'#4fa2a6',x-d+2,y,d*2-4,1);
        pixelRect(c,'#74cfb7',x-d+2,y,3,1);
        if(y%4===0) pixelRect(c,'#83d3c3',x-3,y,7+(y%9),1);
      }
      pixelEllipse(c,'#326f84',104,15,31,11);
      pixelEllipse(c,'#558fa0',103,13,23,8);
      pixelEllipse(c,'#8cd9c4',96,12,12,4);
      return canvas;
    }

    function paintGladeStream(painter,time){
      if(!painter.gladeStream) painter.gladeStream=makeGladeStream();
      const {ctx,left,top}=painter;
      const x=-31*tilePixels-left,y=-36.6*tilePixels-top;
      ctx.drawImage(painter.gladeStream,Math.round(x),Math.round(y));
      const phase=uiSettings.environment?Math.floor(time*24)%20:0;
      for(let i=0;i<7;i++){
        const offset=(phase+i*9)%24;
        pixelRect(ctx,i%2?'#c5f7d9':'#74cddd',x+94+i*3,y-7+offset,2,i%3+5);
      }
      if(!uiSettings.environment) return;
      ctx.fillStyle='#b7e8cd';
      ctx.beginPath();
      for(let i=0;i<12;i++){
        const row=(phase*7+i*17)%156+20;
        const xx=Math.round(90+Math.sin(row/26)*25+row*.3);
        ctx.rect(Math.round(x)+xx+i%7,Math.round(y)+row,2+i%5,1);
      }
      ctx.fill();
    }

    function queueLandscape(painter,add,time,preview,scene=null){
      if(!landscapeReady()) return;
      const ctx=painter.ctx;
      for(const group of landscapeGroups){
        if(!painter.visible(group.x,group.z,group.r*tilePixels)) continue;
        for(const [id,x,z,scale] of group.fixtures){
          if(!painter.visible(x,z,150)) continue;
          if(scene?.fixture(id,x,z,scale)) continue;
          if(sceneGround.has(id)) continue;
          const isTree=id==='oak'||id==='pine'||id==='goldOak'||id==='bluePine'||id==='apple';
          if(scene&&isTree) {
            scene.tree({x,z,size:scale*1.34,style:id.toLowerCase().includes('pine')?'pine':'oak'});
            continue;
          }
          add(x,z,(px,py)=>{
            const sway=uiSettings.environment && isTree ? Math.round(Math.sin(time*1.45+x*z*.36)*1.55) : 0;
            const cover=isTree && !preview && z-player.pos.z>0 && z-player.pos.z<5.9 && Math.abs(x-player.pos.x)<3.5;
            if(cover) ctx.globalAlpha=.5;
            if (isTree&&id!=='apple'&&id!=='bluePine'&&!(id==='pine'&&painter.groundSeason===3)) {
              const preset={x,z,size:scale*1.34,style:id.toLowerCase().includes('pine')?'pine':'oak'};
              drawFidelityTree(painter,preset,px,py+2,id==='goldOak'?2:painter.groundSeason,time);
            } else landSprite(ctx,id,px+sway,py+2,scale);
            if(cover) ctx.globalAlpha=1;
          },150);
        }
      }
    }

    function renderVibrantTree(painter,tree,x,y,season,time){
      if(!landscapeReady()) return false;
      const h=seededPixel(Math.floor(tree.x*5),Math.floor(tree.z*5),47);
      const snowy=tree.z<-68 && tree.x<-55 || season===3&&tree.style==='pine';
      const grove=tree.x>-32 && tree.x<-6 && tree.z>-45 && tree.z<-17;
      const palette=tree.x<-40 && tree.z<13?'duskOak':tree.x>42 && tree.z<13?'mireOak':'oak';
      const pick=snowy?(h%3?'pine':'bluePine'):season===2&&h%4!==0?'goldOak':palette;
      const scale=tree.size*(snowy?.72:grove?.98:tree.style==='dark'?.84:.77)*(0.88+(h%6)*.034);
      const sway=uiSettings.environment ? Math.round(Math.sin(time*1.37+tree.x*.43+tree.z*.15)*(weatherState==='Vento Forte'||weatherState==='Nevasca'?3:weatherState==='Brisa do Vale'?2:1)) : 0;
      const [sx,sy,w,height]=landscapeCells[pick];
      const split=snowy?103:94;
      const dw=Math.round(w*scale),dh=Math.round(height*scale),lower=Math.round((height-split)*scale);
      const left=Math.round(x-dw/2),top=Math.round(y+6-dh);
      const c=painter.ctx;
      c.drawImage(landscapeAtlas,sx,sy+split,w,height-split,left,top+dh-lower,dw,lower);
      if(landscapeOccludes(tree,scale)) c.globalAlpha=Math.min(c.globalAlpha,.55);
      c.drawImage(landscapeAtlas,sx,sy,w,split,left+sway,top,dw,dh-lower);
      if(season===3 || (season===0 && !snowy && !['duskOak','mireOak'].includes(pick) && h%3!==0)){
        c.drawImage(seasonCanopy(pick,season,h%4,w,split),left+sway,top,dw,dh-lower);
      }
      return true;
    }

    function landscapeOccludes(tree,scale){
      const north=tree.z-player.pos.z;
      return north>0 && north<5.8*scale && Math.abs(tree.x-player.pos.x)<2.55*scale;
    }

    function paintOrchardCrop(painter,crop,x,y,time){
      if(!landscapeReady()) return false;
      const ctx=painter.ctx;
      const k=cropKeys.indexOf(crop.cropKey);
      const stage=crop.growth<.39?0:crop.growth<.68?1:2;
      const shift=uiSettings.environment?Math.round(Math.sin(time*1.6+crop.x*1.23+crop.z*.76)) : 0;
      landSprite(ctx,'crops',x+shift,y+10,1,[k*32,stage*24,32,24]);
      return true;
    }
