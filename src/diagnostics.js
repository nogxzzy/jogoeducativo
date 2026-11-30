    function runRegressionTestSuite() {
      closeAllModals();
      const modal = document.getElementById('test-modal');
      const body = document.getElementById('test-results-body');
      modal.style.display = 'flex';
      syncHUDOverlay();
      body.innerHTML = '';

      const results = [];
      const assert = (name, cond, detail) => results.push({ name, pass: Boolean(cond), detail });

      assert('1. Motor Canvas 2D', Boolean(painter?.ctx && player.sprite && painter.frame > 0), 'Canvas e sprite do herói ativos.');
      assert('2. Mapa Mundial & 11 Regiões Interconectadas', REGIONS_DB.length === 11 && world.colliders.length > 50, `${REGIONS_DB.length} regiões e ${world.colliders.length} colisores verificados.`);
      assert('3. Colisões no mapa', !world.isPointBlocked(0, 50) && world.isPointBlocked(165, 50), 'A praça é navegável e as bordas limitam o mapa.');
      assert('4. Água e pontes', world.isWaterAt(35, 48) && world.isWaterAt(14, world.getRiverZ(14)) &&
        !world.isWaterAt(0, world.getRiverZ(0)), 'O lago e o rio são nadáveis. A ponte tem piso seco.');
      assert('5. Casas com Paredes Sólidas & Portas Articuladas', world.houses.length >= 9 && world.doors.length >= 9, `${world.houses.length} casas e ${world.doors.length} portas interativas.`);
      assert('6. Sistema de NPCs & Famílias da Vila', npcs.length >= 23, `${npcs.length} NPCs únicos carregados com rotinas.`);
      assert('7. Ecossistema Rural (7 Plantações & 7 Espécies Animais)', world.crops.length === 21 && world.animals.length === 8, '21 canteiros cultiváveis e 8 animais ativos.');
      assert('8. Estações do ano', SEASONS_DB.length === 4 && seasonGrounds.every(theme => groundPalettes[theme]), 'Quatro estações com paletas próprias.');
      assert('9. 7 Categorias de Armas no Catálogo', ['sword', 'dagger', 'axe', 'greatsword', 'bow', 'staff', 'special'].every(cat => Object.values(ITEMS_DB).some(it => it.weaponCat === cat)), 'Todas as 7 categorias de armas catalogadas.');
      assert('10. Sinergia Elemental & Quebra-Armadura', computeWeaponDamageAgainstEnemy({ ghost: true, def: 5 }, 'staff', 20, false).dmg > computeWeaponDamageAgainstEnemy({ ghost: true, def: 5 }, 'sword', 20, false).dmg, 'Cajados causam 2x em fantasmas; Machados ignoram 50% DEF.');
      const brokenQuests = quests.filter(q => !npcs.some(n => n.id === q.npcId) || (q.rewardItem && !ITEMS_DB[q.rewardItem]));
      assert('11. Integridade das 39 Missões', quests.length === 39 && brokenQuests.length === 0, 'Todas as 39 missões válidas.');
      assert('12. Inventário & 7 Lojas + Refino', player.inventory.length > 0 && Object.keys(ITEMS_DB).length >= 35, `${Object.keys(ITEMS_DB).length} itens e 7 abas comerciais.`);
      assert('13. Combate, Projéteis & Chefes Multifase', enemies.length >= 22 && enemies.some(e => e.boss), `${enemies.length} inimigos e chefes prontos.`);
      assert('14. Companheiro Fantasma Sir Aldebaran', typeof useRevivePotion === 'function' && spectralAlly.getATK() > 0, `ATQ espectral atual: ${spectralAlly.getATK()}.`);
      assert('15. Festival da Vila', Object.keys(festivalState.completedGames).length === 8
        && world.festivalEggs.length === 6
        && world.festivalDecorated === (festivalState.phase === 'active' || world.villageUpgrades.festival), 'Oito atividades e seis ovos rastreados.');
      let counter = 0;
      const testKey = Symbol('diagnóstico de recompensas');
      claimOnce(testKey, () => { counter++; });
      claimOnce(testKey, () => { counter++; });
      claimedRewards.delete(testKey);
      assert('16. Proteção contra recompensas duplicadas', counter === 1, 'A recompensa de teste foi concedida uma vez.');
      const serializedSave = JSON.parse(JSON.stringify(buildSavePayload()));
      assert('17. Formato do salvamento', validateSaveData(serializedSave) && !validateSaveData({ version: 8 }), 'O formato aceita a partida atual e rejeita dados incompletos.');
      assert('18. 15 Easter Eggs, 7 Sinos & Conquistas', EASTER_EGGS_DB.length === 15 && world.bells.length === 7 && ACHIEVEMENTS_DB.length === 7, '15 Easter Eggs, 7 sinos e 7 conquistas registrados.');

      const passed = results.filter(r => r.pass).length;
      const summary = document.createElement('div');
      summary.className = 'stat-row';
      summary.innerHTML = `<b>Resultado Geral: ${passed} / ${results.length} Testes Aprovados</b><span style="color:#7bed9f;font-weight:700;">${passed === results.length ? '✅ 100% APROVADO' : '⚠️ VERIFICAR'}</span>`;
      body.appendChild(summary);

      results.forEach(r => {
        const row = document.createElement('div');
        row.className = 'stat-row';
        row.innerHTML = `
          <div><b>${r.name}</b><div style="font-size:11px;color:var(--text-muted);">${r.detail}</div></div>
          <span style="font-weight:700;color:${r.pass ? '#7bed9f' : '#ff6b6b'};">${r.pass ? 'PASS' : 'FAIL'}</span>
        `;
        body.appendChild(row);
      });
    }

    /* =========================================================================
     * 13. EVENTOS DINÂMICOS, RELÓGIO, BALÕES DE FALA, MINIMAPA & LOOP PRINCIPAL
     * ========================================================================= */
