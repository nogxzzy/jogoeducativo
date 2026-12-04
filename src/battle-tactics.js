    const battleSkills = Object.freeze({
      sword:{name:'Golpe Giratório', art:'wind', radius:4.5, power:1.45},
      dagger:{name:'Rajada Sombria', art:'shadow', radius:4.5, power:1.45, retreat:.3},
      axe:{name:'Fenda Sísmica', art:'earth', radius:4.5, power:1.45, stagger:.34},
      greatsword:{name:'Corte Titânico', art:'sun', radius:4.5, power:1.45, stagger:.24},
      bow:{name:'Chuva de Flechas', art:'rain', radius:7.5, power:1.45},
      staff:{name:'Nova Arcana', art:'rune', radius:7.5, power:1.45},
      special:{name:'Onda Lendária', art:'fire', radius:4.5, power:1.45, stagger:.24}
    });

    const battleMoves = Object.freeze({
      close:{name:'Golpe carregado',art:'wind',shape:'disk',radius:1.9,wind:.37,recovery:.72,reach:1.04,power:1},
      arrows:{name:'Disparo',art:'rain',shape:'line',radius:1.02,length:9,wind:.56,recovery:.95,reach:6.8,power:.95},
      haunt:{name:'Círculo espectral',art:'shadow',shape:'disk',radius:2.1,wind:.65,recovery:.9,reach:5.5,power:1.1},
      crystal:{name:'Colunas de cristal',art:'rune',shape:'line',radius:1.48,length:8.2,wind:.72,recovery:.95,reach:6.4,power:1.18},
      frost:{name:'Ruptura glacial',art:'ice',shape:'ring',radius:5.4,inner:2.15,wind:.86,recovery:1.16,reach:5.25,power:1.22},
      royal:{name:'Tremor das ruínas',art:'earth',shape:'disk',radius:3,wind:.74,recovery:1.11,reach:5.7,power:1.25},
      flame:{name:'Sopro de Ignis',art:'fire',shape:'line',radius:2.15,length:11.1,wind:.88,recovery:1.2,reach:8.8,power:1.25},
      eclipse:{name:'Eclipse de Morveth',art:'shadow',shape:'ring',radius:6.65,inner:2.25,wind:1.02,recovery:1.22,reach:6.3,power:1.32}
    });

    const bossThemes = {
      grakthar:['Senhor das Ruínas','royal','crystal'],
      morveth:['Guardião da Névoa','haunt','eclipse'],
      ignis:['Coração das Brasas','flame','frost'],
      'sem-cabeca':['Sentinela da Meia-noite','haunt','eclipse']
    };

    function enemyBattleMove(enemy) {
      const theme=bossThemes[enemy.id];
      if (theme) return battleMoves[enemy.phase2&&enemy.moveCount%2===0?theme[2]:theme[1]];
      if (enemy.armored) return battleMoves.crystal;
      if (enemy.kind==='goblin_archer') return battleMoves.arrows;
      if (enemy.ghost) return battleMoves.haunt;
      if (enemy.kind==='frost_yeti') return battleMoves.frost;
      return battleMoves.close;
    }

    function canCrossBattleSegment(x,z,tx,tz,step=.45) {
      const distance=Math.hypot(tx-x,tz-z);
      const checks=Math.ceil(distance/step);
      for(let i=1;i<checks;i++) {
        const t=i/checks;
        if(world.isPointBlocked(x+(tx-x)*t,z+(tz-z)*t,.07)) return false;
      }
      return true;
    }

    function moveCombatEnemy(enemy,x,z,dt,returning=false) {
      const dx=x-enemy.pos.x,dz=z-enemy.pos.z;
      const gap=Math.hypot(dx,dz);
      if(gap<.06) return false;
      const step=Math.min(gap,enemy.speed*dt*(returning ? .85 : 1));
      const angle=Math.atan2(dx,dz);
      const turns=[0,enemy.detour||.60,-(enemy.detour||.60),1.16,-1.16];
      for (const turn of turns) {
        const nx=enemy.pos.x+Math.sin(angle+turn)*step,nz=enemy.pos.z+Math.cos(angle+turn)*step;
        if (world.isSegmentBlocked(enemy.pos.x,enemy.pos.z,nx,nz,.45,true)) continue;
        if(turn) enemy.detour=turn;
        enemy.pos.set(nx,nz);
        enemy.sprite.facing=angle+turn;
        enemy.sprite.setState('walk');
        return true;
      }
      enemy.sprite.setState('idle');
      return false;
    }

    function beginEnemyMove(enemy,move) {
      touchCombat();
      const aimedAtPlayer=move!==battleMoves.close && move.shape==='disk';
      const center=enemy.cast.center;
      if (aimedAtPlayer) center.set(player.pos.x,player.pos.z);
      else if (move===battleMoves.close) {
        center.set(enemy.pos.x+Math.sin(enemy.sprite.facing)*enemy.range*.57,
          enemy.pos.z+Math.cos(enemy.sprite.facing)*enemy.range*.57);
      } else center.set(enemy.pos.x,enemy.pos.z);
      enemy.cast.move=move;
      enemy.cast.facing=enemy.sprite.facing;
      enemy.cast.remaining=move.wind*difficultyRule('warning');
      enemy.cast.duration=enemy.cast.remaining;
      enemy.state='WINDUP';
      enemy.sprite.setState('ready');
      enemy.moveCount++;
      if(enemy.boss) audio?.playBattleCue(move.art,true);
    }

    function insideBattleMove(move,center,facing,x,z) {
      const dx=x-center.x,dz=z-center.z;
      if (move.shape==='line') {
        const sin=Math.sin(facing),cos=Math.cos(facing);
        const forward=dx*sin+dz*cos;
        return forward>=-.4&&forward<=move.length&&Math.abs(dx*cos-dz*sin)<=move.radius;
      }
      const square=dx*dx+dz*dz;
      return square<=move.radius**2 && (move.shape!=='ring'||square>=move.inner**2);
    }

    function advanceEnemyBattle(enemy,dt,dist) {
      const cast=enemy.cast;
      if (enemy.state==='WINDUP') {
        cast.remaining-=dt;
        if (cast.remaining>0) return;
        const move=cast.move;
        if (!move) {enemy.state='IDLE';enemy.sprite.setState('idle');return;}
        enemy.state='RECOVER';
        enemy.attackCooldown=move.recovery*difficultyRule('recovery');
        enemy.sprite.setState('attack',Math.min(.28,move.recovery));
        emitBattleArt(move.art,cast.center,cast.facing,move.shape==='line'?move.length:move.radius,move.shape);
        if(!enemy.boss) audio?.playBattleCue(move.art,false);
        if (insideBattleMove(move,cast.center,cast.facing,player.pos.x,player.pos.z)
          && canCrossBattleSegment(enemy.pos.x,enemy.pos.z,player.pos.x,player.pos.z)) {
          damagePlayer(Math.max(1,Math.round(enemy.atk*move.power)));
        }
        if (enemy.state==='RECOVER' && duoEnabled && partyCompanion.hp>0 &&
            insideBattleMove(move,cast.center,cast.facing,partyCompanion.pos.x,partyCompanion.pos.z) &&
            canCrossBattleSegment(enemy.pos.x,enemy.pos.z,partyCompanion.pos.x,partyCompanion.pos.z)) {
          damageCompanion(Math.max(1,Math.round(enemy.atk*move.power)));
        }
        cast.move=null;
        return;
      }
      enemy.attackCooldown=Math.max(0,enemy.attackCooldown-dt);
      if (enemy.state==='RECOVER' && enemy.attackCooldown>0) {
        enemy.sprite.setState('idle');
        return;
      }
      const away=Math.hypot(enemy.pos.x-enemy.spawn.x,enemy.pos.z-enemy.spawn.z);
      const leash=enemy.boss?16:13;
      if ((enemy.state==='RETURN' && away>.35) || away>leash || (dist>14 && away>.35)) {
        enemy.state='RETURN';
        moveCombatEnemy(enemy,enemy.spawn.x,enemy.spawn.z,dt,true);
        return;
      }
      if (dist>10.5) {
        const cycle = (worldClockMinutes+enemy.patrolPhase)%97;
        const point=enemy.patrol;
        if (dist<20 && !enemy.boss && !enemy.raid && cycle<22 && cycle>6
          && Math.hypot(enemy.pos.x-point.x,enemy.pos.z-point.z)>.22) {
          enemy.state='PATROL';
          moveCombatEnemy(enemy,point.x,point.z,dt,true);
        } else {
          enemy.state='IDLE';
          enemy.sprite.setState('idle');
        }
        return;
      }
      const move=enemyBattleMove(enemy);
      const dx=player.pos.x-enemy.pos.x,dz=player.pos.z-enemy.pos.z;
      enemy.sprite.facing=Math.atan2(dx,dz);
      const reach=move===battleMoves.close?enemy.range:move.reach;
      if(dist<=reach && enemy.attackCooldown<=0 && canCrossBattleSegment(enemy.pos.x,enemy.pos.z,player.pos.x,player.pos.z)) {
        beginEnemyMove(enemy,move);
        return;
      }
      enemy.state='ALERT';
      if (dist>reach*.9) moveCombatEnemy(enemy,player.pos.x,player.pos.z,dt);
      else if (move===battleMoves.arrows && dist<3.4 && away<leash*.75) {
        moveCombatEnemy(enemy,enemy.pos.x-dx,enemy.pos.z-dz,dt);
      } else enemy.sprite.setState('idle');
    }

    let currentBossHud=null;
    const announcedBosses=new Set();

    function updateBattleHud(boss) {
      const hud=document.getElementById('boss-hud');
      hud.style.display=boss?'block':'none';
      currentBossHud=boss;
      const foe=boss?null:combatTimeline.focus;
      const target=document.getElementById('combat-target');
      if (target.hidden!==!foe) target.hidden=!foe;
      if (foe) {
        const name=document.getElementById('combat-target-name');
        const status=document.getElementById('combat-target-status');
        const phase=foe.state==='WINDUP'&&foe.cast.move?foe.cast.move.name:foe.state==='RECOVER'?'Em recuperação':'Em combate';
        const label=Math.ceil(foe.hp)+' / '+foe.maxHp+' · '+phase;
        if (name.textContent!==foe.name) name.textContent=foe.name;
        if (status.textContent!==label) status.textContent=label;
      }
      if (boss) {
        const theme=bossThemes[boss.id];
        const name=document.getElementById('boss-name');
        const status=document.getElementById('boss-phase');
        const message= boss.state==='WINDUP' && boss.cast.move ? 'Preparando · '+boss.cast.move.name
          : boss.state==='RECOVER' ? 'Recuperação · momento de contra-atacar' : (boss.phase2?'Fase II':'Fase I')+(theme?' · '+theme[0]:'');
        if (name.textContent!==boss.name) name.textContent=boss.name;
        if (status.textContent!==message) status.textContent=message;
        document.getElementById('boss-hp-bar').style.width=`${boss.hp/boss.maxHp*100}%`;
        document.getElementById('boss-hp-text').textContent=`${Math.ceil(boss.hp)} / ${boss.maxHp}`;
        if (!announcedBosses.has(boss.id)) {
          announcedBosses.add(boss.id);
          showToast(boss.name+(theme?' · '+theme[0]:''));
          audio?.playBattleCue(boss.ghost?'shadow':boss.dragon?'fire':'earth',true);
        }
      }
      const skill=battleSkills[player.getWeaponCategory()]||battleSkills.sword;
      const slot=document.getElementById('hot-battle-skill');
      const status=document.getElementById('battle-skill-status');
      const hint=skill.name+' ['+labelForKey('KeyR')+'] · 15 SP';
      if (slot.title!==hint) slot.title=hint;
      const detail=player.skillCooldown>0?player.skillCooldown.toFixed(1).replace('.',',')+'s':'15 SP';
      if (status.textContent!==detail) status.textContent=detail;
    }
