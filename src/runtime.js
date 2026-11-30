    /*************************************************************************
     * CHRONOS — RPG 2D MUNDO ABERTO EDUCACIONAL & FESTIVAL DA VILA
     * Edição Ultimate Overhaul: Estações, Armas Categorizadas, Água Fluida,
     * Mundo Vivo, Festival Expandido, 15 Easter Eggs e QA Suite.
     *************************************************************************/

    const SafeGuard = {
      logs: [],
      log(level, msg, err = null) {
        const entry = { ts: new Date().toISOString(), level, msg, err: err ? String(err) : null };
        this.logs.push(entry);
        if (this.logs.length > 80) this.logs.shift();
        if (level === 'ERROR') console.error('[Chronos Guard]', msg, err || '');
      },
      clampNum(val, min, max, fallback) {
        const n = Number(val);
        if (!Number.isFinite(n)) return fallback;
        return Math.min(max, Math.max(min, n));
      },
      safeRun(label, fn, fallback = null) {
        try {
          return fn();
        } catch (err) {
          this.log('ERROR', `Falha controlada em ${label}`, err);
          return fallback;
        }
      }
    };

    /* =========================================================================
     * 1. GERADOR DE SPRITES PIXEL-ART 2.5D (BJORN, AGNES, ARMAS, NPCs, FANTASMAS)
     * ========================================================================= */
