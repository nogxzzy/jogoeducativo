    const tilePixels = 16;
    const tilesPerChunk = 12;
    const frontierViewMargin = 5;
    const chunkPixels = tilePixels * tilesPerChunk;
    const groundPalettes = {
      spring: ['#639a59','#61965a','#6aa05b','#4c884d'],
      summer: ['#81ad55','#77a653','#8daf56','#629447'],
      fall: ['#ac9854','#a48d55','#b19f55','#8d794a'],
      winter: ['#aecfca','#a4c6c6','#b4d4cb','#91aeb7'],
      forest: ['#407657','#477e58','#4e855f','#32674f'],
      court: ['#7fa785','#79a386','#86b092','#678d79'],
      farm: ['#8ba858','#87a359','#95ad5c','#6a9455'],
      cemetery: ['#534961','#5d506b','#61576f','#423d54'],
      haunted: ['#485368','#464e62','#505b70','#38465c'],
      swamp: ['#4c7468','#476e64','#567e68','#40605d'],
      ruin: ['#818b65','#798768','#8f946d','#657658'],
      snow: ['#b5dde2','#a6ccdc','#c1e6e6','#8ab1cb'],
      ash: ['#754f61','#6c4958','#825563','#5d4057'],
      cave: ['#54577e','#4b5175','#5d6087','#434c6d'],
      path: ['#d3b783','#c7a879','#debe8a','#b79970'],
      plaza: ['#baa7a0','#b4a398','#c6b5a4','#9c8d8d'],
      bank: ['#cbb783','#c0ad7a','#d2bf8d','#92a173'],
      shallow: ['#4a999a', '#4c9c9c', '#54a5a3', '#67b3a6'],
      water: ['#347e8d', '#337b8b', '#387f90', '#46939e'],
      glen: ['#2e694f','#37795b','#407c55','#285846'],
      ridge: ['#b2d2e8','#b7deea','#d1ebee','#8aaece'],
      edge: ['#344b43', '#30483f', '#384e45', '#2d423c']
    };
    const seasonGrounds = ['spring', 'summer', 'fall', 'winter'];
    const roofPalettes = {
      h_archive:['#457c77','#6aa68e','#345754','#404a47'],
      h_priory:['#8b7770','#ad9888','#645c59','#4f4a46'],
      h_quay:['#648e81','#a1b395','#466658','#394b48'],
      h_keep:['#60649a','#9b98c1','#464978','#3b3e59'],
      h_hamlet:['#b17756','#d6a36b','#875e45','#635140'],
      h_player:['#6b865c','#9cad73','#4a6448','#3f5241'],
      h_elder: ['#ad645e','#d38873','#824e54','#613e4b'],
      h_alchemist: ['#8566a3','#b698c2','#594377','#4d3d61'],
      h_blacksmith: ['#565f69', '#76808a', '#3d4854', '#374047'],
      h_merchant: ['#387f86','#6bb9aa','#30646d','#2d4857'],
      h_bakery: ['#b07952', '#cb9c61', '#885e47', '#674c42'],
      h_knights: ['#5a7697', '#7e9bb1', '#435a78', '#38495c'],
      h_abandoned: ['#64716a', '#8b9381', '#495652', '#3c4642']
    };

    function pixelRect(ctx, color, x, y, w, h) {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    }

    function seededPixel(x, z, seed = 0) {
      let n = Math.imul(x + 463 + seed * 237, 0x45d9f3b) ^ Math.imul(z + 971, 0x27d4eb2d);
      n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
      return (n ^ (n >>> 16)) >>> 0;
    }

    function pixelEllipse(ctx, color, x, y, rx, ry) {
      ctx.fillStyle = color;
      for (let offset = -ry; offset <= ry; offset++) {
        const width = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (offset / (ry + 0.4)) ** 2)));
        ctx.fillRect(Math.round(x) - width, Math.round(y) + offset, width * 2 + 1, 1);
      }
    }

    function pixelLine(ctx, color, x, y, endX, endY, weight = 1) {
      x = Math.round(x); y = Math.round(y); endX = Math.round(endX); endY = Math.round(endY);
      const dx = Math.abs(endX - x), dz = -Math.abs(endY - y);
      const sx = x < endX ? 1 : -1, sz = y < endY ? 1 : -1;
      let error = dx + dz;
      ctx.fillStyle = color;
      while (true) {
        ctx.fillRect(x, y, weight, weight);
        if (x === endX && y === endY) break;
        const doubled = error * 2;
        if (doubled >= dz) { error += dz; x += sx; }
        if (doubled <= dx) { error += dx; y += sz; }
      }
    }

    function groundAt(world, x, z, season) {
      if (Math.abs(x) >= worldLimit || Math.abs(z) >= worldLimit) return 'edge';
      const lakeSq = waterBasinRelief(x,z);
      const river=riverDepth(world,x,z);
      if (lakeSq < .6724 || river < .76) return 'water';
      if (lakeSq < 1 || river < 1) return 'shallow';
      if (lakeSq < 1.21 || river < 1.16) return 'bank';
      if (Math.hypot(x, z - 48) < 8.85) return 'plaza';
      const mainRoad = Math.abs(x - Math.sin(z * 0.09) * 0.46) < 1.75 && z > -88 && z < 72;
      const villageRoad = Math.abs(z - 48 - Math.sin(x * 0.12) * 0.4) < 1.55 && x > -72 && x < 75;
      const northRoad = Math.abs(z + 18 + Math.sin(x * 0.035) * 0.65) < 1.4 && Math.abs(x) < 145;
      if (mainRoad || villageRoad || northRoad) return 'path';
      const landmarkTerrain=specialtyGround(x,z);
      if(landmarkTerrain) return landmarkTerrain;
      if (z < -68) {
        if (x < -55) return 'snow';
        if (x > 55) return 'ash';
        return 'ruin';
      }
      if (z < 13 && x < -109) return 'cemetery';
      if (z < 13 && x < -40) return 'haunted';
      if (z < 13 && x > 105) return 'cave';
      if (z < 13 && x > 42) return 'swamp';
      if (z < 10) return season === 3 ? 'snow' : 'forest';
      if (x > 53 && z > 21) return 'court';
      if (x < -29 && z > 31) return season === 3 ? 'winter' : 'farm';
      return seasonGrounds[season];
    }

    function drawGroundTile(ctx, world, tx, tz, x, y, season) {
      const kind = groundAt(world, tx + 0.5, tz + 0.5, season);
      const random = seededPixel(tx, tz);
      let baseKind = kind;
      const corners = [[0,0],[1,0],[0,1],[1,1]].map(([i,j]) => groundAt(world, tx + i, tz + j, season));
      if (corners.some(corner => corner !== kind)) {
        for (let dz = 0; dz < 4; dz++) {
          for (let dx = 0; dx < 4; dx++) {
            baseKind = groundAt(world, tx + (dx + 0.5) / 4, tz + (dz + 0.5) / 4, season);
            const subX=tx+(dx+0.5)/4,subZ=tz+(dz+0.5)/4;
            const depth=getBankKind(world,subX,subZ);
            const palette=depth>=0?waterColors(subX,subZ,depth):(fidelityGround[baseKind]||groundPalettes[baseKind]);
            pixelRect(ctx,palette[random%3],x+dx*4,y+dz*4,4,4);
            if(depth===2 && seededPixel(tx*4+dx,tz*4+dz,12)%4===0) {
              pixelRect(ctx,'#96cbbb',x+dx*4,y+dz*4+2,3,1);
            }
          }
        }
        return;
      }

      const depth=getBankKind(world,tx+0.5,tz+0.5);
      const colors=depth>=0?waterColors(tx+.5,tz+.5,depth):(fidelityGround[kind]||groundPalettes[kind]);
      const patch=seededPixel(Math.floor(tx/3),Math.floor(tz/3),11);
      pixelRect(ctx,colors[depth>=0 || kind==='plaza'?random%3:(random%5 ? patch%3 : random%3)],x,y,16,16);
      if (kind === 'plaza') {
        const offset = tz % 2 ? 5 : 0;
        pixelRect(ctx,'#8a8976',x,y+15,16,1);
        pixelRect(ctx,'#9c9680',x+offset+3,y+1,1,14);
        pixelRect(ctx,'#cec3a3',x+offset+4,y+2,9-offset,1);
        pixelRect(ctx,colors[3],x+random%9+3,y+8,random%3+1,1);
        if(random%11===0) pixelRect(ctx,'#a8a782',x+1,y+13,5,2);
        return;
      }
      if (kind === 'water' || kind === 'shallow') {
        const dx = (random >>> 6) % 10;
        const dy = (random >>> 10) % 12;
        pixelRect(ctx, colors[3], x + dx, y + dy, 3 + random % 4, 1);
        if (random%4===0) pixelRect(ctx,depth===2?'#9acbb9':'#67aaa475',x+3,y+12,6,1);
        if (season===3 && depth===2 && random%7===0) {
          pixelRect(ctx,'#b9ddea',x+dx,y+dy,5,1);
          pixelRect(ctx,'#ecf4f6',x+dx+2,y+dy-1,2,1);
        }
        if (depth===0 && random%4===1) pixelRect(ctx,'#295c793d',x+2,y+5,12,5);
        return;
      }
      pixelRect(ctx, colors[3], x + 2 + (random >>> 9) % 10, y + 3 + random % 9, 2, 1);
      paintTerrainDetails(ctx,kind,tx,tz,x,y,random);
      paintFidelityGround(ctx,kind,tx,tz,x,y,random);
      paintSeasonGround(ctx,kind,tx,tz,x,y,season,random);
    }

    function makeTreeArt(style, season, patterned) {
      const canvas = document.createElement('canvas');
      canvas.width = 70;
      canvas.height = 72;
      const ctx = canvas.getContext('2d');
      const R = (...args) => pixelRect(ctx, ...args);
      const palette = style === 'pine' ? ['#385f61', '#54878a', '#77aaa4', '#c3ded1']
        : style === 'dark' ? ['#274942', '#3e6552', '#597e5b', '#7f9d70']
        : [['#365e41','#4f8049','#70a053','#98b762'], ['#42633a','#628d4c','#84aa58','#adbf6b'],
          ['#766039','#a68148','#c9a058','#e7bd72'], ['#536f68','#739484','#a0bb9d','#d0dfb8']][season];
      const [edge, shade, middle, light] = palette;
      R('#463d34', 29, 32, 13, 28);
      R('#74583d', 31, 35, 9, 24);
      R('#996f47', 33, 35, 3, 21);
      R('#554338', 28, 56, 4, 5);
      R('#554338', 40, 56, 4, 5);
      if (style === 'pine') {
        for (let level = 3; level >= 0; level--) {
          const cy = 14 + level * 9, span = 8 + level * 5;
          for (let y = 0; y < 16; y++) {
            const half = Math.min(span, Math.floor((y + 2) * span / 12));
            R(edge, 35 - half, cy + y, half * 2, 2);
            if (half > 3) R(y < 10 ? light : middle, 35 - half + 2, cy + y, half + 3, 1);
            if (y % 3 === 0) R(shade, 38, cy + y, Math.max(0, half - 4), 2);
          }
        }
      } else {
        const pieces = patterned ? [[16,30,13,15],[21,18,14,14],[35,14,15,13],[47,23,15,16],[52,35,13,11],[32,36,22,16]]
          : [[18,26,15,14],[28,18,17,15],[42,17,15,13],[51,28,14,14],[29,37,20,12],[45,38,15,11]];
        for (const [cx, cy, rx, ry] of pieces) pixelEllipse(ctx, edge, cx, cy, rx + 1, ry + 1);
        for (const [cx, cy, rx, ry] of pieces) pixelEllipse(ctx, shade, cx, cy - 1, rx, ry);
        for (const [cx, cy, rx, ry] of pieces) {
          pixelEllipse(ctx, middle, cx - 2, cy - 4, rx - 3, ry - 4);
          pixelLine(ctx, light, cx - 5, cy - 6, cx - 1, cy - 7);
          R(light, cx + 2, cy - 4, 3, 2);
        }
        if (season === 0 && style === 'oak') {
          for (const [x,y] of [[13,31],[25,19],[31,31],[42,20],[47,34],[52,24]]) {
            R('#c28ca3', x, y, 3, 2);
            R('#e7bdd2', x + 1, y - 1, 1, 2);
          }
        }
      }
      return canvas;
    }

    function drawHouse(ctx, left, top, width, depth, house, door, interior, night) {
      const R = (...args) => pixelRect(ctx, ...args);
      const floorZ = top + depth;
      const doorW = 19;
      const half = left + width / 2;
      if (interior) {
        R('#4e4336', left, top, width, depth);
        R('#ad8960', left + 3, top + 3, width - 6, depth - 6);
        for (let y = 7; y < depth - 5; y += 6) {
          R('#8f704f', left + 3, top + y, width - 6, 1);
          R('#ba976a', left + 4, top + y + 1, width - 8, 1);
        }
        if (house.prop==='books') {
          for (let shelf=0;shelf<2;shelf++) {
            R('#5d4738',left+6,top+7+shelf*12,width-12,8);
            for (let col=0;col<width-17;col+=4) R(['#ba8268','#e2be7d','#7da09b'][col%3],left+8+col,top+8+shelf*12,2,5);
          }
        } else if (house.prop==='keep' || house.prop==='chapel') {
          R('#5d625b',half-10,top+4,20,13); R('#afa990',half-8,top+4,16,5);
          R(house.prop==='keep'?'#788dab':'#b78665',half-6,top+3,12,4);
        }
        const woven=house.prop==='home' && chronicle.decor==='woven';
        R(woven?'#4a916d':'#804a56', half - 16, top + 22, 31, 22);
        R('#cf9775', half - 14, top + 24, 27, 18);
        R(woven?'#79ae91':'#996274', half - 11, top + 26, 21, 14);
        if (woven) for (let i=0;i<5;i++) R(i%2?'#dfba71':'#56847c',half-10+i*4,top+26,2,14);
        R('#6b5140', left + 9, top + 10, 15, 12);
        R('#bd9162', left + 9, top + 9, 15, 7);
        R('#5a4b43', left + width - 24, top + 7, 14, 22);
        R('#597788', left + width - 22, top + 13, 10, 13);
        R('#e2d6b0', left + width - 22, top + 9, 10, 5);
        R('#675240', half - doorW / 2, floorZ - 5, doorW, 5);
        if (door?.isOpen) R('#c39a61', half - doorW / 2 + 2, floorZ - 4, doorW - 4, 4);
        return;
      }

      const wallTop = floorZ - 21;
      R('#332f2b33', left - 3, top + 5, width + 10, depth + 1);
      R('#6c5241', left, wallTop, width, 21);
      R('#d0b58a', left + 3, wallTop, width - 6, 17);
      R('#ac906c', left + 3, floorZ - 5, width - 6, 3);
      R('#967b60', left + 3, floorZ - 2, width - 6, 2);
      if (house.prop==='keep') {
        for (let x=left+2;x<left+width-5;x+=12) {
          R('#626f78',x,top-10,9,9); R('#8f9b9d',x,top-10,9,2);
        }
      }
      for (const x of [left + 8, left + width - 23]) {
        R('#604d42', x, wallTop + 5, 15, 12);
        R('#e3c189', x + 1, wallTop + 6, 13, 10);
        R(night ? '#e4a360' : '#598f98', x + 3, wallTop + 7, 9, 7);
        R(night ? '#ffda88' : '#a7c9b4', x + 3, wallTop + 7, 5, 2);
        R('#806341', x + 7, wallTop + 7, 1, 7);
        R('#75573f', x, wallTop + 16, 15, 2);
      }
      R('#55413b', half - doorW / 2, wallTop + 2, doorW, 19);
      R(door?.isOpen ? '#343037' : '#936c4a', half - doorW / 2 + 2, wallTop + 4, doorW - 4, 17);
      if (door?.isOpen) {
        const panel = Math.max(4, 17 - Math.floor(((performance.now() / 1000) - (door.openChangedAt ?? 0)) * 64));
        R('#936c4a', half - doorW / 2 + 2, wallTop + 4, panel, 17);
      } else {
        R('#694c3a', half - 4, wallTop + 5, 1, 16);
        R('#694c3a', half + 3, wallTop + 5, 1, 16);
        R('#edc573', half + 4, wallTop + 13, 2, 2);
      }
      paintFidelityRoof(ctx,left,top,width,depth,house,currentSeasonIdx);
      paintFidelityFacade(ctx,left,top,width,depth,house,night);
      if(house.prop==='warehouse'){
        R('#715543',half-13,wallTop+1,26,6);
        R('#e3bf81',half-12,wallTop+2,24,3);
        R('#496f64',half-5,wallTop+3,10,1);
      }
      if (house.prop === 'anvil' || house.prop === 'cauldron' || house.prop === 'bakery') {
        R('#46382f', half - 9, wallTop + 2, 18, 6);
        R('#f2c374', half - 6, wallTop + 4, 12, 2);
      }
    }

    function drawWorldProp(ctx, kind, x, y, options = {}) {
      const R = (c, dx, dz, w, h) => pixelRect(ctx, c, x + dx, y + dz, w, h);
      const E = (c, dx, dz, rx, ry) => pixelEllipse(ctx, c, x + dx, y + dz, rx, ry);
      const dark = '#3e3832', stone = '#8a8c80', brightStone = '#b8b39a';
      switch (kind) {
        case 'well':
          E('#3d453943', 2, 1, 23, 7);
          E('#54554b', 0, -5, 21, 10);
          R('#797b6c', -19, -13, 38, 8);
          for (let x = -17; x <= 15; x += 8) R('#9f9d83', x, -7, 6, 2);
          E('#5b6259', 0, -13, 22, 12);
          E('#b7b199', 0, -15, 21, 11);
          E('#7c8374', 0, -14, 17, 8);
          E('#334f5a', 0, -14, 14, 6);
          E('#45949b', 0, -13, 12, 4);
          R('#80c4bd', -9 + Math.floor(options.time * 3) % 8, -14, 6, 1);
          R('#6b533d', -18, -42, 4, 28);
          R('#6b533d', 14, -42, 4, 28);
          R('#b4825b', -23, -45, 46, 5);
          R('#a07454', -19, -49, 38, 5);
          R('#8c5f49', -15, -53, 30, 4);
          R('#614a40', -23, -41, 46, 3);
          break;
        case 'bench':
          R('#49483a4a', -14, -2, 29, 5);
          R('#624d3e', -13, -6, 3, 7); R('#624d3e', 10, -6, 3, 7);
          R('#a7794f', -15, -10, 30, 6); R('#cd9e65', -14, -10, 28, 2);
          R('#72553e', -13, -15, 26, 4); R('#b88d5a', -13, -16, 26, 2);
          break;
        case 'planter':
          R('#624a40', -13, -8, 26, 9); R('#a27154', -12, -10, 24, 6);
          R('#496442', -11, -11, 22, 3);
          for (let i = 0; i < 5; i++) {
            R('#507344', i * 4 - 9, -16 + i % 2, 2, 6);
            R(options.color, i * 4 - 10, -18 + i % 2, 4, 3);
            R('#f5d59a', i * 4 - 9, -17 + i % 2, 1, 1);
          }
          break;
        case 'chest':
          if (options.open) {
            const lift = Math.min(5,Math.floor(Math.max(0,options.since) * 35));
            R('#58443a', -10, -13-lift, 20, 12); R('#99744f', -9, -12-lift, 18, 5);
            R('#493a33', -9, -9, 18, 6); R('#a47c56', -9, -5, 18, 5);
            R('#cfac6c', -9, -5, 18, 1);
            break;
          }
          R(dark, -10, -13, 20, 12); R(options.color || '#a57249', -9, -12, 18, 10);
          R('#d1a369', -8, -12, 16, 2); R('#5a4938', -9, -7, 18, 2);
          R('#f0ca71', -2, -8, 4, 5); R('#3b312d', 0, -6, 1, 2);
          break;
        case 'bell': {
          R('#635040', -12, -33, 4, 34); R('#635040', 8, -33, 4, 34);
          R('#a47b52', -11, -31, 1, 30); R('#a47b52', 9, -31, 1, 30);
          R('#5f493c', -15, -34, 30, 6); R('#ac8256', -14, -34, 28, 2);
          const swing = Math.round(Math.sin(options.time * 14) * options.swing * 2);
          R('#a27742', -1 + swing, -28, 2, 4);
          R('#e2ad53', -4 + swing, -24, 8, 8); R('#f2d685', -3 + swing, -23, 2, 5);
          R('#955e38', -6 + swing, -17, 12, 3); R('#c6944d', -1 + swing, -14, 2, 2);
          break;
        }
        case 'portal':
          E('#263e453e', 0, 1, 17, 6);
          for (let row = -30; row <= -4; row++) {
            const w = Math.floor(14 * Math.sqrt(1 - ((row + 17) / 14) ** 2));
            R(stone, -w - 1, row, 2 * w + 2, 1);
            if (w > 5) R('#314554', -w + 3, row, 2 * w - 6, 1);
          }
          E(options.color || '#71c4c0', 0, -15, 7, 10);
          E('#496b77', 0, -15, 4, 7);
          R('#ecf0ca', Math.floor(options.time * 4) % 7 - 3, -20, 2, 2);
          R(brightStone, -15, -5, 30, 4);
          break;
        case 'egg':
          E('#52453555', 0, 1, 5, 2);
          E('#a6743d', 0, -5, 5, 6); E('#e5b251', -1, -6, 4, 5);
          R('#ffeb9f', -2, -9, 2, 3);
          break;
        case 'flower':
          R('#446646', 0, -9, 1, 10); R('#6c9153', -3, -5, 3, 2);
          R('#e8b644', -4, -13, 8, 5); R('#ffe18e', -2, -15, 4, 9);
          R('#965d43', -1, -12, 2, 2);
          break;
        case 'book':
          R('#5b635e', -8, -12, 16, 12); R(stone, -10, -12, 20, 4);
          R('#ab6453', -6, -17, 12, 4); R('#e0c091', -5, -14, 10, 2);
          break;
        case 'marker':
        case 'statue':
          R('#4c5554', -8, -13, 16, 13); R(stone, -6, -17, 12, 14);
          R(brightStone, -9, -17, 18, 3);
          E(options.active ? options.color : '#718a8a', 0, -23, 4, 6);
          if (options.active) R('#e9f2c2', -1, -26, 2, 2);
          break;
        case 'clue':
          R('#684b3c', -4, -10, 8, 10); R('#e7bb6a', -3, -9, 6, 7); R('#956c4d', -2, -6, 4, 1);
          break;
        case 'rock':
          E('#384847', 0, -3, 11, 8); E('#667870', -1, -6, 10, 7);
          R('#8d9e85', -5, -10, 7, 2); R('#566750', 3, -6, 5, 3);
          break;
        case 'tomb':
          R('#424c50', -10, -3, 21, 5); R('#777f82', -6, -19, 13, 18);
          R('#9eaaa3', -4, -21, 9, 2); R('#9caaa0', -5, -19, 2, 12);
          R('#4c6263', -2, -15, 4, 6);
          break;
        case 'column':
          R('#5f6556', -11, -3, 22, 5); R(stone, -8, -25, 16, 23);
          R('#a9a992', -8, -23, 4, 17); R('#6c7362', 4, -23, 4, 17);
          R('#a5a48d', -11, -28, 22, 5); R('#83876f', -11, -25, 22, 2);
          break;
        case 'crystal':
          E('#465a664e', 0, 0, 17, 5);
          for (let r = 0; r < 20; r++) {
            const spread = Math.min(8, Math.floor((r + 2) / 1.52));
            R('#437d8f', -spread, r - 23, spread * 2 + 1, 1);
            R(r % 4 === 0 ? '#a8e0ce' : '#70c6b7', -spread + 1, r - 23, spread, 1);
          }
          R('#b3f0d7', -1, -20, 2, 9);
          break;
        case 'spire':
          E('#593938', 0, 1, 15, 5);
          for (let r = 0; r < 27; r++) {
            const spread = Math.min(13, Math.floor((r + 2) * 0.53));
            R('#4d3e47', -spread, r - 28, spread * 2, 1);
            R('#775056', -spread + 1, r - 28, spread, 1);
          }
          R('#d77455', -3, -15, 2, 6); R('#df9b62', -4, -11, 2, 3);
          break;
        case 'lantern':
          R('#604438', -1, -19, 2, 18);
          R('#743e3d', -5, -19, 10, 11); R('#ed895a', -4, -18, 8, 8);
          R('#f3bf6f', -1, -17, 2, 6); R('#a65343', -3, -9, 6, 1);
          break;
        case 'stall': {
          R('#5c4739', -22, -21, 3, 21); R('#5c4739', 19, -21, 3, 21);
          R('#946f4f', -21, -11, 42, 12); R('#d6ae6f', -23, -12, 46, 3);
          for (let i = 0; i < 8; i++) R(i % 2 ? '#f4dba6' : options.color, -24 + i * 6, -24, 6, 11);
          R('#93664b', -24, -14, 48, 2);
          break;
        }
        case 'sign':
          R('#836048', -2, -22, 4, 23); R('#674b40', -13, -24, 26, 11);
          R('#c0945c', -12, -23, 24, 8); R('#654d42', -6, -20, 12, 2);
          R('#654d42', 4, -21, 3, 4);
          break;
      }
    }

    const villageProps = [
      ['well', 0, 49.05], ['bench', -4.8, 48], ['bench', 4.8, 48], ['bench', 0, 41.5],
      ['planter', -7, 46, '#e09a98'], ['planter', 7, 46, '#e6c170'],
      ['planter', -7, 51, '#bd9fc9'], ['planter', 7, 51, '#9ec4c2'], ['sign', 2.8, 28],
      ['rock', 35, 39.2], ['rock', 33.15, 39.9], ['rock', 37.2, 39.85], ['rock', 35.7, 38.4]
    ];
    const festivalStalls = [[-8, 42, '#a65a67'], [7, 43, '#518e88'], [8, 53, '#c69a52'], [-8, 54, '#7a6e92']];
    const animalPalettes = {
      Galinha: ['#684d3a','#eee2bb','#f8efcf'], Vaca: ['#50463f','#d9d2b3','#f4ead4'],
      Ovelha: ['#656558','#d0cbb7','#e9dfc1'], Porco: ['#8b5861','#d38d8b','#efa99c'],
      Cavalo: ['#594038','#9f6b4c','#c38b5a'], Cachorro: ['#6a5242','#bd8b50','#e2b974'],
      Gato: ['#414452','#6a7887','#95a0a0'], Pato: ['#645448','#eadcae','#fff0bb']
    };
    const cropColors = ['#d2b96c','#d6bd63','#e08f53','#b48a5e','#d4824f','#ca625b','#c76157'];
    const asColor = value => '#' + value.toString(16).padStart(6, '0');

    function drawAnimal(ctx, species, x, y, facing, moving, time, adorned = false) {
      const [outline, base, light] = animalPalettes[species] || animalPalettes.Gato;
      const small = species === 'Galinha' || species === 'Gato' || species === 'Pato';
      const bodyW = species === 'Cavalo' || species === 'Vaca' ? 20 : small ? 10 : 15;
      const bodyH = species === 'Cavalo' ? 14 : small ? 7 : 11;
      const foot = moving && Math.floor(time * 8) % 2 ? 2 : 0;
      pixelEllipse(ctx, '#253e3760', x, y + 1, bodyW / 2 + 2, 3);
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(facing, 1);
      const R = (...args) => pixelRect(ctx, ...args);
      R(outline, -bodyW / 3 - foot, -4, 3, 5);
      R(outline, bodyW / 4 + foot, -5, 3, 6);
      pixelEllipse(ctx, outline, -1, -bodyH / 2 - 3, Math.floor(bodyW / 2), Math.floor(bodyH / 2 + 1));
      pixelEllipse(ctx, base, -2, -bodyH / 2 - 4, Math.floor(bodyW / 2 - 1), Math.floor(bodyH / 2 - 1));
      R(light, -bodyW / 3, -bodyH - 2, bodyW / 3, 2);
      if (species === 'Vaca') {
        R('#6c5950', -6, -12, 5, 6); R('#6c5950', 1, -9, 4, 4);
      }
      if (species === 'Ovelha') {
        for (let i = -6; i < 4; i += 4) R(light, i, -11 + i % 3, 3, 3);
      }
      R(outline, bodyW / 4 - 1, -bodyH - 5, small ? 9 : 12, small ? 8 : 11);
      R(light, bodyW / 4, -bodyH - 4, small ? 7 : 10, small ? 6 : 9);
      R('#2f3637', bodyW / 4 + 4, -bodyH - 3, 1, 2);
      if (species === 'Galinha' || species === 'Pato') {
        R('#d9984a', bodyW / 4 + 6, -bodyH - 2, 4, 2);
        R(species === 'Pato' ? '#efcf68' : '#cb6356', bodyW / 4, -bodyH - 7, 4, 3);
      } else {
        R(outline, bodyW / 4 + 1, -bodyH - 7, 3, 3);
      }
      if (adorned) R('#c75d73', bodyW / 4, -bodyH + 4, 3, 4);
      ctx.restore();
    }

    class PixelPainter {
      constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.setAttribute('aria-label', 'Mundo de Chronos');
        this.ctx = this.canvas.getContext('2d');
        if (!this.ctx) throw new Error('Canvas 2D indisponível');
        this.chunks = new Map();
        this.treeArt = new Map();
        this.harborArt = new Map();
        this.facadeArt = new Map();
        this.lightArt = new Map();
        this.plantSites = new Map();
        this.rainRipples = [];
        this.groundSeason = 0;
        this.frame = 0;
        this.zoom = 1;
        this.left = 0;
        this.top = 0;
        this.screenWidth = 1;
        this.screenHeight = 1;
        this.width = this.height = 1;
      }

      resize(width, height, viewHeight) {
        this.screenWidth = width;
        this.screenHeight = height;
        this.height=Math.max(1,Math.min(viewHeight,height));
        this.width=Math.max(1,this.height*width/height);
        const resolution=uiSettings.resolution/100;
        this.canvas.width=Math.max(1,Math.round(this.width*resolution));
        this.canvas.height=Math.max(1,Math.round(this.height*resolution));
        this.ctx.setTransform(this.canvas.width/this.width,0,0,this.canvas.height/this.height,0,0);
        this.ctx.imageSmoothingEnabled=false;
      }

      centerAt(center,remastered=Boolean(this.remaster&&!this.remaster.canvas.hidden)) {
        const limit=(worldLimit+frontierViewMargin)*tilePixels;
        if(!remastered){
          this.left=Math.min(limit-this.width,Math.round(Math.max(-limit,center.x*tilePixels-this.width/2)));
          this.top=Math.min(limit-this.height,Math.round(Math.max(-limit,center.z*tilePixels-this.height/2)));
          return;
        }
        const bounds=reliefWorldHalfExtents(this.width/(2*this.zoom),this.height/(2*this.zoom));
        const halfX=Math.min(limit,bounds.x),halfZ=Math.min(limit,bounds.z);
        const x=Math.max(-limit+halfX,Math.min(limit-halfX,center.x*tilePixels));
        const z=Math.max(-limit+halfZ,Math.min(limit-halfZ,center.z*tilePixels));
        this.left=x-this.width/2;
        this.top=z-this.height/2;
      }

      remasterScene() {
        if (uiSettings.renderer !== 'classic' && this.remaster === undefined) {
          try {
            this.remaster=new RemasterScene();
            this.canvas.before(this.remaster.canvas);
          } catch (error) {
            this.remaster=null;
            SafeGuard.log('WARN','Renderizador 2.5D indisponível. Usando modo clássico.',error);
          }
        }
        const selection=uiSettings.renderer;
        const active=this.remaster&&!this.remaster.lost
          &&(selection==='webgl'||selection==='auto'&&(!this.remaster.software||showStudioGeometry));
        if(active&&!this.remaster.ready) {
          try {
            this.remaster.initialize();
          } catch(error) {
            this.remaster.lost=true;
            this.remaster.canvas.hidden=true;
            SafeGuard.log('WARN','Não foi possível iniciar os materiais 2.5D',error);
            return null;
          }
        }
        if(this.remaster) this.remaster.canvas.hidden=!active;
        return active?this.remaster:null;
      }

      snapshot() {
        if (!this.remaster || this.remaster.canvas.hidden) return this.canvas.toDataURL('image/png');
        this.render(world,photoView?.focus||cameraFocus,currentSeasonIdx,performance.now()*.001);
        const output=document.createElement('canvas');
        output.width=this.remaster.canvas.width;
        output.height=this.remaster.canvas.height;
        const ctx=output.getContext('2d');
        ctx.imageSmoothingEnabled=false;
        if(!this.remaster.canvas.hidden) ctx.drawImage(this.remaster.canvas,0,0);
        ctx.drawImage(this.canvas,0,0,output.width,output.height);
        return output.toDataURL('image/png');
      }

      screenPosition(pos, above = 0) {
        const cx=(this.left+this.width/2)/tilePixels,cz=(this.top+this.height/2)/tilePixels;
        const remastered=this.remaster&&!this.remaster.canvas.hidden;
        const point=remastered?projectRelief(pos.x,pos.z,cx,cz,reliefFoot(world,pos.x,pos.z)):{x:pos.x-cx,z:pos.z-cz};
        return {
          x: (point.x*tilePixels*this.zoom+this.width/2)*this.screenWidth/this.width,
          y: ((point.z*tilePixels-above)*this.zoom+this.height/2)*this.screenHeight/this.height
        };
      }

      worldPosition(clientX, clientY) {
        const cx=(this.left+this.width/2)/tilePixels,cz=(this.top+this.height/2)/tilePixels;
        const rect=this.canvas.getBoundingClientRect();
        const dx=((clientX-rect.left)/rect.width-.5)*this.width/(tilePixels*this.zoom);
        const dz=((clientY-rect.top)/rect.height-.5)*this.height/(tilePixels*this.zoom);
        if(this.remaster&&!this.remaster.canvas.hidden) {
          return reliefPickGround(world,cx,cz,dx,dz);
        }
        return new WorldPoint(cx+dx,cz+dz);
      }

      paintWorldPlane(draw) {
        const ctx=this.ctx;
        ctx.save();
        ctx.translate(this.width/2,this.height/2);
        ctx.transform(reliefYawCos,reliefYawSin*reliefGroundScale,-reliefYawSin,reliefYawCos*reliefGroundScale,0,0);
        ctx.translate(-this.width/2,-this.height/2);
        draw();
        ctx.restore();
      }

      groundPlanePoint(x,z) {
        const projected=this.remaster&&!this.remaster.canvas.hidden;
        const lift=projected?reliefFoot(world,x,z)*reliefHeightScale/reliefGroundScale:0;
        return {x:(x-lift*reliefYawSin)*tilePixels-this.left,y:(z-lift*reliefYawCos)*tilePixels-this.top};
      }

      chunkAt(world, cx, cz, season) {
        const key = `${season}/${cx}/${cz}`;
        if (this.chunks.has(key)) {
          const cached = this.chunks.get(key);
          this.chunks.delete(key);
          this.chunks.set(key, cached);
          return cached;
        }
        const canvas=makeGroundChunk(world,cx,cz,season);
        this.chunks.set(key, canvas);
        if (this.chunks.size > 56) this.chunks.delete(this.chunks.keys().next().value);
        return canvas;
      }

      visible(worldX, worldZ, pad = 70) {
        let x=worldX*tilePixels-this.left,y=worldZ*tilePixels-this.top;
        if(this.remaster&&!this.remaster.canvas.hidden) {
          const ground=projectRelief(x,y,this.width/2,this.height/2);
          x=ground.x+this.width/2;
          y=ground.z+this.height/2;
        }
        const offsetX=this.width/2*(1-1/this.zoom),offsetY=this.height/2*(1-1/this.zoom);
        return x >= offsetX-pad && x <= this.width-offsetX+pad && y >= offsetY-pad && y <= this.height-offsetY+pad;
      }

      drawGround(world, season, time) {
        const ctx = this.ctx;
        this.groundSeason=season;
        this.rainRipples.length=0;
        for (let cz = Math.floor(this.top / chunkPixels); cz <= Math.floor((this.top + this.height) / chunkPixels); cz++) {
          for (let cx = Math.floor(this.left / chunkPixels); cx <= Math.floor((this.left + this.width) / chunkPixels); cx++) {
            const chunk=this.chunkAt(world,cx,cz,season);
            ctx.drawImage(chunk,cx*chunkPixels-this.left,cz*chunkPixels-this.top);
            if(uiSettings.reflections===2 && weatherState==='Chuva Suave') this.rainRipples.push(...chunk.rainRipples);
          }
        }
        paintLandscapeGround(this,time);
        paintWaterPatterns(this,time,landscapeReady());
        paintFidelityWater(this,world,time,this.visualPreview);
        paintLivingWater(this,world,time);
        drawHarborGround(this,time);
        paintMarketInlay(this);
        drawFrontierPeaks(this,season);
        for (const bx of bridgeCenters) {
          const z = world.getRiverZ(bx);
          if (!this.visible(bx, z, 100)) continue;
          const x = Math.round((bx - 3.33) * tilePixels) - this.left;
          const y = Math.round((z - 4.5) * tilePixels) - this.top;
          if (bx===0) {
            const masonry=harborCanvas(this,'stoneBridge',makeFidelityBridge);
            ctx.drawImage(masonry,x-4,y-3);
            continue;
          }
          const w = 106, h = 144;
          pixelRect(ctx, '#465b5370', x + 3, y + 3, w + 4, h);
          pixelRect(ctx, '#775842', x, y, w, h);
          for (let i = 0; i < h; i += 6) {
            pixelRect(ctx, i % 4 ? '#a37d54' : '#b48e5b', x + 2, y + i, w - 4, 5);
            pixelRect(ctx, '#c59b64', x + 2, y + i, w - 4, 1);
          }
          for (const side of [x, x + w - 4]) {
            pixelRect(ctx, '#624c3e', side, y - 2, 4, h + 4);
            pixelRect(ctx, '#d3a772', side, y - 2, 1, h + 3);
            for (let i = 4; i < h; i += 22) pixelRect(ctx, '#684f3b', side - 2, y + i, 8, 6);
          }
        }
        if (world.invisibleIslandUnlocked && this.visible(52, 16)) {
          const x = 52 * tilePixels - this.left;
          const y = 14 * tilePixels - this.top;
          for (let i = -16; i < 14 * tilePixels; i += 6) {
            pixelRect(ctx, '#317c88', x - 16, y + i, 33, 6);
            pixelRect(ctx, i % 4 ? '#79bcbb' : '#a0d5c5', x - 14, y + i, 29, 4);
          }
          pixelEllipse(ctx, '#69ac91', x, y - 10, 34, 24);
          pixelEllipse(ctx, '#aad2a4', x - 1, y - 13, 28, 20);
        }
      }

      drawAmbientWater(time) {
        if (landscapeReady() || !this.visible(35,48,190)) return;
        const ctx = this.ctx;
        for (let i = 0; i < 11; i++) {
          const angle = i * Math.PI * 2 / 11;
          const x = (35 + Math.cos(angle) * 8.25) * tilePixels - this.left;
          const y = (48 + Math.sin(angle) * 6.15) * tilePixels - this.top;
          pixelEllipse(ctx, '#356e68', x, y, i % 3 + 4, 3);
          pixelRect(ctx, '#7ead78', x - 3, y - 2, 5, 3);
          if (i % 4 === 0) pixelRect(ctx, '#e2b2bb', x, y - 4, 3, 2);
        }
        for (let i = 0; i < 7; i++) {
          const angle = time * (i % 2 ? 0.65 : -0.52) + i * 2.37;
          const x = (35 + Math.cos(angle) * (i % 3 + 3)) * tilePixels - this.left;
          const y = (48 + Math.sin(angle) * (i % 4 + 1.6)) * tilePixels - this.top;
          const dir = Math.sign(Math.sin(angle)) || 1;
          pixelRect(ctx, '#64ab9c', x - 2, y, 5, 2);
          pixelRect(ctx, '#b1bd85', x - dir * 2, y, 2, 1);
        }
      }

      drawFireworks(time) {
        if (!this.visible(0, 41, 135) || !uiSettings.particles || !uiSettings.camera) return;
        for (let i = 0; i < 4; i++) {
          const phase = (time * 0.64 + i * 0.28) % 1;
          const x = (i * 4 - 6) * tilePixels - this.left;
          const y = (40 + i % 2) * tilePixels - this.top;
          const color = ['#e7ac70', '#ed9c9b', '#9fede0', '#e3c887'][i];
          for (let dot = 0; dot < 8; dot++) {
            const angle = dot * Math.PI / 4 + i * 0.17;
            const radius = 3 + phase * 23;
            pixelRect(this.ctx, phase < 0.77 ? color : color + '65', x + Math.cos(angle) * radius,
              y + Math.sin(angle) * radius + phase * phase * 6, 2, 2);
          }
        }
      }

      render(world, center, season, time, preview = false) {
        const ctx=this.ctx;
        try {
          this.drawFrame(world,center,season,time,preview);
        } catch(error) {
          const scene=this.remaster;
          if(!scene||scene.canvas.hidden) throw error;
          this.ctx=ctx;
          ctx.restore();
          scene.lost=true;
          scene.canvas.hidden=true;
          SafeGuard.log('WARN','O renderizador 2.5D voltou ao modo clássico',error);
          this.drawFrame(world,center,season,time,preview);
        }
      }

      drawFrame(world, center, season, time, preview) {
        const scene=this.remasterScene();
        this.zoom=(scene?1.16:1)*(preview||!uiSettings.camera||reducedMotion?1:combatCameraZoom);
        this.centerAt(center,Boolean(scene));
        if (!preview && uiSettings.camera && cameraPulse > 0) {
          this.left += Math.round(Math.sin(time*43) * cameraPulse);
          this.top += Math.round(Math.cos(time*36) * cameraPulse * 0.6);
        }
        let ctx = this.ctx;
        const mainContext=ctx;
        if(scene) ctx.clearRect(0,0,this.width,this.height);
        ctx.save();
        if(this.zoom!==1){
          ctx.translate(this.width/2,this.height/2);
          ctx.scale(this.zoom,this.zoom);
          ctx.translate(-this.width/2,-this.height/2);
        }
        const hour = worldClockMinutes / 60;
        const night = !preview && (hour >= 19 || hour < 5.65);
        this.visualPreview=preview;
        sampleFidelitySun(hour,preview);
        let indoor=false;
        const queue = [];
        if(scene){
          this.groundSeason=season;
          scene.begin(this,world,season,time,night,preview);
        } else {
          this.drawGround(world, season, time);
          this.drawAmbientWater(uiSettings.environment?time:0);
          paintFidelityGroundShadows(this,world,preview);
          drawRuinsArena(this);
        }
        if (!preview) {
          if(scene) this.paintWorldPlane(()=>drawBattleTelegraphs(this));
          else drawBattleTelegraphs(this);
        }
        if(scene) this.ctx=ctx=scene.atlasContext;
        const add = (x, z, draw, pad = 70, billboard = null, actorInfo = null) => {
          if (this.visible(x, z, pad)) queue.push({ x, z, draw, pad, billboard, actorInfo });
        };

        queueHarborDetails(this,add,time,Boolean(scene));
        if(!scene) addFidelityWaterwheel(this,add,time);
        drawExpeditionStones(this,add,time);
        if(!preview) {drawEchoPlaces(this,add,time);drawInfinityRestPlaces(this,add,time);}
        queueRuinsBraziers(this,add,time);
        queueLandscape(this,add,time,preview,scene);
        paintPlazaBunting(this,time,add);
        if(!scene) paintFidelityPlants(this,add,time,preview);
        for (const house of world.houses) {
          const inside = !preview && player.pos.x > house.minX && player.pos.x < house.maxX
            && player.pos.z > house.minZ && player.pos.z < house.maxZ;
          if (!this.visible(house.x, house.z, 135)) continue;
          const door = world.doors.find(d => d.id === `door_${house.id}`);
          if(scene) {
            scene.house(house,door,inside);
            if(inside) indoor=true;
            else if (house.id!=='h_abandoned'&&uiSettings.environment) {
              add(house.x+house.w*.31,house.z-house.d*.21,(x,y)=>{
                drawChimneySmoke(ctx,x,y-(house.id==='h_alchemist'?96:75),time,(house.x%7+7)/14);
              },110);
            }
            continue;
          }
          const paint = () => {
            const left = house.minX * tilePixels - this.left;
            const top = house.minZ * tilePixels - this.top;
            const width = Math.round(house.w * tilePixels);
            if(inside) indoor=true;
            houseFacade(this,house,door,inside,night,left,top,width,Math.round(house.d*tilePixels));
            paintSeasonHouse(ctx,house,left,top,width,Math.round(house.d*tilePixels),season,inside,night,time);
            if (!inside && house.id !== 'h_abandoned' && uiSettings.environment) drawChimneySmoke(ctx,left+width*0.72+5,top-14,time,(house.x%7+7)/14);
          };
          if (inside) paint();
          else add(house.x, house.maxZ, paint, 135);
        }

        if(!scene) for (const tree of world.trees) {
          add(tree.x, tree.z, (x, y) => {
            ctx.save();
            if (!preview) {
              const behind=pos=>pos.z<tree.z&&tree.z-pos.z<4&&Math.abs(pos.x-tree.x)<1.75;
              if (behind(player.pos)||(duoEnabled&&behind(partyCompanion.pos))) ctx.globalAlpha=.54;
            }
            pixelEllipse(ctx,'#273e4360',x,y,Math.round(15*tree.size),4);
            if (!(tree.style==='pine'&&season===3&&renderVibrantTree(this,tree,x,y,season,time))) {
              drawFidelityTree(this,tree,x,y,season,time);
            }
            ctx.restore();
          });
        }

        const prop = (kind,x,z,options) => {
          if(!this.visible(x,z)) return;
          if(scene?.prop(kind,x,z,options)) return;
          add(x,z,(cx,cy)=>{
            if(kind==='well' && landscapeReady()){
              landSprite(ctx,'well',cx,cy+7,1);
              if(uiSettings.environment) pixelRect(ctx,'#b4ead4b0',cx-13+Math.floor(time*9)%22,cy-15,6,1);
            }else drawWorldProp(ctx,kind,cx,cy,{time,...options});
          });
        };
        for (const [kind, x, z, color] of villageProps) prop(kind, x, z, { color });
        paintLandmarks(this,add,prop,time);
        for (const bell of world.bells) prop('bell', bell.x, bell.z, { swing: bell.swingTimer });
        for (const statue of world.statues) prop('statue', statue.x, statue.z, { active: statue.active, color: asColor(statue.color) });
        for (const rune of world.moonRunes) prop('statue', rune.x, rune.z, { active: rune.lit || night, color: '#98cce3' });
        for (const portal of world.portals) prop('portal', portal.x, portal.z, { color: asColor(portal.color) });
        for (const chest of world.chests) prop('chest', chest.x, chest.z, {open:chest.opened, since:time - (chest.openedAt ?? 0)});
        prop('chest', world.impossibleChest.x, world.impossibleChest.z, { color: '#90729d' });
        for (const flower of world.rareFlowers) if (!flower.collected) prop('flower', flower.x, flower.z);
        for (const clue of world.farmerClues) if (!clue.found) prop('clue', clue.x, clue.z);
        for (const note of world.riverInscriptions) prop('marker', note.x, note.z, { active: note.read, color: '#8fd4c5' });
        for (const [field, color] of [['devRoomPortal','#92cfb5'],['nightDoor','#8da0ce'],['mirage','#e4c988']]) {
          const gate = world[field];
          if (gate.visible) prop('portal', gate.x, gate.z, { color });
        }
        prop('book', world.secretBook.x, world.secretBook.z);
        prop('statue', world.allyAltar.x, world.allyAltar.z, { active: spectralAlly.active, color: '#79c4d0' });
        if (world.invisibleIslandUnlocked) prop('crystal', 52, 13.6);
        if (world.villageUpgrades.watchtower) {
          prop('lantern', -3.3, 25);
          prop('lantern', 3.3, 25);
        }
        if (world.villageUpgrades.fountain) prop('crystal', 0, 47.3);
        if(scene&&this.visible(world.watchingTree.x,world.watchingTree.z,120)) scene.watchingTree(world.watchingTree);
        else if(!scene) add(world.watchingTree.x, world.watchingTree.z, (x, y) => {
          const key = `${season}/dark/true`;
          if (!this.treeArt.has(key)) this.treeArt.set(key, makeTreeArt('dark', season, true));
          ctx.drawImage(this.treeArt.get(key), x - 42, y - 68, 84, 82);
          const look = Math.sign(player.pos.x - world.watchingTree.x) * 2;
          pixelRect(ctx, '#e1d283', x - 6 + look, y - 24, 3, 3);
          pixelRect(ctx, '#e1d283', x + 3 + look, y - 24, 3, 3);
        });

        for (const point of regionalProps) prop(point.kind, point.x, point.z);
        for (const site of activitySites) {
          if (site.kind==='garden') {
            prop('planter',site.x,site.z,{color:chronicle.garden?.growth>=1 ? '#eaca82' : '#779b66'});
          } else if (site.kind==='mine') prop('rock',site.x,site.z);
          else if (site.kind==='fish') {
            add(site.x,site.z,(x,y)=>{
              for (let i=0;i<5;i++) pixelRect(ctx,i%2?'#9a734b':'#b68d5c',x-12,y+i*3-8,24,2);
              pixelRect(ctx,'#715239',x-12,y-10,3,19);
              pixelRect(ctx,'#715239',x+9,y-10,3,19);
            });
          } else prop('sign',site.x,site.z);
        }
        for (const [left, right, top, bottom] of [[-67,-53,33,45],[55,73,55,67]]) {
          for (const z of [top, bottom]) {
            for (let x = left; x <= right + 0.1; x += 2.2) {
              add(x, z, (px, py) => {
                pixelRect(ctx, '#4c483c', px - 1, py - 13, 4, 14);
                pixelRect(ctx, '#bb9061', px, py - 12, 2, 12);
              });
            }
          }
          for (const x of [left, right]) {
            for (let z = top + 2.2; z < bottom; z += 2.2) {
              if (x === right && Math.abs(z - (top + bottom) / 2) < 1.4) continue;
              add(x, z, (px, py) => {
                pixelRect(ctx, '#4c483c', px - 1, py - 13, 4, 14);
                pixelRect(ctx, '#bb9061', px, py - 12, 2, 12);
              });
            }
          }
        }

        for (const crop of world.crops) {
          if (!this.visible(crop.x, crop.z)) continue;
          const x = Math.round(crop.x * tilePixels - this.left);
          const y = Math.round(crop.z * tilePixels - this.top);
          if(scene) {
            const base=reliefFoot(world,crop.x,crop.z);
            scene.object('crop/'+crop.x+'/'+crop.z,mesh=>mesh.slab(crop.x,base-.085,crop.z,2.2,.13,2.1,'#84684e',R.soil),false,false);
          } else {
            pixelRect(ctx, '#726047', x - 18, y - 17, 36, 34);
            pixelRect(ctx, '#9b7a50', x - 16, y - 15, 32, 30);
            for (let row = -12; row <= 12; row += 8) pixelRect(ctx, '#7d6248', x - 15, y + row, 30, 2);
          }
          add(crop.x, crop.z, (px, py) => {
            if(paintOrchardCrop(this,crop,px,py,time)) return;
            const h = Math.round(6 + crop.growth * 6);
            const color = cropColors[cropKeys.indexOf(crop.cropKey)];
            for (let j = -1; j <= 1; j++) {
              const tx = px + j * 9, ty = py + (j % 2) * 4;
              pixelRect(ctx, '#497247', tx, ty - h, 2, h + 2);
              pixelRect(ctx, '#719b55', tx - 3, ty - h + 4, 7, 2);
              if (crop.growth >= 0.68) pixelRect(ctx, color, tx - 2, ty - h - 2, 5, 4);
            }
          });
        }

        for (const animal of world.animals) add(animal.pos.x, animal.pos.z, (x, y) => {
          if (!drawRemasterAnimal(ctx, animal, animal.species, x, y, time, world.festivalDecorated, night, false,
            animal.moving, animal.target)) drawAnimal(ctx, animal.species, x, y, animal.facing, animal.moving, time, world.festivalDecorated);
        },70,null,{shadow:true,spriteSize:(faunaScales[animal.species]||40)/tilePixels});
        const duck = world.duck;
        const nextDuckStop = duck.waypoints[duck.stepIdx + 1];
        const duckMoving = !duck.completed && Math.hypot(player.pos.x - duck.pos.x, player.pos.z - duck.pos.z) <= 4.2
          && nextDuckStop && Math.hypot(nextDuckStop.x - duck.pos.x, nextDuckStop.z - duck.pos.z) > .25;
        add(duck.pos.x, duck.pos.z, (x, y) => {
          if (!drawRemasterAnimal(ctx, duck, 'Pato', x, y, time, false, night, world.isWaterAt(duck.pos.x, duck.pos.z),
            duckMoving, nextDuckStop)) drawAnimal(ctx, 'Pato', x, y, duck.facing, !duck.completed, time);
        },70,null,{shadow:!world.isWaterAt(duck.pos.x,duck.pos.z),spriteSize:31/tilePixels});
        if (world.festivalDecorated) {
          for (const [x, z, color] of festivalStalls) prop('stall', x, z, { color });
          for (let i = 0; i < 14; i++) {
            const angle = i * Math.PI / 7;
            prop('lantern', Math.cos(angle) * 10.2, 48 + Math.sin(angle) * 10.2);
          }
          prop('stall', 0, 36, { color: '#af6963' });
        }
        if (festivalState.phase === 'active') {
          for (const egg of world.festivalEggs) if (!egg.found) prop('egg', egg.x, egg.z);
        }

        const actor = (entry, main = false) => {
          if (!entry.sprite?.visible) return;
          const spritePixels=Math.round(entry.sprite.size*tilePixels);
          const swimming=world.isWaterAt(entry.pos.x,entry.pos.z);
          const actorInfo=scene?{essential:main||entry===partyCompanion||entry===focusedInteraction?.obj,
            shadow:!swimming,spriteSize:entry.sprite.size}:null;
          add(entry.pos.x, entry.pos.z, (x, y) => {
            if (main||entry===partyCompanion||entry.social) paintWaterSilhouette(this,entry,x,y,time);
            if (swimming) {
              pixelEllipse(ctx, '#7bbdb18a', x, y + 1, 9, 3);
              pixelEllipse(ctx, '#397c88', x, y, 6, 1);
            } else if(!scene) {
              if (actorShadowVisible(entry)) fidelityShadow(ctx,x,y,entry.boss?19:12,entry.sprite.size*14,'actor');
              pixelEllipse(ctx, '#23364579', x, y, entry.boss ? 12 : 8, 3);
            }
            const hero=main||entry===partyCompanion;
            const living=(hero || Boolean(entry.social)) && !entry.sprite.spectral;
            if(living && !entry.breathProfile) entry.breathProfile=actorBreathProfile(hero?entry.outfit:entry.id);
            const profile=living?entry.breathProfile:null;
            const pose=actorIdlePose(profile,time,entry.sprite.state,entry.genesis && !currentDialogueNPC);
            const lift=entry.livingReaction?.emphatic && uiSettings.environment && time>=entry.livingReaction.time && time-entry.livingReaction.time<.24 ? 1 : 0;
            const drawn=hero&&drawCombatPose(this,entry,x,y-lift,time,swimming)
              ||entry.kind&&entry.cast&&drawRemasterEnemy(ctx,entry,x,y-lift,swimming);
            if (!drawn) entry.sprite.draw(ctx,x,y-lift,tilePixels,swimming,pose,living,entry.kind&&entry.cast?combatTimeline.active:0);
            if(living) drawActorClimate(this,entry,profile,x,y,time,season,hour,preview,swimming);
            if(!preview) paintActorReaction(ctx,entry,x,y,Math.round(entry.sprite.size*tilePixels),time);
            if (entry.maxHp && entry.hp < entry.maxHp && entry.state !== 'DEAD') {
              const w = entry.boss ? 27 : 19;
              const top = y - Math.round(entry.sprite.size * 12) - 3;
              pixelRect(ctx, '#3c3a40', x - w / 2, top, w, 4);
              pixelRect(ctx, entry.ghost ? '#7ac6ce' : '#d47e79', x - w / 2 + 1, top + 1, Math.round((w - 2) * entry.hp / entry.maxHp), 2);
            }
            if (!preview && entry.genesis && entry.gesture>0 && uiSettings.environment && !currentDialogueNPC) {
              const t = y - Math.round(entry.sprite.size*13) - 12;
              pixelRect(ctx,'#273347',x-7,t,14,7);
              pixelRect(ctx,'#273347',x-4,t+7,3,2);
              for (let dot=0;dot<3;dot++) pixelRect(ctx,'#f3dca4',x-4+3*dot,t+3,2,1);
            }
            if (entry.id === 'elder' && !preview && quests[0].status !== 'completed' && !currentDialogueNPC) {
              pixelRect(ctx, '#494139', x - 2, y - 44, 5, 9);
              pixelRect(ctx, '#ffe393', x - 1, y - 43, 3, 4);
              pixelRect(ctx, '#ffe393', x - 1, y - 37, 3, 1);
            }
            if (main && player.blocking && !drawn) {
              pixelRect(ctx, '#aececd', x - 11, y - 17, 3, 11);
              pixelRect(ctx, '#e5d198', x - 12, y - 19, 5, 3);
            }
          },70,[Math.max(76,spritePixels+40),Math.max(85,spritePixels+50),Math.max(67,spritePixels+33)],actorInfo);
        };
        for (const npc of legacyResidents) actor(npc);
        const halfWidth=this.width/(2*tilePixels*this.zoom),halfHeight=this.height/(2*tilePixels*this.zoom);
        const radius=scene?reliefWorldHalfExtents(halfWidth,halfHeight):{x:halfWidth,z:halfHeight};
        const residentsOnScreen=collectResidents(center.x,center.z,radius.x+5,radius.z+5,renderResidentCandidates);
        for (const npc of residentsOnScreen) if (this.visible(npc.pos.x,npc.pos.z,70)) actor(npc);
        if (!preview) {
          for (const enemy of enemies) actor(enemy);
          if (spectralAlly.active) actor(spectralAlly);
          if (duoEnabled) actor(partyCompanion);
          actor(player, true);
        }

        queue.sort((a, b) => a.z - b.z);
        if(scene) {
          scene.render(queue);
          this.ctx=ctx=mainContext;
        } else {
          for (const item of queue) item.draw(Math.round(item.x * tilePixels - this.left), Math.round(item.z * tilePixels - this.top));
        }
        if (this.visible(35,40.4) && uiSettings.environment) {
          const x = 35 * tilePixels - this.left;
          const y = 40 * tilePixels - this.top;
          for (let i = 0; i < 7; i++) {
            const offset = (Math.floor(time * 20 + i * 9) % 21);
            pixelRect(ctx, i % 2 ? '#a3d9cc' : '#7abcb9', x + i * 2 - 7, y - 13 + offset, 2, 5);
          }
          pixelEllipse(ctx, '#a0d1c2ac', x, y + 15, 11, 3);
        }

        const drawWorldEffects=()=>{
          if (!preview) { this.drawCombat(); drawBattleArt(this,time); }
          paintHarborBirds(this,time);
        };
        if(scene) this.paintWorldPlane(drawWorldEffects);
        else drawWorldEffects();
        if(!scene) paintFidelityAtmosphere(this,time,preview,indoor);
        if(scene) this.paintWorldPlane(()=>drawSkyAndLights(this,time,preview,true));
        else drawSkyAndLights(this,time,preview,true);
        if(scene&&showStudioGeometry) paintStudioGeometry(this,scene);
        else if(scene) paintRemasterEffects(this,scene,time,preview);
        paintIceSky(this,time,preview);
        paintFlyingLife(this,time,preview);
        if (night && world.festivalDecorated) this.drawFireworks(time);
        drawLivingWeather(this,season,time,preview);
        paintBreathClouds(this,time);
        if (!preview) drawActionFeedback(this,time);
        ctx.restore();
        this.frame++;
      }

      drawCombat() {
        const ctx = this.ctx;
        for (const projectile of projectiles) {
          if (!this.visible(projectile.pos.x,projectile.pos.z,40)) continue;
          const anchor=this.groundPlanePoint(projectile.pos.x,projectile.pos.z);
          const x=anchor.x,y=anchor.y-11;
          const enchanted=projectile.kind==='link';
          const color=projectile.kind==='staff'?'#d0a1ed':projectile.kind==='special'?'#94d9d2':enchanted?'#a8f3d9':'#f4d290';
          if (combatEffectTier<2 && uiSettings.particles)
            pixelLine(ctx,color,x-projectile.vx*.59,y-projectile.vz*.59,x,y,enchanted?3:1);
          const length=Math.hypot(projectile.vx,projectile.vz)||1;
          pixelLine(ctx,'#203038',x-projectile.vx*9/length,y-projectile.vz*9/length,x,y,4);
          pixelLine(ctx,color,x-projectile.vx*8/length,y-projectile.vz*8/length,x,y,2);
          pixelRect(ctx,'#fff4cb',x-1,y-1,3,3);
          if (enchanted && combatEffectTier===0) {
            pixelRect(ctx,'#9bd1e5',x-projectile.vz*.22,y+projectile.vx*.22,3,3);
            pixelRect(ctx,'#e9d0ff',x+projectile.vz*.22,y-projectile.vx*.22,2,2);
          }
        }
        for (const slash of combatEffects) {
          const anchor=this.groundPlanePoint(slash.pos.x,slash.pos.z);
          const x=anchor.x,y=anchor.y-8;
          const radius = slash.scale * (20 + (0.22 - slash.life) * 42);
          ctx.save();
          ctx.globalAlpha = Math.min(1, slash.life * 7);
          let prevX, prevY;
          for (let k = -5; k <= 5; k++) {
            const angle = slash.facing + k * 0.145;
            const endX = x + Math.sin(angle) * radius;
            const endY = y + Math.cos(angle) * radius;
            if (prevX !== undefined) pixelLine(ctx, asColor(slash.color), prevX, prevY, endX, endY, 2);
            prevX = endX; prevY = endY;
          }
          ctx.restore();
        }
      }


    }

    const regionalProps = [
      ...worldLayout.colliders.filter(c => c.z < 12 && c.radius >= 0.5
        && !worldLayout.trees.some(t => t.x === c.x && t.z === c.z)
        && !worldLayout.statues.some(s => s.x === c.x && s.z === c.z)
        && (c.x !== -18 || c.z !== -22))
        .map(c => ({ x: c.x, z: c.z,
          kind: c.z < -85 && c.x > 55 ? 'spire' : c.z < -56 && Math.abs(c.x) < 19 ? 'column'
            : c.x > 112 && c.z > -60 ? 'crystal' : c.x < -57 && c.z > -56 ? 'tomb' : 'rock'
        })),
      { x: -4, z: 29.5, kind: 'sign' }, { x: 5.1, z: -12, kind: 'rock' },
      { x: -65, z: 48, kind: 'lantern' }, { x: 64, z: 47, kind: 'sign' }
    ];

    /* =========================================================================
     * 6. JOGADOR, PROJÉTEIS, EFEITOS DE COMBATE, ALIADO ESPECTRAL & NPCs
     * ========================================================================= */
