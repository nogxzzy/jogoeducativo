    const seasonLooks = [
      {id:'spring', name:'Primavera', line:'Cerejeiras floridas e brisa de pétalas.', ink:'#ffbed2', air:'#ffe0ef', weather:['Céu Limpo','Brisa do Vale','Chuva Suave','Névoa Mística'], water:'#bcf4ce9c'},
      {id:'summer', name:'Verão', line:'Luz dourada e água turquesa.', ink:'#ffdc80', air:'#ffde96', weather:['Céu Limpo','Brisa do Vale','Céu Limpo','Chuva Suave','Calor Dourado'], water:'#fff2b7b5'},
      {id:'autumn', name:'Outono', line:'Folhas cobre e manhãs de neblina.', ink:'#ffb177', air:'#ffbb80', weather:['Brisa do Vale','Névoa Mística','Chuva Suave','Céu Limpo','Vento Forte'], water:'#efcca398'},
      {id:'winter', name:'Inverno', line:'Neve, lanternas acesas e ar gelado.', ink:'#bdeaff', air:'#badcff', weather:['Neve Leve','Céu Limpo','Nevasca','Névoa Mística','Chuva Suave'], water:'#c5eaffb5'}
    ];
    const seasonModes = ['auto',...seasonLooks.map(look=>look.id)];
    const worldWeatherNames = new Set(seasonLooks.flatMap(look=>look.weather));
    let seasonSelectionChangedAt = -10;
    let lastSeasonWeather;
    let seasonWeatherIndex = -1;
    let weatherMenuIndex = 0;

    function selectedWorldSeason() {
      return seasonLooks.findIndex(look=>look.id===uiSettings.season);
    }

    function titleSeason(time) {
      const fixed=selectedWorldSeason();
      return fixed>=0 ? fixed : !uiSettings.environment || reducedMotion ? 0 : Math.floor(time/9)%seasonLooks.length;
    }

    function applySeasonChoice(mode, persist=false) {
      if(!seasonModes.includes(mode)) return;
      uiSettings.season=mode;
      const fixed=selectedWorldSeason();
      if(gameRunning && fixed>=0 && fixed!==currentSeasonIdx) setWorldSeason(fixed);
      seasonSelectionChangedAt=performance.now()/1000;
      if(persist) persistSettings();
      document.querySelectorAll('[data-season]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.season===mode)));
      const description=document.getElementById('title-season-note');
      description.textContent=mode==='auto'?'O calendário do vale muda a estação a cada quatro dias.':seasonLooks[fixed].line;
      const preferences=document.getElementById('pref-season');
      if(preferences) preferences.value=mode;
    }

    function advanceSeasonDay() {
      if(uiSettings.season==='auto' && worldDay%4===0) setWorldSeason((currentSeasonIdx+1)%seasonLooks.length);
    }

    function rotateSeasonWeather() {
      const choices=seasonLooks[currentSeasonIdx].weather;
      if(seasonWeatherIndex!==currentSeasonIdx || lastSeasonWeather!==weatherState) {
        weatherMenuIndex=choices.indexOf(weatherState);
        seasonWeatherIndex=currentSeasonIdx;
      }
      weatherMenuIndex=(weatherMenuIndex+1)%choices.length;
      lastSeasonWeather=weatherState=choices[weatherMenuIndex];
    }

    function paintSeasonPreview(time,season) {
      const title=document.getElementById('title-screen');
      const look=seasonLooks[season];
      if(title.dataset.preview!==look.id) {
        title.dataset.preview=look.id;
        title.style.setProperty('--season-ink',look.ink);
        document.getElementById('title-live-season').textContent=look.name;
        seasonSelectionChangedAt=time;
      }
      const veil=document.getElementById('title-season-veil');
      if(reducedMotion || !uiSettings.environment) {
        if(veil.style.opacity!=='0') veil.style.opacity='0';
        return;
      }
      const opacity=String(Math.max(0,Math.min(1,1-(time-seasonSelectionChangedAt)/.5))*.43);
      if(veil.style.opacity!==opacity) veil.style.opacity=opacity;
    }
