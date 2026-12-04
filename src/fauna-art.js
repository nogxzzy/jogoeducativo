    const faunaAtlasLayout = /* FAUNA_LAYOUT */ {};
    const faunaAtlasSource = /* FAUNA_WEBP */ '';
    const faunaAtlasImage = new Image();
    if (faunaAtlasSource) faunaAtlasImage.src = faunaAtlasSource;

    const faunaScales = {Galinha:31, Vaca:57, Ovelha:44, Porco:42, Cavalo:65, Cachorro:43, Gato:32, Pato:31};
    const faunaGaitRate = {Galinha:7.7, Vaca:5.0, Ovelha:6.2, Porco:6.6, Cavalo:4.7, Cachorro:7.0, Gato:7.4, Pato:6.5};
    const faunaPoseCycle = [0, 0, 0, 1, 0, 0, 9, 0, 0, 6, 7, 6];

    function drawFaunaFrame(ctx, name, x, y, facing, pose, size, alpha = 1, waterline = 0) {
      const series = faunaAtlasLayout.frames?.[name];
      if (!series || !faunaAtlasImage.complete || !faunaAtlasImage.naturalWidth) return false;
      const [start, count] = series, {cell, columns, pivot} = faunaAtlasLayout;
      const angle = facing - (ctx === painter?.remaster?.atlasContext ? reliefYaw : 0);
      const direction = (Math.round(angle / (Math.PI / 4)) % 8 + 8) % 8;
      const mirror = direction > 4;
      const index = start + (mirror ? 8 - direction : direction) * count + Math.min(count - 1, pose);
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y));
      ctx.scale(mirror ? -1 : 1, 1);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';
      ctx.globalAlpha *= alpha;
      if (waterline) {
        ctx.beginPath();
        ctx.rect(-size, -size, size * 2, size - waterline);
        ctx.clip();
      }
      ctx.drawImage(faunaAtlasImage, (index % columns) * cell, Math.floor(index / columns) * cell, cell, cell,
        -size * pivot[0] / cell, -size * pivot[1] / cell, size, size);
      ctx.restore();
      return true;
    }

    function drawRemasterAnimal(ctx, animal, species, x, y, time, decorated, night, swimming, moving, destination) {
      const size = faunaScales[species];
      if (!size || !faunaAtlasImage.naturalWidth) return false;
      const deckX = destination ? destination.x - animal.pos.x : 0;
      const deckZ = destination ? destination.z - animal.pos.z : 0;
      const hasHeading = Math.hypot(deckX, deckZ) > .025;
      const angle = hasHeading ? Math.atan2(deckX, deckZ) : Math.PI * .5 * (animal.facing || 1);
      const phase = time + (animal.id?.charCodeAt(animal.id.length - 1) || 13) * .32;
      let pose = 0;
      if (swimming && species === 'Pato') pose = moving ? 6 + (Math.floor(phase * 4) & 1) : 6;
      else if (moving) pose = 2 + (Math.floor(phase * faunaGaitRate[species]) & 3);
      else if (uiSettings.environment && !reducedMotion) {
        const resting = night && (species === 'Gato' || species === 'Galinha' || species === 'Cachorro');
        pose = resting ? 8 : faunaPoseCycle[Math.floor(phase * 1.75) % faunaPoseCycle.length];
      }
      const name = species === 'Galinha' && animal.id === 'animal_1' ? 'GalinhaClara' : species;
      if (swimming && species === 'Pato') {
        pixelEllipse(ctx, '#8fbdac60', x, y + 1, 8, 2);
        if (moving) pixelEllipse(ctx, '#c2cab381', x - Math.sign(Math.sin(angle))*4, y + 2, 6, 1);
      } else if(ctx!==painter?.remaster?.atlasContext) pixelEllipse(ctx, '#233c3460', x, y + 1, Math.round(size * .22), 3);
      const drawn = drawFaunaFrame(ctx, name, x, y, angle, pose, size);
      if (drawn && decorated && !swimming) {
        const offset = Math.sin(angle - (ctx === painter?.remaster?.atlasContext ? reliefYaw : 0));
        const knotX = x + Math.round(size * .16 * offset), knotY = y - Math.round(size * .39);
        pixelRect(ctx, '#884a54', knotX - 1, knotY, 4, 2);
        pixelRect(ctx, '#e6ad7a', knotX, knotY, 2, 1);
      }
      return drawn;
    }

    function drawRemasterEnemy(ctx, enemy, x, y, swimming) {
      const name = (enemy.id === 'ignis' || enemy.id === 'sem-cabeca') ? enemy.id : enemy.kind;
      const {sprite, state, cast} = enemy;
      let pose;
      if (state === 'DEAD' || sprite.state === 'dead') pose = 13;
      else if (sprite.state === 'hurt') pose = 12;
      else if (state === 'WINDUP' && cast?.move) pose = cast.remaining > (cast.duration || cast.move.wind) * .47 ? 6 : 7;
      else if (sprite.state === 'cast') pose = sprite.timer < .11 ? 6 : 8;
      else if (sprite.state === 'attack') pose = sprite.timer < .085 ? 8 : sprite.timer < .16 ? 9 : 10;
      else if (state === 'RECOVER') pose = 11;
      else if (sprite.state === 'walk') pose = 2 + (Math.floor(sprite.timer * Math.max(5, enemy.speed * 2.35)) & 3);
      else pose = reducedMotion ? 0 : Math.floor(sprite.timer * 1.85) & 1;
      const size = Math.round(sprite.size * tilePixels * (enemy.boss ? 1.36 : 1.25));
      return drawFaunaFrame(ctx, name, x, y, sprite.facing, pose, size, enemy.ghost ? .84 : 1,
        swimming ? Math.round(size * .12) : 0);
    }
