    const difficultyModes={
      story:{name:'História',warning:1.35,recovery:1.25,damage:.72},
      adventure:{name:'Aventura',warning:1,recovery:1,damage:1},
      challenge:{name:'Desafio',warning:.86,recovery:.82,damage:1.12},
      custom:{name:'Personalizada'}
    };
    const gamepadMotion=new WorldPoint();
    let lastPadButtons=0;
    const padCommands=[
      [0,()=>interactNearest()],[1,()=>triggerDodge()],[2,()=>performPlayerAttack()],
      [3,()=>performSpinSkill()],[4,()=>commandCompanion('arrow')],[5,()=>commandCompanion('ward')],
      [8,()=>toggleModal('map-modal')],[9,()=>toggleModal('pause-modal')]
    ];

    function difficultyRule(key) {
      const mode=difficultyModes[uiSettings.difficulty]||difficultyModes.adventure;
      if (mode!==difficultyModes.custom) return mode[key];
      return {warning:uiSettings.warningScale/100,recovery:uiSettings.recoveryScale/100,damage:uiSettings.damageScale/100}[key];
    }

    function renderInfinityPreferences() {
      const root=document.getElementById('infinity-preferences');
      root.replaceChildren();
      const label=document.createElement('label');
      label.textContent='Dificuldade ';
      const select=document.createElement('select');select.id='pref-difficulty';
      for (const [id,mode] of Object.entries(difficultyModes)) select.add(new Option(mode.name,id));
      select.value=uiSettings.difficulty;
      select.onchange=()=>{uiSettings.difficulty=select.value;persistSettings();renderInfinityPreferences();document.getElementById('pref-difficulty').focus();};
      label.append(select);root.append(label);
      if (uiSettings.difficulty==='custom') {
        for (const [key,name,low,high] of [
          ['warningScale','Tempo de aviso',75,175],['recoveryScale','Janela para contra-atacar',70,145],['damageScale','Dano recebido',55,130]
        ]) {
          const row=document.createElement('label');row.textContent=name+' ';
          const range=document.createElement('input');range.type='range';range.min=low;range.max=high;range.step=5;range.value=uiSettings[key];
          const value=document.createElement('output');value.textContent=range.value+'%';
          range.oninput=()=>{uiSettings[key]=Number(range.value);value.textContent=range.value+'%';persistSettings();};
          row.append(range,value);root.append(row);
        }
      }
      for (const [key,name] of [['immersiveHud','HUD imersivo'],['enableGamepad','Ativar gamepad']]) {
        const row=document.createElement('label');
        const field=document.createElement('input');field.type='checkbox';field.checked=uiSettings[key];
        field.onchange=()=>{uiSettings[key]=field.checked;persistSettings();};
        row.append(field,' '+name);root.append(row);
      }
      const tip=document.createElement('small');
      tip.textContent='Gamepad · analógico direcional, A interage, X ataca, Y usa a habilidade e B esquiva.';
      root.append(tip);
    }

    function readGamepad(pad) {
      if (!pad) {gamepadMotion.set(0,0);lastPadButtons=0;return;}
      const buttons=pad.buttons;
      let bits=0;
      for (let i=0;i<buttons.length&&i<17;i++) if(buttons[i].pressed) bits|=1<<i;
      const justPressed=bits&~lastPadButtons;
      lastPadButtons=bits;
      if (photoView) {
        if (justPressed&(1<<1)) leavePhotoMode();
        return;
      }
      if (isWorldInputBlocked()) {
        gamepadMotion.set(0,0);
        if (justPressed&(1<<1)||justPressed&(1<<9)) {closeAllModals();closeDialogue();}
        else if (justPressed&(1<<0)) document.activeElement?.click();
        else if (justPressed&((1<<12)|(1<<13))) {
          const panel=activeModalForFocus||document.getElementById('dialogue-box');
          const entries=[...panel.querySelectorAll('button:not([disabled]),a[href],select,summary')].filter(el=>el.getClientRects().length);
          const index=entries.indexOf(document.activeElement);
          const next=Math.max(0,Math.min(entries.length-1,index+((justPressed&(1<<12))?-1:1)));
          entries[next]?.focus();
        }
        return;
      }
      const axis=n=>Number.isFinite(n)&&Math.abs(n)>.23?n:0;
      gamepadMotion.set(axis(pad.axes[0])+(!!(bits&(1<<15))-!!(bits&(1<<14))),
        axis(pad.axes[1])+(!!(bits&(1<<13))-!!(bits&(1<<12))));
      for (const [index,action] of padCommands) if (justPressed&(1<<index)) {
        action();
        if (isWorldInputBlocked()) break;
      }
    }

    function pollInfinityGamepad() {
      if (!uiSettings.enableGamepad||!navigator.getGamepads||!document.hasFocus()) {readGamepad(null);return;}
      const pad=Array.from(navigator.getGamepads()).find(Boolean);
      readGamepad(pad);
    }
