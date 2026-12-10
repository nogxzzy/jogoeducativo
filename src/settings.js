    const bindingOptions = {
      KeyW:'Mover para cima', KeyA:'Mover para a esquerda', KeyS:'Mover para baixo', KeyD:'Mover para a direita',
      KeyE:'Interagir', KeyJ:'Atacar', KeyR:'Habilidade', KeyF:'Festival', KeyM:'Mapa', KeyI:'Inventário', KeyQ:'Diário',
      KeyC:'Herói', KeyK:'Códice'
    };
    const allowedBinding = /^(?:Key[A-Z]|Digit[5-9]|F[4-8])$/;
    const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const qualityPresets={
      low:{particles:0,shadows:0,reflections:0,lighting:1,environment:false,resolution:75,fps:30},
      medium:{particles:1,shadows:1,reflections:1,lighting:1,environment:true,resolution:100,fps:60},
      high:{particles:2,shadows:1,reflections:2,lighting:2,environment:true,resolution:100,fps:60},
      ultra:{particles:2,shadows:2,reflections:2,lighting:2,environment:true,resolution:100,fps:0},
      performance120:{particles:2,shadows:1,reflections:2,lighting:2,environment:true,resolution:100,fps:120},
      competitive:{particles:2,shadows:1,reflections:2,lighting:2,environment:true,resolution:100,fps:0},
      economy:{particles:0,shadows:0,reflections:0,lighting:1,environment:false,resolution:75,fps:30}
    };
    const graphicOptions={
      shadows:{label:'Sombras',choices:{0:'Contato',1:'Direcionais',2:'Direcionais e suaves'}},
      reflections:{label:'Água e reflexos',choices:{0:'Superfície',1:'Reflexos',2:'Reflexos e ondulações'}},
      lighting:{label:'Iluminação',choices:{0:'Desligada',1:'Ambiente e lanternas',2:'Completa'}},
      resolution:{label:'Resolução do cenário',choices:{75:'75%',100:'100%'}},
      fps:{label:'Limite de quadros',choices:{0:'Sem limite artificial',30:'30 FPS',60:'60 FPS',90:'90 FPS',120:'120 FPS',144:'144 FPS',165:'165 FPS',240:'240 FPS'}}
    };
    const uiSettings = {
      immersiveHud:false,enableGamepad:true,difficulty:'adventure',warningScale:100,recoveryScale:100,damageScale:100,
      ...qualityPresets.high,
      particles: reducedMotion ? 0 : qualityPresets.high.particles,
      environment: !reducedMotion,
      camera: !reducedMotion,
      flashes: false, contrast:false, hitStop:!reducedMotion, adaptiveEffects:true, season:'auto', renderer:'auto',
      size: 100,
      music: 55, ambience: 42, effects: 65, muted: false,
      keys: {}
    };

    function sanitizeSettings(raw) {
      if (!raw || typeof raw !== 'object') return;
      for (const [key, limits] of Object.entries({particles:[0,2],size:[90,120],music:[0,100],ambience:[0,100],effects:[0,100],warningScale:[75,175],recoveryScale:[70,145],damageScale:[55,130]})) {
        if (Number.isFinite(raw[key])) uiSettings[key] = Math.round(Math.max(limits[0], Math.min(limits[1], raw[key])));
      }
      for (const [key,option] of Object.entries(graphicOptions)) {
        if (typeof raw[key]==='number' && Object.hasOwn(option.choices,raw[key])) uiSettings[key]=raw[key];
      }
      if(Object.hasOwn(difficultyModes,raw.difficulty)) uiSettings.difficulty=raw.difficulty;
      if(seasonModes.includes(raw.season)) uiSettings.season=raw.season;
      if(['auto','webgl','classic'].includes(raw.renderer)) uiSettings.renderer=raw.renderer;
      for (const key of ['environment','camera','flashes','muted','contrast','hitStop','adaptiveEffects','immersiveHud','enableGamepad']) if (typeof raw[key] === 'boolean') uiSettings[key] = raw[key];
      if (raw.keys && typeof raw.keys === 'object') {
        const desired = Object.fromEntries(Object.keys(bindingOptions).map(key => [key,
          typeof raw.keys[key] === 'string' && allowedBinding.test(raw.keys[key]) ? raw.keys[key] : key
        ]));
        const physical = new Set(Object.values(desired));
        if (physical.size === Object.keys(desired).length
          && !Object.values(desired).some(code => ['KeyG','KeyB','KeyT'].includes(code))) {
          uiSettings.keys = desired;
        }
      }
    }

    function restoreSettings() {
      try {
        const raw = localStorage.getItem('chronos.settings');
        if (raw) sanitizeSettings(JSON.parse(raw));
        localStorage.removeItem('chronos.orbe.settings');
      } catch (error) {
        SafeGuard.log('WARN', 'Preferências locais indisponíveis', error);
      }
      applySettings();
    }

    let appliedResolution=100;
    function applySettings() {
      if(painter && appliedResolution!==uiSettings.resolution){
        appliedResolution=uiSettings.resolution;
        onWindowResize();
      }
      document.body.classList.toggle('hud-immersive',uiSettings.immersiveHud);
      document.documentElement.style.setProperty('--chronos-font-scale', uiSettings.size / 100);
      document.documentElement.classList.toggle('chronos-no-motion', !uiSettings.camera || reducedMotion);
      document.documentElement.classList.toggle('chronos-high-contrast', uiSettings.contrast);
      if (audio) { audio.muted = uiSettings.muted; audio.applyVolume(); if (!audio.muted && gameRunning && !audio.ctx) audio.unlock(); }
      document.getElementById('interaction-key').textContent=labelForKey('KeyE');
      const toggle = document.getElementById('btn-audio-toggle');
      toggle.textContent = uiSettings.muted ? 'Ativar som' : 'Silenciar som';
      toggle.setAttribute('aria-label', uiSettings.muted ? 'Ativar som' : 'Silenciar som');
      toggle.setAttribute('aria-pressed', String(uiSettings.muted));
    }

    function persistSettings() {
      applySettings();
      try {
        localStorage.setItem('chronos.settings', JSON.stringify(uiSettings));
      } catch (error) {
        SafeGuard.log('WARN','Preferências válidas apenas na sessão atual',error);
      }
    }

    function remapCode(physical) {
      const action = Object.keys(bindingOptions).find(key => (uiSettings.keys[key] || key) === physical);
      return action || (Object.hasOwn(bindingOptions,physical) ? null : physical);
    }

    function labelForKey(action) {
      return (uiSettings.keys[action] || action).replace(/^(Key|Digit)/, '');
    }

    function changeBinding(action, code) {
      if (!Object.hasOwn(bindingOptions,action) || !allowedBinding.test(code) || ['KeyG','KeyB','KeyT'].includes(code)) return false;
      const replaced = Object.keys(bindingOptions).find(other => other !== action && (uiSettings.keys[other] || other) === code);
      if (replaced) uiSettings.keys[replaced] = uiSettings.keys[action] || action;
      uiSettings.keys[action] = code;
      clearPlayerInput();
      persistSettings();
      return true;
    }

    function renderGraphicPreferences() {
      document.getElementById('diagnostics-toggle')?.setAttribute('aria-pressed',String(!!chronosDiagnostics));
      const root=document.getElementById('graphic-options');
      root.innerHTML=`<label>Qualidade <select id="pref-quality">
        <option value="custom">Personalizada</option><option value="low">Baixo · Desempenho</option><option value="medium">Médio · Equilibrado</option>
        <option value="performance120">Performance 120 · meta</option><option value="competitive">Competitivo 144+ · sem limite</option><option value="economy">Econômico</option><option value="high">Alto</option><option value="ultra">Ultra cinematográfico</option><option value="auto">Automático adaptativo</option>
      </select></label>
      <label>Cenário <select id="pref-renderer"><option value="auto">Automático</option>
        <option value="webgl">Remaster 2.5D</option>
        <option value="classic">Pixel art clássica</option></select></label>
      <p id="renderer-status" role="status"></p>`;
      const renderer=document.getElementById('pref-renderer');
      const rendererStatus=document.getElementById('renderer-status');
      const showRenderer=()=>{
        const scene=painter?.remaster;
        rendererStatus.textContent=uiSettings.renderer==='classic'?'Canvas 2D ativo.':
          scene&&!scene.canvas.hidden?'WebGL 2 ativo.':
          scene?.software&&uiSettings.renderer==='auto'?'Canvas 2D ativo. O navegador usa renderização por software.':
          'Canvas 2D ativo por compatibilidade.';
      };
      renderer.value=uiSettings.renderer;
      renderer.onchange=()=>{
        uiSettings.renderer=renderer.value;
        persistSettings();
        painter?.remasterScene();
        showRenderer();
      };
      showRenderer();
      const preset=document.getElementById('pref-quality');
      const updatePreset=()=>{
        if(uiSettings.adaptiveEffects){preset.value='auto';return;}
        preset.value=Object.entries(qualityPresets).find(([,values])=>
          Object.entries(values).every(([key,value])=>uiSettings[key]===value))?.[0]||'custom';
      };
      preset.onchange=()=>{
        if(preset.value!=='auto'&&!Object.hasOwn(qualityPresets,preset.value)) return;
        uiSettings.adaptiveEffects=preset.value==='auto';
        combatEffectTier=0;
        Object.assign(uiSettings,qualityPresets[uiSettings.adaptiveEffects?'high':preset.value]);
        persistSettings();
        renderPreferences();
        document.getElementById('pref-quality').focus();
      };
      for(const [key,option] of Object.entries(graphicOptions)){
        const label=document.createElement('label');
        label.textContent=option.label+' ';
        const selection=document.createElement('select');
        selection.id='pref-'+key;
        for(const [value,title] of Object.entries(option.choices)){
          selection.add(new Option(title,value));
        }
        selection.value=String(uiSettings[key]);
        selection.onchange=()=>{
          uiSettings[key]=Number(selection.value);
          uiSettings.adaptiveEffects=false;
          combatEffectTier=0;
          persistSettings();
          updatePreset();
        };
        label.append(selection);
        root.append(label);
      }
      updatePreset();
    }

    function renderPreferences() {
      renderGraphicPreferences();
      renderInfinityPreferences();
      const options = document.getElementById('accessibility-options');
      options.innerHTML = `
        <label>Partículas <select id="pref-particles">
          <option value="0">Desligadas</option><option value="1">Reduzidas</option><option value="2">Completas</option>
        </select></label>
        <label><input id="pref-camera" type="checkbox"> Movimento e impacto da câmera</label>
        <label><input id="pref-hitStop" type="checkbox"> Breve pausa visual no impacto</label>
        <label><input id="pref-environment" type="checkbox"> Animações ambientais</label>
        <label><input id="pref-flashes" type="checkbox"> Clarão discreto nas celebrações</label>
        <label><input id="pref-contrast" type="checkbox"> Alto contraste da interface</label>
        <label>Texto da interface <select id="pref-size">
          <option value="90">90%</option><option value="100">100%</option><option value="110">110%</option><option value="120">120%</option>
        </select></label>
      `;
      const season=document.getElementById('pref-season');
      season.value=uiSettings.season;
      season.onchange=()=>applySeasonChoice(season.value,true);
      for (const key of ['particles','size','camera','flashes','environment','contrast','hitStop']) {
        const el = document.getElementById(`pref-${key}`);
        if (el.type === 'checkbox') el.checked = uiSettings[key]; else el.value = String(uiSettings[key]);
        el.addEventListener('change', () => {
          uiSettings[key] = el.type === 'checkbox' ? el.checked : Number(el.value);
          persistSettings();
          if(key==='particles'||key==='environment') renderGraphicPreferences();
        });
      }
      const sliders = document.getElementById('volume-options');
      sliders.innerHTML = '';
      for (const [key,label] of [['music','Música'],['ambience','Ambiente'],['effects','Efeitos']]) {
        const group = document.createElement('label');
        group.textContent = label;
        const slider = document.createElement('input');
        slider.type = 'range';
        slider.min = '0';
        slider.max = '100';
        slider.step = '5';
        slider.value = uiSettings[key];
        const value = document.createElement('output');
        value.textContent = `${slider.value}%`;
        slider.oninput = () => {
          uiSettings[key] = Number(slider.value);
          value.textContent = `${slider.value}%`;
          persistSettings();
        };
        group.append(slider,value);
        sliders.append(group);
      }
      const list = document.getElementById('binding-options');
      list.innerHTML = '';
      for (const [action,name] of Object.entries(bindingOptions)) {
        const btn = document.createElement('button');
        btn.className = 'ro-btn';
        btn.textContent = `${name} [${labelForKey(action)}]`;
        let listening = false;
        btn.onclick = () => { listening = true; btn.textContent = `${name}: pressione uma tecla`; };
        btn.onkeydown = event => {
          if (!listening || event.code === 'Tab') return;
          event.preventDefault();
          event.stopPropagation();
          if (event.code === 'Escape') {
            listening = false;
            btn.textContent = `${name} [${labelForKey(action)}]`;
            return;
          }
          if (!changeBinding(action,event.code)) return showToast('Use outra letra ou um número de 5 a 9.');
          renderPreferences();
        };
        btn.onblur = () => {
          listening = false;
          btn.textContent = `${name} [${labelForKey(action)}]`;
        };
        list.appendChild(btn);
      }
      document.getElementById('reset-bindings').onclick = () => { uiSettings.keys = {}; persistSettings(); renderPreferences(); };
    }
