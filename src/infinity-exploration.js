    const infinityRestPlaces=[
      {id:'sunset',label:'Banco do Rio',x:17.9,z:28.7},
      {id:'orchard',label:'Pomar da Ponte Oeste',x:-73.6,z:41.3},
      {id:'hill',label:'Mirante do Vale',x:-19.7,z:54.1}
    ];
    const infinityFerryPlaces=[
      {id:'south',label:'Travessia para a margem norte',x:44,z:27.5},
      {id:'north',label:'Travessia para o cais',x:44,z:11.9}
    ];
    let infinityRest=null, photoView=null;
    const photoAlbum=[];
    let photoSequence=0;

    function photoStore() {
      return new Promise((resolve,reject)=>{
        if (!window.indexedDB) {reject(Error('Galeria local indisponível'));return;}
        const request=indexedDB.open('chronos.photographs',1);
        request.onupgradeneeded=()=>request.result.createObjectStore('album');
        request.onsuccess=()=>resolve(request.result);
        request.onerror=()=>reject(request.error);
      });
    }

    async function restorePhotoAlbum() {
      try {
        const db=await photoStore();
        const tx=db.transaction('album');
        tx.oncomplete=()=>db.close();
        const req=tx.objectStore('album').get('pictures');
        req.onsuccess=()=>{
          if (photoAlbum.length||!Array.isArray(req.result)) return;
          photoAlbum.push(...req.result.slice(-12).filter(photo=>typeof photo?.data==='string'&&
            photo.data.startsWith('data:image/png;base64,')&&photo.data.length<=2000000&&
            /^chronos-[0-9-]+\.png$/.test(photo.name)));
          if(document.getElementById('photo-modal').style.display==='flex') renderInfinityGallery();
        };
      } catch(error) {SafeGuard.log('WARN','Galeria de fotografias indisponível',error);}
    }

    async function savePhotoAlbum() {
      const db=await photoStore();
      return new Promise((resolve,reject)=>{
        const tx=db.transaction('album','readwrite');
        tx.oncomplete=()=>{db.close();resolve();};
        tx.onabort=()=>{db.close();reject(tx.error);};
        tx.objectStore('album').put(photoAlbum.slice(),'pictures');
      });
    }

    function nearInfinitySite(site,radius=3.2) {
      return Math.hypot(player.pos.x-site.x,player.pos.z-site.z)<=radius;
    }

    function useInfinityFerry(site) {
      if (!infinityFerryPlaces.includes(site)||!nearInfinitySite(site)||isWorldInputBlocked()) return false;
      const to=infinityFerryPlaces.find(point=>point!==site);
      const arrival=nearestWayfinderLand(to);
      if (!arrival) {showToast('A outra margem está inacessível.');return false;}
      player.pos.set(arrival.x,arrival.z);
      if (spectralAlly.active) spectralAlly.pos.set(arrival.x,arrival.z+.9);
      syncPlayerPosition();
      audio?.playSplash();
      showToast(to.id==='north'?'Travessia concluída · Margem norte.':'Travessia concluída · Cais.');
      return true;
    }

    function openInfinityRest(site) {
      if (!infinityRestPlaces.includes(site)||!nearInfinitySite(site)||combatTimeline.engaged) {
        showToast('Descanse fora de combate, junto ao ponto de descanso.');
        return;
      }
      toggleModal('rest-modal');
      infinityRest=site;
      document.getElementById('rest-title').textContent=site.label;
      document.getElementById('rest-result').textContent='';
    }

    function restAtInfinitySite() {
      if (!infinityRest||!nearInfinitySite(infinityRest)||combatTimeline.engaged) return false;
      player.hp=player.getMaxHP();
      player.sp=player.getMaxSP();
      recoverCompanion();
      if (duoEnabled && echoLedger.trusted)
        document.getElementById('rest-result').textContent='Agnes revê as pistas encontradas. Björn guarda o caminho para a próxima visita.';
      else document.getElementById('rest-result').textContent='Vida e energia restauradas.';
      updateHUD();
      audio?.playPotion();
      return true;
    }

    function drawInfinityRestPlaces(painter,add,time) {
      for (const site of infinityRestPlaces) add(site.x,site.z,(x,y)=>{
        const ctx=painter.ctx;
        pixelEllipse(ctx,'#2c463e72',x,y,13,4);
        pixelRect(ctx,'#53443a',x-12,y-7,26,5);
        pixelRect(ctx,'#b68b58',x-11,y-10,24,4);
        pixelRect(ctx,'#e5b977',x-10,y-10,22,1);
        pixelRect(ctx,'#71553c',x-8,y-5,3,7);
        pixelRect(ctx,'#71553c',x+7,y-5,3,7);
        if (site.id!=='hill') return;
        const flicker=reducedMotion||!uiSettings.environment?0:Math.floor(time*5)%3;
        pixelEllipse(ctx,'#b974395e',x+18,y,8,3);
        pixelRect(ctx,'#c26943',x+15,y-6-flicker,6,7+flicker);
        pixelRect(ctx,'#f4be65',x+17,y-8+flicker,3,8-flicker);
      },30);
      for (const site of infinityFerryPlaces) add(site.x,site.z,(x,y)=>{
        const ctx=painter.ctx;
        pixelEllipse(ctx,'#263d4b70',x,y+4,13,5);
        pixelPolygon(ctx,'#513b35',[[x-14,y-6],[x+11,y-6],[x+15,y-2],[x+7,y+3],[x-8,y+3]]);
        pixelRect(ctx,'#ab8258',x-8,y-6,18,2);
        pixelLine(ctx,'#e0b57e',x-7,y+2,x+10,y-8,2);
      },32);
    }

    function renderInfinityMuseum() {
      const root=document.getElementById('museum-body');
      root.replaceChildren();
      const count=Object.keys(echoLedger.solved).length;
      const summary=document.createElement('p');
      summary.className='infinity-lead';
      summary.textContent=count?count+' fragmentos documentados. Selecione um dossiê para retomar a investigação.':'As vitrines aguardam as primeiras descobertas do vale.';
      root.append(summary);
      if (!count) {root.append(journalButton('Procurar a primeira memória',()=>toggleModal('echo-modal')));return;}
      const list=document.createElement('div');
      list.className='museum-grid';
      for (const entry of echoCases) {
        const choice=echoLedger.solved[entry.id];
        if (!choice) continue;
        const card=document.createElement('article');
        card.className='museum-card';
        const icon=document.createElement('span');icon.className='museum-fragment';icon.textContent='◆';icon.setAttribute('aria-hidden','true');
        const title=document.createElement('h3');title.textContent=entry.title;
        const note=document.createElement('p');note.textContent=choice==='public'?'Fac-símile no museu · Cópia pública no local':'Fragmento original no acervo';
        card.append(icon,title,note,journalButton('Abrir dossiê',()=>{selectedEcho=entry.id;toggleModal('echo-modal');}));
        list.append(card);
      }
      root.append(list);
    }

    function renderInfinityLetters() {
      const root=document.getElementById('letters-body');
      root.replaceChildren();
      const cases=echoCases.filter(entry=>Boolean(echoLedger.solved[entry.id]));
      if (!cases.length) {root.textContent='As cartas chegam à medida que você recupera os fragmentos.';return;}
      for (const entry of cases) {
        const letter=document.createElement('details');
        letter.className='chronos-options';
        const title=document.createElement('summary');
        title.textContent=(echoLedger.seenLetters.includes(entry.id)?'Lida · ':'Nova · ')+entry.title;
        const message=document.createElement('p');
        message.textContent='Leonor · '+entry.scenes[2]+' Encaminhei o registro à coleção do vale.';
        letter.append(title,message);
        letter.addEventListener('toggle',()=>{
          if (!letter.open||echoLedger.seenLetters.includes(entry.id)) return;
          echoLedger.seenLetters.push(entry.id);
          title.textContent='Lida · '+entry.title;
          saveGameProgress(true);
        });
        root.append(letter);
      }
    }

    function enterPhotoMode() {
      if (!gameRunning || combatTimeline.engaged) {showToast('A fotografia está disponível fora de combate.');return false;}
      closeDialogue();
      closeAllModals();
      photoView={focus:cameraFocus.clone(),original:viewHeight};
      document.getElementById('photo-feedback').textContent='';
      document.body.classList.add('infinity-photo');
      document.getElementById('photo-toolbar').hidden=false;
      clearPlayerInput();
      document.getElementById('photo-shot').focus();
      return true;
    }

    function leavePhotoMode() {
      if (!photoView) return;
      const original=photoView.original;
      photoView=null;
      document.body.classList.remove('infinity-photo');
      document.getElementById('photo-toolbar').hidden=true;
      setViewHeight(original);
      updateCamera(0,true);
    }

    function adjustPhoto(dx,dz,zoom=0) {
      if (!photoView) return;
      const limit=worldLimit-5;
      photoView.focus.x=Math.max(-limit,Math.min(limit,photoView.focus.x+dx));
      photoView.focus.z=Math.max(-limit,Math.min(limit,photoView.focus.z+dz));
      if (zoom) setViewHeight(viewHeight+zoom);
    }

    function captureInfinityPhoto() {
      if (!photoView) return;
      const data=painter.canvas.toDataURL('image/png');
      const name='chronos-'+worldDay+'-'+Date.now()+'-'+(++photoSequence)+'.png';
      photoAlbum.push({data,name});
      if (photoAlbum.length>12) photoAlbum.shift();
      const notice=document.getElementById('photo-feedback');
      notice.textContent='Fotografia adicionada à galeria.';
      savePhotoAlbum().catch(error=>{
        SafeGuard.log('WARN','Não foi possível guardar a galeria neste navegador',error);
        if (photoView) notice.textContent='Fotografia disponível nesta sessão. Use Baixar na galeria para guardá-la.';
      });
    }

    function renderInfinityGallery() {
      const root=document.getElementById('photo-body');
      root.replaceChildren();
      const note=document.createElement('p');
      note.textContent=photoAlbum.length?'Baixe uma cópia para conservar a fotografia em outro navegador ou aparelho.':'Fotografe o vale para preencher sua galeria.';
      root.append(note,journalButton('Abrir modo fotografia',enterPhotoMode,true));
      for (const {data,name} of photoAlbum.slice().reverse()) {
        const row=document.createElement('figure');
        const image=new Image();
        image.src=data;image.alt='Fotografia de Chronos';image.loading='lazy';
        const link=document.createElement('a');
        link.className='ro-btn';link.href=data;link.download=name;link.textContent='Baixar '+name;
        row.append(image,link);
        root.append(row);
      }
    }
