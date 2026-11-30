    const projectilePool=Array.from({length:32},()=>({pos:new WorldPoint()}));

    function spawnProjectile(origin,facing,kind,damage,isCrit,attackId,action=null) {
      const shot=projectilePool.pop();
      if (!shot) return false;
      const speed=kind==='staff'||kind==='special'?15.5:kind==='link'?24:19;
      shot.pos.set(origin.x,origin.z);
      Object.assign(shot,{vx:Math.sin(facing)*speed,vz:Math.cos(facing)*speed,
        life:kind==='link'?.54:.75,kind,damage,isCrit,attackId,action});
      projectiles.push(shot);
      return true;
    }

    function recycleProjectile(index) {
      const [shot]=projectiles.splice(index,1);
      shot.action=null;
      projectilePool.push(shot);
    }

    function stepProjectiles(dt) {
      for (let i=projectiles.length-1;i>=0;i--) {
        const shot=projectiles[i];
        const travel=Math.min(dt,shot.life);
        if (travel<=0) {recycleProjectile(i);continue;}
        shot.life-=travel;
        const {x,z}=shot.pos,dx=shot.vx*travel,dz=shot.vz*travel;
        const steps=Math.ceil(Math.hypot(dx,dz)/.25);
        let ended=false;
        for (let step=1;step<=steps;step++) {
          const t=step/steps,px=x+dx*t,pz=z+dz*t;
          if (world.isPointBlocked(px,pz,.13)) {
            emitBattleArt(shot.kind==='staff'?'rune':shot.kind==='special'?'fire':'rain',shot.pos,Math.atan2(dx,dz),.56);
            ended=true;
            break;
          }
          shot.pos.set(px,pz);
          for (const target of enemies) {
            if (!eligibleBattleTarget(target) || (shot.action ? shot.action.hits.has(target) : target.lastHitId===shot.attackId)) continue;
            if ((target.pos.x-px)**2+(target.pos.z-pz)**2>=1.35**2) continue;
            shot.action?.hits.add(target);
            target.lastHitId=shot.attackId;
            const cat=shot.kind==='companion'||shot.kind==='link'?'bow':shot.kind;
            const {dmg,mult}=computeWeaponDamageAgainstEnemy(target,cat,shot.damage,shot.isCrit);
            damageEnemy(target,dmg,shot.kind==='staff'?'#c084fc':shot.kind==='link'?'#a2f5d4':'#ffd166',shot.isCrit?`${dmg}!`:mult>1.2?`${dmg}✦`:`${dmg}`);
            if (shot.kind==='companion'||shot.kind==='link') recordTeamHit('agnes',target);
            else {
              if (eligibleBattleTarget(target)) markPartyInitiator(target);
              recordTeamHit('bjorn',target);
            }
            audio?.playHit();
            ended=true;
            break;
          }
          if (ended) break;
        }
        if (ended||shot.life<=0) recycleProjectile(i);
      }
    }

    function eligibleBattleTarget(target) {
      return target.state!=='DEAD' && (!target.nocturnalOnly || target.sprite.visible);
    }
