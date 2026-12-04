    const landmarks = [
      {id:'archive',name:'Biblioteca dos Cronistas',x:-10,z:32,reach:6,hint:'Ao norte da praça, antes da ponte central.',theme:'archive'},
      {id:'priory',name:'Mosteiro de Santa Brisa',x:-22,z:58,reach:7,hint:'Siga o caminho oeste e vire ao sul junto às árvores.',theme:'priory'},
      {id:'port',name:'Porto das Memórias',x:26,z:29,reach:6,hint:'Na margem sul do rio, a leste da ponte central.',theme:'port'},
      {id:'fairground',name:'Mercado do Vale',x:-9,z:49,reach:5,hint:'Na borda oeste da praça de Chronos.',theme:'market'},
      {id:'keep',name:'Castelo do Marco Leste',x:64,z:29,reach:7,hint:'Ao norte do quartel do Reino dos Cavaleiros.',theme:'knights_kingdom'},
      {id:'hamlet',name:'Aldeia da Ponte Oeste',x:-74,z:36,reach:7,hint:'Siga a estrada das fazendas para o oeste.',theme:'farmers'},
      {id:'grove',name:'Bosque Ancestral',x:-18,z:-30,reach:7,hint:'Além da ponte central, siga pelo lado oeste da estrada dos goblins.',theme:'goblin_forest'}
    ];

    const chapterBuildings = [
      {id:'h_archive',name:'Biblioteca dos Cronistas',x:-10,z:31,w:6,d:4.2,prop:'books'},
      {id:'h_priory',name:'Mosteiro de Santa Brisa',x:-22,z:58,w:7,d:5.2,prop:'chapel'},
      {id:'h_quay',name:'Armazém do Cais',x:27,z:33,w:5.2,d:3.6,prop:'warehouse'},
      {id:'h_keep',name:'Castelo do Marco Leste',x:64,z:29,w:8,d:4.4,prop:'keep'},
      {id:'h_hamlet',name:'Casa do Moinho Oeste',x:-73.5,z:36,w:6,d:4.2,prop:'mill'},
      {id:'h_player',name:'Residência do aventureiro',x:-8,z:66.5,w:4.9,d:4.2,prop:'home'}
    ];

    const valeHousePlans=[
      {id:'h_vale_weaver',name:'Casa dos Teares',x:7,z:31,w:4.02,d:3.20,prop:'crates',studio:'weaver'},
      {id:'h_vale_binder',name:'Oficina de Encadernação',x:-19.5,z:34.5,w:4.12,d:3.27,prop:'books',studio:'workshop'},
      {id:'h_vale_dyer',name:'Tinturaria da Ribeira',x:21,z:42,w:4.36,d:3.30,prop:'crates',studio:'dyer'},
      {id:'h_vale_cooper',name:'Oficina dos Toneleiros',x:7,z:60,w:4.16,d:3.24,prop:'warehouse',studio:'cooper'},
      {id:'h_vale_beekeeper',name:'Casa dos Apiários',x:-14,z:64,w:4.10,d:3.16,prop:'home',studio:'apiarist'},
      {id:'h_vale_granary',name:'Celeiro da Estrada Oeste',x:-35.5,z:55,w:4.45,d:3.42,prop:'hay',studio:'granary'},
      {id:'h_vale_hostel',name:'Hospedaria da Ponte Oeste',x:-75,z:46,w:4.42,d:3.38,prop:'home',studio:'hostel'},
      {id:'h_vale_ferrier',name:'Ferraria das Cavalariças',x:49,z:37,w:4.29,d:3.28,prop:'anvil',studio:'ferrier'}
    ];

    const studioHousePlans=[
      {id:'h_studio_glazier',name:'Ateliê dos Vidreiros',x:-23,z:42,w:4.65,d:3.5,prop:'crates',studio:'market'},
      {id:'h_studio_gardener',name:'Casa da Jardineira',x:-27,z:52,w:4.05,d:3.35,prop:'home',studio:'cottage'},
      {id:'h_studio_carver',name:'Oficina do Entalhador',x:13,z:71,w:4.75,d:3.5,prop:'home',studio:'workshop'},
      {id:'h_studio_guard',name:'Pouso da Guarda',x:73,z:39,w:4.75,d:3.5,prop:'armory',studio:'stone'},
      {id:'h_studio_trail',name:'Abrigo do Bosque',x:-27,z:-42,w:4.40,d:3.2,prop:'home',studio:'lodge'},
      // Door flags in existing saves use array indices. Keep new lots after the original doors.
      ...valeHousePlans
    ];

    function buildChapterDistricts(world) {
      world.houses=[...world.houses];
      for (const plan of [...chapterBuildings,...studioHousePlans]) {
        const {x,z,w,d}=plan;
        const house={...plan,minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2};
        const add=(cx,cz,radius)=>{const shape={x:cx,z:cz,radius,active:true};world.colliders.push(shape);return shape;};
        for (let p=-w/2; p<=w/2+0.01; p+=0.55) {
          add(x+p,house.minZ,0.35);
          if (Math.abs(p)>1.08) add(x+p,house.maxZ,0.35);
        }
        for (let p=-d/2; p<=d/2+0.01; p+=0.55) {
          add(house.minX,z+p,0.35);
          add(house.maxX,z+p,0.35);
        }
        world.houses.push(house);
        world.doors.push({id:`door_${plan.id}`,houseName:plan.name,x,z:house.maxZ,isOpen:false,collider:add(x,house.maxZ,0.70)});
      }
    }

    function studioLotArrival(world,x,z) {
      const margin=.9;
      const house=world.houses.find(site=>site.studio&&x>=site.minX-margin&&x<=site.maxX+margin
        &&z>=site.minZ-margin&&z<=site.maxZ+margin);
      if(!house) return null;
      const candidates=[{x:house.x,z:house.maxZ+1.35}];
      for(const px of [house.minX-1.1,house.maxX+1.1]) candidates.push({x:px,z});
      candidates.push({x,z:house.minZ-1.1});
      candidates.sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z));
      return candidates.find(p=>!world.isPointBlocked(p.x,p.z,.42)&&!world.isWaterAt(p.x,p.z))||null;
    }

    function updateLandmarks() {
      const place=landmarks.find(p=>Math.hypot(player.pos.x-p.x,player.pos.z-p.z)<p.reach);
      const marker=document.getElementById('landmark-hud');
      const label=place?.name || '';
      if (marker.textContent!==label) marker.textContent=label;
      if (place && !chronicle.landmarks.includes(place.id)) {
        chronicle.landmarks.push(place.id);
        recordChronicle(place.name,place.hint);
        addStanding(currentRegionId,1);
        emitFeedback('reward');
        audio?.playDiscovery();
        showToast(`Local descoberto: ${place.name}.`);
      }
      if (place?.id==='fairground' && chronicle.fair.phase==='done' && chronicle.villageEventDay!==worldDay) {
        chronicle.villageEventDay=worldDay;
        const msg=chronicle.fair.route==='open'
          ? 'As bancas itinerantes chegaram ao Mercado do Vale.'
          : 'Os artesãos trouxeram suas bancas cooperadas ao mercado.';
        recordChronicle('Dia de feira',msg);
        showToast(msg);
      }
      const theme=place?.theme;
      if (audio) audio.region=festivalState.phase==='active' && currentRegionId==='village' ? 'festival' : (theme || currentRegionId);
    }

    function paintLandmarks(painter, add, props, time) {
      const ctx=painter.ctx;
      for (const entry of historicalSites) {
        props('book',entry.x,entry.z);
        if (!chronicle.records.includes(entry.record)) {
          add(entry.x,entry.z,(x,y)=>{
            const n = uiSettings.particles ? Math.round(Math.sin(time*3.7)) : 0;
            pixelRect(ctx,'#684f42',x-2,y-30+n,5,6);
            pixelRect(ctx,'#f4da91',x-1,y-29+n,3,4);
          });
        }
      }
      for (const [x,z,color] of [[-13,47,'#bc7d57'],[-11,51,'#6b9b80'],[-8,53.5,'#a16f79'],[23,30,'#637f96']]) {
        props('stall',x,z,{color});
      }
      if (chronicle.fair.phase==='done') {
        props('stall',-13.3,52.4,{color:chronicle.fair.route==='open'?'#6f9f9b':'#bb8f5c'});
      }
      const canal=chronicle.water.phase==='done';
      for (let i=0;i<9;i++) {
        const x=14.5+i*1.02, z=33.7+Math.sin(i*0.4)*1.03;
        add(x,z,(cx,cy)=>{
          pixelRect(ctx,'#746956',cx-8,cy-3,17,7);
          if (canal) pixelRect(ctx,'#6a9a98',cx-7,cy-2,15,5);
          else pixelRect(ctx,'#ae9d78',cx-7,cy-2,15,4);
        });
      }
      if (chronicle.charter.phase==='done') for (const x of [60,68]) props('lantern',x,35);
    }

    const chapterNPCs = [
      {
        id:'miller',name:'Mila do Moinho',role:'Moleira',family:'Aldeia da Ponte Oeste',type:'npc_miller',
        x:17,z:34.8,hx:18.5,hz:36,start:6,end:18,
        lines:['A roda girava com a mesma água que regava o campo. Quando o desvio secou, alguém precisou escolher quem esperaria.','Os sulcos partidos aparecem depois da chuva. Cal e pedra podem segurar a margem.']
      },{
        id:'porter',name:'Nuno das Barcas',role:'Barqueiro',family:'Porto das Memórias',type:'npc_porter',
        x:26.2,z:29.8,hx:29.2,hz:36,start:5,end:17,
        lines:['O porto precisa de nível de água para receber sacos e barris. Mas barco cheio também vale pouco se o celeiro estiver vazio.','Minha assinatura está no primeiro manifesto. Compare a marca da enchente com o nível de hoje.']
      },{
        id:'keeper',name:'Irmã Inês',role:'Encarregada do hospício',family:'Mosteiro de Santa Brisa',type:'npc_family_wife',
        x:-21.0,z:62.6,hx:-24,hz:62,start:6,end:20,
        lines:['Hospedamos viajantes e copiamos registros. Copiar também é decidir o que os outros poderão conhecer.','Recebi duas versões do acordo da água. Uma tinha a obrigação do moinho; a outra, a do porto.']
      },{
        id:'scribe',name:'Leonor dos Registros',role:'Escrivã',family:'Biblioteca dos Cronistas',type:'npc_scribe',
        x:-9.0,z:34.3,hx:-11.0,hz:34.7,start:8,end:19,
        lines:['Procure a tábua dentro da biblioteca. Inscrições do rio ajudam a interpretar a rota do canal.','Uma cópia pode confirmar uma obrigação sem tornar justa a regra antiga.']
      },{
        id:'guild',name:'Madalena do Tear',role:'Mestra tecelã',family:'Mercado do Vale',type:'npc_weaver',
        x:-10.3,z:46.0,hx:-12.0,hz:46.2,start:8,end:18,
        lines:['A feira chama gente de fora, mas as bancas e pesos custam. Uma regra justa devia dizer quem paga e quem pode vender.','Minha oficina pode ceder tecido para as coberturas se o pacto garantir trabalho aos aprendizes.']
      },{
        id:'steward',name:'Ada do Marco',role:'Administradora do castelo',family:'Castelo do Marco Leste',type:'npc_knight_royal',
        x:65,z:32.5,hx:66,hz:33.7,start:9,end:18,
        lines:['O portão protege a estrada em tempos difíceis. Em tempos calmos, é a estrada que sustenta o castelo.','Os moradores querem uma travessia segura. Precisamos decidir de onde vem a manutenção.']
      },{
        id:'woodsman',name:'Ivo das Veredas',role:'Guia do bosque',family:'Aldeia da Ponte Oeste',type:'npc_adventurer',
        x:-19.7,z:-33,hx:-20.5,hz:-35.8,start:7,end:18,
        lines:['Cada árvore marcada tem um uso combinado com a aldeia. Nem toda madeira daqui pertence a quem chega primeiro.','As marcas ao pé da pedra contam a história de quem usava esta mata.']
      }
    ];

    const porterLedgerStop=new WorldPoint(28.65,30.37);
    const millerGateStop=new WorldPoint(20.6,32.8);
    function chapterWorkStop(npc,hour) {
      const route=chronicle.water.route;
      if(npc.id==='porter' && chronicle.water.phase==='done' && hour>=13 && (route==='record'||route==='mediate')){
        return {destination:porterLedgerStop,label:route==='record'?'Conferindo a margem da carta':'Registrando a carga da manhã'};
      }
      if(npc.id==='miller' && chronicle.water.phase==='done' && route==='repair' && hour>=13){
        return {destination:millerGateStop,label:'Inspecionando a comporta'};
      }
      return null;
    }

    function chapterNpcDefinitions() {
      return chapterNPCs.map(row=>({
        ...row,work:new WorldPoint(row.x,row.z),home:new WorldPoint(row.hx,row.hz),
        schedule:{start:row.start,end:row.end}
      }));
    }
