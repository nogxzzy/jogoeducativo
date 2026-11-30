    // Coordinates share the simulation's x/z grid. Heights are purely visual.
    // One orthonormal camera basis for meshes, billboards, overlays and input.
    const reliefPitch = 55*Math.PI/180;
    const reliefGroundScale = Math.sin(reliefPitch);
    const reliefHeightScale = Math.cos(reliefPitch);
    const reliefDepthRange = 125;
    const remasterMaterial = { ground:0, stone:1, timber:2, plaster:3, tile:4, leaf:5, light:6, cloth:7, water:8, grass:9, soil:10, metal:11, paving:12 };
    const R = remasterMaterial;
    const remasterColors = new Map();

    function meshColor(hex) {
      if (Array.isArray(hex)) return hex;
      if (!remasterColors.has(hex)) {
        const n = parseInt(hex.slice(1),16);
        remasterColors.set(hex, [n>>16&255,n>>8&255,n&255].map(channel => (channel/255)**2.2));
      }
      return remasterColors.get(hex);
    }

    function reliefHeight(world,x,z) {
      const river=riverDepth(world,x,z), lake=waterBasinRelief(x,z);
      const natural=Math.sin(x*.21+z*.12)*.09 + Math.sin(z*.37-x*.15)*.066;
      const wooded=Math.max(0,1-Math.hypot((x+20)/23,(z+31)/23));
      const forest=wooded*(.30+Math.sin(x*.27+z*.39)*.22);
      const alpine=z < -80 ? Math.max(0,1-Math.hypot((x+102)/48,(z+119)/40))*.64 : 0;
      const bank = Math.min(river,Math.sqrt(lake));
      return bank<1.25 ? Math.max(0,bank-1)*natural-.73*Math.max(0,1-bank/1.25) : natural+forest+alpine;
    }

    function reliefSurfaceAt(world,x,z) {
      // Match the two triangles in each one-unit terrain cell.
      const ix=Math.floor(x),iz=Math.floor(z),dx=x-ix,dz=z-iz;
      const a=reliefHeight(world,ix,iz),c=reliefHeight(world,ix+1,iz+1);
      if(dx>=dz) return a*(1-dx)+reliefHeight(world,ix+1,iz)*(dx-dz)+c*dz;
      return a*(1-dz)+c*dx+reliefHeight(world,ix,iz+1)*(dz-dx);
    }

    const reliefFoundations=new WeakMap();
    function reliefFoundation(world,house) {
      const cached=reliefFoundations.get(house);
      if(cached) return cached;
      let bottom=Infinity,top=-Infinity;
      const w=Math.ceil(house.w),d=Math.ceil(house.d);
      for(let i=0;i<=w;i++) for(let j=0;j<=d;j++){
        const x=house.minX+house.w*i/w,z=house.minZ+house.d*j/d;
        const ground=reliefSurfaceAt(world,x,z);
        bottom=Math.min(bottom,ground);
        top=Math.max(top,ground);
      }
      const foundation={bottom:bottom-.13,floor:top+.11};
      reliefFoundations.set(house,foundation);
      return foundation;
    }

    function reliefFoot(world,x,z) {
      if (world.isBridgeAt(x,z)||world.isCrystalCrossing(x,z)) return .11;
      if (isHarborDeck(x,z)) return .18;
      if (world.isWaterAt(x,z)) return -.14;
      const interior=world.houses.find(h=>x>h.minX&&x<h.maxX&&z>h.minZ&&z<h.maxZ);
      if(interior) return reliefFoundation(world,interior).floor;
      return reliefSurfaceAt(world,x,z);
    }

    function projectRelief(x,z,centerX,centerZ,height=0) {
      const dz=z-centerZ;
      return {x:x-centerX,z:dz*reliefGroundScale-height*reliefHeightScale,
        depth:-(dz*reliefHeightScale+height*reliefGroundScale)/reliefDepthRange};
    }

    function reliefRayGroundZ(world,x,plane) {
      const ratio=reliefHeightScale/reliefGroundScale;
      let ground=plane;
      for(let i=0;i<8;i++) ground=plane+ratio*reliefSurfaceAt(world,x,ground);
      // Decks, water and room floors lie on constant heights and can overlap
      // the projected terrain at their edges. Choose the frontmost valid hit.
      const levels=[-.14,.11,.18];
      for(const house of world.houses){
        if(x<=house.minX||x>=house.maxX||plane<house.minZ-2||plane>house.maxZ+2)continue;
        levels.push(reliefFoundation(world,house).floor);
      }
      const residual=z=>z-plane-ratio*reliefFoot(world,x,z);
      const correct=z=>Math.abs(residual(z))<.001;
      let hit=correct(ground)?ground:-Infinity;
      for(const height of levels){
        const z=plane+ratio*height;
        if(z>hit&&correct(z)) hit=z;
      }
      if(Number.isFinite(hit)) return hit;
      // The vertical step between surfaces projects to a small interval. A
      // click there should land on the edge rather than bounce between floors.
      let lo=plane-2,hi=plane+2;
      for(let i=0;i<16;i++){
        const z=(lo+hi)/2;
        if(residual(z)>0)hi=z;
        else lo=z;
      }
      return Math.abs(residual(lo))<=Math.abs(residual(hi))?lo:hi;
    }

    class RemasterMesh {
      constructor() { this.vertices=[]; }

      triangle(a,b,c,color,material) {
        const [r,g,bl]=meshColor(color);
        this.vertices.push(...a,r,g,bl,material,...b,r,g,bl,material,...c,r,g,bl,material);
      }

      quad(a,b,c,d,color,material) {
        this.triangle(a,b,c,color,material);
        this.triangle(a,c,d,color,material);
      }

      slab(x,y,z,w,h,d,color,m) {
        const x0=x-w/2,x1=x+w/2,y1=y+h,z0=z-d/2,z1=z+d/2;
        const a=[x0,y,z0],b=[x1,y,z0],c=[x1,y,z1],e=[x0,y,z1];
        const f=[x0,y1,z0],g=[x1,y1,z0],i=[x1,y1,z1],j=[x0,y1,z1];
        this.quad(a,f,g,b,color,m); this.quad(b,g,i,c,color,m);
        this.quad(c,i,j,e,color,m); this.quad(e,j,f,a,color,m);
        this.quad(f,j,i,g,color,m);
      }

      between(a,b,ra,rb,side,color,mat,phase=0) {
        const direction=b.map((value,i)=>value-a[i]);
        const length=Math.hypot(...direction)||1;
        const axis=direction.map(value=>value/length);
        const tangent=Math.abs(axis[1])>.9?[1,0,0]:[-axis[2],0,axis[0]];
        const len=Math.hypot(...tangent)||1;
        const u=tangent.map(value=>value/len);
        const v=[axis[1]*u[2]-axis[2]*u[1],axis[2]*u[0]-axis[0]*u[2],axis[0]*u[1]-axis[1]*u[0]];
        const ring=(point,r,i)=>point.map((value,j)=>value+r*(u[j]*Math.cos(i/side*2*Math.PI+phase)+v[j]*Math.sin(i/side*2*Math.PI+phase)));
        for(let i=0;i<side;i++) {
          const p=ring(a,ra,i),q=ring(a,ra,i+1),r=ring(b,rb,i+1),s=ring(b,rb,i);
          this.quad(p,q,r,s,color,mat);
          if(rb) this.triangle(b,s,r,color,mat);
        }
      }

      pile(x,y,z,width,height,depth,color,material,seed,detail=12) {
        const paint=meshColor(color);
        const rings=[[0,.58],[.24,1],[.63,.92],[.87,.62],[1,.17]];
        const vertices=rings.map(([rise,spread],level)=>Array.from({length:detail},(_,i)=>{
          const angle=(i+level*.27)*Math.PI*2/detail+seed;
          const bump=.83+((seededPixel(i,level,seed)%100)/100)*.34;
          const drift=(seed%5-2)*rise*.035;
          return [x+width*(Math.cos(angle)*spread*bump+drift),y+height*(rise+.043*Math.sin(angle*3+seed)),z+depth*(Math.sin(angle)*spread*bump-drift)];
        }));
        for(let j=0;j<vertices.length-1;j++) for(let i=0;i<detail;i++) {
          const k=(i+1)%detail;
          const gain=.84+(seededPixel(i,j,seed+5)%31)/100;
          const shade=paint.map(value=>value*gain);
          this.quad(vertices[j][i],vertices[j+1][i],vertices[j+1][k],vertices[j][k],shade,material);
        }
        for(let i=0;i<detail;i++) this.triangle([x,y+height,z],vertices[4][(i+1)%detail],vertices[4][i],paint,material);
      }
    }

    function meshWindow(mesh,x,y,z,w,h,lit) {
      const frame='#5b4234', recess='#233841', glass=lit?'#fbc485':'#729693';
      mesh.slab(x,y-.075,z,w+.24,h+.19,.13,frame,R.timber);
      mesh.slab(x,y+.045,z+.073,w,h-.04,.03,recess,R.metal);
      for (const offset of [-1,1]) mesh.slab(x+offset*w*.235,y+.12,z+.095,w*.37,h-.24,.01,glass,lit?R.light:R.metal);
      mesh.slab(x,y+h*.47,z+.101,w,.048,.025,frame,R.timber);
      mesh.slab(x,y-.095,z+.077,w+.36,.09,.27,'#b3a185',R.stone);
    }

    const studioHouseStyles={
      market:{roof:'#598680',wall:'#ccb59a',height:2.92,rise:1.96,shop:true},
      cottage:{roof:'#9e6b56',wall:'#d9c09a',height:2.50,rise:2.03},
      workshop:{roof:'#585b69',wall:'#bd9e7d',height:2.66,rise:1.54},
      stone:{roof:'#627784',wall:'#a8a79c',height:3.22,rise:1.85,stone:true},
      lodge:{roof:'#6c7758',wall:'#a89771',height:2.33,rise:1.33,stone:true}
    };

    function meshHouse(mesh,house,y,open,inside,night,bottom=y-.15,season=0) {
      const {x,z,id,w,d}=house;
      const a=x-w/2,b=x+w/2,n=z-d/2,s=z+d/2;
      const civic=['h_priory','h_archive','h_keep','h_knights'].includes(id);
      const tower=id==='h_alchemist';
      const style=studioHouseStyles[house.studio];
      const store=['h_merchant','h_quay','h_bakery'].includes(id)||style?.shop;
      const iron=id==='h_blacksmith';
      const h=style?.height??(tower?4.15:civic?3.62:iron?2.65:3.05);
      const tile=meshColor(style?.roof||(roofPalettes[id]||roofPalettes.h_hamlet)[0]);
      const roof=season===3?tile.map((value,index)=>value*.69+[.12,.155,.17][index]):tile;
      const wall=style?.wall||(civic?'#c3b79e':iron?'#a99989':store?'#d5b58b':'#dfc9a2');
      const wallMaterial=style?.stone?R.stone:R.plaster;
      const oak='#674838', stone='#9b927f', sill=y;
      const doorWidth=1.74;
      const front=(x0,x1,base,top,mat,color)=>mesh.quad([x0,base,s],[x1,base,s],[x1,top,s],[x0,top,s],color,mat);
      mesh.slab(x,bottom,z,w+.16,sill-bottom,d+.16,stone,R.stone);
      if (inside) {
        mesh.slab(x,sill-.07,z,w-.16,.07,d-.16,'#9b7550',R.timber);
        mesh.slab(x,sill,n+.1,w,.65,.22,stone,R.stone);
        for(const side of [a,b]) mesh.slab(side,sill,z,.19,.60,d,stone,R.stone);
        mesh.slab(a+.89,sill,n+.65,1.19,1.15,.55,oak,R.timber);
        for(let i=0;i<6;i++) mesh.slab(a+.45+i*.165,sill+.81,n+.96,.12,.27,.14,i%2?'#7f9174':'#ab7051',R.cloth);
        mesh.slab(b-.95,sill,n+1.23,1.02,.76,.85,'#936444',R.timber);
        mesh.slab(b-.95,sill+.72,n+1.23,1.13,.09,.95,'#c19a6c',R.timber);
        mesh.slab(x,sill+.007,z+.8,1.54,.012,2.37,'#636487',R.cloth);
        return;
      }
      for(const px of [a,b]) mesh.slab(px,sill,z,.17,h,d,wall,wallMaterial);
      mesh.slab(x,sill,n,w,h,.19,wall,wallMaterial);
      front(a,x-doorWidth/2,sill,sill+h,wallMaterial,wall);
      front(x+doorWidth/2,b,sill,sill+h,wallMaterial,wall);
      front(x-doorWidth/2,x+doorWidth/2,sill+2.01,sill+h,wallMaterial,wall);
      if (!open) mesh.slab(x,sill,s-.11,1.53,2.03,.14,'#79503b',R.timber);
      else mesh.slab(x-.72,sill,s-.65,.12,2,1.30,'#79503b',R.timber);
      for(const px of [a+.1,b-.1,x-.86,x+.86]) mesh.slab(px,sill,s+.015,.17,Math.abs(px-x)<1?2.1:h,.23,oak,R.timber);
      mesh.slab(x,sill+1.96,s+.02,1.96,.23,.27,oak,R.timber);
      const stepBase=Math.min(sill-.07,bottom+.05);
      mesh.slab(x,stepBase,s+.30,2.03,sill-stepBase-.065,.60,stone,R.stone);
      mesh.slab(x,sill-.14,s+.11,1.86,.14,.44,'#b4a38a',R.stone);
      if (!open) mesh.slab(x+.53,sill+.99,s-.007,.11,.14,.12,'#c59b59',R.metal);
      for(const side of [-1,1]) {
        const px=x+side*w*.32;
        meshWindow(mesh,px,sill+1.03,s+.084,civic?.76:.84,civic?1.39:1.05,night&&id!=='h_abandoned');
        mesh.slab(px,sill+.84,s+.255,1.10,.15,.37,iron?stone:oak,iron?R.stone:R.timber);
        if(!iron) for(let bloom=0;bloom<5;bloom++) {
          mesh.pile(px+(bloom-2)*.16,sill+.96,s+.30,.14,.22,.12,side<0?'#7e8d54':'#9f854c',R.grass,bloom+5,5);
          mesh.slab(px+(bloom-2)*.16,sill+1.16,s+.30,.08,.05,.08,bloom%2?'#ca8a82':'#e1ac6d',R.cloth);
        }
      }
      for (const level of [.07,h-.15]) mesh.slab(x,sill+level,s+.037,w+.12,.12,.23,oak,R.timber);
      const eave=sill+h,peak=eave+(style?.rise??(tower?3:iron?1.72:2.16)),over=.43;
      const facets=[[a-over,eave-.12],[a+.1,eave+.18],[x-w*.27,eave+(peak-eave)*.63],[x,peak],[x+w*.27,eave+(peak-eave)*.63],[b-.1,eave+.18],[b+over,eave-.12]];
      for(let i=0;i<facets.length-1;i++) {
        const [lx,ly]=facets[i],[rx,ry]=facets[i+1];
        const overhang=store?.58:iron?.63:over;
        mesh.quad([lx,ly,n-over],[lx,ly,s+overhang],[rx,ry,s+overhang],[rx,ry,n-over],roof,R.tile);
        const wallLeft=Math.max(a,lx),wallRight=Math.min(b,rx);
        const roofAt=value=>ly+(ry-ly)*(value-lx)/(rx-lx);
        if(wallLeft<wallRight){
          for(const edge of [s,n]) mesh.quad([wallLeft,eave-.015,edge],[wallRight,eave-.015,edge],
            [wallRight,roofAt(wallRight),edge],[wallLeft,roofAt(wallLeft),edge],wall,R.plaster);
        }
        mesh.between([lx,ly,s+overhang],[rx,ry,s+overhang],.10,.105,6,'#4c3832',R.timber);
      }
      mesh.between([x,peak+.025,n-.44],[x,peak+.025,s+.44],.10,.10,7,roof,R.tile);
      meshWindow(mesh,x,eave+.37,s+.12,tower?.75:.56,.65,night&&civic);
      mesh.slab(x+w*.31,eave-.1,z-d*.21,.57,peak-eave+.84,.68,iron?'#8a8279':'#a6816b',R.stone);
      mesh.slab(x+w*.31,peak+.72,z-d*.21,.75,.16,.83,'#776758',R.stone);
      if (!civic) for(const side of [-1,1]){
        const px=x+side*w*.43;
        mesh.between([px,sill+.16,s+.064],[px-side*.52,sill+.79,s+.064],.069,.062,5,oak,R.timber);
        mesh.between([px,sill+h-.16,s+.065],[px-side*.55,sill+h-.68,s+.065],.076,.068,5,oak,R.timber);
      }
      if (store||iron) {
        const sign=store?'#9b7650':'#625e56';
        mesh.slab(x-w*.30,eave-.37,s+.50,1.27,.42,.10,sign,R.timber);
        mesh.slab(x-w*.30,eave+.03,s+.30,1.45,.085,.68,oak,R.timber);
        mesh.slab(x-w*.30,eave-.24,s+.559,.55,.12,.015,'#ead1a0',R.metal);
        if (store) {
          mesh.quad([a,eave-.42,s+.14],[a+1.92,eave-.42,s+.14],[a+1.92,eave-.79,s+1.08],[a,eave-.79,s+1.08],roof,R.cloth);
          mesh.slab(a+.96,eave-.82,s+1.07,1.92,.055,.097,'#b69b79',R.cloth);
        }
      }
      if(tower){
        const px=x-w*.27,pz=z-d*.18,base=eave+.33,top=peak+1.29;
        mesh.between([px,base,pz],[px,top,pz],.76,.76,8,'#ab9ead',R.stone,.39);
        mesh.between([px,top-.07,pz],[px,top+2.03,pz],.92,.04,8,roof,R.tile,.39);
        mesh.between([px,top+1.94,pz],[px,top+2.3,pz],.028,.018,6,'#cba773',R.metal);
        meshWindow(mesh,px,top-.99,pz+.67,.45,.61,night);
      }
      if(id==='h_priory'||id==='h_archive'){
        for(const side of [-1,1]){
          const px=x+side*.99;
          mesh.between([px,y+.12,s+.51],[px,sill+2.22,s+.51],.125,.108,9,stone,R.stone);
        }
        mesh.quad([x-1.25,sill+2.35,s-.13],[x+1.25,sill+2.35,s-.13],
          [x+1.25,sill+2.12,s+.76],[x-1.25,sill+2.12,s+.76],roof,R.tile);
      }
      if(id==='h_keep') for(const side of [-1,1]) {
        const px=x+side*(w*.49);
        mesh.between([px,y,n+.41],[px,eave+.31,n+.41],.82,.76,9,stone,R.stone,.28);
        mesh.between([px,eave+.29,n+.41],[px,eave+1.78,n+.41],.91,.04,9,roof,R.tile,.28);
      }
    }

    const treeSeasonColors={
      oak:['#66905d','#789952','#b49a55','#748982'],
      dark:['#365d54','#416e57','#846949','#626d78'],
      pine:['#3f6e61','#507b65','#5e785f','#6b8e87']
    };

    function meshTree(mesh,tree,y,season,coarse) {
      const {x,z,size:s,style}=tree;
      const seed=seededPixel(Math.round(x*13),Math.round(z*13),11)%655;
      const pine=style==='pine', dark=style==='dark';
      const color=(treeSeasonColors[style]||treeSeasonColors.oak)[season];
      const trunk=dark?'#5d4e47':'#745643';
      const lean=(seed%13-6)*s*.061;
      const tip=4.95*s;
      const trunkPoints=[[x,y,z],[x-lean*.5,y+tip*.41,z+.15*s],[x+lean*.36,y+tip*.70,z-.14*s],[x+lean,y+tip,z-.22*s]];
      for(let j=0;j<3;j++) mesh.between(trunkPoints[j],trunkPoints[j+1],s*(.30-j*.083),s*(.215-j*.069),coarse?5:8,trunk,R.timber,seed);
      for(let i=0;i<(coarse?3:5);i++){
        const angle=i*2.39+seed;
        mesh.between([x,y+s*.21,z],[x+Math.cos(angle)*s*.84,y+.045,z+Math.sin(angle)*s*.81],s*.16,s*.019,5,trunk,R.timber,angle);
      }
      if(pine) {
        for(let i=0;i<4;i++) {
          const rise=1.48+i*.87, width=(1.50-i*.245)*s;
          mesh.pile(x+lean*i*.16,y+rise*s,z,width,1.63*s,width*.90,color,R.leaf,seed+i,coarse?6:11);
          if(season===3) mesh.pile(x+lean*i*.16,y+(rise+.68)*s,z,width*.67,.84*s,width*.63,'#c3d8d3',R.leaf,seed+i+31,coarse?6:10);
        }
      } else {
        const lobes=coarse?4:6;
        for(let i=0;i<lobes;i++) {
          const angle=i*2.39+seed, distance=i===0?.14:.83+(seed+i)%3*.13;
          const bx=x+Math.cos(angle)*s*distance,bz=z+Math.sin(angle)*s*distance;
          const by=y+s*(i===0?3.61:2.73+(seed+i)%5*.155);
          mesh.between(trunkPoints[1],[bx,by+.36*s,bz],.134*s,.047*s,5,trunk,R.timber,angle);
          const evergreen=z < -12&&z > -66&&season<2&&!dark;
          const shade=evergreen?(i===0?'#719765':i%2?'#527b5d':'#618560'):color;
          mesh.pile(bx,by,bz,s*(i===0?1.30:1.12),s*(i===0?2.05:1.59),s*(i===0?1.33:.96),shade,R.leaf,seed+i*7,coarse?6:10);
          if(!coarse&&i>0&&i%2===1){
            mesh.pile(bx+Math.cos(angle)*.37*s,by+.44*s,bz+Math.sin(angle)*.34*s,
              .68*s,.94*s,.69*s,evergreen?'#6d9061':color,R.leaf,seed+i*11,8);
          }
        }
      }
    }

    function meshBridge(mesh,x,z) {
      const main=x===0, span=4.48, deck=.11;
      const material=main?R.stone:R.timber, color=main?'#9f9b87':'#a47b52';
      mesh.slab(x,-.29,z,6.66,.40,span*2,color,material);
      mesh.slab(x,deck-.045,z,6.14,.045,span*2-.07,main?'#b7ad95':'#b18a5f',main?R.paving:R.timber);
      for(const side of [-1,1]) {
        const px=x+side*3.23;
        mesh.slab(px,-.43,z,.42,main?1.26:1.04,span*2,main?'#878878':'#74533e',material);
        mesh.slab(px,main?.78:.55,z,.51,.16,span*2,main?'#b6a88a':'#c29264',material);
        for(let i=-4;i<=4;i+=2) mesh.slab(px,-.41,z+i,.66,1.32,.61,color,material);
      }
    }

    function meshBoat(mesh,x,z,scale,scheme) {
      const s=scale,wood='#8d6245', rim='#cba77b';
      const paint={vermilion:'#aa644d',jade:'#568477',indigo:'#6d7190'}[scheme];
      const outline=[[-2.86,0],[-1.85,-.75],[1.49,-.71],[2.76,0],[1.76,.76],[-1.81,.80]];
      const ring=(a,scale,h)=>[x+a[0]*s*scale,h*s-.17,z+a[1]*s*scale];
      for(let i=0;i<outline.length;i++) {
        const a=outline[i],b=outline[(i+1)%outline.length];
        mesh.quad(ring(a,.76,-.2),ring(b,.76,-.2),ring(b,1,.39),ring(a,1,.39),wood,R.timber);
        mesh.quad(ring(a,1,.31),ring(b,1,.31),ring(b,1,.43),ring(a,1,.43),rim,R.timber);
        mesh.triangle([x,.19,z],ring(a,.91,.33),ring(b,.91,.33),'#a67c55',R.timber);
      }
      mesh.between([x,.14,z],[x,3.68*s,z],.075,.048,7,wood,R.timber);
      mesh.between([x-1.65*s,3.18*s,z],[x+1.65*s,3.18*s,z],.06,.052,6,rim,R.timber);
      const sail=(u,v)=>[x+(u-.5)*s*(3.04-.27*v),(3.05-1.92*v+.21*Math.sin(Math.PI*u)*v)*s,z+.55*s*Math.sin(u*Math.PI)*Math.sin(Math.PI*v*.84)+.12*s*v];
      for(let i=0;i<8;i++) for(let j=0;j<5;j++) {
        const u=i/8,v=j/5,un=(i+1)/8,vn=(j+1)/5;
        const shade=(i%3===0||i===7)?'#dab783':paint;
        mesh.quad(sail(u,v),sail(un,v),sail(un,vn),sail(u,vn),shade,R.cloth);
      }
      mesh.triangle([x,3.54*s,z],[x+.73*s,3.48*s,z-.11],[x,3.78*s,z],paint,R.cloth);
    }

    const meshPropKinds=new Set(['well','bench','planter','rock','lantern','sign','column','crate','stall']);
    function meshProp(mesh,kind,x,y,z,color,night,seed) {
      const wood='#8e6749',stone='#a49b87';
      if(kind==='well') {
        for(let i=0;i<16;i++){
          const p=i*Math.PI/8,q=(i+1)*Math.PI/8;
          const ring=(a,r,h)=>[x+Math.cos(a)*r,y+h,z+Math.sin(a)*r];
          mesh.quad(ring(p,1.15,0),ring(q,1.15,0),ring(q,1.08,.72),ring(p,1.08,.72),stone,R.stone);
          mesh.quad(ring(p,1.20,.11),ring(q,1.20,.11),ring(q,1.18,.21),ring(p,1.18,.21),'#8a8a7f',R.stone);
          mesh.quad(ring(p,.77,.24),ring(q,.77,.24),ring(q,.77,.72),ring(p,.77,.72),'#655f59',R.stone);
          mesh.quad(ring(p,.76,.72),ring(q,.76,.72),ring(q,1.14,.72),ring(p,1.14,.72),'#bcb09a',R.paving);
          mesh.triangle([x,y+.48,z],ring(p,.80,.48),ring(q,.80,.48),'#528e8a',R.water);
        }
        mesh.between([x,y+.43,z],[x,y+1.11,z],.24,.18,10,'#827b6e',R.stone);
        mesh.between([x,y+1.02,z],[x,y+1.15,z],.22,.35,12,'#b2a990',R.stone);
        mesh.between([x,y+1.13,z],[x,y+1.17,z],.26,.26,12,'#7fb5ad',R.water);
        mesh.between([x,y+1.17,z],[x,y+1.36,z],.038,.015,6,'#a9d2c0',R.water);
      } else if(kind==='rock') {
        mesh.pile(x,y-.09,z,.75+(seed%21)*.018,.65+(seed%7)*.058,.55,stone,R.stone,seed,8);
        mesh.pile(x-.62,y-.11,z+.19,.30,.37,.27,'#798267',R.stone,seed+12,6);
      } else if(kind==='bench') {
        for(const n of [-1,1]) mesh.slab(x+n*.62,y,z,.17,.89,.39,wood,R.timber);
        mesh.slab(x,y+.43,z,1.66,.12,.51,'#c28b5f',R.timber);
        mesh.slab(x,y+.79,z-.24,1.71,.22,.105,wood,R.timber);
      } else if(kind==='planter') {
        mesh.slab(x,y,z,1.45,.29,.88,stone,R.stone);
        mesh.slab(x,y+.29,z,1.3,.025,.77,'#6e6152',R.soil);
        for(let i=0;i<8;i++) {
          const dx=(i%4-1.5)*.31,dz=(i<4?-.21:.23),height=.26+(seededPixel(i,seed)%7)*.023;
          mesh.pile(x+dx,y+.29,z+dz,.17,height,.15,'#748a53',R.grass,seed+i,5);
          mesh.pile(x+dx,y+.29+height,z+dz,.09,.095,.08,color||'#d9b286',R.cloth,seed+i,5);
        }
      } else if(kind==='lantern') {
        mesh.slab(x,y,z,.19,1.88,.18,wood,R.timber);
        mesh.slab(x+.23,y+1.75,z,.59,.09,.17,wood,R.timber);
        mesh.slab(x+.44,y+1.35,z,.32,.42,.31,night?'#ffc47c':'#bca371',night?R.light:R.metal);
        for(const n of [-1,1]) mesh.slab(x+.44+n*.16,y+1.32,z,.046,.45,.33,'#514b41',R.metal);
        mesh.pile(x+.44,y+1.75,z,.24,.22,.24,'#564e44',R.metal,seed,5);
      } else if(kind==='sign') {
        mesh.slab(x,y,z,.17,1.55,.18,wood,R.timber);
        mesh.slab(x,y+.84,z+.075,1.17,.50,.14,'#b59469',R.timber);
        for(const n of [-1,1]) mesh.slab(x+n*.32,y+1.09,z+.16,.34,.035,.017,'#ead1a0',R.metal);
      } else if(kind==='column') {
        mesh.slab(x,y,z,.83,.14,.82,stone,R.stone);
        mesh.between([x,y+.12,z],[x-.08,y+1.85+(seed%8)/8,z+.04],.32,.28,9,stone,R.stone);
      } else if(kind==='crate') {
        mesh.slab(x,y,z,.73,.6,.69,wood,R.timber);
        for(const n of [-1,1]) mesh.slab(x+n*.26,y,z+.347,.10,.62,.08,'#c49a6b',R.timber);
        mesh.between([x-.31,y+.075,z+.39],[x+.31,y+.54,z+.39],.05,.05,4,'#c49a6b',R.timber);
      } else if(kind==='stall') {
        for(const i of [-1,1]) for(const j of [-1,1]) mesh.slab(x+i*.92,y,z+j*.49,.13,1.99,.13,wood,R.timber);
        mesh.slab(x,y+.82,z,1.96,.13,1.12,'#b28359',R.timber);
        for(let i=0;i<8;i++) {
          const a=x-.99+i*.25,b=a+.252;
          mesh.quad([a,y+1.79,z+.65],[b,y+1.79,z+.65],[b,y+2.19,z-.63],[a,y+2.19,z-.63],i%2?'#dcc399':color||'#888b72',R.cloth);
        }
      }
    }

    function meshPlaza(mesh,world) {
      const p=(angle,r)=>{
        const x=Math.cos(angle)*r,z=46+Math.sin(angle)*r;
        return [x,reliefSurfaceAt(world,x,z)+.022,z];
      };
      for(const [r,w,color] of [[.80,.12,'#925f48'],[1.24,.15,'#a77b51'],[1.92,.20,'#746b58'],[2.14,.07,'#c1a276']]) {
        for(let i=0;i<44;i++){
          const a=i*Math.PI/22,b=(i+1)*Math.PI/22;
          mesh.quad(p(a,r-w),p(b,r-w),p(b,r),p(a,r),color,R.paving);
        }
      }
      for(let i=0;i<12;i++) {
        const angle=i*Math.PI/6,tip=i%3===0?1.96:1.78;
        mesh.triangle(p(angle,tip),p(angle-.24,.58),p(angle,.16),i%3===0?'#c3a373':'#887d68',R.paving);
        mesh.triangle(p(angle,tip),p(angle+.24,.65),p(angle,.16),i%3===0?'#766b56':'#b3a48b',R.paving);
      }
    }

    function meshFern(mesh,x,y,z,s,seed,tall) {
      const palette=['#587c59','#82a46b','#a1a571','#688f61'];
      for(let i=0;i<7;i++) {
        const angle=i*2.4+seed*.19, dx=Math.cos(angle),dz=Math.sin(angle);
        const length=(.28+(seededPixel(i,seed,3)%10)*.06)*s;
        const h=(tall?.70:.42)*s;
        const center=t=>[x+dx*length*t,y+h*(t+.72*Math.sin(Math.PI*t)),z+dz*length*t];
        mesh.between(center(0),center(.73),.022*s,.016*s,3,palette[2],R.grass);
        for(let j=1;j<5;j++) {
          const t=j/5,a=center(t),b=center(t+.11),spread=Math.sin(t*Math.PI)*.23*s;
          for(const side of [-1,1]) {
            const c=[a[0]-dz*spread*side+dx*.10*s,a[1]+.035*s,a[2]+dx*spread*side+dz*.10*s];
            mesh.triangle(a,b,c,palette[(j+i)%4],R.grass);
          }
        }
      }
    }

    function meshFlowers(mesh,x,y,z,s,seed,petals='#dbab95') {
      for(let i=0;i<9;i++) {
        const angle=i*2.39+seed, distance=i/13*s;
        const x1=x+Math.cos(angle)*distance,z1=z+Math.sin(angle)*distance;
        const head=[x1+.08*s,y+(.27+(seededPixel(seed,i)%13)*.037)*s,z1+.07*s];
        mesh.between([x1,y,z1],head,.019*s,.011*s,4,'#71844f',R.grass,angle);
        const cy=head[1], size=.11*s, c=i%3===0?'#e6c384':petals;
        for(let p=0;p<5;p++){
          const a=p*Math.PI*.4+angle,b=a+.30;
          mesh.triangle(head,[head[0]+Math.cos(a)*size,cy+.024,head[2]+Math.sin(a)*size],
            [head[0]+Math.cos(b)*size*.86,cy+.038,head[2]+Math.sin(b)*size*.86],c,R.cloth);
        }
        mesh.slab(head[0],cy+.012,head[2],size*.48,.026,size*.48,'#c5a367',R.cloth);
      }
    }

    function meshArch(mesh,x,y,z,s) {
      const width=1.53*s,base=1.73*s,stone=['#7f8b7c','#99a18c','#809786','#a9a899'];
      for(const side of [-1,1]) {
        const px=x+side*width;
        mesh.slab(px,y-.13,z,.87*s,.37*s,1.06*s,stone[1],R.stone);
        for(let i=0;i<4;i++){
          const shift=side*(i%2)*.045*s;
          mesh.slab(px+shift,y+.22*s+i*.39*s,z,.64*s,.37*s,.69*s,stone[i],R.stone);
        }
        mesh.pile(px-side*.40*s,y,z+.34*s,.54*s,.28*s,.43*s,'#677c59',R.leaf,side+9,7);
      }
      const rim=(a,r,d)=>[x+Math.cos(a)*r,y+base+Math.sin(a)*r,z+d];
      for(let i=0;i<13;i++) {
        const a=(i+.06)/13*Math.PI,b=(i+.94)/13*Math.PI,inner=width-.29*s,outer=width+.35*s;
        const near=.37*s,far=-.37*s,c=stone[i%4];
        mesh.quad(rim(a,inner,near),rim(b,inner,near),rim(b,outer,near),rim(a,outer,near),c,R.stone);
        mesh.quad(rim(a,outer,near),rim(b,outer,near),rim(b,outer,far),rim(a,outer,far),c,R.stone);
        mesh.quad(rim(a,inner,far),rim(b,inner,far),rim(b,inner,near),rim(a,inner,near),c,R.stone);
      }
      mesh.slab(x,y+base+width+.045*s,z+.378*s,.34*s,.35*s,.09*s,'#607973',R.stone);
      const runeY=y+base+width+.18*s,tip=(dx,dy)=>[x+dx*s,runeY+dy*s,z+.432*s];
      const color='#a1d0ae';
      for(const [a,b] of [[tip(-.09,-.09),tip(0,.12)],[tip(0,.12),tip(.10,-.08)],[tip(-.08,-.04),tip(.09,-.04)]])
        mesh.between(a,b,.017*s,.017*s,4,color,R.light);
    }

    const reliefFixtureKinds=new Set(['garden','pergola','flowers','fern','iris','reeds','jugs','cargo','mossCliff',
      'iceCliff','icePond','arch','amethyst','iceGem','mushroom','lily','scarecrow']);
    function meshFixture(mesh,id,x,y,z,s,seed) {
      if(id==='arch'){
        meshArch(mesh,x,y,z,s);
      } else if(id==='garden') {
        const ring=(i,r,h)=>[x+Math.cos(i*Math.PI/9)*r*1.40*s,y+h*s,z+Math.sin(i*Math.PI/9)*r*.84*s];
        for(let i=0;i<18;i++){
          mesh.quad(ring(i,1,0),ring(i+1,1,0),ring(i+1,1.05,.32),ring(i,1.05,.32),'#8d8e78',R.stone);
          mesh.quad(ring(i,1.05,.32),ring(i+1,1.05,.32),ring(i+1,.88,.32),ring(i,.88,.32),'#b1a48a',R.paving);
          mesh.triangle([x,y+.28*s,z],ring(i,.91,.28),ring(i+1,.91,.28),'#705c46',R.soil);
        }
        for(const side of [-1,1]) meshFlowers(mesh,x+side*.61*s,y+.30*s,z,s*.77,seed+side,side<0?'#ac8b9a':'#d5ad87');
      } else if(id==='pergola'){
        for(const i of [-1,1]) for(const j of [-1,1]) mesh.slab(x+i*s,y,z+j*.73*s,.18*s,2.36*s,.18*s,'#896249',R.timber);
        for(const j of [-1,1]) mesh.slab(x,y+2.05*s,z+j*.73*s,2.65*s,.18*s,.16*s,'#8e6547',R.timber);
        for(let i=-2;i<=2;i++) {
          mesh.slab(x+i*.53*s,y+2.23*s,z,.13*s,.13*s,1.93*s,'#987b57',R.timber);
          mesh.pile(x+i*.46*s,y+2.31*s,z+.22*s,.49*s,.22*s,.55*s,'#677c55',R.leaf,seed+i,7);
        }
        meshFlowers(mesh,x,y+2.30*s,z,.91*s,seed,'#ca8c8c');
      } else if(id==='flowers'||id==='iris'){
        meshFlowers(mesh,x,y,z,s,seed,id==='iris'?'#a2a7c8':'#ce9b94');
      } else if(id==='fern'||id==='reeds') {
        meshFern(mesh,x,y,z,s,seed,id==='reeds');
        if(id==='reeds') {
          for(let i=-2;i<=2;i++) {
            const dx=i*.17*s, h=.61*s+(i%3)*.06;
            mesh.between([x+dx,y,z],[x+dx+.07,y+h,z+.13*s],.021*s,.016*s,4,'#829d6b',R.grass);
            mesh.between([x+dx+.07,y+h,z+.13*s],[x+dx+.073,y+h+.16*s,z+.14*s],.041*s,.033*s,6,'#926b53',R.timber);
          }
        }
      } else if(id==='jugs') {
        for(let i=-1;i<=1;i++){
          const px=x+i*.44*s, height=(.48+Math.abs(i)*.09)*s, belly=.24*s;
          const c=['#a66c51','#7e8f87','#ba8960'][i+1];
          mesh.pile(px,y,z,belly,height,belly,c,R.plaster,seed+i,10);
          mesh.between([px,y+height*.74,z],[px,y+height*1.07,z],.12*s,.10*s,8,c,R.plaster);
          mesh.between([px,y+height*1.05,z],[px,y+height*1.11,z],.125*s,.13*s,8,'#665647',R.stone);
        }
      } else if(id==='cargo') {
        meshProp(mesh,'crate',x-.37*s,y,z,undefined,false,seed);
        meshProp(mesh,'crate',x+.39*s,y,z+.14,undefined,false,seed+3);
        const cx=x+.38*s,cz=z-.50*s;
        mesh.between([cx,y,cz],[cx,y+.75*s,cz],.28*s,.24*s,10,'#9c6e4a',R.timber);
        for(const ring of [.15,.58]) mesh.between([cx,y+s*ring,cz],[cx,y+s*(ring+.07),cz],.286*s,.28*s,10,'#615d54',R.metal);
      } else if(id==='mossCliff'||id==='iceCliff') {
        const ice=id==='iceCliff',color=ice?'#8daabd':'#818878';
        for(let i=0;i<4;i++){
          mesh.pile(x+Math.cos(i*4)*s*.74,y-.19,z+Math.sin(i*4)*s*.59,(1.0+i*.14)*s,(.8+i*.22)*s,.82*s,color,R.stone,seed+i,9);
          if(!ice) mesh.pile(x+Math.cos(i*4)*s*.74,y+.35+i*.21,z+Math.sin(i*4)*s*.59,.66*s,.33*s,.58*s,'#6d925d',R.leaf,seed+5+i,7);
        }
      } else if(id==='amethyst'||id==='iceGem') {
        for(let i=-2;i<=2;i++){
          const t=(.79-Math.abs(i)*.18)*s, dx=i*.19*s,dz=(i%2)*.21*s;
          const b=[x+dx,y-.04,z+dz], a=[x+dx+.08*i,y+t,z+dz+.05],tip=[a[0]+.05*i,a[1]+.28*s,a[2]-.035*s];
          const c=id==='amethyst'?'#9a91bc':'#91c8c6';
          mesh.between(b,a,.16*s,.13*s,5,c,R.metal,seed+i);
          mesh.between(a,tip,.126*s,.004,5,i===0?'#c3c6dc':c,R.metal,seed+i);
        }
      } else if(id==='mushroom'){
        for(let i=0;i<5;i++){
          const h=(.22+(i%4)*.086)*s,dx=Math.cos(i*2.37)*s*.38,dz=Math.sin(i*2.37)*s*.33;
          mesh.between([x+dx,y,z+dz],[x+dx+.035*s,y+h,z+dz],.043*s,.051*s,6,'#c3ae90',R.plaster);
          mesh.pile(x+dx+.035*s,y+h,z+dz,(.16+i*.019)*s,.12*s,(.16+i*.019)*s,i%2?'#ad7b92':'#a87368',R.plaster,seed+i,9);
        }
      } else if(id==='lily'||id==='icePond'){
        const r=(id==='lily'?.30:1.6)*s,n=13;
        for(let i=0;i<n-1;i++){
          const p=a=>[x+Math.cos(a)*r,y+.029,z+Math.sin(a)*r*.73];
          mesh.triangle([x,y+.033,z],p(i*Math.PI*2/n),p((i+1)*Math.PI*2/n),id==='lily'?'#629271':'#a5c6cd',id==='lily'?R.grass:R.metal);
        }
        if(id==='lily'&&seed%2===0) mesh.pile(x+.07,y+.032,z-.04,.092*s,.09*s,.085*s,'#d4a6aa',R.cloth,seed,7);
      } else if(id==='scarecrow'){
        mesh.between([x,y,z],[x,y+1.43*s,z],.065*s,.059*s,6,'#8d6749',R.timber);
        mesh.between([x-.62*s,y+.91*s,z],[x+.62*s,y+.91*s,z],.058*s,.059*s,6,'#8d6749',R.timber);
        mesh.quad([x-.43*s,y+.91*s,z],[x+.43*s,y+.91*s,z],[x+.21*s,y+.37*s,z],[x-.29*s,y+.39*s,z],'#aa8c6f',R.cloth);
        mesh.pile(x,y+1.0*s,z,.154*s,.25*s,.145*s,'#ac916b',R.timber,seed,9);
        mesh.pile(x,y+1.18*s,z,.34*s,.11*s,.31*s,'#c7a46e',R.timber,seed,10);
      }
    }

    const millPivot=[18.7,1.06,25.85];
    function meshMillWheel(mesh){
      const [x,y,z]=millPivot,radius=1.39;
      const ring=(i,r,d)=>[x+Math.cos(i*Math.PI/12)*r,y+Math.sin(i*Math.PI/12)*r,z+d];
      for(let i=0;i<24;i++){
        for(const d of [-.15,.15]) {
          mesh.quad(ring(i,radius-.14,d),ring(i+1,radius-.14,d),
            ring(i+1,radius,d),ring(i,radius,d),'#a27b50',R.timber);
        }
        if(i%2===0){
          mesh.quad(ring(i,radius-.19,-.19),ring(i+1,radius-.08,-.19),ring(i+1,radius-.08,.19),ring(i,radius-.19,.19),'#ba9064',R.timber);
          mesh.between([x,y,z],ring(i,radius-.07,0),.065,.052,5,'#825d43',R.timber);
        }
      }
      mesh.between([x,y,z-.28],[x,y,z+.28],.16,.16,9,'#c9a477',R.metal);
    }
