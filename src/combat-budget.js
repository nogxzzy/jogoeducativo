    let combatEffectTier=0;
    const frameSamples=new Float32Array(120);
    const cpuSamples=new Float32Array(120);
    let sampleIndex=0,previousRender=0,fastWindows=0,slowWindows=0;
    let combatFrameStats=null,combatCameraZoom=1;

    function measureCombatFrame(now,cpuMs,paused) {
      if (!chronosDiagnostics && !uiSettings.adaptiveEffects) return;
      if (paused || now-previousRender>180 || now<=previousRender) {
        previousRender=paused?0:now;
        sampleIndex=0;
        return;
      }
      frameSamples[sampleIndex]=now-previousRender;
      cpuSamples[sampleIndex]=cpuMs;
      previousRender=now;
      if (++sampleIndex<frameSamples.length) return;
      sampleIndex=0;
      const sorted=frameSamples.slice().sort(),cpu=cpuSamples.slice().sort();
      const average=sorted.reduce((sum,ms)=>sum+ms,0)/sorted.length;
      combatFrameStats={average,p95:sorted[113],p99:sorted[118],cpu95:cpu[113]};
      if (!uiSettings.adaptiveEffects) return;
      const budget=uiSettings.fps===30?33.33:16.67;
      const stressed=sorted[113]>budget*1.7||cpu[113]>budget*.75;
      const clear=sorted[113]<budget*1.22&&cpu[113]<budget*.42;
      slowWindows=stressed?slowWindows+1:0;
      fastWindows=clear?fastWindows+1:0;
      if (slowWindows>=2) {
        combatEffectTier=Math.min(2,combatEffectTier+1);
        slowWindows=0;
      }
      if (fastWindows>=5) {
        combatEffectTier=Math.max(0,combatEffectTier-1);
        fastWindows=0;
      }
    }
