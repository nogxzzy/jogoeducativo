    const residentsData = /* RESIDENTS_DATA */ {};
    const residentsAtlas = new Image();
    const residentDirectory = new Map();
    const residentCells = new Map();
    const residentCellSize = 16;
    const residentCandidates = [];
    const residentMetrics = {near:0,visible:0,dormant:0,steps:0};
    let legacyResidents = [];
    let residentFrame = 0;
    let residentPhase = 0;

    function loadResidentsAtlas() {
      return new Promise(resolve => {
        residentsAtlas.onload = () => resolve(true);
        residentsAtlas.onerror = () => {
          SafeGuard.log('WARN','Atlas dos moradores indisponível. Usando os sprites compatíveis.');
          resolve(false);
        };
        residentsAtlas.src = /* RESIDENTS_WEBP */ '';
      });
    }

    function residentGround(x,z) {
      return !world.isWaterAt(x,z) && !world.isPointBlocked(x,z,0.41);
    }

    function residentDistance(from,to) {
      return Math.hypot(from.x-to.x,from.z-to.z);
    }

    function residentSegment(from,to) {
      const distance = residentDistance(from,to);
      const steps = Math.ceil(distance / 0.4);
      for (let i=0;i<=steps;i++) {
        const t = i/(steps || 1);
        if (!residentGround(from.x+(to.x-from.x)*t,from.z+(to.z-from.z)*t)) return false;
      }
      return true;
    }

    function residentCellKey(x,z) {
      return x*128+z;
    }

    function collectResidents(x,z,halfW,halfH,result) {
      result.length = 0;
      // A resident can be up to four units away from their indexed home.
      const margin = 5;
      const left = Math.floor((x-halfW-margin)/residentCellSize);
      const right = Math.floor((x+halfW+margin)/residentCellSize);
      const top = Math.floor((z-halfH-margin)/residentCellSize);
      const bottom = Math.floor((z+halfH+margin)/residentCellSize);
      for (let cx=left;cx<=right;cx++) for (let cz=top;cz<=bottom;cz++) {
        const group = residentCells.get(residentCellKey(cx,cz));
        if (group) for (const actor of group) result.push(actor);
      }
      return result;
    }

    function addResidents() {
      legacyResidents = [...npcs];
      const occupied = legacyResidents.flatMap(npc => [npc.work,npc.homeStop,...(npc.festivalPos?[npc.festivalPos]:[])]);
      for (const npc of legacyResidents) {
        const profile = residentsData.legacy[npc.id];
        if (!profile || residentDirectory.has(npc.id)) throw new Error('Perfil inválido: '+npc.id);
        npc.social = {...profile,region:npc.family};
        npc.social.lines = residentLines(npc.social);
        residentDirectory.set(npc.id,npc);
      }
      const districts = new Map();
      for (const entry of residentsData.residents) {
        if (residentDirectory.has(entry.id)) throw new Error('Morador duplicado: '+entry.id);
        if (!districts.has(entry.district)) districts.set(entry.district,[]);
        const neighbors = districts.get(entry.district);
        const stops = chooseResidentStops(entry,occupied,neighbors.length);
        occupied.push(stops.home,stops.work,stops.rest,stops.visit);
        const graphic = residentsData.frames[entry.id];
        if (!graphic) throw new Error('Sem sprite para '+entry.id);
        const sprite = new SpriteEntity(residentsAtlas.naturalWidth ? residentsAtlas : sprites.getSheet('npc_adventurer'),2.5);
        if (residentsAtlas.naturalWidth) sprite.castFrame = graphic;
        sprite.residentArt = Boolean(sprite.castFrame);
        sprite.facing = entry.phase*Math.PI/128;
        const npc = {id:entry.id,name:entry.name,role:entry.role,family:entry.region,type:'npc_adventurer',
          genesis:true,social:{...entry,lines:residentLines(entry)},pos:stops.work.clone(),home:stops.home,
          homeStop:stops.home,work:stops.work,rest:stops.rest,visit:stops.visit,sprite,
          startMinute:360+entry.phase%171,endMinute:1000+entry.phase%179,
          activity:'work',routineLabel:'Em atividade',
          personalRest:residentMoods[entry.mood].pace,
          lastSimulated:0,goal:stops.work,routeStep:stops.work,
          gesture:0,moveClock:0,blockedTicks:0};
        neighbors.push(npc);
        const key = residentCellKey(Math.floor(stops.home.x/residentCellSize),Math.floor(stops.home.z/residentCellSize));
        if (!residentCells.has(key)) residentCells.set(key,[]);
        residentCells.get(key).push(npc);
        residentDirectory.set(npc.id,npc);
        npcs.push(npc);
      }
      // A local acquaintance is precomputed. There are no pair searches in the game loop.
      for (const group of districts.values()) {
        for (const npc of group) {
          npc.neighbor = group.filter(p=>p!==npc).sort((a,b)=>residentDistance(npc.home,a.home)-residentDistance(npc.home,b.home))[0];
        }
      }
    }

    function residentSchedule(npc,minute,weather,festival,raid) {
      if (raid) return 'safe';
      if (weather==='Chuva Suave') return 'shelter';
      if (minute<npc.startMinute || minute>=npc.endMinute+95) return 'home';
      if (festival && minute>640 && npc.social.district==='praca') return 'festival';
      const breakStart = 690+npc.social.phase%90;
      if (minute>=npc.endMinute || (minute>breakStart && minute<breakStart+24+npc.personalRest)) return 'rest';
      const visitStart=795+npc.social.phase%123;
      if (npc.social.phase%3===0 && minute>=visitStart && minute<visitStart+25) return 'visit';
      return 'work';
    }

    const residentActivities = {
      work:'Em atividade',rest:'Em uma pausa',visit:'Em visita pela região',home:'À porta de casa',
      shelter:'Abrigo da chuva',safe:'Em segurança',festival:'Celebrando na praça'
    };

    function setResidentRoutine(npc,activity,snap) {
      const goal = activity==='work' ? npc.work : activity==='rest' || activity==='festival'
        ? npc.rest : activity==='visit' ? npc.visit : npc.home;
      npc.activity = activity;
      npc.routineLabel = activity==='work' ? 'Trabalhando · '+npc.role : residentActivities[activity];
      if (snap) {
        npc.pos.set(goal.x,goal.z);
        npc.routeStep = goal;
      } else if (npc.goal!==goal) {
        npc.routeStep = residentSegment(npc.pos,goal) ? goal : npc.home;
        npc.blockedTicks = 0;
      }
      npc.goal = goal;
    }

    function advanceResident(npc,dt) {
      const next = npc.routeStep;
      const dx = next.x-npc.pos.x, dz = next.z-npc.pos.z;
      const distance = Math.hypot(dx,dz);
      if (distance<0.045) {
        npc.routeStep = npc.goal;
        return false;
      }
      const stride = Math.min(distance,(1.42+npc.social.phase%13*0.042)*dt);
      const x = npc.pos.x+dx/distance*stride, z = npc.pos.z+dz/distance*stride;
      if (!residentGround(x,z) || !residentLaneClear(npc,x,z)) {
        // The authored routes are clear. A door or a secret can temporarily
        // change collision. Wait in place and retry without a visible teleport.
        npc.blockedTicks++;
        if (npc.blockedTicks>=12 && next!==npc.visit && npc.goal!==npc.visit
          && residentDistance(npc.pos,npc.visit)>.4 && residentSegment(npc.pos,npc.visit)
          && residentLaneClear(npc,npc.visit.x,npc.visit.z)) {
          npc.routeStep=npc.visit;
          npc.blockedTicks=0;
        }
        return false;
      }
      npc.blockedTicks = 0;
      // Yield to the player while leaving the road open to walk through.
      const gap = Math.hypot(x-player.pos.x,z-player.pos.z);
      if (gap<0.7 && gap<Math.hypot(npc.pos.x-player.pos.x,npc.pos.z-player.pos.z)) return false;
      if(world.isSegmentBlocked(npc.pos.x,npc.pos.z,x,z,.32))return false;
      npc.pos.set(x,z);
      npc.sprite.facing = Math.atan2(dx,dz);
      return true;
    }

    function updateResidents(dt,festival,uiOpen) {
      residentFrame++;
      residentPhase += dt;
      const center = player.pos;
      const halfW = painter.width/tilePixels/2+5;
      const halfH = painter.height/tilePixels/2+5;
      collectResidents(center.x,center.z,halfW+5,halfH+5,residentCandidates);
      updateResidentTraffic();
      residentMetrics.near=residentMetrics.visible=residentMetrics.steps=0;
      const rain = weatherState==='Chuva Suave';
      for (const npc of residentCandidates) {
        const dx = Math.abs(npc.pos.x-center.x),dz = Math.abs(npc.pos.z-center.z);
        const close = dx<9 && dz<9;
        const inView = dx<halfW && dz<halfH;
        const missed = npc.lastSimulated!==residentFrame-1;
        npc.lastSimulated = residentFrame;
        if (!missed && !inView && !close && ((residentFrame+npc.social.phase)&15)!==0) continue;
        const activity = residentSchedule(npc,worldClockMinutes,weatherState,festival,raidActive);
        if (missed || npc.activity!==activity) setResidentRoutine(npc,activity,missed && !inView);
        npc.gesture = Math.max(0,npc.gesture-(inView || close || missed ? dt : dt*16));
        if (close) residentMetrics.near++;
        else if (inView) residentMetrics.visible++;
        const speaking = currentDialogueNPC===npc;
        npc.moveClock += inView || close || missed ? dt : dt*16;
        const moving = !speaking && (close || npc.moveClock>=0.11) ? advanceResident(npc,Math.min(0.27,npc.moveClock))
          : !speaking && npc.sprite.state==='walk';
        if (close || npc.moveClock>=0.11 || speaking) {
          npc.moveClock=0;
          residentMetrics.steps++;
        }
        if (!moving && !uiOpen && !rain && inView && npc.activity==='rest'
          && Math.floor(residentPhase+npc.social.phase)%34===0 && npc.lastGesture!==Math.floor(residentPhase) && npc.neighbor
          && residentDistance(npc.pos,npc.neighbor.pos)<9.7 && residentDistance(npc.neighbor.pos,npc.neighbor.goal)<0.8) {
          const other = npc.neighbor;
          npc.lastGesture=Math.floor(residentPhase);
          npc.sprite.facing=Math.atan2(other.pos.x-npc.pos.x,other.pos.z-npc.pos.z);
          other.sprite.facing=npc.sprite.facing+Math.PI;
          npc.gesture=other.gesture=0.65;
        }
        const phase = (residentPhase+npc.social.phase*0.29) % 11;
        npc.sprite.setState(moving ? 'walk' : speaking || npc.gesture>0 ? 'gesture'
          : (npc.activity==='work' && phase<3.2) || npc.activity==='festival' && phase<1.6 ? 'work' : 'idle');
        if (inView || close) npc.sprite.update(dt);
      }
      residentMetrics.dormant = npcs.length-legacyResidents.length-residentCandidates.length;
    }

    const renderResidentCandidates = [];
    const promptResidentCandidates = [];
    const mapResidentCandidates = [];
    const labelResidentCandidates = [];
