    const nearbyLabels=new Map();
    const occupiedLabels=[];
    const shownLabels=new Set();
    let lastInteractionText='';
    let lastInteractionRole='';

    function bindInteractionLayout() {
      bindHumanWardrobe();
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

    function bindHumanWardrobe() {
      if(document.getElementById('human-wardrobe'))return;
      const panel=document.createElement('dialog');
      panel.id='human-wardrobe';
      panel.setAttribute('aria-labelledby','wardrobe-title');
      panel.innerHTML=`<header><h2 id="wardrobe-title">Trajes do vale</h2><button type="button" class="ro-btn" aria-label="Fechar inspeção">✕</button></header>
        <div class="wardrobe-grid"><figure><canvas width="300" height="300" aria-label="Traje em detalhe"></canvas><figcaption></figcaption></figure>
        <section><label>Personagem<select name="actor"></select></label>
        <label>Direção<select name="direction"></select></label><label>Distância<select name="zoom"><option value="1">Corpo inteiro</option><option value="1.65">Detalhe do traje</option></select></label>
        <label>Movimento<select name="motion"><option value="idle">Em repouso</option><option value="stride">Caminhada</option></select></label>
        <label>Equipamento<select name="weapon"></select></label>
        <button type="button" class="ro-btn" name="animate" aria-pressed="false">Animar</button>
        <div class="wardrobe-emblem"><img width="120" height="105" alt="Instituto Federal do Piauí"><small>Emblema da capa</small></div></section></div>`;
      document.body.append(panel);
      const find=name=>panel.querySelector('[name="'+name+'"]');
      const actor=find('actor'),dir=find('direction'),zoom=find('zoom'),motion=find('motion'),weapon=find('weapon'),play=find('animate');
      const canvas=panel.querySelector('canvas'),cx=canvas.getContext('2d');
      const caption=panel.querySelector('figcaption'),brand=panel.querySelector('.wardrobe-emblem');
      const directions=['Sul','Oeste','Leste','Norte','Sudeste','Sudoeste','Nordeste','Noroeste'];
      for(const [value,label] of Object.entries({sword:'Espada',greatsword:'Espada longa',dagger:'Adagas',bow:'Arco',axe:'Machado',hammer:'Martelo',staff:'Cajado',club:'Clava'}))weapon.add(new Option(label,value));
      const options=(selector,choices)=>selector.replaceChildren(...choices.map(([label,value])=>new Option(label,value)));
      let active=null,timer=0,frame=0,epoch=0;
      const hero=()=>actor.value==='bjorn'||actor.value==='agnes';
      const name=()=>actor.selectedOptions[0]?.textContent||'';
      function stop(){
        clearInterval(timer);timer=0;
        play.setAttribute('aria-pressed','false');play.textContent='Animar';
      }
      function paint(){
        if(!panel.open || !active)return;
        const d=Number(dir.value),n=frame,scale=Number(zoom.value);
        const isHero=hero(),w=isHero?192:144,h=isHero?192:156;
        const box=isHero?null:humanDetailIndex[actor.value];
        const sx=isHero?n*192:box[1]+d*144,sy=isHero?(d*2+Number(motion.value==='stride'))*192:box[2];
        cx.clearRect(0,0,canvas.width,canvas.height);
        cx.save();
        const fit=280/h*scale;
        cx.translate(150-w*fit/2,scale===1?2:-(h*.37*fit-85));
        cx.scale(fit,fit);
        cx.imageSmoothingEnabled=true;
        cx.drawImage(active,sx,sy,w,h,0,0,w,h);
        if(isHero){
          const index=heroPoseLayout.modes.indexOf(motion.value);
          cx.scale(3,3);
          paintHeroEquipment(cx,weapon.value,motion.value,n,heroPoseLayout.grips[actor.value][index][d*8+n],d);
        }
        cx.restore();
        caption.textContent=name()+' · '+directions[d];
      }
      async function select(){
        const turn=++epoch;
        stop();frame=0;active=null;cx.clearRect(0,0,300,300);
        caption.textContent='Carregando traje…';
        const isHero=hero();
        options(dir,directions.slice(0,isHero?8:4).map((v,i)=>[v,i]));
        for(const control of [motion,weapon])control.closest('label').hidden=!isHero;
        play.hidden=!isHero;brand.hidden=!isHero;
        if(isHero){
          weapon.value=actor.value==='agnes'?'bow':'sword';
          if(gameRunning && actor.value===player.outfit)weapon.value=player.getWeaponCategory();
        }
        const image=await loadHumanDetail(isHero?actor.value:humanDetailIndex[actor.value]?.[0]);
        if(turn!==epoch)return;
        active=image;
        if(!active){caption.textContent='Ilustração indisponível.';return;}
        paint();
      }
      function open(id){
        const list=[['Björn','bjorn'],['Agnes','agnes'],...npcs.filter(n=>humanDetailIndex[n.id]).map(n=>[n.name,n.id]).sort((a,b)=>a[0].localeCompare(b[0],'pt-BR'))];
        options(actor,list);actor.value=list.some(v=>v[1]===id)?id:'bjorn';
        brand.querySelector('img').src=humanDetailSources.ifpi;
        clearPlayerInput();
        panel.showModal();void select();
      }
      const entry=(target,label,id)=>{
        if(!target)return;
        const button=document.createElement('button');
        button.type='button';button.className='ro-btn wardrobe-entry';button.textContent=label;
        button.onclick=()=>open(id());target.append(button);
      };
      entry(document.querySelector('.title-actions'),'Inspecionar trajes',()=>document.querySelector('.outfit-card.selected')?.dataset.outfit);
      entry(document.querySelector('#inventory-modal .chronos-controls'),'Inspecionar traje',()=>player.outfit);
      entry(document.querySelector('#dialogue-box #dialogue-close')?.parentElement,'Ver traje',()=>currentDialogueNPC?.id);
      actor.onchange=select;
      for(const control of [dir,zoom,motion,weapon])control.onchange=()=>{frame=0;paint();};
      play.onclick=()=>{
        if(timer){stop();return;}
        play.setAttribute('aria-pressed','true');play.textContent='Pausar';
        timer=setInterval(()=>{frame=(frame+1)%8;paint();},motion.value==='stride'?115:225);
      };
      panel.querySelector('header button').onclick=()=>panel.close();
      panel.onclose=()=>{++epoch;stop();active=null;};
      panel.addEventListener('keydown',e=>{
        e.stopPropagation();
        if(e.key==='Escape'){e.preventDefault();panel.close();}
      });
      panel.addEventListener('keyup',e=>e.stopPropagation());
    }
