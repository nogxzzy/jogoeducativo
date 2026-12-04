    const companionModes={automatic:'Automático',support:'Suporte',manual:'Manual'};
    const companionGearSlots=['weapon','armor','accessory'];
    const partyCompanion={
      id:'agnes',name:'Agnes',outfit:'agnes',pos:new WorldPoint(),facing:0,sprite:null,
      action:null,level:1,exp:0,nextExp:85,hp:104,sp:34,cooldown:0,wardCooldown:0,invuln:0,downTime:0,
      equipped:{weapon:null,armor:null,accessory:null}
    };
    const leaderTrail=Array.from({length:40},()=>new WorldPoint());
    const trailAnchor=new WorldPoint();
    let trailHead=0,trailLength=0,companionDecision=0,companionMode='automatic',duoEnabled=false;
    let teamGuard=0,synchrony=0,teamHit=null,companionBlocked=0;

    function companionAttributes() {
      const a=partyCompanion;
      const weapon=ITEMS_DB[a.equipped.weapon?.id],armor=ITEMS_DB[a.equipped.armor?.id],accessory=ITEMS_DB[a.equipped.accessory?.id];
      return {
        hp:104+(a.level-1)*12+((armor?.vit||0)+(accessory?.vit||0))*5,
        sp:34+(a.level-1)*3+((armor?.int||0)+(accessory?.int||0))*3,
        atk:18+(a.level-1)*2+Math.round((weapon?.atk||0)*.4)+(a.equipped.weapon?.refine||0),
        def:7+Math.floor(a.level*.5)+Math.round((armor?.def||0)*.6)+(a.equipped.armor?.refine||0)+(accessory?.def||0)
      };
    }

    function resetPartyPosition() {
      if (!duoEnabled || !world) return;
      const a=partyCompanion;
      const choices=[[1.7,1.35],[-1.7,1.35],[0,2.2],[1.9,0],[-1.9,0],[0,-1.7]];
      const px=player.pos.x,pz=player.pos.z;
      const safe=choices.find(([x,z])=>!world.isPointBlocked(px+x,pz+z,.34)&&
        canCrossBattleSegment(px,pz,px+x,pz+z,.25));
      a.pos.set(px+(safe?.[0]||0),pz+(safe?.[1]||0));
      a.facing=player.facing;
      a.action=null;
      trailLength=0;trailHead=0;companionBlocked=0;
      trailAnchor.set(px,pz);
    }

    function prepareParty(saved) {
      duoEnabled=player.outfit==='bjorn' && saved?.mode==='duo' && (saved.version===1||saved.version===undefined);
      document.getElementById('hud-layer').classList.toggle('has-duo',duoEnabled);
      document.getElementById('duo-hud').hidden=!duoEnabled;
      const a=partyCompanion;
      synchrony=0;teamGuard=0;teamHit=null;companionDecision=0;trailLength=0;
      a.cooldown=a.wardCooldown=a.downTime=a.invuln=a.victoryPose=0;
      a.action=null;
      a.sprite=null;
      if (!duoEnabled) return;
      const data=saved.agnes;
      companionMode=Object.hasOwn(companionModes,saved.assist)?saved.assist:'automatic';
      a.level=Math.trunc(SafeGuard.clampNum(data?.level,1,99,1));
      a.nextExp=companionExpGoal(a.level);
      a.exp=Math.trunc(SafeGuard.clampNum(data?.exp,0,a.nextExp-1,0));
      for (const slot of companionGearSlots) {
        const entry=data?.equipped?.[slot];
        const item=Object.hasOwn(ITEMS_DB,entry?.id)?ITEMS_DB[entry.id]:null;
        a.equipped[slot]=validCompanionGear(slot,item)
          ? {id:entry.id,refine:Math.trunc(SafeGuard.clampNum(entry.refine,0,99,0))}:null;
      }
      const limits=companionAttributes();
      a.hp=SafeGuard.clampNum(data?.hp,0,limits.hp,limits.hp);
      a.sp=SafeGuard.clampNum(data?.sp,0,limits.sp,limits.sp);
      a.downTime=a.hp<=0?6:0;
      a.sprite=new SpriteEntity(sprites.getSheet('agnes','bow'),2.45);
      a.sprite.heroEyes=heroEyePixels.agnes;
      resetPartyPosition();
      sprites.renderPortraitToCanvas(document.getElementById('duo-portrait'),'agnes','bow');
      updatePartyHud();
    }

    function saveParty() {
      if (!duoEnabled) return {version:1,mode:'solo'};
      const {level,exp,hp,sp,equipped}=partyCompanion;
      return {version:1,mode:'duo',assist:companionMode,agnes:{level,exp,hp,sp,
        equipped:Object.fromEntries(companionGearSlots.map(slot=>[slot,equipped[slot]?{...equipped[slot]}:null]))}};
    }

    function companionExpGoal(level) {
      return Math.min(999999,Math.floor(85*1.28**(level-1)));
    }

    function gainCompanionExp(amount) {
      if (!duoEnabled || !Number.isFinite(amount) || amount<=0) return;
      const a=partyCompanion;
      if (a.level>=99) return;
      a.exp+=Math.floor(amount);
      while (a.level<99 && a.exp>=a.nextExp) {
        a.exp-=a.nextExp;
        a.level++;
        a.nextExp=companionExpGoal(a.level);
        if (a.hp>0) recoverCompanion();
        emitFeedback('level',a.pos);
        spawnFloatingText(a.pos,'Agnes · nível '+a.level,'#a6efd3');
      }
      if (a.level===99) a.exp=0;
    }

    function recoverCompanion() {
      if (!duoEnabled) return;
      const a=partyCompanion, limits=companionAttributes();
      a.hp=limits.hp;a.sp=limits.sp;a.downTime=0;a.invuln=0;
      if (a.sprite.state==='dead') a.sprite.setState('idle');
      teamGuard=0;
    }

    function validCompanionGear(slot,item) {
      return item?.slot===slot && (slot!=='weapon'||item.weaponCat==='bow');
    }

    function equipCompanion(slot,index) {
      if (!duoEnabled || !companionGearSlots.includes(slot)) return false;
      const a=partyCompanion,previous=a.equipped[slot];
      const bag=player.inventory.map(row=>({...row}));
      const next=index===-1?null:bag[index];
      if ((index!==-1&&!validCompanionGear(slot,ITEMS_DB[next?.id])) || (!previous&&!next)) return false;
      if (next) removeStackUnit(bag,next);
      if (previous&&!storeStack(bag,createStack(previous.id,1,previous.refine))) {
        showToast('Libere espaço na mochila para guardar o equipamento de Agnes.');
        return false;
      }
      player.inventory=bag;
      a.equipped[slot]=next?{id:next.id,refine:stackRefinement(next)}:null;
      const limits=companionAttributes();
      a.hp=Math.min(a.hp,limits.hp);
      a.sp=Math.min(a.sp,limits.sp);
      audio?.playUI();
      updatePartyHud();
      return true;
    }

    function recordTeamHit(actor,target) {
      if (!duoEnabled || partyCompanion.hp<=0) return;
      if (!teamHit || teamHit.actor!==actor) synchrony=Math.min(100,synchrony+(teamHit?.target===target?34:17));
      teamHit={actor,target,remaining:3.5};
    }

    function companionTarget() {
      const a=partyCompanion;
      let chosen=null,score=Infinity;
      for (const enemy of enemies) {
        if (!eligibleBattleTarget(enemy) || (enemy!==combatTimeline.partyInitiator && enemy.state==='IDLE')) continue;
        const p=(enemy.pos.x-player.pos.x)**2+(enemy.pos.z-player.pos.z)**2;
        const d=(enemy.pos.x-a.pos.x)**2+(enemy.pos.z-a.pos.z)**2;
        if (p>11**2 || d>9.9**2 || world.isWaterAt(a.pos.x,a.pos.z)) continue;
        const rank=d*(enemy===combatTimeline.focus ? .65 : 1);
        if (rank>=score || !canCrossBattleSegment(a.pos.x,a.pos.z,enemy.pos.x,enemy.pos.z,.28)) continue;
        chosen=enemy;score=rank;
      }
      return chosen;
    }

    const companionActions={
      arrow:{name:'Flecha de Apoio',sp:6,time:.49,marker:.26,cooldown:1.85},
      ward:{name:'Proteção do Guardião',sp:11,time:.63,marker:.32,cooldown:8.5},
      link:{name:'Sincronia de Chronos',sp:10,time:.80,marker:.44,cooldown:2.7}
    };

    function companionCanAct(id) {
      const a=partyCompanion,skill=companionActions[id];
      return Boolean(skill && duoEnabled && a.hp>0 && !a.action && a.sp>=skill.sp &&
        (id==='ward'?a.wardCooldown<=0:a.cooldown<=0) && (id!=='link'|| (synchrony>=100&&!player.action&&player.dodgeTimer<=0)));
    }

    function commandCompanion(id,explicit=true) {
      if (isWorldInputBlocked() || !companionCanAct(id)) return false;
      if (id!=='ward'&&!isPartyEncounterStarted()) {
        if (explicit) showToast('Agnes aguarda Björn acertar o primeiro golpe.');
        return false;
      }
      const a=partyCompanion,skill=companionActions[id];
      const target=id==='ward'?null:companionTarget();
      if (id!=='ward'&&!target) {
        if (explicit) showToast('Agnes precisa de um alvo ao alcance e com linha de visão.');
        return false;
      }
      if (target) a.facing=Math.atan2(target.pos.x-a.pos.x,target.pos.z-a.pos.z);
      const plan=startCombatAction(a,id==='ward'?'support':'bow',skill.time,skill.marker,action=>{
        if (a.hp<=0 || (id==='link'&&player.action!==action.partner)) return;
        if (id==='ward') {
          teamGuard=4.25;
          player.hp=Math.min(player.getMaxHP(),player.hp+10+Math.floor(a.level*.75));
          emitBattleArt('ice',player.pos,0,2.3,'ring');
          emitBattleArt('ice',a.pos,0,1.6,'ring');
          audio?.playBattleCue('ice',false);
        } else {
          if (!enemies.includes(target)||!eligibleBattleTarget(target) ||
              Math.hypot(a.pos.x-target.pos.x,a.pos.z-target.pos.z)>10 ||
              !canCrossBattleSegment(a.pos.x,a.pos.z,target.pos.x,target.pos.z,.28)) return;
          const facing=Math.atan2(target.pos.x-a.pos.x,target.pos.z-a.pos.z);
          const power=companionAttributes().atk;
          spawnProjectile(a.pos,facing,id==='link'?'link':'companion',
            id==='link'?Math.floor(power*1.7+player.getATK()*.42):power,false,action.id,action);
          a.facing=facing;
          audio?.playWeaponSound('bow');
          if (id==='link') {
            emitBattleArt('sun',player.pos,player.facing,2.9,'ring');
            emitBattleArt('rune',a.pos,facing,3.6,'line');
            audio?.playBattleCue('rune',false);
            combatTimeline.cameraAccent=.6;
          }
        }
        spawnFloatingText(a.pos,skill.name,'#a4e9d8');
      });
      if (!plan) return false;
      a.sp-=skill.sp;
      if (id==='ward') a.wardCooldown=skill.cooldown;
      else a.cooldown=skill.cooldown;
      if (id==='link') {
        synchrony=0;
        plan.partner=startCombatAction(player,'support',skill.time,skill.marker,()=>{});
      }
      updatePartyHud();
      return true;
    }

    function damageCompanion(raw) {
      const a=partyCompanion;
      if (!duoEnabled || a.hp<=0 || a.invuln>0 || !Number.isFinite(raw)) return;
      const damage=Math.max(1,Math.floor((raw-companionAttributes().def)*(teamGuard>0?.58:.82)));
      a.hp=Math.max(0,a.hp-damage);
      a.invuln=.65;
      a.sprite.setState('hurt',.22);
      if (a.action&&!a.action.fired) a.action=null;
      spawnFloatingText(a.pos,'−'+damage,'#efb1a2');
      registerCombatImpact(a);
      if (!a.hp) {a.downTime=7;a.action=null;a.sprite.setState('dead');}
    }

    function movePartyCompanion(dt) {
      const a=partyCompanion;
      const px=player.pos.x,pz=player.pos.z;
      const gap=Math.hypot(px-a.pos.x,pz-a.pos.z);
      if (gap>20) {resetPartyPosition();return;}
      if (Math.hypot(px-trailAnchor.x,pz-trailAnchor.z)>.72) {
        leaderTrail[trailHead].set(trailAnchor.x,trailAnchor.z);
        trailHead=(trailHead+1)%leaderTrail.length;
        trailLength=Math.min(leaderTrail.length,trailLength+1);
        trailAnchor.set(px,pz);
      }
      if (gap<2.1 || a.action) {a.sprite.setState('idle');return;}
      let goal=player.pos;
      if (trailLength && !canCrossBattleSegment(a.pos.x,a.pos.z,px,pz,.27)) {
        for (let i=1;i<=trailLength;i++) {
          const point=leaderTrail[(trailHead-i+leaderTrail.length)%leaderTrail.length];
          if (Math.hypot(point.x-a.pos.x,point.z-a.pos.z)<.55) continue;
          if (canCrossBattleSegment(a.pos.x,a.pos.z,point.x,point.z,.27)) {goal=point;break;}
        }
      }
      const dx=goal.x-a.pos.x,dz=goal.z-a.pos.z,angle=Math.atan2(dx,dz);
      const step=Math.min(Math.hypot(dx,dz),Math.min(9,player.speed+gap*.23)*dt);
      for (const turn of companionTurns) {
        const x=a.pos.x+Math.sin(angle+turn)*step,z=a.pos.z+Math.cos(angle+turn)*step;
        if (world.isSegmentBlocked(a.pos.x,a.pos.z,x,z,.34)) continue;
        a.pos.set(x,z);
        a.facing=angle+turn;
        a.sprite.setState('walk');
        companionBlocked=0;
        return;
      }
      a.sprite.setState('idle');
      companionBlocked+=dt;
      if (companionBlocked>1.8 && gap>8) resetPartyPosition();
    }

    const companionTurns=[0,.58,-.58,1.1,-1.1];

    function stepParty(dt,paused) {
      if (!duoEnabled||paused) return;
      const a=partyCompanion;
      a.cooldown=Math.max(0,a.cooldown-dt);a.wardCooldown=Math.max(0,a.wardCooldown-dt);a.invuln=Math.max(0,a.invuln-dt);
      teamGuard=Math.max(0,teamGuard-dt);
      if (teamHit && (teamHit.remaining-=dt)<=0) teamHit=null;
      if (a.hp<=0) {
        a.downTime-=dt;
        if (a.downTime<=0) {
          a.hp=Math.ceil(companionAttributes().hp*.35);
          a.invuln=1.2;
          a.sprite.setState('idle');
          resetPartyPosition();
          spawnFloatingText(a.pos,'Agnes voltou à formação.','#a4e9d8');
        }
        return;
      }
      const limits=companionAttributes();
      a.hp=Math.min(limits.hp,a.hp+(combatTimeline.active?.5:2.6)*dt);
      a.sp=Math.min(limits.sp,a.sp+2*dt);
      movePartyCompanion(dt);
      stepCombatAction(a,dt);
      a.sprite.facing=a.facing;
      a.sprite.update(dt);
      companionDecision-=dt;
      if (companionDecision>0||companionMode==='manual'||!isPartyEncounterStarted()) return;
      companionDecision=.23;
      const safe=player.hp/player.getMaxHP();
      if (safe<(companionMode==='support'?.78:.48) && commandCompanion('ward',false)) return;
      if (companionMode==='automatic'||a.sp>=23) commandCompanion('arrow',false);
    }
