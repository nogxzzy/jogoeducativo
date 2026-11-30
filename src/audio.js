    const regionalMusic = {
      battle:{root:47,tempo:.28,notes:[0,7,2,7,5,10,7,null,3,7,5,9,2,7,0,null]},
      village:  {root:50,tempo:0.43, notes:[0,7,12,9,5,7,2,5,0,null,5,7,9,7,2,null]},
      farmers:  {root:48,tempo:0.46, notes:[0,4,7,9,12,7,4,2,0,5,7,null,2,4,0,null]},
      festival: {root:55,tempo:0.31, notes:[0,4,7,12,9,12,7,4,2,7,9,14,12,9,7,null]},
      knights_kingdom: {root:48,tempo:0.45,notes:[0,7,12,7,10,12,15,12,7,5,3,5,7,3,0,null]},
      goblin_forest: {root:45,tempo:0.41,notes:[0,7,3,null,10,7,5,3,0,3,7,12,10,5,3,null]},
      haunted_forest: {root:43,tempo:0.61,notes:[0,null,7,6,3,null,1,0,8,null,5,3,1,null,0,null]},
      cemetery: {root:41,tempo:0.67,notes:[0,3,null,7,5,null,3,2,0,null,10,8,7,3,2,null]},
      swamp: {root:46,tempo:0.55,notes:[0,5,8,10,null,8,5,null,0,3,5,null,1,3,0,null]},
      caverns: {root:47,tempo:0.59,notes:[0,null,12,14,7,null,9,null,0,7,16,14,11,9,7,null]},
      ruins: {root:48,tempo:0.51,notes:[0,7,12,null,10,7,5,null,3,5,7,10,12,7,3,null]},
      frozen_mountains: {root:49,tempo:0.62,notes:[0,12,null,19,16,12,null,9,7,null,11,12,16,null,9,7]},
      dragons_territory: {root:43,tempo:0.40,notes:[0,0,7,3,0,12,10,7,0,0,8,5,3,7,3,null]},
      archive: {root:52,tempo:0.55,notes:[0,2,7,9,null,7,4,2,0,2,4,9,7,4,2,null]},
      priory: {root:50,tempo:0.66,notes:[0,null,7,5,3,null,5,7,12,null,10,7,5,2,0,null]},
      port: {root:47,tempo:0.44,notes:[0,5,7,10,12,10,7,null,5,3,5,7,10,7,5,null]},
      market: {root:53,tempo:0.36,notes:[0,5,7,10,7,5,2,null,0,2,7,9,7,5,2,null]}
    };

    const pluckedRegions=new Set(['village','farmers','festival','port','archive','goblin_forest']);
    const midiTone=note=>440*2**((note-69)/12);

    class AudioEngine {
      constructor() {
        this.ctx = null;
        this.muted = false;
        this.region = 'village';
        this.track = '';
        this.nextNote = 0;
        this.step = 0;
        this.voices = 0;
        this.ambience = null;
        this.birdTime = 4;
        this.mooringTime = 3;
        this.paused = false;
      }

      unlock() {
        if (this.muted) return;
        SafeGuard.safeRun('AudioEngine.unlock', () => {
          if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            const ctx = new AC();
            this.ctx = ctx;
            this.buses = {};
            for (const name of ['music','ambience','effects']) {
              const gain = ctx.createGain();
              gain.gain.value = 0;
              gain.connect(ctx.destination);
              this.buses[name] = gain;
            }
            const buffer = ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate);
            const samples = buffer.getChannelData(0);
            let filtered = 0;
            for (let i=0; i<samples.length; i++) {
              filtered = (filtered * 0.96) + (Math.random() - 0.5) * 0.19;
              samples[i] = filtered;
            }
            const noise = ctx.createBufferSource();
            noise.loop = true;
            noise.buffer = buffer;
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = 550;
            const level = ctx.createGain();
            level.gain.value = 0;
            noise.connect(filter);
            filter.connect(level);
            level.connect(this.buses.ambience);
            noise.start();
            this.ambience = {filter,level};
          }
          if (this.ctx?.state === 'suspended') {
            this.ctx.resume().catch(error => SafeGuard.log('WARN','Áudio indisponível neste navegador',error));
          }
          this.applyVolume();
        });
      }

      applyVolume() {
        if (!this.ctx || !this.buses) return;
        const now = this.ctx.currentTime;
        for (const [name,bus] of Object.entries(this.buses)) {
          let factor = this.muted || document.hidden ? 0 : uiSettings[name] / 100;
          if (this.paused && name !== 'effects') factor *= 0.19;
          bus.gain.setTargetAtTime(factor,now,0.1);
        }
      }

      tone(freq, duration, type = 'triangle', volume = 0.055, delay = 0, channel = 'effects') {
        if (this.muted || !this.ctx || this.ctx.state !== 'running' || this.voices >= 24 || !uiSettings[channel]) return;
        SafeGuard.safeRun('AudioEngine.tone', () => {
          const time = this.ctx.currentTime+delay;
          const oscillator = this.ctx.createOscillator();
          const envelope = this.ctx.createGain();
          oscillator.type = type;
          oscillator.frequency.value = freq;
          envelope.gain.setValueAtTime(0.0001,time);
          envelope.gain.exponentialRampToValueAtTime(volume,time+Math.min(0.024,duration/3));
          envelope.gain.exponentialRampToValueAtTime(0.0001,time+duration);
          oscillator.connect(envelope);
          envelope.connect(this.buses[channel]);
          oscillator.onended = () => {
            oscillator.disconnect();
            envelope.disconnect();
            this.voices--;
          };
          oscillator.start(time);
          oscillator.stop(time+duration+0.022);
          this.voices++;
        });
      }

      playUI() {  this.tone(523.25, 0.08, 'triangle', 0.05); this.tone(659.25, 0.12, 'triangle', 0.05, 0.05); }
      playSocialCue(emotion) {
        const pair=emotion==='anger'?[275,223]:['sad','disappointed','distrust'].includes(emotion)?[385,343]
          :['gratitude','relief','joy','enthusiasm'].includes(emotion)?[526,708]:[462,574];
        this.tone(pair[0],.085,'triangle',.022);
        this.tone(pair[1],.11,'sine',.019,.06);
      }
      playWeaponSound(cat) {
        
        if (cat === 'dagger') { this.tone(820, 0.06, 'triangle', 0.055); this.tone(940, 0.06, 'triangle', 0.045, 0.04); }
        else if (cat === 'axe' || cat === 'greatsword') { this.tone(210, 0.16, 'sawtooth', 0.075); this.tone(110, 0.2, 'triangle', 0.07, 0.03); }
        else if (cat === 'bow') { this.tone(680, 0.07, 'sine', 0.06); this.tone(360, 0.11, 'triangle', 0.05, 0.03); }
        else if (cat === 'staff') { this.tone(620, 0.12, 'sine', 0.065); this.tone(932.33, 0.18, 'triangle', 0.05, 0.04); }
        else { this.tone(540, 0.09, 'sawtooth', 0.06); this.tone(240, 0.14, 'triangle', 0.05, 0.03); }
      }
      playBattleCue(art,quiet) {
        const notes={wind:[390,535],shadow:[220,145,330],earth:[106,155],sun:[523,784,1047],
          rain:[740,440,690],rune:[392,587,880],fire:[175,294,392],ice:[620,840,1040]}[art];
        const level=quiet?.021:.037;
        notes.forEach((note,index)=>this.tone(note,.11+index*.035,index?'sine':'triangle',level,index*.052));
      }
      playVictory() { [392,523.25,659.25].forEach((note,i)=>this.tone(note,.28,'triangle',.045,i*.09)); }
      playHit() {  this.tone(160, 0.12, 'square', 0.07); this.tone(92, 0.16, 'sawtooth', 0.06, 0.02); }
      playHurt() {  this.tone(185, 0.14, 'sawtooth', 0.08); this.tone(125, 0.18, 'square', 0.07, 0.04); }
      playBlock() {  this.tone(420, 0.09, 'square', 0.06); this.tone(620, 0.08, 'triangle', 0.05, 0.03); }
      playPotion() {  this.tone(440, 0.1, 'sine', 0.07); this.tone(660, 0.16, 'sine', 0.07, 0.07); }
      playDoor() {  this.tone(180, 0.12, 'triangle', 0.05); this.tone(230, 0.14, 'triangle', 0.04, 0.06); }
      playStep(surface) {
        if(surface==='wet') return this.playSplash();
        const base=surface==='wood'?126:surface==='snow'?166:92;
        const variation=0.92+Math.random()*0.16;
        this.tone(base*variation,0.065,'triangle',0.013);
        if(surface==='snow') this.tone(345*variation,.043,'triangle',.008,.021);
        if(surface==='wood') this.tone(207*variation,0.057,'sine',0.008,0.016);
      }
      playSplash() {  this.tone(280, 0.09, 'sine', 0.03); this.tone(360, 0.11, 'sine', 0.025, 0.04); }
      playRevive() {  [392, 523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, 0.24, 'sine', 0.07, i * 0.07)); }
      playLevelUp() {  [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => this.tone(n, 0.26, 'triangle', 0.08, i * 0.09)); }
      playFestivalFanfare() {
        
        [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5].forEach((n, i) => this.tone(n, 0.22, 'triangle', 0.08, i * 0.08));
      }
      playGhostHowl() {  this.tone(246.94, 0.55, 'sine', 0.04); this.tone(233.08, 0.7, 'sine', 0.035, 0.25); }
      playBell(idx = 0) {
        
        const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
        const f = scale[idx % scale.length];
        this.tone(f, 0.75, 'sine', 0.08);
        this.tone(f * 2, 0.55, 'triangle', 0.04, 0.04);
      }
      playDiscovery() {
        
        [440, 554.37, 659.25, 880].forEach((f, i) => this.tone(f, 0.3, 'sine', 0.075, i * 0.08));
      }
      playSecretHint() {
        
        this.tone(783.99, 0.22, 'sine', 0.02);
        this.tone(1046.5, 0.28, 'sine', 0.018, 0.12);
      }

      playTrailDiscovery(region){
        const root=regionalMusic[region]?.root||50;
        [0,7,12].forEach((delta,i)=>this.tone(midiTone(root+delta+12),.28,'sine',.044,i*.09));
      }

      playQuest() { [392,493.88,587.33,783.99].forEach((note,i) => this.tone(note,0.32,'triangle',0.05,i*0.08)); }
      playTrade() { this.tone(1245,0.09,'sine',0.05); this.tone(1661,0.13,'sine',0.035,0.075); }

      update(dt, nearWater = false, raining = false, atHarbor = false) {
        if (!this.ctx || this.ctx.state !== 'running' || this.muted) return;
        const now = this.ctx.currentTime;
        const region=combatTimeline.engaged?'battle':this.region;
        const track = regionalMusic[region] || regionalMusic.village;
        if (this.track !== region) {
          this.track = region;
          this.step = 0;
          this.nextNote = now + 0.23;
          this.buses.music.gain.setTargetAtTime(0,now,0.07);
        }
        if (now >= this.nextNote) {
          this.buses.music.gain.setTargetAtTime(uiSettings.music/100,now,0.26);
          const pitch = track.notes[this.step % track.notes.length];
          if(pitch!==null){
            const note=midiTone(track.root+pitch);
            this.tone(note,track.tempo*1.02,'triangle',.052,0,'music');
            if(pluckedRegions.has(this.region)){
              this.tone(note*2,.10,'sine',.014,0,'music');
              if(this.step%8===4) this.tone(midiTone(track.root+7),track.tempo*.7,'sine',.023,track.tempo*.36,'music');
            }
          }
          if (this.step % 4 === 0) {
            const bass = this.step % 16 === 8 ? track.root - 7 : track.root - 12;
            this.tone(440*2**((bass-69)/12),track.tempo*2.7,'sine',0.045,0,'music');
          }
          this.step++;
          this.nextNote = now + track.tempo;
        }
        const winter=currentSeasonIdx===3||this.region==='frozen_mountains';
        const wind=weatherState==='Vento Forte'||weatherState==='Nevasca';
        const filterFreq=raining?1900:wind?785:winter?365:atHarbor?710:nearWater?820:440;
        const level=raining?0.20:wind?0.17:winter?0.11:atHarbor?0.21:nearWater?0.18:0.09;
        if (this.ambience.lastLevel!==level || this.ambience.lastFilter!==filterFreq) {
          this.ambience.filter.frequency.setTargetAtTime(filterFreq,now,0.4);
          this.ambience.level.gain.setTargetAtTime(level,now,0.4);
          this.ambience.lastLevel=level;
          this.ambience.lastFilter=filterFreq;
        }
        if(atHarbor && !raining){
          this.mooringTime-=dt;
          if(this.mooringTime<=0){
            this.mooringTime=5+Math.random()*6;
            const pitch=144+Math.random()*26;
            this.tone(pitch,0.26,'triangle',0.022,0,'ambience');
            this.tone(pitch*1.46,0.18,'sine',0.015,0.08,'ambience');
          }
        }
        this.birdTime -= dt;
        if (this.birdTime <= 0) {
          this.birdTime = (currentSeasonIdx===0?5:winter?18:9) + Math.random()*8;
          if (!raining && !wind && daylight > 0.65) {
            const pitch=atHarbor?807+Math.random()*180:1730+Math.random()*140;
            this.tone(pitch,atHarbor?0.24:0.11,'sine',0.015,0,'ambience');
            this.tone(pitch*1.16,0.12,'sine',0.014,0.13,'ambience');
          }
        }
      }
    }

