    const primarySaveKey = 'chronos.save';
    const backupSaveKey = 'chronos.save.backup';
    const slots = [1,2,3];
    const savedSlots = new Map();
    const observedPrimary = new Map();
    let currentSaveSlot = 1;
    let nextAutosave = 30;
    let saveConflict = false;
    let importEpoch = 0;

    function storageKey(slot, backup = false) {
      return `chronos.v9.slot.${slot}${backup ? '.backup' : ''}`;
    }

    function saveChecksum(content) {
      let hash = 2166136261;
      for (let n=0; n<content.length; n++) hash=Math.imul(hash ^ content.charCodeAt(n),16777619);
      return (hash>>>0).toString(16).padStart(8,'0');
    }

    function encodeSave(payload) {
      const data = JSON.stringify(payload);
      return JSON.stringify({format:'chronos-save',integrity:saveChecksum(data),data});
    }

    function decodeSave(encoded) {
      if (typeof encoded !== 'string' || encoded.length>1024*1024) return null;
      try {
        const record=JSON.parse(encoded);
        if (!record || typeof record !== 'object') return null;
        if (record.format==='chronos-save') {
          if (typeof record.data !== 'string' || saveChecksum(record.data)!==record.integrity) return null;
          const payload=normalizeLegacySave(JSON.parse(record.data));
          return validateSaveData(payload) ? payload : null;
        }
        const payload=normalizeLegacySave(record);
        return [7,8].includes(payload.version) && validateSaveData(payload) ? payload : null;
      } catch (error) {
        SafeGuard.log('WARN','Leitura de partida inválida',error);
        return null;
      }
    }

    function restoreStoredSaves() {
      try {
        for (const slot of slots) {
          const disk=localStorage.getItem(storageKey(slot));
          let primary=disk, backup=localStorage.getItem(storageKey(slot,true));
          if (slot===1 && !primary && !backup) {
            primary=localStorage.getItem(primarySaveKey);
            backup=localStorage.getItem(backupSaveKey);
          }
          observedPrimary.set(slot,disk);
          savedSlots.set(slot,{primary,backup});
        }
      } catch (error) {
        SafeGuard.log('WARN','Armazenamento local indisponível',error);
      }
      updateContinueButton();
    }

    function readValidSaveObject(slot=currentSaveSlot) {
      const record=savedSlots.get(slot);
      return record ? decodeSave(record.primary) || decodeSave(record.backup) : null;
    }

    function selectSaveSlot(slot) {
      const next=Number(slot);
      if (gameRunning || !slots.includes(next)) return false;
      currentSaveSlot=next;
      saveConflict=false;
      importEpoch++;
      updateContinueButton();
      return true;
    }

    function updateContinueButton() {
      const menu=document.getElementById('save-slot-select');
      for (const option of menu.options) {
        const data=readValidSaveObject(Number(option.value));
        option.textContent=`Partida ${option.value} · ${data ? data.name + ', nível ' + data.level : 'vazia'}`;
      }
      menu.value=String(currentSaveSlot);
      const data=readValidSaveObject();
      document.getElementById('btn-continue-save').style.display=data?'inline-block':'none';
      document.getElementById('btn-new-game').textContent=data?'Nova aventura':'Iniciar aventura';
      const note=document.getElementById('save-slot-state');
      note.textContent=data?`${data.name} · Nível ${data.level} · Dia ${data.worldDay || 1}`:'';
    }

    function saveGameProgress(silent=false) {
      if (!gameRunning) return false;
      const payload=buildSavePayload();
      if (!validateSaveData(payload)) {
        if (!silent) showToast('Estado incompleto. A partida anterior foi preservada.');
        return false;
      }
      const slot=currentSaveSlot;
      const next=encodeSave(payload);
      const prior=readValidSaveObject(slot);
      const backup=prior ? encodeSave(prior) : null;
      let persisted=false;
      try {
        const primary=storageKey(slot);
        const disk=localStorage.getItem(primary);
        if (disk!==observedPrimary.get(slot) && decodeSave(disk)) {
          if (!saveConflict || !silent) showToast('A partida mudou em outra aba. Exporte seu progresso antes de recarregar.');
          saveConflict=true;
          return false;
        }
        // Preserve the last distinct checkpoint when hide and pagehide both save.
        const stored = disk ? decodeSave(disk) : null;
        if (stored && JSON.stringify({...stored,timestamp:0}) === JSON.stringify({...payload,timestamp:0})) {
          nextAutosave=30;
          if (!silent) showToast('A partida atual já está salva.');
          return true;
        }
        if (backup) localStorage.setItem(storageKey(slot,true),backup);
        localStorage.setItem(primary,next);
        observedPrimary.set(slot,next);
        persisted=true;
      } catch (error) {
        SafeGuard.log('WARN','Falha de armazenamento da partida',error);
      }
      savedSlots.set(slot,{primary:next,backup});
      nextAutosave=30;
      if (!silent) showToast(persisted?'Partida salva com cópia de segurança.':'Partida guardada nesta aba. Use Exportar partida para manter uma cópia.');
      return true;
    }

    function updateAutosave(dt) {
      if ((nextAutosave-=dt)>0) return;
      if (!saveGameProgress(true)) nextAutosave=30;
    }

    function bindSaveUI() {
      document.getElementById('save-slot-select').addEventListener('change',event=>selectSaveSlot(event.target.value));
      window.addEventListener('pagehide',()=>{ if (gameRunning) saveGameProgress(true); });
      document.addEventListener('visibilitychange',()=>{ if (document.hidden && gameRunning) saveGameProgress(true); });
    }
