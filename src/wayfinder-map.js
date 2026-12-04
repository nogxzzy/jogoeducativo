    const wayfinderView={x:0,z:0,zoom:1,selected:null};
    const wayfinderPrefs={size:'normal',heading:false,hud:true,people:false,danger:true,places:true,quests:true,contrast:false};
    const mapSurfaceSize=384,mapSpan=328;
    let mapTerrain=null,mapTerrainSeason=-1;
    const wayfinderIcons={port:'⚓',farm:'▧',historic:'▤',market:'◆',rest:'⌂',ruins:'△',passage:'↗',quest:'!',minor:'?',destination:'◇',boss:'×',ally:'+'};
    const mapLandColors={
      water:'#315d75',shallow:'#487984',bank:'#9d9a73',plaza:'#b2ab92',path:'#c7ae80',
      snow:'#a6bdc7',winter:'#829da0',ash:'#73594e',cave:'#756779',ruin:'#8d805f',
      cemetery:'#636273',haunted:'#4b6b64',swamp:'#446b65',forest:'#4a7555',
      court:'#6f836e',farm:'#8b995f',spring:'#698d60',summer:'#739256',fall:'#8d855c',
      glen:'#4d7659',ridge:'#99b6c4',edge:'#3f4249'
    };

    function wayfinderTerrain(){
      if(mapTerrain&&mapTerrainSeason===currentSeasonIdx) return mapTerrain;
      if(!mapTerrain){
        mapTerrain=document.createElement('canvas');
        mapTerrain.width=mapTerrain.height=mapSurfaceSize;
      }
      const ctx=mapTerrain.getContext('2d');
      const image=ctx.createImageData(mapSurfaceSize,mapSurfaceSize);
      const colors=Object.fromEntries(Object.entries(mapLandColors).map(([key,color])=>[key,parseInt(color.slice(1),16)]));
      for(let row=0;row<mapSurfaceSize;row++) for(let col=0;col<mapSurfaceSize;col++){
        const x=(col+.5)*mapSpan/mapSurfaceSize-worldLimit,z=(row+.5)*mapSpan/mapSurfaceSize-worldLimit;
        const rock=frontierBlocked(x,z,.18);
        const ground=rock?'edge':world.isBridgeAt(x,z)?'path':world.isWaterAt(x,z)?'water':groundAt(world,x,z,currentSeasonIdx);
        let rgb=colors[ground]??colors.forest;
        if(rock) rgb=parseInt(frontierPalettes[frontierKind(x,z)][frontierDistance(x,z)>1.28?1:0].slice(1),16);
        const noise=seededPixel(col,row,193)%7-3;
        const shade=ground==='water'?0:noise;
        const i=(row*mapSurfaceSize+col)*4;
        image.data[i]=(rgb>>16)+shade;
        image.data[i+1]=((rgb>>8)&255)+shade;
        image.data[i+2]=(rgb&255)+shade;
        image.data[i+3]=255;
      }
      ctx.putImageData(image,0,0);
      const scale=mapSurfaceSize/mapSpan;
      for(const h of world.houses){
        ctx.fillStyle='#564d42';
        ctx.fillRect((h.minX+worldLimit)*scale,(h.minZ+worldLimit)*scale,h.w*scale,h.d*scale);
      }
      mapTerrainSeason=currentSeasonIdx;
      return mapTerrain;
    }

    function wayfinderPOIs(objective=missionGuidance()){
      const points=[];
      if(wayfinderPrefs.places){
        const kinds={archive:'historic',priory:'rest',port:'port',fairground:'market',keep:'historic',hamlet:'rest',grove:'historic'};
        for(const place of landmarks){
          if(chronicle.landmarks.includes(place.id)) points.push({...place,kind:kinds[place.id]});
        }
        for(const region of REGIONS_DB) if(discoveredRegions.has(region.id)) points.push({
          x:region.cx,z:region.cz,name:region.name,kind:region.id==='farmers'?'farm':region.id==='ruins'?'ruins':'rest'
        });
        for(const {x,z,name} of world.portals) if(Math.hypot(player.pos.x-x,player.pos.z-z)<38) points.push({x,z,name,kind:'passage'});
      }
      if (wayfinderPrefs.places) {
        for (const site of infinityRestPlaces) points.push({x:site.x,z:site.z,name:site.label,kind:'rest'});
        for (const site of infinityFerryPlaces) points.push({x:site.x,z:site.z,name:site.label,kind:'port'});
      }
      if (wayfinderPrefs.quests) for (const place of echoSitesForPlayer()) {
        if (nearInfinitySite(place,16)) points.push({x:place.x,z:place.z,name:place.label,kind:'historic'});
      }
      if(wayfinderPrefs.quests){
        const npcMarkers=new Map();
        const offer=(id,kind)=>{
          if (npcMarkers.has(id) || id===objective?.npcId) return;
          const actor=residentDirectory.get(id);
          if (actor) npcMarkers.set(id,{x:actor.pos.x,z:actor.pos.z,kind,name:actor.name});
        };
        for (const q of quests) {
          if (q.status==='ready' && !chronicle.hidden.includes(q.id)) offer(q.npcId,'turnin');
        }
        for (const chapter of chapters) {
          if (canTrackMission(chapter.id) && chronicle[chapter.id].phase!=='open') offer(chapter.npc,'quest');
        }
        for (const q of quests) {
          if (q.status==='active' && !chronicle.hidden.includes(q.id)) offer(q.npcId,/^q[1-5]$/.test(q.id)?'quest':'minor');
        }
        points.push(...npcMarkers.values());
        if (objective?.position) points.push({x:objective.position.x,z:objective.position.z,kind:objective.kind,name:objective.name,
          tracked:true,questId:objective.questId,npcId:objective.npcId});
      }
      if(wayfinderPrefs.danger) for(const foe of enemies) {
        if(foe.state==='DEAD'||foe.nocturnalOnly&&!foe.sprite?.visible) continue;
        const distance=wayfinderDistance(player.pos,foe.pos);
        if(distance<38) points.push({x:foe.pos.x,z:foe.pos.z,name:foe.name,kind:foe.boss?'boss':'threat'});
      }
      if(spectralAlly.active) points.push({x:spectralAlly.pos.x,z:spectralAlly.pos.z,name:'Sir Aldebaran',kind:'ally'});
      if(duoEnabled && partyCompanion.hp>0) points.push({x:partyCompanion.pos.x,z:partyCompanion.pos.z,name:'Agnes · Equipe',kind:'ally'});
      if(wayfinderPrefs.people){
        const residents=collectResidents(player.pos.x,player.pos.z,55,55,mapResidentCandidates);
        for(const group of [legacyResidents,residents]) for(const npc of group)
          if(npc.sprite?.visible) points.push({x:npc.pos.x,z:npc.pos.z,name:npc.name,kind:'person'});
      }
      return points;
    }

    function mapTransform(center,scale,angle,size){
      const sin=Math.sin(angle),cos=Math.cos(angle);
      const half=size/2;
      return {
        toScreen(x,z){
          const dx=x-center.x,dz=z-center.z;
          return {x:half+(dx*cos-dz*sin)*scale,y:half+(dx*sin+dz*cos)*scale};
        },
        toWorld(x,y){
          const dx=(x-half)/scale,dz=(y-half)/scale;
          return {x:center.x+dx*cos+dz*sin,z:center.z-dx*sin+dz*cos};
        },
        terrain(ctx){
          ctx.translate(half,half);ctx.rotate(angle);ctx.scale(scale,scale);
          ctx.translate(-center.x-worldLimit,-center.z-worldLimit);
          ctx.drawImage(wayfinderTerrain(),0,0,mapSpan,mapSpan);
        }
      };
    }

    function worldMapTransform(){
      return mapTransform(wayfinderView,448/mapSpan*wayfinderView.zoom,0,448);
    }

    const missionSigns={
      quest:{symbol:'!',color:'#f3c66d'}, minor:{symbol:'?',color:'#bddeef'},next:{symbol:'›',color:'#ffe5a0'},
      turnin:{symbol:'✓',color:'#a3f0bf'},area:{symbol:'◎',color:'#efbe92'},player:{symbol:'▲',color:'#fff7dc'}
    };

    function projectMissionMarker(position,transform,size,mini) {
      const point=transform.toScreen(position.x,position.z);
      const half=size/2,dx=point.x-half,dy=point.y-half,length=Math.hypot(dx,dy);
      if (!mini || length<=half-15) return {...point,offscreen:false};
      const scale=(half-15)/length;
      return {x:half+dx*scale,y:half+dy*scale,offscreen:true,angle:Math.atan2(dy,dx)};
    }

    function drawActiveMission(ctx,marker,kind) {
      ctx.save();ctx.translate(marker.x,marker.y);
      ctx.fillStyle='#302713';ctx.strokeStyle='#ffe99c';ctx.lineWidth=2.6;
      ctx.beginPath();ctx.arc(0,0,11,0,2*Math.PI);ctx.fill();ctx.stroke();
      if (marker.offscreen) {
        ctx.save();ctx.rotate(marker.angle);
        ctx.beginPath();ctx.moveTo(14,0);ctx.lineTo(6,-5);ctx.lineTo(6,5);ctx.closePath();
        ctx.fillStyle='#ffe99c';ctx.fill();ctx.restore();
      }
      drawMapToken(ctx,0,0,kind);
      ctx.restore();
    }

    function drawMapToken(ctx,x,y,kind){
      if(kind==='person'){
        ctx.fillStyle='#e9c684';ctx.fillRect(x-1,y-1,2,2);return;
      }
      if(kind==='threat'){
        ctx.fillStyle='#f1817e';ctx.fillRect(x-2,y-2,4,4);return;
      }
      ctx.beginPath();
      ctx.fillStyle=kind==='destination'?'#1c4141':'#27363e';
      ctx.strokeStyle=missionSigns[kind]?.color || (kind==='destination'?'#8ff5df':'#e3ca92');
      ctx.arc(x,y,7.25,0,Math.PI*2);
      ctx.fill();ctx.stroke();
      ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillStyle=missionSigns[kind]?.color || '#fff0cb';
      ctx.fillText(missionSigns[kind]?.symbol || wayfinderIcons[kind] || '•',x,y+.5);
    }

    function paintWayfinder(canvas,mini,objective=missionGuidance()){
      const size=canvas.width,ctx=canvas.getContext('2d'),half=size/2;
      const heading=wayfinderPrefs.heading?player.facing:0;
      const transform=mini?mapTransform(player.pos,1.8,heading,size):worldMapTransform();
      ctx.imageSmoothingEnabled=false;
      ctx.fillStyle='#18272c';ctx.fillRect(0,0,size,size);
      ctx.save();
      if(mini){ctx.beginPath();ctx.arc(half,half,half-1,0,Math.PI*2);ctx.clip();}
      ctx.save();transform.terrain(ctx);ctx.restore();
      if(wayfinderPrefs.contrast){ctx.fillStyle='#131b2e45';ctx.fillRect(0,0,size,size);}
      const route=wayfinder.route;
      if(mapWaypoint&&route?.[wayfinder.index]){
        const at=transform.toScreen(player.pos.x,player.pos.z);
        ctx.beginPath();ctx.moveTo(at.x,at.y);
        for(let i=wayfinder.index;i<route.length;i++){
          const p=transform.toScreen(route[i].x,route[i].z);ctx.lineTo(p.x,p.y);
        }
        ctx.lineJoin='round';ctx.lineCap='round';
        ctx.lineWidth=5;ctx.strokeStyle='#183536';ctx.stroke();
        ctx.lineWidth=2.6;ctx.strokeStyle='#a5f2cf';ctx.stroke();
      }
      for(const point of wayfinderPOIs(objective)){
        if (point.tracked) continue;
        const p=transform.toScreen(point.x,point.z);
        if(p.x>8&&p.x<size-8&&p.y>8&&p.y<size-8&&(!mini||Math.hypot(p.x-half,p.y-half)<half-11)) drawMapToken(ctx,p.x,p.y,point.kind);
      }
      if(mapWaypoint){
        let {x,y}=transform.toScreen(mapWaypoint.x,mapWaypoint.z);
        if(mini){
          const length=Math.hypot(x-half,y-half), ring=half-11;
          if(length>ring){x=half+(x-half)*ring/length;y=half+(y-half)*ring/length;}
        }
        drawMapToken(ctx,x,y,'destination');
      }
      if (wayfinderPrefs.quests && objective?.position) {
        drawActiveMission(ctx,projectMissionMarker(objective.position,transform,size,mini),objective.kind);
      }
      if(!mini&&wayfinderView.selected){
        const p=transform.toScreen(wayfinderView.selected.x,wayfinderView.selected.z);
        ctx.strokeStyle='#ffe3a1';ctx.lineWidth=1.5;ctx.strokeRect(p.x-7,p.y-7,14,14);
      }
      const pos=transform.toScreen(player.pos.x,player.pos.z);
      ctx.save();ctx.translate(pos.x,pos.y);ctx.rotate(-player.facing+heading);
      ctx.beginPath();ctx.moveTo(0,8);ctx.lineTo(-5.5,-4);ctx.lineTo(0,-2);ctx.lineTo(5.5,-4);ctx.closePath();
      ctx.fillStyle='#fff7dc';ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle='#2d353b';ctx.stroke();ctx.restore();
      if(mini){
        const x=half+Math.sin(heading)*(half-14),y=half-Math.cos(heading)*(half-14);
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 11px serif';
        ctx.strokeStyle='#20303b';ctx.lineWidth=2.5;ctx.strokeText('N',x,y);ctx.fillStyle='#ffe1a0';ctx.fillText('N',x,y);
      }
      ctx.restore();
    }

    function wayfinderDistanceText(){
      if(!mapWaypoint) return '';
      if(wayfinder.metres!==null) return mapWaypoint.name+' · '+wayfinder.metres+' m';
      return mapWaypoint.name+' · '+(wayfinder.status==='unreachable'?'Sem rota a pé':'Calculando rota…');
    }

    const missionVerbs={next:'Falar com',turnin:'Entregar a',area:'Ir até'};
    function missionCaption(objective,compact=false) {
      if (!objective) return '';
      if (!objective.position) return compact?'Consultar diário':objective.name;
      const distance=Math.round(wayfinderDistance(player.pos,objective.position)*wayfinderMetres);
      return (compact?'':missionVerbs[objective.kind]+' ')+objective.name+' · '+distance+' m';
    }

    function drawMinimap(){
      const objective=missionGuidance();
      const miniText=document.getElementById('wayfinder-objective-mini');
      const caption=missionCaption(objective,true);
      miniText.hidden=!caption || !wayfinderPrefs.quests || !wayfinderPrefs.hud || wayfinderPrefs.size==='hidden';
      if (!miniText.hidden && miniText.textContent!==caption) {
        miniText.textContent=caption;
        miniText.title=missionCaption(objective);
      }
      const pin=document.getElementById('wayfinder-distance');
      pin.hidden=!mapWaypoint||!wayfinderPrefs.hud;
      if(!pin.hidden) {
        const distance=wayfinderDistanceText();
        if(pin.textContent!==distance) pin.textContent=distance;
      }
      const button=document.getElementById('wayfinder-minimap');
      if(!button.hidden) paintWayfinder(document.getElementById('minimap-canvas'),true,objective);
    }
    function clampWayfinderView(){
      const max=worldLimit-worldLimit/wayfinderView.zoom;
      wayfinderView.x=Math.max(-max,Math.min(max,wayfinderView.x));
      wayfinderView.z=Math.max(-max,Math.min(max,wayfinderView.z));
    }

    function renderWayfinderMap(){
      const canvas=document.getElementById('world-map-canvas');
      const objective=missionGuidance();
      const choices=[...quests,...chapters,{id:'expedition',title:expeditionTitle}].filter(row=>canTrackMission(row.id) && !chronicle.hidden.includes(row.id));
      const select=document.getElementById('wayfinder-mission');
      const signature=choices.map(row=>row.id).join(',');
      if (select.dataset.ids!==signature) {
        select.replaceChildren(...choices.map(row=>new Option(row.title,row.id)));
        select.dataset.ids=signature;
      }
      select.value=objective?.questId || '';
      const label=document.getElementById('wayfinder-objective');
      const caption=missionCaption(objective);
      if (label.textContent!==caption) label.textContent=caption;
      if (wayfinderView.selected?.tracked) {
        wayfinderView.selected=objective?.position ? {x:objective.position.x,z:objective.position.z,
          name:objective.name,tracked:true,questId:objective.questId} : null;
      }
      paintWayfinder(canvas,false,objective);
      const pick=wayfinderView.selected;
      document.getElementById('wayfinder-nearby').hidden=true;
      const title=document.getElementById('wayfinder-selection');
      const hint=document.getElementById('wayfinder-hint');
      title.textContent=pick?(pick.name||('Ponto '+pick.x.toFixed(0)+', '+pick.z.toFixed(0))):'Selecione um ponto no mapa';
      document.getElementById('wayfinder-mark').disabled=!pick;
      document.getElementById('wayfinder-clear').disabled=!mapWaypoint;
      hint.textContent=wayfinderDistanceText();
    }

    function wayfinderZoom(scale,anchor={x:224,y:224}){
      const before=worldMapTransform().toWorld(anchor.x,anchor.y);
      wayfinderView.zoom=Math.max(1,Math.min(5,wayfinderView.zoom*scale));
      const after=worldMapTransform().toWorld(anchor.x,anchor.y);
      wayfinderView.x+=before.x-after.x;wayfinderView.z+=before.z-after.z;
      clampWayfinderView();renderWayfinderMap();
    }

    function setWaypointFromMap(raw){
      const snap=worldMapTransform();
      const near=wayfinderPOIs().filter(p=>{
        const point=snap.toScreen(p.x,p.z);
        return Math.hypot(raw.x-point.x,raw.y-point.y)<9;
      }).sort((a,b)=>{
        const x=snap.toScreen(a.x,a.z),y=snap.toScreen(b.x,b.z);
        return Number(Boolean(b.tracked))-Number(Boolean(a.tracked)) || Math.hypot(x.x-raw.x,x.y-raw.y)-Math.hypot(y.x-raw.x,y.y-raw.y);
      })[0];
      wayfinderView.selected=near||snap.toWorld(raw.x,raw.y);
      renderWayfinderMap();
    }

    function persistWayfinderPreferences(){
      try{localStorage.setItem('chronos.wayfinder',JSON.stringify({...wayfinderPrefs,zoom:wayfinderView.zoom}));}
      catch(error){SafeGuard.log('WARN','Não foi possível salvar as preferências do mapa',error);}
    }

    function bindWayfinder(){
      try {
        const saved=JSON.parse(localStorage.getItem('chronos.wayfinder')||'{}');
        if(['small','normal','large','hidden'].includes(saved?.size)) wayfinderPrefs.size=saved.size;
        for(const key of ['heading','hud','people','danger','places','quests','contrast']) if(typeof saved?.[key]==='boolean') wayfinderPrefs[key]=saved[key];
        if(Number.isFinite(saved.zoom)) wayfinderView.zoom=Math.max(1,Math.min(5,saved.zoom));
      } catch(error) {SafeGuard.log('WARN','Preferências do mapa inválidas',error);}
      const field=id=>document.getElementById('wayfinder-'+id);
      const canvas=document.getElementById('world-map-canvas');
      const legend=field('legend');
      field('mission').onchange=event=>{trackQuest(event.target.value);drawMinimap();renderWayfinderMap();};
      for (const [kind,label] of Object.entries({destination:'Destino manual',quest:'Missão principal disponível',minor:'Missão secundária disponível',
        next:'NPC da próxima etapa',turnin:'Entregar missão',area:'Área de objetivo',player:'Você',
        historic:'História e Ecos',market:'Mercado',rest:'Descanso e regiões',port:'Porto e travessia',farm:'Fazenda',
        ruins:'Ruínas',passage:'Passagem',person:'Morador',ally:'Companheiro',threat:'Criatura',boss:'Chefe'})) {
        const row=document.createElement('li'),icon=document.createElement('canvas');
        icon.width=icon.height=18;icon.setAttribute('aria-hidden','true');
        drawMapToken(icon.getContext('2d'),9,9,kind);
        row.append(icon,label);legend.append(row);
      }
      const apply=()=>{
        const button=field('minimap');
        button.hidden=wayfinderPrefs.size==='hidden';
        button.dataset.size=wayfinderPrefs.size;
      };
      const refresh=()=>{apply();renderWayfinderMap();drawMinimap();persistWayfinderPreferences();};
      apply();
      for(const [key,label] of Object.entries({heading:'Girar com Agnes',places:'Locais descobertos',quests:'Missões',people:'Moradores',danger:'Criaturas próximas',hud:'Distância no HUD',contrast:'Alto contraste'})){
        const wrap=document.createElement('label'), box=document.createElement('input');
        box.type='checkbox';box.checked=wayfinderPrefs[key];wrap.append(box,' '+label);
        box.onchange=()=>{wayfinderPrefs[key]=box.checked;refresh();};
        field('filters').append(wrap);
      }
      field('size').value=wayfinderPrefs.size;
      field('size').onchange=()=>{wayfinderPrefs.size=field('size').value;refresh();};
      field('plus').onclick=()=>{wayfinderZoom(1.25);persistWayfinderPreferences();};
      field('minus').onclick=()=>{wayfinderZoom(.8);persistWayfinderPreferences();};
      field('center').onclick=()=>{
        wayfinderView.zoom=Math.max(2,wayfinderView.zoom);
        wayfinderView.x=player.pos.x;wayfinderView.z=player.pos.z;
        clampWayfinderView();renderWayfinderMap();persistWayfinderPreferences();
      };
      field('mark').onclick=()=>{
        const pick=wayfinderView.selected;
        if (pick?.tracked && pick.questId===trackedMissionId()) {
          field('hint').textContent='Esta missão já acompanha o objetivo automaticamente.';
          return;
        }
        if(!pick) return;
        if(!setWayfinderDestination(pick,pick.name)){
          const safe=nearestWayfinderLand(pick);
          field('hint').textContent=safe?'Terreno intransponível. Use o ponto acessível próximo.':'Este ponto está fora da área navegável.';
          field('nearby').hidden=!safe;
          field('nearby').onclick=()=>{if(setWayfinderDestination(pick,pick.name,true)) renderWayfinderMap();field('nearby').hidden=true;};
          return;
        }
        field('nearby').hidden=true;renderWayfinderMap();
      };
      field('clear').onclick=()=>{clearWayfinderDestination();renderWayfinderMap();};
      const points=new Map();
      let moved=false,pinch=0;
      const locate=e=>{
        const rect=canvas.getBoundingClientRect(),sx=canvas.width/rect.width,sy=canvas.height/rect.height;
        return {x:(e.clientX-rect.left)*sx,y:(e.clientY-rect.top)*sy};
      };
      canvas.addEventListener('pointerdown',e=>{
        if(e.button!==0) return;
        if(points.size===0) moved=false;
        canvas.setPointerCapture(e.pointerId);
        points.set(e.pointerId,locate(e));
        if(points.size===2){
          const [a,b]=points.values();
          pinch=Math.hypot(a.x-b.x,a.y-b.y);moved=true;
        }
      });
      canvas.addEventListener('pointermove',e=>{
        const previous=points.get(e.pointerId);
        if(!previous) return;
        const now=locate(e);points.set(e.pointerId,now);
        if(points.size===2&&pinch>0){
          const [a,b]=points.values(),distance=Math.hypot(a.x-b.x,a.y-b.y);
          wayfinderZoom(distance/pinch,{x:(a.x+b.x)/2,y:(a.y+b.y)/2});pinch=distance;
        } else {
          const step=mapSpan/(448*wayfinderView.zoom);
          if(Math.hypot(now.x-previous.x,now.y-previous.y)>.15) moved=true;
          if(!moved) return;
          wayfinderView.x+=(previous.x-now.x)*step;wayfinderView.z+=(previous.y-now.y)*step;
          clampWayfinderView();renderWayfinderMap();
        }
      });
      const finish=e=>{
        const active=points.delete(e.pointerId);
        if(active&&e.type==='pointerup'&&!moved) setWaypointFromMap(locate(e));
        if(points.size===0){pinch=0;persistWayfinderPreferences();}
      };
      canvas.addEventListener('pointerup',finish);
      canvas.addEventListener('pointercancel',finish);
      canvas.addEventListener('lostpointercapture',e=>points.delete(e.pointerId));
      canvas.addEventListener('wheel',e=>{e.preventDefault();wayfinderZoom(e.deltaY<0?1.13:1/1.13,locate(e));persistWayfinderPreferences();},{passive:false});
      canvas.onkeydown=e=>{
        const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
        if(Object.hasOwn(directions,e.key)){
          e.preventDefault();
          const [x,z]=directions[e.key];
          const pick=wayfinderView.selected||{x:wayfinderView.x,z:wayfinderView.z};
          const step=(e.shiftKey?13:4)/wayfinderView.zoom;
          wayfinderView.selected={x:Math.max(-worldLimit,Math.min(worldLimit,pick.x+x*step)),
            z:Math.max(-worldLimit,Math.min(worldLimit,pick.z+z*step))};
          renderWayfinderMap();
        } else if(e.key==='Enter'||e.key===' '){
          e.preventDefault();field('mark').click();
        } else if(e.key==='+'||e.key==='-'){
          e.preventDefault();wayfinderZoom(e.key==='+'?1.25:.8);persistWayfinderPreferences();
        }
      };
    }
