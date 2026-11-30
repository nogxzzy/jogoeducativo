    const combatTimeline = {
      nextId:1, active:0, encounter:0, engaged:false, focus:null,
      visualPause:0, cameraAccent:0, defeats:0, partyInitiator:null
    };

    function startCombatAction(actor, kind, duration, marker, resolve) {
      if (!actor.sprite || actor.action || !Number.isFinite(duration) || duration<=0) return false;
      const action={
        id:++combatTimeline.nextId,kind,elapsed:0,visualTime:0,duration,marker,resolve,
        facing:actor.facing,fired:false,epoch:combatTimeline.encounter,hits:new Set()
      };
      actor.action=action;
      touchCombat();
      return action;
    }

    function touchCombat() {
      combatTimeline.active=2.75;
      combatTimeline.engaged=true;
    }

    function markPartyInitiator(enemy) {
      if (duoEnabled) combatTimeline.partyInitiator=enemy;
    }

    function isPartyEncounterStarted() {
      const target=combatTimeline.partyInitiator;
      return Boolean(target&&combatTimeline.engaged&&eligibleBattleTarget(target)&&
        (target.pos.x-player.pos.x)**2+(target.pos.z-player.pos.z)**2<=13**2);
    }

    function stepCombatAction(actor,dt) {
      const action=actor.action;
      if (!action) return;
      action.elapsed=Math.min(action.duration,action.elapsed+dt);
      if (!combatTimeline.visualPause) action.visualTime=action.elapsed;
      if (!action.fired && action.elapsed>=action.marker) {
        action.visualTime=action.marker;
        action.fired=true;
        if (action.epoch===combatTimeline.encounter) action.resolve(action);
      }
      if (actor.action===action && action.elapsed>=action.duration) actor.action=null;
    }

    function resetCombatActions() {
      combatTimeline.encounter++;
      combatTimeline.active=0;
      combatTimeline.engaged=false;
      combatTimeline.focus=null;
      combatTimeline.partyInitiator=null;
      combatTimeline.defeats=0;
      combatTimeline.visualPause=combatTimeline.cameraAccent=0;
      player.action=null;
      player.victoryPose=0;
      partyCompanion.action=null;
      partyCompanion.victoryPose=0;
      currentBattleOutcome=null;
    }

    function registerCombatImpact(target,critical=false) {
      if (!painter || !painter.visible(target.pos.x,target.pos.z,24)) return;
      if (uiSettings.hitStop && !reducedMotion)
        combatTimeline.visualPause=Math.max(combatTimeline.visualPause,critical?.063:.032);
      if (uiSettings.camera && !reducedMotion && (critical || target.boss))
        cameraPulse=Math.max(cameraPulse,critical?1.45:.85);
      emitFeedback(critical?'critical':'impact',target.pos);
    }

    function stepCombatPresentation(dt,enemy) {
      combatTimeline.visualPause=Math.max(0,combatTimeline.visualPause-dt);
      combatTimeline.cameraAccent=Math.max(0,combatTimeline.cameraAccent-dt);
      combatTimeline.focus=enemy;
      combatTimeline.active=Math.max(0,combatTimeline.active-dt);
      if (enemy && (enemy.state==='ALERT'||enemy.state==='WINDUP'||enemy.state==='RECOVER')) {
        combatTimeline.active=Math.max(combatTimeline.active,.7);
        combatTimeline.engaged=true;
      }
      if (combatTimeline.engaged && !combatTimeline.active) {
        combatTimeline.engaged=false;
        combatTimeline.partyInitiator=null;
        if (combatTimeline.defeats>0) {
          player.victoryPose=.85;
          if (duoEnabled && partyCompanion.hp>0) partyCompanion.victoryPose=.85;
          announceBattleOutcome('Vitória','A área está segura.');
          audio?.playVictory();
        }
        combatTimeline.defeats=0;
      }
      player.victoryPose=Math.max(0,(player.victoryPose||0)-dt);
      partyCompanion.victoryPose=Math.max(0,(partyCompanion.victoryPose||0)-dt);
    }
