    const nearbyLabels=new Map();
    const occupiedLabels=[];
    const shownLabels=new Set();
    let lastInteractionText='';
    let lastInteractionRole='';

    function bindInteractionLayout() {
      if(!('ResizeObserver' in window)) return;
      const dock=document.getElementById('bottom-hud');
      const hud=document.getElementById('hud-layer');
      const observer=new ResizeObserver(([entry])=>{
        const height=entry.borderBoxSize?.[0]?.blockSize??dock.offsetHeight;
        if(height>0) hud.style.setProperty('--cast-dock-height',Math.ceil(height)+'px');
      });
      observer.observe(dock);
    }

    function characterLabel(character) {
      let label=nearbyLabels.get(character);
      if(label) return label;
      label=document.createElement('div');
      label.className='character-label';
      label.hidden=true;
      label.textContent=character.name;
      if(character.kind) label.dataset.kind='enemy';
      document.getElementById('character-labels').appendChild(label);
      nearbyLabels.set(character,label);
      return label;
    }

    function syncCharacterLabels() {
      const layer=document.getElementById('character-labels');
      if(isWorldInputBlocked()) {
        layer.hidden=true;
        return;
      }
      layer.hidden=false;
      occupiedLabels.length=0;
      shownLabels.clear();
      const nearby=[];
      const consider=(entry,radius)=>{
        if(!entry.sprite?.visible || entry.state==='DEAD') return;
        const dx=entry.pos.x-player.pos.x,dz=entry.pos.z-player.pos.z;
        const squared=dx*dx+dz*dz;
        if(squared>radius*radius || !painter.visible(entry.pos.x,entry.pos.z,0)) return;
        nearby.push({entry,squared});
      };
      const target=focusedInteraction?.kind==='npc'?focusedInteraction.obj:null;
      for(const npc of legacyResidents) consider(npc,6);
      for(const npc of collectResidents(player.pos.x,player.pos.z,6,6,labelResidentCandidates)) consider(npc,6);
      if(spectralAlly.active) consider(spectralAlly,6);
      for(const enemy of enemies) consider(enemy,4.6);
      nearby.sort((a,b)=>(Number(b.entry===target)-Number(a.entry===target))||a.squared-b.squared);
      for(const {entry} of nearby) {
        const label=characterLabel(entry);
        const point=painter.screenPosition(entry.pos,Math.round(entry.sprite.size*14)+5);
        const width=Math.min(172,entry.name.length*7+22),height=22;
        const half=width/2;
        const x=Math.max(half+5,Math.min(painter.screenWidth-half-5,Math.round(point.x)));
        let y=Math.round(point.y);
        if(y<height+6) continue;
        for(let attempt=0;attempt<nearby.length;attempt++) {
          const blocked=occupiedLabels.find(other=>Math.abs(x-other.x)<half+other.half+4 && Math.abs(y-other.y)<height+4);
          if(!blocked) break;
          y=blocked.y-height-4;
        }
        if(y<height+6) continue;
        occupiedLabels.push({x,y,half});
        label.style.translate=x+'px '+y+'px';
        label.classList.toggle('is-target',entry===target);
        label.hidden=false;
        shownLabels.add(entry);
      }
      for(const [entry,label] of nearbyLabels) {
        if(entry.raid && !enemies.includes(entry)) {
          label.remove();
          nearbyLabels.delete(entry);
        }else if(entry.genesis && !shownLabels.has(entry) && Math.abs(entry.pos.x-player.pos.x)+Math.abs(entry.pos.z-player.pos.z)>18) {
          label.remove();
          nearbyLabels.delete(entry);
        }else if(!shownLabels.has(entry) && !label.hidden) label.hidden=true;
      }
    }

    function setInteractionPrompt(prompt,label,role) {
      prompt.style.display=label?'flex':'none';
      if(label!==lastInteractionText) {
        document.getElementById('interact-label').textContent=label;
        lastInteractionText=label;
      }
      if(role!==lastInteractionRole) {
        const detail=document.getElementById('interact-role');
        detail.textContent=role;
        detail.hidden=!role;
        lastInteractionRole=role;
      }
    }

    function updateInteractionPrompt(target) {
      const prompt=document.getElementById('interact-prompt');
      if(!target) {
        setInteractionPrompt(prompt,'','');
        return;
      }
      const item=target.obj;
      let text='';
      switch(target.kind) {
        case 'echo': text='Investigar '+item.label; break;
        case 'rest': text='Descansar · '+item.label; break;
        case 'ferry': text='Embarcar · '+item.label; break;
        case 'expedition': text='Examinar '+item.name; break;
        case 'historical': text='Ler: '+item.name; break;
        case 'activity': text=item.label; break;
        case 'npc': text='Falar com '+item.name; break;
        case 'festival_egg': text='Coletar Ovo Dourado #'+(item.index+1); break;
        case 'door': text=(item.isOpen?'Fechar':'Abrir')+' porta · '+item.houseName; break;
        case 'chest': text='Abrir baú de tesouro'; break;
        case 'portal': text='Usar '+item.name; break;
        case 'crop': text=(item.growth>=0.85?'Colher ':'Regar ')+item.cropName; break;
        case 'animal': text=item.produce && item.readyTimer<=0?'Coletar '+item.produceName+' · '+item.species:'Acariciar '+item.species; break;
        case 'bell': text='Tocar Sino Antigo #'+(item.index+1); break;
        case 'statue': text='Ativar '+item.name; break;
        case 'watching_tree': text='Examinar Árvore que Observa'; break;
        case 'impossible_chest': text='Abrir Baú Impossível'; break;
        case 'moon_rune': text='Tocar '+item.name; break;
        case 'nocturnal_door': text='Atravessar Porta Noturna'; break;
        case 'secret_book': text='Ler Grimório das Mensagens Secretas'; break;
        case 'dev_portal': text='Entrar na Sala Secreta dos Programadores'; break;
        case 'mirage_city': text='Investigar Miragem de Chronos'; break;
        case 'invisible_island': text='Coletar Relíquia da Ilha Invisível'; break;
        case 'rare_flower': text='Coletar Flor Solar Rara'; break;
        case 'farmer_clue': text='Examinar Pista do Fazendeiro'; break;
        case 'river_inscription': text='Ler Inscrição Submersa do Rio'; break;
        case 'ally_altar': text='Altar das Memórias de Sir Aldebaran'; break;
      }
      setInteractionPrompt(prompt,text,target.kind==='npc'?item.role:'');
    }
