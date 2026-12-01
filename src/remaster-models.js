    // Coordinates share the simulation's x/z grid. Heights are purely visual.
    // One orthonormal camera basis for meshes, billboards, overlays and input.
    const reliefPitch = 36*Math.PI/180;
    const reliefYaw = 16*Math.PI/180;
    const reliefYawCos = Math.cos(reliefYaw), reliefYawSin = Math.sin(reliefYaw);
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
      const dx=x-centerX,dz=z-centerZ;
      const side=dx*reliefYawCos-dz*reliefYawSin,along=dx*reliefYawSin+dz*reliefYawCos;
      return {x:side,z:along*reliefGroundScale-height*reliefHeightScale,
        depth:-(along*reliefHeightScale+height*reliefGroundScale)/reliefDepthRange};
    }

    function reliefWorldHalfExtents(halfX,halfProjectedZ){
      const halfAlong=halfProjectedZ/reliefGroundScale;
      return {x:halfX*reliefYawCos+halfAlong*reliefYawSin,z:halfX*reliefYawSin+halfAlong*reliefYawCos};
    }

    // Invert the same two rotations as the mesh shader, then follow the ray
    // over terrain, room floors and elevated decks. Overlapping hits are
    // ordered from the camera, as in the depth buffer.
    function reliefPickGround(world,cx,cz,side,screenZ) {
      const along=screenZ/reliefGroundScale,ratio=reliefHeightScale/reliefGroundScale;
      const ox=cx+side*reliefYawCos+along*reliefYawSin,oz=cz-side*reliefYawSin+along*reliefYawCos;
      const xAt=t=>ox+t*reliefYawSin,zAt=t=>oz+t*reliefYawCos;
      const residual=t=>t-ratio*reliefFoot(world,xAt(t),zAt(t));
      let t=0;
      for(let i=0;i<14;i++) t=ratio*reliefSurfaceAt(world,xAt(t),zAt(t));
      let hit=Math.abs(residual(t))<.0002?t:-Infinity;
      const accept=height=>{
        const offset=height*ratio;
        if(offset>hit&&Math.abs(residual(offset))<.0002) hit=offset;
      };
      accept(-.14); accept(.11); accept(.18);
      for(const h of world.houses){
        if(ox>=h.minX-2&&ox<=h.maxX+2&&oz>=h.minZ-3&&oz<=h.maxZ+3) accept(reliefFoundation(world,h).floor);
      }
      if(!Number.isFinite(hit)){
        let lo=-3,hi=3;
        for(let i=0;i<20;i++){
          const mid=(lo+hi)/2;
          if(residual(mid)>0) hi=mid;
          else lo=mid;
        }
        hit=Math.abs(residual(lo))<=Math.abs(residual(hi))?lo:hi;
      }
      return new WorldPoint(xAt(hit),zAt(hit));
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

    function meshWindow(mesh,x,y,z,w,h,lit,shutters=false) {
      const frame='#514237', glass=lit?'#efbb73':'#57766f';
      mesh.slab(x,y-.05,z,w+.18,h+.12,.16,frame,R.timber);
      mesh.slab(x,y+.035,z+.09,w,h-.08,.035,glass,lit?R.light:R.metal);
      const face=z+.116;
      mesh.quad([x-w*.47,y+h*.76,face],[x+w*.45,y+h*.98,face],
        [x+w*.45,y+h*.77,face],[x-w*.47,y+h*.49,face],lit?'#f5dca2':'#789096',lit?R.light:R.metal);
      mesh.slab(x,y+.02,face+.006,.055,h-.03,.04,frame,R.timber);
      mesh.slab(x,y+h*.57,face+.008,w,.055,.04,frame,R.timber);
      mesh.slab(x,y-.12,z+.11,w+.29,.12,.32,'#b4a488',R.stone);
      if(shutters) for(const side of [-1,1]){
        const at=x+side*(w*.66+.10);
        mesh.slab(at,y+.01,z+.013,w*.26,h-.04,.10,'#627868',R.timber);
        for(const f of [.24,.76]) mesh.slab(at,y+h*f,z+.073,w*.27,.055,.035,frame,R.timber);
      }
    }

    const studioHouseStyles={
      market:{roof:'#557e72',wall:'#d8c39b',height:3.28,rise:2.26,shop:true},
      cottage:{roof:'#a17256',wall:'#cfba91',height:2.86,rise:2.40},
      workshop:{roof:'#727a83',wall:'#c1a884',height:3.01,rise:2.02},
      stone:{roof:'#667a84',wall:'#aba99b',height:3.55,rise:2.37,stone:true},
      lodge:{roof:'#69775e',wall:'#ad9c73',height:2.65,rise:2.10},
      weaver:{roof:'#648879',wall:'#d9bd94',height:3.64,rise:2.47,shop:true},
      cooper:{roof:'#a47754',wall:'#c8b99c',height:3.16,rise:2.22},
      apiarist:{roof:'#9a795a',wall:'#d7c49c',height:2.84,rise:2.17},
      dyer:{roof:'#61788c',wall:'#d5bc99',height:3.56,rise:2.34,shop:true},
      ferrier:{roof:'#757c73',wall:'#c5ac88',height:3.13,rise:2.15},
      granary:{roof:'#998462',wall:'#b9ab88',height:3.12,rise:2.10},
      hostel:{roof:'#677789',wall:'#ccba9b',height:3.49,rise:2.58}
    };

    function meshGableRoof(mesh,x,z,eave,span,length,rise,sideways,tile,wall,seed,season) {
      const timber='#553f34', edge='#75634c';
      const p=(u,h,v)=>sideways?[x+v,eave+h,z+u]:[x+u,eave+h,z+v];
      const half=span/2, end=length/2;
      // The lower courses flare away from the wall, in the manner of a bellcast eave.
      const height=t=>rise*(1-t)-.27*Math.sin(Math.PI*t);
      const rows=Math.max(3,Math.round(Math.hypot(half,rise)/.51));
      const columns=Math.max(4,Math.round(length/.54));
      const dark=tile.map(c=>c*.53);
      const slate=Array.from({length:9},(_,i)=>tile.map((c,k)=>
        c*(.73+i*.066)+((season===3&&i>=6)?[.25,.28,.32][k]:0)));
      for(const side of [-1,1]){
        for(let r=0;r<rows;r++){
          const upper=r/rows,lower=(r+1)/rows,lip=lower-.16/rows;
          const at=(t,v,lift=0)=>p(side*half*t,height(t)+lift,v);
          mesh.quad(at(upper,-end),at(upper,end),at(lower,end),at(lower,-end),dark,R.tile);
          const shift=(r%2)*.5;
          for(let col=-1;col<columns;col++){
            const left=-end+Math.max(0,col+shift)*length/columns;
            const right=-end+Math.min(columns,col+1+shift)*length/columns;
            if(right-left<.06)continue;
            const c=slate[seededPixel(col,r,seed+side)%slate.length];
            const inset=Math.min(.065,(right-left)*.16);
            const a=at(upper,left+.012,.041),b=at(upper,right-.012,.041);
            const d=at(lip,left+.012,.052),e=at(lip,right-.012,.052);
            mesh.quad(a,b,e,d,c,R.tile);
            mesh.quad(d,e,at(lower,right-inset,.038),at(lower,left+inset,.038),c,R.tile);
          }
        }
        for(const v of [-end,end]){
          const face=v-Math.sign(v)*.25;
          const at=t=>p(side*half*t,height(t),face);
          for(let j=0;j<3;j++){
            const a=j/3,b=(j+1)/3;
            mesh.quad(p(side*half*a,-.03,face),p(side*half*b,-.03,face),at(b),at(a),wall,R.plaster);
            mesh.between(p(side*half*a,height(a)+.015,v),p(side*half*b,height(b)+.015,v),.105,.105,5,timber,R.timber);
          }
          mesh.between(p(side*half*.18,.04,face+.015*Math.sign(v)),
            p(side*half*.73,height(.73)-.08,face+.015*Math.sign(v)),.055,.055,4,edge,R.timber);
        }
        mesh.between(p(side*half,-.01,-end),p(side*half,-.01,end),.092,.095,6,timber,R.timber);
      }
      // Separate overlapping clay ridge pieces catch the light at street scale.
      const caps=Math.ceil(length/.55);
      for(let i=0;i<caps;i++){
        const v=-end+i*length/caps;
        mesh.between(p(0,rise+.05,v),p(0,rise+.05,v+length/caps),.121,.099,7,slate[(i+seed)%9],R.tile);
      }
    }

    function meshStoneDoor(mesh,x,y,z,open) {
      const stone=['#9c9883','#b5a88a','#a79b80','#c0af8e'];
      const radius=.76, spring=1.44;
      const arch=(a,r,depth)=>[x+Math.cos(a)*r,y+spring+Math.sin(a)*r,z+depth];
      if(!open){
        for(let i=0;i<7;i++){
          const left=(i/7*2-1)*radius, right=((i+1)/7*2-1)*radius;
          const height=u=>y+spring+Math.sqrt(Math.max(0,radius*radius-u*u));
          const c=['#644b39','#76573e','#6b513d'][i%3];
          mesh.quad([x+left,y,z-.045],[x+right-.01,y,z-.045],[x+right-.01,height(right),z-.045],[x+left,height(left),z-.045],c,R.timber);
        }
        for(const h of [.52,1.38]){
          mesh.slab(x-.24,y+h,z,.76,.074,.063,'#454643',R.metal);
          mesh.slab(x-.57,y+h-.05,z+.008,.1,.17,.077,'#696350',R.metal);
        }
        mesh.between([x+.42,y+.91,z+.01],[x+.42,y+.91,z+.10],.072,.065,8,'#c6a66e',R.metal);
      }else mesh.slab(x-.72,y,z-.61,.10,1.99,1.26,'#70533c',R.timber);
      for(const side of [-1,1])for(let i=0;i<4;i++){
        mesh.slab(x+side*.865,y+i*spring/4,z+.046,.24,spring/4-.018,.24,stone[(i+(side+1))%4],R.stone);
      }
      for(let i=0;i<9;i++){
        const a=(i+.025)*Math.PI/9,b=(i+.975)*Math.PI/9,outer=i===4?1.09:1.00;
        mesh.quad(arch(a,radius,.17),arch(b,radius,.17),arch(b,outer,.17),arch(a,outer,.17),stone[i%4],R.stone);
        mesh.quad(arch(a,radius,-.06),arch(b,radius,-.06),arch(b,radius,.17),arch(a,radius,.17),stone[(i+2)%4],R.stone);
        mesh.quad(arch(a,outer,.17),arch(b,outer,.17),arch(b,outer,-.03),arch(a,outer,-.03),stone[i%4],R.stone);
      }
    }

    function meshChimney(mesh,x,y,z,h,forge) {
      const w=forge?.97:.59, d=forge?.77:.56;
      const colors=forge?['#89877b','#76766c','#928d80']:['#a28169','#957964','#ac8a6d'];
      mesh.slab(x,y,z,w,h,d,colors[0],R.stone);
      const courses=Math.ceil(h/.31);
      for(let i=0;i<courses;i++){
        const shift=(i%2-.5)*w*.26;
        mesh.slab(x+shift,y+i*h/courses,z+d*.5,w*.63,.12,.033,colors[i%3],R.stone);
      }
      mesh.slab(x,y+h-.17,z,w+.21,.17,d+.20,'#625c50',R.stone);
      const pots=forge?2:1;
      for(let j=0;j<pots;j++){
        const px=x+(j-(pots-1)*.5)*.38;
        mesh.between([px,y+h,z],[px,y+h+.36,z],.163,.142,8,'#996b52',R.tile);
        mesh.between([px,y+h+.30,z],[px,y+h+.40,z],.183,.181,8,'#b08866',R.tile);
        mesh.between([px,y+h+.40,z],[px,y+h+.413,z],.107,.103,8,'#443e38',R.stone);
      }
    }

    function meshCanopy(mesh,x,y,z,w,depth,color) {
      const low=y-.42;
      for(const side of [-1,1]){
        const px=x+side*(w/2-.11);
        mesh.between([px,low-.65,z+.05],[px,low,z+depth],.055,.045,5,'#74593f',R.timber);
      }
      const pieces=Math.max(3,Math.round(w/.34));
      for(let i=0;i<pieces;i++){
        const a=x-w/2+i*w/pieces,b=a+w/pieces,c=i%2?'#dbca9c':color;
        const mid=(a+b)/2;
        mesh.quad([a,y,z],[b,y,z],[b,y-.27,z+depth*.56],[a,y-.27,z+depth*.56],c,R.cloth);
        mesh.quad([a,y-.27,z+depth*.56],[b,y-.27,z+depth*.56],[b,low,z+depth],[a,low,z+depth],c,R.cloth);
        mesh.quad([a,low,z+depth],[b,low,z+depth],[b,low-.10,z+depth],[a,low-.10,z+depth],c,R.cloth);
        mesh.triangle([a,low-.09,z+depth],[b,low-.09,z+depth],[mid,low-.21,z+depth+.014],c,R.cloth);
      }
    }

    function meshHouseInterior(mesh,house,y) {
      const {x,z,w,d,id,prop}=house, a=x-w*.5,b=x+w*.5,n=z-d*.5;
      const wood='#6f503b',shelf='#a27c52';
      for(let i=0;i<9;i++){
        const width=(w-.22)/9;
        mesh.slab(a+.11+width*(i+.5),y-.07,z,width-.014,.07,d-.14,i%3?'#a98a63':'#957352',R.timber);
      }
      mesh.slab(x,y,n+.11,w,1.11,.22,'#a2957d',R.stone);
      for(const px of [a,b]) mesh.slab(px,y,z,.19,.62,d,'#a2957d',R.stone);
      const book=prop==='books'||prop==='chapel'||id==='h_studio_glazier',forge=prop==='anvil'||prop==='armory';
      mesh.slab(a+.93,y,n+.31,1.48,1.48,.30,wood,R.timber);
      for(const lev of [.39,.87,1.45]){
        mesh.slab(a+.93,y+lev,n+.49,1.52,.085,.46,shelf,R.timber);
        if(lev<1) for(let i=0;i<5;i++){
          const px=a+.45+i*.23, c=book?['#627d74','#987458','#7b6964'][i%3]:'#917b58';
          if(book) mesh.slab(px,y+lev+.09,n+.57,.15,.25+(i%3)*.045,.17,c,R.cloth);
          else mesh.between([px,y+lev+.08,n+.56],[px,y+lev+.29,n+.56],.09,.072,7,c,R.plaster);
        }
      }
      const px=b-.92,pz=n+1.0;
      mesh.slab(px,y+.65,pz,1.13,.13,.79,shelf,R.timber);
      for(const side of [-1,1]) mesh.slab(px+side*.41,y,pz,.16,.65,.55,wood,R.timber);
      if(forge) mesh.slab(px,y+.8,pz,.72,.22,.37,'#525a5b',R.metal);
      else mesh.slab(px-.12,y+.79,pz,.39,.05,.29,book?'#d6bd8a':'#9d805b',book?R.cloth:R.timber);
      const rug=forge?'#767774':book?'#58796e':'#9f6d55';
      mesh.slab(x,y+.008,z+.29,1.48,.02,1.87,rug,R.cloth);
      for(const offset of [-.76,.76])mesh.slab(x,y+.03,z+.29+offset,1.36,.01,.083,'#c3ae83',R.cloth);
    }

    function meshHouse(mesh,house,y,open,inside,night,bottom=y-.15,season=0) {
      const {x,z,id,w,d}=house,a=x-w/2,b=x+w/2,n=z-d/2,s=z+d/2;
      const style=studioHouseStyles[house.studio]||{};
      const tower=id==='h_alchemist',iron=id==='h_blacksmith',keep=id==='h_keep';
      const civic=['h_priory','h_archive','h_knights','h_keep'].includes(id);
      const store=['h_merchant','h_quay','h_bakery'].includes(id)||style.shop;
      const seed=Array.from(id).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,23)%1543;
      const h=style.height??(tower?4.10:civic?3.93:store?3.53:iron?2.94:3.23);
      const rise=style.rise??(tower?2.75:keep?2.03:iron?1.95:2.62),eave=y+h;
      const stone='#a49b86',oak='#674c39',wall=style.wall||(iron?'#b29f86':civic?'#c4bba4':store?'#d8c19a':'#d8c6a1');
      const tiles={h_alchemist:'#70677d',h_blacksmith:'#5f7075',h_elder:'#9b765c',h_merchant:'#4d7c73',h_keep:'#657888'};
      const paint=style.roof||tiles[id]||(roofPalettes[id]||roofPalettes.h_hamlet)[0];
      const tile=meshColor(paint),lit=night&&id!=='h_abandoned';
      const sideways=store||iron||civic||id==='h_elder'||house.studio==='cooper'||house.studio==='apiarist';
      mesh.slab(x,bottom,z,w+.16,y-bottom,d+.16,stone,R.stone);
      if(inside){meshHouseInterior(mesh,house,y);return;}
      const wallMaterial=civic||style.stone?R.stone:R.plaster;
      for(const px of [a,b]) mesh.slab(px,y,z,.16,h,d,wall,wallMaterial);
      mesh.slab(x,y,n,w,h,.18,wall,wallMaterial);
      const front=(left,right,base,top,c,m,depth=0)=>mesh.quad([left,base,s+depth],[right,base,s+depth],[right,top,s+depth],[left,top,s+depth],c,m);
      for(const side of [-1,1]){
        const left=side<0?a:x+.76, right=side<0?x-.76:b;
        front(left,right,y,eave,wall,wallMaterial);
        front(left,right,y,y+.66,'#807d6e',R.stone,.012);
        const count=Math.ceil((right-left)/.62);
        for(let row=0;row<2;row++)for(let i=-1;i<count;i++){
          const width=(right-left)/count;
          const l=Math.max(left,left+(i+row*.5)*width)+.018;
          const r=Math.min(right,left+(i+1+row*.5)*width)-.018;
          if(l<r)front(l,r,y+row*.30+.027,y+row*.30+.30,['#a19b86','#afa58e','#a49b88'][(i+count+row)%3],R.stone,.021);
        }
        mesh.slab(x+side*(w*.5-.09),y+.59,s+.02,.18,h-.58,.23,oak,R.timber);
        mesh.slab(x+side*(w*.5-.11),y,z,.22,.65,d+.08,stone,R.stone);
      }
      const ap=(u)=>y+1.44+Math.sqrt(Math.max(0,.76*.76-u*u));
      for(let i=0;i<8;i++){
        const l=-.76+i*.19,r=l+.19;
        mesh.quad([x+l,ap(l),s],[x+r,ap(r),s],[x+r,eave,s],[x+l,eave,s],wall,wallMaterial);
      }
      meshStoneDoor(mesh,x,y,s,open);
      const stepBase=Math.min(y-.10,bottom+.03);
      mesh.slab(x,stepBase,s+.32,2.1,y-stepBase-.074,.68,'#8e8b79',R.stone);
      mesh.slab(x,y-.12,s+.14,1.94,.12,.46,'#b6ab91',R.stone);
      const frieze=eave-.27;
      mesh.slab(x,frieze,s+.044,w+.12,.17,.22,oak,R.timber);
      for(const px of [a,b]) mesh.slab(px,frieze,z,.22,.17,d,oak,R.timber);
      for(const side of [-1,1]){
        const windowX=x+side*(w*.305+.09);
        const windowW=Math.min(civic?.84:.82,(w-2.3)*.35);
        meshWindow(mesh,windowX,y+(civic?1.04:.96),s+.061,windowW,civic?1.38:1.00,lit,!civic&&w>3.9);
        const px=x+side*(w*.5-.18);
        mesh.between([px,frieze,s+.087],[px-side*(w*.12),frieze-.75,s+.087],.067,.064,5,oak,R.timber);
      }
      meshGableRoof(mesh,x,z,eave,sideways?d+.86:w+.86,sideways?w+.84:d+.86,rise,sideways,tile,wall,seed,season);
      if(sideways){
        const dormerX=x+(iron?-.18:store?.17:-.12)*w;
        const width=Math.min(w*.49,2.35),height=eave+.37,rz=s-.33,frontZ=rz+.65;
        mesh.slab(dormerX,eave-.14,rz,width-.28,.53,1.04,wall,wallMaterial);
        meshGableRoof(mesh,dormerX,rz,height,width,1.32,width*.54,false,tile,wall,seed+43,season);
        meshWindow(mesh,dormerX,height-.21,frontZ-.20,.55,.58,lit);
        for(const side of [-1,1])mesh.slab(dormerX+side*(width*.5-.19),eave-.13,frontZ-.14,.10,.61,.10,oak,R.timber);
      }else{
        meshWindow(mesh,x,eave+.18,s+.23,.68,.73,lit);
        for(const side of [-1,1]){
          const px=x+side*w*.26;
          mesh.between([px,eave,s+.20],[x+side*w*.14,eave+rise*.55,s+.20],.071,.061,5,oak,R.timber);
        }
      }
      meshChimney(mesh,x+w*(iron?.26:-.28),eave+.23,z-d*.19,rise+(iron?.98:.46),iron);
      if(store){
        const width=Math.max(.96,Math.min(2.51,w*.5-1.03));
        const px=x+w*.25+.50;
        meshCanopy(mesh,px,y+2.31,s+.12,width,.84,paint);
        mesh.slab(px,y+.66,s+.30,width,.12,.59,'#90704c',R.timber);
        for(let i=0;i<3;i++) mesh.pile(px+(i-1)*width*.25,y+.77,s+.32,.12,.16,.13,['#b77b54','#b5a268','#889060'][i],R.plaster,seed+i,5);
      }
      if(tower||keep){
        const positions=keep?[-1,1]:[-1];
        for(const side of positions){
          const px=x+side*w*(keep?.44:.30),pz=z-d*.23,top=eave+rise+(keep?.32:1.74);
          const radius=keep?.81:.74;
          mesh.between([px,keep?y:eave,pz],[px,top,pz],radius,radius*.93,8,keep?'#a59c85':'#b1a79c',R.stone,.3927);
          mesh.between([px,top-.22,pz],[px,top,pz],radius*.91,radius*1.10,8,'#817968',R.stone,.3927);
          mesh.between([px,top,pz],[px,top+.52,pz],radius*1.19,radius*.74,8,tile,R.tile,.3927);
          mesh.between([px,top+.50,pz],[px,top+(keep?1.85:2.34),pz],radius*.77,.045,8,tile,R.tile,.3927);
          mesh.between([px,top+(keep?1.81:2.30),pz],[px,top+(keep?2.18:2.67),pz],.067,.017,7,'#cbab6b',R.metal);
          meshWindow(mesh,px,top-.97,pz+radius*.87,.32,.49,lit);
        }
      }
      if(iron){
        const px=b-.88;
        mesh.slab(px,y+.07,s+.19,1.23,.70,.57,'#7a7667',R.stone);
        mesh.slab(px,y+.74,s+.21,1.14,.12,.55,'#524b41',R.metal);
        mesh.pile(px,y+.83,s+.26,.41,.15,.17,'#ba7146',R.light,seed,7);
      }
    }

    const treeSeasonColors={
      oak:[['#435e39','#678541','#94a84e','#c3bd64'],['#395b36','#537c41','#829643','#a9ae57'],['#795039','#ab6635','#c18839','#dbab56'],['#526967','#718583','#94aaa1','#ccdbcd']],
      dark:[['#304c43','#426454','#698567','#91a274'],['#2e4b3e','#446347','#637e55','#8d9764'],['#534c3c','#7e6041','#9d7a4b','#be995d'],['#455762','#637674','#91a29a','#c3d3ca']],
      pine:[['#324f46','#406457','#638670','#8e9e72'],['#304f46','#496e58','#638168','#879464'],['#3d5144','#566e55','#748360','#95956d'],['#3b5659','#688883','#a5bfb7','#d6e1d7']]
    };

    function meshTree(mesh,tree,y,season,coarse) {
      const {x,z,size,style}=tree;
      const seed=seededPixel(Math.round(x*13),Math.round(z*13),11);
      const noise=(i,j)=>seededPixel(i,j,seed%8191)/4294967296;
      const pine=style==='pine',dark=style==='dark';
      const paint=(treeSeasonColors[style]||treeSeasonColors.oak)[season];
      const bark=dark?'#514b43':pine?'#645345':'#75573e';
      const phase=noise(0,0)*Math.PI*2,lean=(noise(0,2)-.5)*.9;
      const height=(pine?6.05:4.75)*(.92+.17*noise(0,1));
      const pos=(lx,ly,lz)=>[x+lx*size,y+ly*size,z+lz*size];
      const trunkAt=t=>pos(lean*t+.19*Math.sin(t*Math.PI*1.55)*Math.cos(phase),height*t,.35*t*Math.sin(phase));
      const wood=(a,b,ra,rb,n)=>mesh.between(a,b,ra*size,rb*size,n,bark,R.timber,phase);
      const foot=trunkAt(0),fork=trunkAt(.36),neck=trunkAt(.70);
      wood(foot,fork,pine?.24:.33,pine?.17:.22,coarse?5:7);
      wood(fork,neck,pine?.17:.22,.105,coarse?5:6);
      wood(neck,trunkAt(1),.105,.026,5);
      // Flared buttresses emerge from the trunk and disappear under the moss.
      for(let i=0;i<(coarse?4:6);i++){
        const a=phase+i*2.40,r=.61+noise(i,1)*.45,dx=Math.cos(a),dz=Math.sin(a);
        const ridge=pos(dx*.31,.26,dz*.31),end=pos(dx*r-dz*.12,-.015,dz*r+dx*.12);
        const l=pos(dx*.18-dz*.15,-.025,dz*.18+dx*.15),right=pos(dx*.18+dz*.15,-.025,dz*.18-dx*.15);
        mesh.triangle(pos(dx*.17,.76,dz*.17),l,ridge,bark,R.timber);
        mesh.triangle(pos(dx*.17,.76,dz*.17),ridge,right,'#685039',R.timber);
        mesh.triangle(l,end,ridge,bark,R.timber);
        mesh.triangle(ridge,end,right,'#594a39',R.timber);
      }
      // A spray follows a curved twig. Its asymmetric lobes break the sky line
      // while the raised spine catches directional light independently of its tips.
      function spray(origin,angle,length,width,rise,droop,tone,tag,needle){
        const dx=Math.cos(angle),dz=Math.sin(angle),skew=(noise(tag,11)-.5)*.38;
        const point=(t,w,fold)=>[
          origin[0]+size*(dx*length*t-dz*(w+skew*t)),
          origin[1]+size*(rise*t+Math.sin(t*Math.PI)*droop-fold),
          origin[2]+size*(dz*length*t+dx*(w+skew*t))];
        const base=point(-.07,0,0),middle=point(.47,0,-width*.19),tip=point(1,0,.06);
        const bends=needle?[[.19,.54],[.45,1],[.42,.48],[.70,.75],[.66,.30],[.87,.42]]:
          [[.06,.49],[.29,.91],[.35,.75],[.53,1],[.65,.66],[.80,.72],[.89,.37]];
        for(const side of [-1,1]){
          let prev=base;
          const shift=noise(tag,side+5)*.10;
          for(let j=0;j<bends.length;j++){
            const [t,w]=bends[j],spread=w*width*(.82+.30*noise(tag+j,side+17));
            const next=point(t+shift,side*spread,spread*(needle?.48:.34));
            mesh.triangle(prev,middle,next,paint[tone],R.leaf);
            prev=next;
          }
          mesh.triangle(prev,middle,tip,paint[tone],R.leaf);
        }
      }
      if(pine){
        const tiers=coarse?5:6;
        for(let tier=0;tier<tiers;tier++){
          const t=tier/(tiers-1),at=.34+.64*t,center=trunkAt(at);
          const branches=coarse?5:7;
          for(let j=0;j<branches;j++){
            const id=tier*11+j,a=phase+tier*1.17+j*Math.PI*2/branches+.22*noise(id,2);
            const length=(1.57-1.31*t)*(.85+.34*noise(id,3));
            const w=(.46-.32*t)*(.88+.22*noise(id,9));
            const tone=season===3?(j%4===0?1:2+Number(t>.6||j%3===1)):(tier===0?0:j%3===0?2:1);
            spray(center,a,length,w,-.28-.23*noise(id,4),.21,tone,id,true);
            if(!coarse&&tier<4){
              const off=[center[0]+size*.43*length*Math.cos(a),center[1]-.04*size,center[2]+size*.43*length*Math.sin(a)];
              spray(off,a+(j%2?-.65:.65),length*.62,w*.64,-.32,.10,Math.min(3,tone+Number(j%4===0)),id+89,true);
            }
          }
        }
        return;
      }
      const boughs=coarse?7:10;
      const spread=dark?1.14:1.0;
      for(let i=0;i<boughs;i++){
        const t=i/(boughs-1),a=phase+i*2.40+.28*noise(i,6),dx=Math.cos(a),dz=Math.sin(a);
        const radius=(1.27-.76*t)*(.78+.44*noise(i,7))*spread;
        const source=trunkAt(.30+t*.57),base=trunkAt(.51+t*.43);
        const elbow=[base[0]+dx*size*radius*.58,base[1]-.05*size,base[2]+dz*size*radius*.58];
        const bud=[base[0]+dx*size*radius,base[1]+(.17+.36*noise(i,5))*size,base[2]+dz*size*radius];
        wood(source,elbow,.126-.068*t,.078-.034*t,coarse?4:5);
        wood(elbow,bud,.077-.033*t,.023,4);
        const count=coarse?4:6;
        for(let j=0;j<count;j++){
          const id=i*count+j;
          const angle=a+(j-(count-1)*.5)*(.95+.10*noise(i,8));
          const start=j%3===1?elbow:bud;
          const puff=(1.0-.29*t)*(.83+.36*noise(id,10));
          const sun=.46*t+.26*Math.cos(angle-2.3)+.39*noise(id,3);
          const tone=Math.min(3,Math.max(0,Math.floor(sun*3.25+.73)));
          spray(start,angle,(.83+.33*noise(id,4))*puff,.43*puff,
            (.53+.26*noise(id,1))*puff,.27*puff,tone,id,false);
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
      const color=['#385e41','#527d48','#81a550','#a6b865'];
      const noise=(i,n)=>seededPixel(i,n,seed%1571)/4294967296;
      if(tall){
        for(let i=0;i<9;i++){
          const angle=i*2.4+seed,dx=Math.cos(angle),dz=Math.sin(angle),reach=(.24+.30*noise(i,0))*s;
          const h=(.74+.56*noise(i,1))*s,bx=x+.25*reach*dx,bz=z+.25*reach*dz;
          const mid=[bx+reach*.43*dx,y+h*.62,bz+reach*.43*dz],end=[bx+reach*dx,y+h,bz+reach*dz];
          const side=[mid[0]-.085*s*dz,mid[1]-.055*s,mid[2]+.085*s*dx];
          mesh.triangle([bx,y,bz],side,mid,color[0],R.grass);
          mesh.triangle(side,end,mid,color[2],R.grass);
          if(i%3===0){
            mesh.between([bx,y,bz],end,.023*s,.013*s,3,color[3],R.grass,angle);
            mesh.between(end,[end[0]+dx*.035*s,end[1]+.25*s,end[2]+dz*.035*s],.057*s,.036*s,5,'#735736',R.grass,angle);
          }
        }
        return;
      }
      for(let i=0;i<7;i++){
        const a=i*2.40+seed*.19,dx=Math.cos(a),dz=Math.sin(a);
        const reach=(.47+.37*noise(i,0))*s,h=(.25+.29*noise(i,1))*s;
        const center=t=>[x+dx*reach*t,y+h*(.61*t+.80*Math.sin(t*Math.PI*.92)),z+dz*reach*t];
        for(let j=0;j<6;j++){
          const t=j/6,base=center(t),next=center((j+1)/6),w=(.013+.007*(1-t))*s;
          mesh.quad([base[0]-dz*w,base[1],base[2]+dx*w],base,next,
            [next[0]-dz*w,next[1],next[2]+dx*w],color[3],R.grass);
          if(j===0)continue;
          const mid=center(t+.060),width=(.14+.085*noise(i,4))*s*Math.sin(Math.pow(t,.70)*Math.PI);
          for(const side of [-1,1]){
            const lift=.052*s,tip=[mid[0]-dz*width*side+dx*.11*s,mid[1]+lift,mid[2]+dx*width*side+dz*.11*s];
            const edge=[mid[0]-dz*width*.61*side,mid[1]+lift*.42,mid[2]+dx*width*.61*side];
            mesh.quad(base,edge,tip,next,color[(i+j)%3===0?2:1],R.grass);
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
