    const castFrames=/* CAST_FRAMES */ {};
    const castAtlas=new Image();
    const castFrameWidth=48;
    const castFrameHeight=52;
    const castPortraits=new Map();

    function loadCastAtlas() {
      return new Promise(resolve=>{
        castAtlas.onload=()=>resolve(true);
        castAtlas.onerror=()=>{
          SafeGuard.log('WARN','Atlas dos personagens indisponível. Usando os sprites anteriores.');
          resolve(false);
        };
        castAtlas.src=/* CAST_PNG */ '';
      });
    }

    function createCastSprite(id,type,size,spectral=false) {
      if(castAtlas.naturalWidth && Object.hasOwn(castFrames,id)) {
        const sprite=new SpriteEntity(castAtlas,size,spectral);
        sprite.castFrame=castFrames[id];
        return sprite;
      }
      return new SpriteEntity(sprites.getSheet(type),size,spectral);
    }

    function renderCastPortrait(canvas,id,type) {
      const isResident = Object.hasOwn(residentsData.frames,id);
      const sheet = isResident ? residentsAtlas : castAtlas;
      const frame = isResident ? residentsData.frames[id] : castFrames[id];
      if(!frame || !sheet.naturalWidth) {
        sprites.renderPortraitToCanvas(canvas,type);
        return;
      }
      let portrait=castPortraits.get(id);
      if(!portrait) {
        portrait=document.createElement('canvas');
        portrait.width=portrait.height=72;
        const ctx=portrait.getContext('2d');
        ctx.imageSmoothingEnabled=false;
        ctx.fillStyle='#202339';
        ctx.fillRect(0,0,72,72);
        pixelRect(ctx,'#333a51',8,8,56,56);
        pixelRect(ctx,'#45506a',14,15,44,42);
        for(const [x,y] of [[5,5],[61,5],[5,61],[61,61]]) {
          pixelRect(ctx,'#d09c68',x,y,6,2);
          pixelRect(ctx,'#d09c68',x,y,2,6);
        }
        ctx.drawImage(sheet,frame[0]+5,frame[1]+1,39,39,0,8,72,72);
        if (castPortraits.size>=32) castPortraits.delete(castPortraits.keys().next().value);
        castPortraits.set(id,portrait);
      }
      const ctx=canvas.getContext('2d');
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(portrait,0,0,canvas.width,canvas.height);
    }

    const humanDetailSources=/* HUMAN_DETAIL_IMAGES */ {};
    const humanDetailIndex=/* HUMAN_DETAIL_FRAMES */ {};
    const humanDetailCache=new Map();
    function loadHumanDetail(key){
      const id=String(key);
      if(humanDetailCache.has(id))return humanDetailCache.get(id);
      const src=humanDetailSources[id];
      if(!src)return Promise.resolve(null);
      const promise=new Promise(resolve=>{
        const image=new Image();
        image.onload=()=>resolve(image);
        image.onerror=()=>resolve(null);
        image.src=src;
      });
      if(humanDetailCache.size>=3)humanDetailCache.delete(humanDetailCache.keys().next().value);
      humanDetailCache.set(id,promise);
      return promise;
    }
