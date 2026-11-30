    function spawnSlashVisual(pos, facing, color = 0xffe08a, scale = 1) {
      combatEffects.push({ pos: pos.clone(), facing, color, scale, life: 0.22 });
    }

    function computeWeaponDamageAgainstEnemy(e, cat, baseAtk, isCrit) {
      let mult = 1.0;
      if (cat === 'staff' && e.ghost) mult = 2.0; // Cajados mágicos causam 2x dano em fantasmas!
      else if (cat === 'special' && e.ghost) mult = 1.8;
      else if (cat === 'special' && e.dragon) mult = 1.5;
      else if (cat === 'axe' && e.armored) mult = 1.35; // Machados perfuram armadura de Golens!

      const effectiveDef = cat === 'axe' ? Math.floor(e.def * 0.5) : e.def;
      let dmg = Math.max(4, Math.floor(baseAtk * mult) - effectiveDef + Math.floor(Math.random() * 6));
      if (isCrit) dmg = Math.floor(dmg * 1.65);
      return { dmg, mult };
    }

    function performPlayerAttack() {
      if (!gameRunning || isWorldInputBlocked() || player.attackCooldown>0 || player.dodgeTimer>0) return false;
      const cat=player.getWeaponCategory(), cooldown=player.getAttackCooldownDuration();
      const kind=cat==='bow'?'bow':cat==='staff'?'cast':cat==='axe'||cat==='greatsword'?'heavy':'attack';
      const wind=Math.min(cooldown*.46,kind==='heavy'?.16:kind==='bow'?.15:.105);
      const baseAtk=player.getATK(), reach=player.getAttackRange();
      const isCrit=Math.random()*100<player.getCritChance();
      const plan=startCombatAction(player,kind,Math.min(cooldown,.44),wind,action=>{
        audio?.playWeaponSound(cat);
        if (cat==='bow' || cat==='staff' || cat==='special') {
          const damage=cat==='special'?Math.floor(baseAtk*.65):baseAtk;
          spawnProjectile(player.pos,action.facing,cat,damage,isCrit,action.id,action);
          if (cat!=='special') return;
        }
        const slashColor=cat==='dagger'?0x94a3b8:cat==='axe'?0xf97316:cat==='greatsword'?0xfacc15:cat==='special'?0x38bdf8:0xffe08a;
        spawnSlashVisual(player.pos,action.facing,slashColor,cat==='greatsword'?1.35:cat==='dagger'?.85:1.05);
        const fx=Math.sin(action.facing),fz=Math.cos(action.facing);
        const cone=kind==='heavy'?-.15:.1;
        let hit=false;
        for (const target of enemies) {
          if (!eligibleBattleTarget(target)) continue;
          const dx=target.pos.x-player.pos.x,dz=target.pos.z-player.pos.z,dist=Math.hypot(dx,dz);
          if (dist>reach || (dist>=1.6 && (dx*fx+dz*fz)/dist<=cone) ||
              !canCrossBattleSegment(player.pos.x,player.pos.z,target.pos.x,target.pos.z)) continue;
          action.hits.add(target);
          target.lastHitId=action.id;
          const {dmg,mult}=computeWeaponDamageAgainstEnemy(target,cat,baseAtk,isCrit);
          damageEnemy(target,dmg,isCrit?'#ffd166':mult>1.2?'#64dfdf':'#ffffff',isCrit?`${dmg}!`:mult>1.2?`${dmg}✦`:`${dmg}`);
          if (eligibleBattleTarget(target)) markPartyInitiator(target);
          recordTeamHit('bjorn',target);
          hit=true;
        }
        if (hit) audio?.playHit();
      });
      if (!plan) return false;
      player.attackCooldown=cooldown;
      return true;
    }

    function performSpinSkill() {
      if (!gameRunning || isWorldInputBlocked() || player.skillCooldown>0 || player.action || player.dodgeTimer>0) return false;
      if (player.sp<15) {showToast('SP insuficiente (15 SP necessários).');return false;}
      const cat=player.getWeaponCategory(), skill=battleSkills[cat]||battleSkills.sword;
      const power=Math.floor(player.getATK()*skill.power);
      const plan=startCombatAction(player,cat==='bow'?'bow':'special',.52,.22,action=>{
        audio?.playBattleCue(skill.art,false);
        spawnFloatingText(player.pos,skill.name,battleColors[skill.art][1]);
        emitBattleArt(skill.art,player.pos,action.facing,skill.radius);
        combatTimeline.cameraAccent=.40;
        if (skill.retreat) player.invulnTimer=Math.max(player.invulnTimer,skill.retreat);
        for (const target of enemies) {
          if (!eligibleBattleTarget(target) || Math.hypot(target.pos.x-player.pos.x,target.pos.z-player.pos.z)>skill.radius ||
              !canCrossBattleSegment(player.pos.x,player.pos.z,target.pos.x,target.pos.z)) continue;
          if (skill.stagger && !target.boss && target.state==='WINDUP') {
            target.state='RECOVER';
            target.cast.move=null;
            target.attackCooldown=skill.stagger;
          }
          const {dmg}=computeWeaponDamageAgainstEnemy(target,cat,power,false);
          damageEnemy(target,dmg,'#70a1ff',`${dmg}★`);
          if (eligibleBattleTarget(target)) markPartyInitiator(target);
          recordTeamHit('bjorn',target);
        }
      });
      if (!plan) return false;
      player.sp-=15;
      player.skillCooldown=1.6;
      updateHUD();
      return true;
    }

    function triggerDodge() {
      if (!gameRunning || isWorldInputBlocked() || player.dodgeTimer > 0) return;
      player.action=null;
      player.dodgeTimer = 0.28;
      player.invulnTimer = hasTalent('passo') ? 0.54 : 0.4;
      player.dodgeDir.set(Math.sin(player.facing), Math.cos(player.facing));
      player.sprite.setState('dodge',.28);
      emitBattleArt('wind',player.pos,player.facing,1.4);
      audio?.playBattleCue('wind',true);
      spawnFloatingText(player.pos, '💨 Esquiva', '#a8dadc');
    }

    function setBlocking(val) {
      player.blocking = val;
      const lbl = document.getElementById('hot-block-label');
      if (lbl) lbl.style.color = val ? '#ffd166' : '#aaa';
    }

    function damageEnemy(e, dmg, color, label) {
      if (e.state === 'DEAD' || !Number.isFinite(dmg) || dmg<=0) return;
      touchCombat();
      e.hp = Math.max(0, e.hp - dmg);
      if (e.state!=='WINDUP') e.sprite.setState('hurt', 0.22);
      spawnFloatingText(e.pos, label, color);
      registerCombatImpact(e,typeof label==='string'&&label.endsWith('!'));

      if (e.boss && !e.phase2 && e.hp > 0 && e.hp <= e.maxHp * 0.5) {
        e.phase2 = true;
        e.atk = Math.floor(e.atk * 1.25);
        e.speed *= 1.15;
        emitBattleArt(e.dragon?'fire':e.ghost?'shadow':'earth',e.pos,0,3.8,'ring');
        audio?.playBattleCue(e.dragon?'fire':e.ghost?'shadow':'earth',true);
        showToast(`Fase II · ${e.name} mudou de tática!`);
      }

      if (e.hp<=0) finishEnemyDefeat(e);
    }

    function finishEnemyDefeat(e) {
      if(!e||e.state==='DEAD') return false;
      e.hp=0;
      e.state = 'DEAD';
      e.cast.move=null;
      e.respawnTimer = e.boss ? 45 : 22;
      e.sprite.setState('dead');

      gainExp(e.exp);
      gainCompanionExp(Math.ceil(e.exp*.65));
      combatTimeline.defeats++;
      const bonusZeny = collectedRelics.has('relic_duck') ? Math.floor(e.zeny * 1.15) : e.zeny;
      player.zeny += bonusZeny;
      player.reputation = Math.min(100, player.reputation + 1);
      advanceQuestProgress(e.questKey, 1);
      if(e.questKey!=='kill_any') advanceQuestProgress('kill_any',1);

      if (e.nocturnalOnly) {
        unlockSecret('headless_knight', '🎃 Você derrotou O Cavaleiro Sem Cabeça nas brumas da madrugada!');
      }

      if (e.ghost && Math.random() < 0.4) addItemToInventory('spectral_essence', 1);
      else if (Math.random() < 0.35) addItemToInventory('hp_pot', 1);

      spawnFloatingText(e.pos, `+${e.exp} EXP · +${bonusZeny} Zeny`, '#e9ca84');
      showToast(`⚔️ ${e.name} derrotado! +${e.exp} EXP, +${bonusZeny} Zeny`);
      rememberExpeditionBoss(e);
      if(e.boss) emitBattleArt('sun',e.pos,0,4.8,'ring');
      checkAchievements();
      return true;
    }

    function restoreEnemySpawn(e) {
      e.state='IDLE';
      e.hp=e.maxHp;
      e.atk=e.baseAttack;
      e.speed=e.baseSpeed;
      e.phase2=false;
      e.moveCount=0;
      e.cast.move=null;
      e.attackCooldown=0;
      e.lastHitId=null;
      e.pos.set(e.spawn.x,e.spawn.z);
      e.sprite.visible=true;
      e.sprite.setState('idle');
    }

    function damagePlayer(rawDmg) {
      if (!Number.isFinite(rawDmg) || rawDmg<=0 || player.invulnTimer>0) return;
      touchCombat();
      let dmg = Math.max(1, Math.round(rawDmg*difficultyRule('damage')) - player.getDEF());
      if (teamGuard>0) dmg=Math.max(1,Math.floor(dmg*.72));
      if (player.blocking) {
        dmg = Math.max(1, Math.floor(dmg * (hasTalent('guarda') ? 0.24 : 0.32)));
        if (audio) audio.playBlock();
        emitBattleArt('ice',player.pos,player.facing,.9);
        spawnFloatingText(player.pos, `🛡️ -${dmg}`, '#70a1ff');
      } else {
        if (audio) audio.playHurt();
        player.sprite.setState('hurt', 0.24);
        if (player.action && !player.action.fired) player.action=null;
        registerCombatImpact(player);
        spawnFloatingText(player.pos, `-${dmg}`, '#ff4d4d');
      }
      player.hp = Math.max(0, player.hp - dmg);
      player.invulnTimer = 0.45;

      if (player.hp <= 0) {
        player.hp = player.getMaxHP();
        player.sp = player.getMaxSP();
        player.pos.set(0, 54);
        player.dodgeTimer=0;
        recoverCompanion();
        syncPlayerPosition();
        announceBattleOutcome('Recuo','Você foi socorrido no Vilarejo de Chronos.');
        showToast('💫 Você foi socorrido de volta ao Vilarejo de Chronos!');
      }
      updateHUD();
    }

