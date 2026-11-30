    function syncEventBanner() {
      const banner = document.getElementById('event-banner');
      const festivalActive = festivalState.phase === 'active';
      banner.style.display = festivalActive || raidActive ? 'block' : 'none';
      banner.style.borderColor = raidActive ? '#ff6b6b' : '#ff758f';
      banner.style.color = raidActive ? '#ffe3e3' : '#fff0f3';
      banner.textContent = raidActive
        ? '⚠️ Invasão Goblin na Ponte Norte!'
        : '🏮 Festival da Vila ativo';
    }

    function syncFestivalPresentation() {
      const active = festivalState.phase === 'active';
      if (audio && currentRegionId === 'village') audio.region = active ? 'festival' : 'village';
      syncEventBanner();
    }

    function startVillageFestival(silent = false) {
      if (festivalState.phase === 'active') return;
      festivalState.phase = 'active';
      festivalState.eggsFound = 0;
      world.festivalEggs.forEach(egg => { egg.found = false; });
      syncFestivalPresentation();
      if (!silent) {
        audio?.playFestivalFanfare();
        showSpecialDiscoveryBanner('🏮', 'FESTIVAL DA VILA', 'Oito atividades aguardam na praça central.', '#ff758f');
      }
    }

    function endVillageFestival() {
      if (festivalState.phase === 'idle') return;
      festivalState.phase = 'idle';
      festivalState.editionsCompleted++;
      syncFestivalPresentation();
      audio?.playUI();
      showToast(`A vila voltou à rotina. Edições celebradas: ${festivalState.editionsCompleted}.`);
      saveGameProgress(true);
    }

    function recordFestivalWin(gameKey, scorePoints, rewardZeny, rewardItem = null, rewardQty = 1) {
      if (!Object.hasOwn(festivalState.completedGames, gameKey)) return false;
      festivalState.points = Math.min(9999999, festivalState.points + scorePoints);
      const firstTime = !festivalState.completedGames[gameKey];
      festivalState.completedGames[gameKey] = true;

      if (firstTime) {
        festivalState.winsCount++;
        advanceQuestProgress('festival_activity', 1);
        player.zeny = Math.min(9999999, player.zeny + rewardZeny);
        player.reputation = Math.min(100, player.reputation + 5);
      }

      if (rewardItem && (firstTime || gameKey === 'cooking')) addItemToInventory(rewardItem, rewardQty);
      if (audio) audio.playFestivalFanfare();

      const all8Won = Object.values(festivalState.completedGames).every(Boolean);
      if (all8Won) {
        claimOnce('festival_grand_champion', () => {
          addItemToInventory('fest_crown', 1);
          grantRelic('relic_festival');
          showSpecialDiscoveryBanner('👑', 'CAMPEÃO SUPREMO DO FESTIVAL!', 'Você venceu todas as 8 atividades do Festival e recebeu a Coroa Lendária!', '#fbbf24');
        });
      }
      checkAchievements();
    }

    function renderFestivalModal(tab = 'overview') {
      stopFestivalGame?.();
      stopFestivalGame = null;
      const tabBar = document.getElementById('festival-tabs');
      tabBar.innerHTML = '';
      const tabs = [
        ['overview', '🏮 Celebração & História'],
        ['archery', `🏹 Arco ${festivalState.completedGames.archery ? '✅' : ''}`],
        ['race', `🐖 Corrida ${festivalState.completedGames.race ? '✅' : ''}`],
        ['eggs', `🥚 Ovos (${festivalState.eggsFound}/6)`],
        ['fishing', `🎣 Pesca ${festivalState.completedGames.fishing ? '✅' : ''}`],
        ['cooking', `🍲 Culinária ${festivalState.completedGames.cooking ? '✅' : ''}`],
        ['riddle', `🔍 Enigma ${festivalState.completedGames.riddle ? '✅' : ''}`],
        ['flowers', `🌺 Flores ${festivalState.completedGames.flowers ? '✅' : ''}`],
        ['rhythm', `🎵 Duelo Musical ${festivalState.completedGames.rhythm ? '✅' : ''}`]
      ];
      tabs.forEach(([id, label]) => {
        const b = document.createElement('button');
        b.className = `ro-btn tab-btn ${tab === id ? 'active' : ''}`;
        b.textContent = label;
        b.onclick = () => renderFestivalModal(id);
        tabBar.appendChild(b);
      });

      const body = document.getElementById('festival-body');
      body.innerHTML = '';

      if (tab === 'overview') {
        const isActive = festivalState.phase === 'active';
        body.innerHTML = `
          <div class="history-lesson-box" style="border-color:#ff758f;">
            <b>📜 A História da Grande Celebração do Reino:</b><br>
            Há gerações, após uma severa escassez e o cerco dos clãs das sombras, lavradores, ferreiros, alquimistas e guardas de Chronos uniram suas colheitas, ferramentas e coragem sob a luz das lanternas. Desde então, o Festival celebra a fraternidade, a cultura e a paz do vale!
          </div>
          <div class="stat-row">
            <div>
              <b>Status do Evento:</b> <span style="color:${isActive ? '#7bed9f' : '#ffd166'};">${isActive ? '🎉 EM ANDAMENTO NA PRAÇA CENTRAL' : '⏳ Aguardando Início'}</span><br>
              <span style="font-size:11.5px;color:var(--text-muted);">Pontos Festivos: <b>${festivalState.points}</b> • Atividades Concluídas: <b>${festivalState.winsCount}/8</b> • Edições: <b>${festivalState.editionsCompleted}</b></span>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${!isActive
                ? `<button id="btn-start-fest" class="ro-btn ro-btn-festival">🏮 Iniciar Festival da Vila</button>`
                : `<button id="btn-tp-fest" class="ro-btn ro-btn-primary">📍 Ir para a Praça Festiva</button>
                   <button id="btn-dance-fest" class="ro-btn">💃 Dançar [G]</button>
                   <button id="btn-end-fest" class="ro-btn">🌅 Encerrar &amp; Restaurar Vila</button>`
              }
            </div>
          </div>
          <div class="equip-row">
            <div>
              <b>🎁 Prêmios Exclusivos &amp; Lendários do Festival:</b>
              <div style="font-size:11.5px;color:var(--text-muted);margin-top:2px;">
                • <b>Traje Festivo de Chronos</b> (Missão 39: A Grande Celebração do Reino)<br>
                • <b>Chapéu de Mestre do Festival</b> (Competição de Arco e Flecha)<br>
                • <b>Alaúde da Melodia Secreta</b> (Converse com o Bardo Lírico no palco ou vença o Duelo Musical)<br>
                • <b>Coroa do Campeão Supremo + Relíquia Chama Eterna</b> (Vença todas as 8 atividades do Festival!)
              </div>
            </div>
          </div>
        `;
        const btnStart = document.getElementById('btn-start-fest');
        if (btnStart) btnStart.onclick = () => { startVillageFestival(); renderFestivalModal('overview'); };
        const btnTp = document.getElementById('btn-tp-fest');
        if (btnTp) btnTp.onclick = () => { closeAllModals(); teleportToRegion('village'); };
        const btnDance = document.getElementById('btn-dance-fest');
        if (btnDance) btnDance.onclick = () => { closeAllModals(); triggerHeroDance(); };
        const btnEnd = document.getElementById('btn-end-fest');
        if (btnEnd) btnEnd.onclick = () => { endVillageFestival(); renderFestivalModal('overview'); };
        return;
      }

      if (festivalState.phase !== 'active') {
        body.innerHTML = `
          <div class="stat-row" style="flex-direction:column;align-items:center;text-align:center;padding:20px;">
            <div style="font-size:28px;margin-bottom:6px;">🏮</div>
            <b>O Festival da Vila ainda não foi iniciado!</b>
            <p style="font-size:12px;color:var(--text-muted);max-width:440px;">Inicie o Festival para decorar toda a praça central, acender fogos de artifício, reunir os moradores e participar das 8 competições jogáveis.</p>
            <button id="btn-quick-start-fest" class="ro-btn ro-btn-festival">🎉 Iniciar Festival Agora</button>
          </div>
        `;
        document.getElementById('btn-quick-start-fest').onclick = () => { startVillageFestival(); renderFestivalModal(tab); };
        return;
      }

      if (tab === 'archery') {
        let round = 1, score = 0, pos = 10, dir = 1, animId = null;
        body.innerHTML = `
          <div style="font-size:12.5px;margin-bottom:8px;"><b>🏹 Competição de Arco e Flecha (Guarda Cedric)</b><br>
          Pare o indicador dentro da zona dourada central em 3 disparos! Alcance <b>180 pontos</b> para vencer.</div>
          <div style="background:#120d09;border:2px solid var(--border-gold);border-radius:8px;padding:14px;text-align:center;">
            <div id="arch-info" style="font-weight:700;color:var(--accent-gold);margin-bottom:8px;">Disparo 1 / 3 • Pontos: 0</div>
            <div style="position:relative;width:100%;height:26px;background:#261c14;border-radius:13px;overflow:hidden;border:1px solid #6b4f2b;">
              <div style="position:absolute;left:42%;width:16%;height:100%;background:rgba(255,209,102,0.45);border-left:2px solid #ffd166;border-right:2px solid #ffd166;"></div>
              <div id="arch-cursor" style="position:absolute;left:10%;top:0;width:10px;height:100%;background:#ff4d6d;box-shadow:0 0 8px #ff4d6d;"></div>
            </div>
            <button id="arch-shoot-btn" class="ro-btn ro-btn-primary" style="margin-top:12px;padding:8px 22px;">🏹 Disparar Flecha!</button>
          </div>
        `;
        const cursor = document.getElementById('arch-cursor');
        const info = document.getElementById('arch-info');
        const btn = document.getElementById('arch-shoot-btn');
        let previousFrame = performance.now();
        const step = now => {
          const elapsed = Math.min(0.05, (now - previousFrame) / 1000);
          previousFrame = now;
          const speed = (1.3 + round * 0.45) * 60;
          pos += dir * speed * elapsed;
          if (pos >= 96) { pos = 96; dir = -1; }
          if (pos <= 2) { pos = 2; dir = 1; }
          cursor.style.left = pos + '%';
          animId = requestAnimationFrame(step);
        };
        animId = requestAnimationFrame(step);
        stopFestivalGame = () => cancelAnimationFrame(animId);

        btn.onclick = () => {
          const distCenter = Math.abs(pos - 50);
          const pts = distCenter <= 8 ? 100 : distCenter <= 18 ? 60 : 25;
          score += pts;
          if (audio) audio.playWeaponSound('bow');
          if (round < 3) {
            round++;
            info.textContent = `Disparo ${round} / 3 • Pontos: ${score} (+${pts} pts!)`;
          } else {
            cancelAnimationFrame(animId);
            btn.disabled = true;
            if (score >= 180) {
              info.innerHTML = `<span style="color:#7bed9f;">🏆 Vitória! Pontuação Final: ${score} pts!</span>`;
              recordFestivalWin('archery', score, 180, 'fest_hat', 1);
              showToast('🏹 Você venceu a Competição de Arco e Flecha! (+180 Zeny e Chapéu de Mestre!)');
            } else {
              info.innerHTML = `<span style="color:#ffb3c1;">Pontuação: ${score} pts (Meta: 180 pts). Tente novamente!</span>`;
              btn.disabled = false;
              btn.textContent = '🔄 Jogar Novamente';
              btn.onclick = () => renderFestivalModal('archery');
            }
          }
        };
      }

      if (tab === 'race') {
        const racers = [
          { id: 'pig', name: '🐖 Porquinho Relâmpago', prog: 0 },
          { id: 'sheep', name: '🐑 Ovelha Saltitante', prog: 0 },
          { id: 'chicken', name: '🐔 Galinha Turbo', prog: 0 },
          { id: 'horse', name: '🐎 Cavalo Ventania', prog: 0 }
        ];
        let chosen = 'pig';
        let interval = null;

        const renderRaceUI = (running = false, finished = false, winner = null) => {
          body.innerHTML = `
            <div style="font-size:12.5px;margin-bottom:8px;"><b>🐖 Grande Corrida dos Animais (Helena &amp; Tomaz)</b><br>
            Escolha seu corredor e clique em <b>Incentivar!</b> durante a corrida para dar impulsos de velocidade!</div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
              ${racers.map(r => `<button class="ro-btn ${chosen === r.id ? 'ro-btn-primary' : ''}" ${running ? 'disabled' : ''} data-racer="${r.id}">${r.name}</button>`).join('')}
            </div>
            <div style="background:#120d09;border:1px solid var(--border-gold);border-radius:8px;padding:10px;">
              ${racers.map(r => `
                <div style="margin-bottom:8px;">
                  <div style="font-size:11.5px;margin-bottom:2px;color:${r.id === chosen ? '#ffd166' : '#ccc'};">${r.name} ${r.id === chosen ? '(Seu Corredor)' : ''}</div>
                  <div class="bar-track" style="height:14px;">
                    <div class="bar-fill" style="width:${Math.min(100, r.prog)}%;background:${r.id === chosen ? '#2ecc71' : '#3b82f6'};"></div>
                  </div>
                </div>
              `).join('')}
              <div style="display:flex;gap:8px;justify-content:center;margin-top:10px;">
                ${!running && !finished ? `<button id="race-start" class="ro-btn ro-btn-primary">🏁 Iniciar Corrida!</button>` : ''}
                ${running ? `<button id="race-cheer" class="ro-btn ro-btn-festival">📣 Incentivar Corredor!</button>` : ''}
                ${finished ? `<div style="font-weight:700;color:${winner?.id === chosen ? '#7bed9f' : '#ffb3c1'};">${winner?.id === chosen ? `🏆 ${winner.name} venceu! Você ganhou 160 Zeny!` : `Vencedor: ${winner?.name}. Tente de novo!`}</div>` : ''}
              </div>
            </div>
          `;
          body.querySelectorAll('[data-racer]').forEach(b => {
            b.onclick = () => { chosen = b.getAttribute('data-racer'); renderRaceUI(); };
          });
          const startBtn = document.getElementById('race-start');
          if (startBtn) {
            startBtn.onclick = () => {
              racers.forEach(r => r.prog = 0);
              renderRaceUI(true, false, null);
              interval = setInterval(() => {
                if (!document.getElementById('race-cheer')) { clearInterval(interval); return; }
                let win = null;
                racers.forEach(r => {
                  r.prog += 2.2 + Math.random() * 4.2;
                  if (r.prog >= 100 && !win) win = r;
                });
                if (win) {
                  clearInterval(interval);
                  if (win.id === chosen) {
                    recordFestivalWin('race', 150, 160, 'farm_milk', 2);
                    showToast('🐖 Vitória na Corrida dos Animais! (+160 Zeny)');
                  }
                  renderRaceUI(false, true, win);
                } else {
                  renderRaceUI(true, false, null);
                }
              }, 220);
            };
          }
          const cheerBtn = document.getElementById('race-cheer');
          if (cheerBtn) {
            cheerBtn.onclick = () => {
              const myR = racers.find(r => r.id === chosen);
              if (myR) myR.prog += 6.5;
              if (audio) audio.playUI();
            };
          }
        };
        renderRaceUI();
        stopFestivalGame = () => clearInterval(interval);
      }

      if (tab === 'eggs') {
        const found = world.festivalEggs.filter(e => e.found).length;
        body.innerHTML = `
          <div style="font-size:12.5px;margin-bottom:8px;"><b>🥚 Caça aos 6 Ovos Dourados do Festival (Aventureiro Kael)</b><br>
          Caminhe pela vila durante o Festival e pressione <b>[E]</b> perto dos Ovos Dourados brilhantes! Encontrados: <b>${found} / 6</b>.</div>
          ${world.festivalEggs.map(e => `
            <div class="stat-row">
              <span>🥚 Ovo Dourado #${e.index + 1} — <span style="color:var(--text-muted);">${e.hint}</span></span>
              <b style="color:${e.found ? '#7bed9f' : '#ffd166'};">${e.found ? '✅ Encontrado' : '🔎 Escondido'}</b>
            </div>
          `).join('')}
        `;
      }

      if (tab === 'fishing') {
        body.innerHTML = `
          <div style="font-size:12.5px;margin-bottom:10px;"><b>🎣 Competição de Pesca no Lago Cristalino (Pescador Jonas)</b><br>
          Lance o anzol nas águas de Chronos para capturar peixes raros! Capture uma <b>Truta Arco-Íris</b> ou <b>Carpa Dourada</b> para vencer!</div>
          <div style="background:#120d09;border:1px solid var(--border-gold);border-radius:8px;padding:16px;text-align:center;">
            <div id="fish-result" style="font-size:14px;font-weight:700;color:#64dfdf;margin-bottom:12px;">Águas calmas prontas para o arremesso...</div>
            <button id="fish-cast-btn" class="ro-btn ro-btn-primary" style="padding:8px 22px;">🎣 Lançar Linha de Pesca</button>
          </div>
        `;
        document.getElementById('fish-cast-btn').onclick = () => {
          const res = document.getElementById('fish-result');
          if (audio) audio.playSplash();
          const roll = Math.random();
          if (roll > 0.55) {
            const big = roll > 0.85;
            const fishName = big ? '🐉 Carpa Dourada Lendária (4.8 kg)' : '🌈 Truta Arco-Íris (2.9 kg)';
            res.innerHTML = `<span style="color:#7bed9f;">✨ Você fisgou: ${fishName}!</span>`;
            recordFestivalWin('fishing', big ? 220 : 160, big ? 220 : 150, 'sp_pot', 2);
            showToast(`🎣 Pesca Premiada: ${fishName}!`);
          } else {
            res.innerHTML = `<span style="color:#ffd166;">🐟 Você pescou um Lambari Prateado (0.6 kg). Tente novamente para um peixe maior!</span>`;
            if (!festivalState.completedGames.fishing) claimOnce('festival_first_catch', () => { player.zeny += 20; });
          }
        };
      }

      if (tab === 'cooking') {
        const recipes = [
          { id: 'fest_pie', name: '🥧 Torta Dourada do Festival', req: ['crop_wheat', 'crop_apple'], desc: 'Combina Trigo Dourado + Maçã do Pomar (ou preparo festivo).' },
          { id: 'fest_soup', name: '🍲 Sopa Real da Colheita', req: ['crop_carrot', 'crop_potato'], desc: 'Combina Cenoura Fresca + Batata da Terra.' },
          { id: 'fest_banquet', name: '🍱 Banquete do Dragão Festivo', req: ['crop_pumpkin', 'farm_milk'], desc: 'Combina Abóbora Gigante + Garrafa de Leite.' }
        ];
        body.innerHTML = `
          <div style="font-size:12.5px;margin-bottom:8px;"><b>🍲 Desafio de Culinária (Padeiro Davi)</b><br>
          Prepare um prato festivo utilizando ingredientes da sua colheita (ou ingredientes fornecidos pela barraca por 30 Zeny)!</div>
          ${recipes.map(rc => `
            <div class="equip-row">
              <div>
                <b>${rc.name}</b>
                <div style="font-size:11px;color:var(--text-muted);">${rc.desc}</div>
              </div>
              <button class="ro-btn ro-btn-primary" data-cook="${rc.id}">🍳 Preparar Prato</button>
            </div>
          `).join('')}
        `;
        body.querySelectorAll('[data-cook]').forEach(btn => {
          btn.onclick = () => {
            const itemId = btn.getAttribute('data-cook');
            const rc = recipes.find(x => x.id === itemId);
            const hasAll = rc.req.every(reqId => player.inventory.some(s => s.id === reqId && s.qty > 0));
            if (hasAll) {
              rc.req.forEach(reqId => {
                const slot = player.inventory.find(s => s.id === reqId);
                if (slot) slot.qty--;
              });
              player.inventory = player.inventory.filter(s => s.qty > 0);
            } else if (player.zeny >= 30) {
              player.zeny -= 30;
            } else {
              return showToast('💰 Colha ingredientes na fazenda ou tenha 30 Zeny para usar a despensa da barraca!');
            }
            recordFestivalWin('cooking', 170, 140, itemId, 1);
            showToast(`🍲 Você preparou ${rc.name} com maestria!`);
            renderFestivalModal('cooking');
          };
        });
      }

      if (tab === 'riddle') {
        body.innerHTML = `
          <div class="history-lesson-box">
            <b>🔍 Enigma do Festival (Mestre Elias):</b><br>
            "Nas bandeirinhas do Arco do Dragão está gravado um lema antigo: <i>'Quando o campo semeia, a forja molda e o escudo guarda, o que mantém a chama da vila acesa mesmo na noite mais escura?'</i>"
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;">
            <button class="quiz-option-btn" data-ans="wrong">1. O ouro acumulado nos cofres fechados.</button>
            <button class="quiz-option-btn" data-ans="correct">2. A união e a cooperação solidária entre todos os moradores.</button>
            <button class="quiz-option-btn" data-ans="wrong">3. O isolamento das casas com portas trancadas.</button>
          </div>
        `;
        body.querySelectorAll('[data-ans]').forEach(btn => {
          btn.onclick = () => {
            if (btn.getAttribute('data-ans') === 'correct') {
              festivalState.mysterySolved = true;
              unlockSecret('festival_bard', '📜 Você decifrou a mensagem escondida nas decorações do Festival!');
              recordFestivalWin('riddle', 200, 200, 'fest_trophy', 1);
              showToast('🔍 Enigma Resolvido! Você ganhou o Troféu Dourado da Celebração!');
              renderFestivalModal('riddle');
            } else {
              if (audio) audio.playHurt();
              showToast('❌ Não exatamente... Observe como todos os moradores contribuem juntos na praça!');
            }
          };
        });
      }

      if (tab === 'flowers') {
        const rareCount = world.rareFlowers.filter(f => f.collected).length;
        body.innerHTML = `
          <div style="font-size:12.5px;margin-bottom:8px;"><b>🌺 Concurso de Flores Raras (Dona Marta)</b><br>
          Colete Flores Solares Raras nas clareiras ao redor da vila (${rareCount}/3 coletadas) ou apresente um arranjo botânico ao júri!</div>
          <div class="stat-row">
            <span>🌻 Flores Solares Raras encontradas: <b>${rareCount} / 3</b></span>
            <button id="flower-submit-btn" class="ro-btn ro-btn-primary">💐 Apresentar Arranjo Floral</button>
          </div>
        `;
        document.getElementById('flower-submit-btn').onclick = () => {
          const score = 120 + rareCount * 60;
          recordFestivalWin('flowers', score, 150 + rareCount * 40, 'hi_hp_pot', 2);
          showToast(`🌺 Dona Marta premiou seu arranjo floral com ${score} pontos!`);
          renderFestivalModal('flowers');
        };
      }

      if (tab === 'rhythm') {
        const notes = ['🎵 Dó', '🎶 Mi', '🎼 Sol', '✨ Lá'];
        let seq = [0, 2, 3, 1];
        let step = 0;
        body.innerHTML = `
          <div style="font-size:12.5px;margin-bottom:8px;"><b>🎵 Duelo Musical no Palco do Bardo Lírico</b><br>
          Repita a sequência harmônica sagrada de Chronos: <b>🎵 Dó → 🎼 Sol → ✨ Lá → 🎶 Mi</b>!</div>
          <div style="background:#120d09;border:1px solid var(--border-gold);border-radius:8px;padding:14px;text-align:center;">
            <div id="rhythm-status" style="font-weight:700;color:#64dfdf;margin-bottom:10px;">Nota 1 / 4 aguardando...</div>
            <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;">
              ${notes.map((n, idx) => `<button class="ro-btn ro-btn-primary" style="padding:10px 18px;font-size:14px;" data-note="${idx}">${n}</button>`).join('')}
            </div>
          </div>
        `;
        body.querySelectorAll('[data-note]').forEach(btn => {
          btn.onclick = () => {
            const idx = Number(btn.getAttribute('data-note'));
            if (audio) audio.playBell(idx);
            const st = document.getElementById('rhythm-status');
            if (idx === seq[step]) {
              step++;
              if (step >= seq.length) {
                festivalState.danceUnlocked = true;
                unlockSecret('festival_bard');
                recordFestivalWin('rhythm', 210, 190, 'fest_lute', 1);
                st.innerHTML = `<span style="color:#7bed9f;">🎶 Harmonia Perfeita! Você recebeu o Alaúde da Melodia Secreta!</span>`;
              } else {
                st.textContent = `Nota ${step + 1} / 4 aguardando...`;
              }
            } else {
              step = 0;
              if (audio) audio.playHurt();
              st.innerHTML = `<span style="color:#ff6b6b;">Nota errada! Reiniciando sequência: Dó → Sol → Lá → Mi</span>`;
            }
          };
        });
      }
    }

    function triggerHeroDance() {
      player.danceTimer = 3.2;
      if (player.sprite) player.sprite.setState('dance', 3.2);
      if (audio) audio.playFestivalFanfare();
      spawnFloatingText(player.pos, '💃 Dança da Celebração!', '#ffb3c1');
      showToast('💃 Você dançou ao ritmo festivo de Chronos!');
    }

    /* =========================================================================
     * 8. INTERAÇÃO CONTEXTUAL, DIÁLOGOS, COMBATE & PROJÉTEIS POR CATEGORIA
     * ========================================================================= */
