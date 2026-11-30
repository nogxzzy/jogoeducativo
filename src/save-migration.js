    const retiredDestinationNames = new Set([
      'Lumifox', 'Viridante', 'Strígia', 'Glacior', 'Nivara', 'Prismélis',
      'Maréon', 'Velária', 'Terragorn', 'Aetherion', 'Aquaryn', 'Florális'
    ]);

    function normalizeLegacySave(raw) {
      if (!raw || typeof raw !== 'object') return raw;

      // Old inventories may contain a retired item that is absent from the current catalog.
      const withoutRetiredItem = stacks => Array.isArray(stacks)
        ? stacks.filter(stack => stack?.id !== 'orbe_chronos')
        : stacks;
      const save = {
        ...raw,
        inventory: withoutRetiredItem(raw.inventory),
        rewardInbox: withoutRetiredItem(raw.rewardInbox)
      };
      if (raw.chronicle && Object.hasOwn(raw.chronicle, 'orbe')) {
        save.chronicle = { ...raw.chronicle };
        delete save.chronicle.orbe;
      }
      if (raw.live && Object.hasOwn(raw.live, 'orbeDefeats')) {
        save.live = { ...raw.live };
        delete save.live.orbeDefeats;
      }
      if (retiredDestinationNames.has(raw.waypoint?.name)) save.waypoint = null;
      return save;
    }

    function restoreCareer(raw) {
      const blank=freshChronicle();
      if (!raw || typeof raw!=='object') { chronicle=blank; return; }
      const known=(values, test, limit=200)=>Array.isArray(values) ? [...new Set(values.filter(test))].slice(0,limit) : [];
      const capped=(value,min,max)=>Math.floor(SafeGuard.clampNum(value,min,max,min));
      blank.talents=known(raw.talents,id=>skillIds.has(id),skillIds.size);
      for (const branch of disciplines) {
        const [first,second]=branch.talents;
        if (blank.talents.includes(second[0]) && (!blank.talents.includes(first[0]) || player.level<4)) blank.talents=blank.talents.filter(id=>id!==second[0]);
      }
      blank.talents=blank.talents.slice(0,2+Math.floor((player.level-1)/2));
      for (const id of Object.keys(professionNames)) blank.professions[id]=capped(raw.professions?.[id],0,999);
      for (const region of REGIONS_DB) {
        if (Number.isFinite(raw.regional?.[region.id])) blank.regional[region.id]=capped(raw.regional[region.id],-20,50);
      }
      for (const npc of npcs) {
        if (raw.favor?.[npc.id]) blank.favor[npc.id]={
          trust:capped(raw.favor[npc.id].trust,-20,30),respect:capped(raw.favor[npc.id].respect,0,30)
        };
      }
      blank.social=cleanSocialMemory(raw.social);
      blank.records=known(raw.records,id=>typeof id==='string' && /^[a-z-]{1,30}$/.test(id),40);
      blank.landmarks=known(raw.landmarks,id=>typeof id==='string' && /^[a-z-]{1,36}$/.test(id),40);
      blank.tracked=questIds.has(raw.tracked) || ['water','fair','charter','expedition'].includes(raw.tracked) ? raw.tracked : null;
      blank.hidden=known(raw.hidden,id=>questIds.has(id));
      const notes=Array.isArray(raw.notes)?raw.notes:[];
      blank.notes=notes.filter(e=>typeof e?.title==='string' && typeof e.note==='string').slice(0,50)
        .map(e=>({title:e.title.slice(0,90),note:e.note.slice(0,300),day:capped(e.day,1,999999)}));
      blank.favorites=known(raw.favorites,id=>Object.hasOwn(ITEMS_DB,id));
      blank.shortcuts=Array.from({length:4},(_,i)=>ITEMS_DB[raw.shortcuts?.[i]]?.type==='consumable'?raw.shortcuts[i]:null);
      blank.trade={day:capped(raw.trade?.day,0,999999), items:{}};
      for (const id of Object.keys(ITEMS_DB)) if (Number.isFinite(raw.trade?.items?.[id])) blank.trade.items[id]=capped(raw.trade.items[id],-5,5);
      if (raw.garden && Number.isFinite(raw.garden.growth)) blank.garden={growth:Math.max(0,Math.min(1,raw.garden.growth)),watered:raw.garden.watered===true};
      for (const site of activitySites.filter(site=>site.kind==='mine')) if (Number.isFinite(raw.veins?.[site.id])) blank.veins[site.id]=capped(raw.veins[site.id],0,999999);
      blank.decor=raw.decor==='woven'?'woven':'simple';
      for (const id of ['water','fair','charter']) {
        const phase=raw[id]?.phase;
        const route=raw[id]?.route;
        if (['untouched','unheard','open','ready','done'].includes(phase)) blank[id].phase=phase;
        if (typeof route==='string' && /^[a-z-]{1,30}$/.test(route)) blank[id].route=route;
      }
      blank.water.testimony=known(raw.water?.testimony,id=>['miller','porter','keeper'].includes(id),3);
      blank.villageEventDay=capped(raw.villageEventDay,0,999999);
      const expedition=raw.expedition;
      if (expedition && typeof expedition==='object') {
        const stones=known(expedition.stones,id=>expeditionStones.some(stone=>stone.id===id),3);
        const route=expedition.route==='guardiao'||expedition.route==='arquivo'?expedition.route:null;
        const done=expedition.phase==='done' && stones.length===3 && route;
        blank.expedition={phase:done?'done':stones.length===3?'ready':expedition.phase==='guide'&&!stones.length?'guide':'explore',
          stones,route:done?route:null,defeated:expedition.defeated===true};
      }
      chronicle=blank;
    }
