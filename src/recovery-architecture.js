    // New construction meshes retain the historical ground footprints and door pivots.
    const recoveryHouseDesigns={
      h_elder:{plaster:'#ddd1ad',roof:'#654b42',height:5.35,bay:true},
      h_merchant:{plaster:'#b9c5b2',roof:'#425861',height:5.15,shop:true,balcony:true},
      h_bakery:{plaster:'#d7b68a',roof:'#8c4b39',height:4.90,shop:true},
      h_studio_glazier:{plaster:'#c5d0c0',roof:'#426b66',height:4.72,shop:true,bay:true},
      h_vale_weaver:{plaster:'#d8c2a8',roof:'#65566c',height:4.85,shop:true},
      h_vale_dyer:{plaster:'#c6b5a0',roof:'#4e6975',height:4.70,shop:true,balcony:true},
      h_vale_hostel:{plaster:'#cfb98c',roof:'#554f48',height:5.25,balcony:true},
      h_tomaz:{plaster:'#d5c2a0',roof:'#755344',height:4.85,bay:true}
    };
    function meshRecoveryHouse(mesh,house,y,open,night,bottom,season){
      const design=recoveryHouseDesigns[house.id],{x,z,w,d}=house;
      const a=x-w/2,b=x+w/2,n=z-d/2,s=z+d/2,top=y+design.height,level=y+2.45;
      const oak='#493a30',rim='#78604b',stone='#968c78',brick='#a87861',plaster=design.plaster;
      const seed=Array.from(house.id).reduce((v,c)=>(v*31+c.charCodeAt(0))>>>0,19)%1543;
      mesh.slab(x,bottom,z,w+.12,y-bottom,d+.12,stone,R.stone);
      // Four walls are built as framed surfaces, with a real opening at the original door.
      mesh.slab(x,y,n,w,design.height,.18,plaster,R.plaster);
      for(const px of [a,b])mesh.slab(px,y,z,.18,design.height,d,plaster,R.plaster);
      for(const side of [-1,1]){
        const l=side<0?a:x+.76,r=side<0?x-.76:b;
        mesh.quad([l,y,s],[r,y,s],[r,top,s],[l,top,s],plaster,R.plaster);
      }
      for(let i=0;i<8;i++){
        const l=-.76+i*.19,r=l+.19,arch=t=>y+1.44+Math.sqrt(Math.max(0,.76*.76-t*t));
        mesh.quad([x+l,arch(l),s],[x+r,arch(r),s],[x+r,top,s],[x+l,top,s],plaster,R.plaster);
      }
      // Individually laid, staggered masonry below the timber storey.
      for(let row=0;row<7;row++)for(let col=-1;col<Math.ceil(w/.58);col++){
        const l=Math.max(a,a+(col+(row%2)*.5)*.58)+.018,r=Math.min(b,a+(col+1+(row%2)*.5)*.58)-.018;
        if(l>=r||l<x+.78&&r>x-.78)continue;
        const shade=['#a6927b','#b29b83','#968b77','#b2a28b'][(col+row+13)%4];
        mesh.quad([l,y+.03+row*.30,s+.018],[r,y+.03+row*.30,s+.018],[r,y+.30+row*.30,s+.018],[l,y+.30+row*.30,s+.018],shade,R.stone);
      }
      meshStoneDoor(mesh,x,y,s,open);
      mesh.slab(x,y-.15,s+.26,2.04,.15,.63,'#a89a83',R.stone);
      const beams=[y+.16,level-.15,level+.14,top-.18];
      for(const h of beams){
        mesh.slab(x,h,s+.09,w+.20,.13,.21,oak,R.timber);
        for(const px of [a,b])mesh.slab(px,h,z,.23,.13,d,oak,R.timber);
      }
      const bays=Math.max(2,Math.round(w/1.48)),bw=w/bays;
      for(let i=0;i<=bays;i++){
        const px=a+i*bw;
        mesh.slab(px,level,s+.10,.13,top-level,.23,oak,R.timber);
        if(i===0||i===bays)mesh.slab(px,y,s+.08,.16,level-y,.22,oak,R.timber);
        if(i<bays){
          const direction=i%2?1:-1,cx=px+bw*.5;
          mesh.between([cx-direction*bw*.42,level+.16,s+.12],[cx+direction*bw*.42,level+.87,s+.12],.055,.055,4,oak,R.timber);
          mesh.between([cx-direction*bw*.42,top-.23,s+.12],[cx+direction*bw*.42,top-.92,s+.12],.048,.048,4,oak,R.timber);
        }
      }
      // Side elevations also carry framing, rather than blank repeated boxes.
      for(const px of [a-.015,b+.015])for(let j=0;j<=3;j++){
        const pz=n+j*d/3;mesh.slab(px,y,pz,.22,design.height,.13,oak,R.timber);
        if(j<3)mesh.between([px,level+.18,pz+.11],[px,top-.25,pz+d/3-.11],.053,.053,4,oak,R.timber);
      }
      for(const side of [-1,1]){
        const wx=x+side*w*.28;
        meshWindow(mesh,wx,y+.88,s+.06,Math.min(.84,w*.18),1.04,night,true);
        meshWindow(mesh,wx,level+.55,s+.16,Math.min(.94,w*.20),1.20,night,true);
        mesh.slab(wx,level+.34,s+.25,1.12,.20,.32,'#7f5540',R.timber);
        for(let k=0;k<5;k++){
          const fx=wx+(k-2)*.18;mesh.between([fx,level+.52,s+.28],[fx,level+.73+(k%2)*.12,s+.28],.026,.014,4,'#607746',R.leaf);
          mesh.pile(fx,level+.77+(k%2)*.12,s+.28,.072,.064,.059,season===3?'#c4d2c5':k%2?'#c8a86b':'#b48194',R.cloth,k+seed,5);
        }
        // Projecting corbels support the upper floor.
        mesh.between([wx,y+1.87,s+.04],[wx,level+.05,s+.28],.09,.07,5,rim,R.timber);
      }
      const tile=meshColor(design.roof),rise=2.45+(seed%5)*.09;
      meshGableRoof(mesh,x,z,top,w+.84,d+.88,rise,false,tile,plaster,seed,season);
      // A smaller cross gable creates an asymmetric roof silhouette.
      const bayX=x+(design.bay?-.24:.26)*w,bayZ=s-.72,bayW=Math.min(2.35,w*.46);
      mesh.slab(bayX,top-.18,bayZ,bayW-.25,.68,1.46,plaster,R.plaster);
      meshGableRoof(mesh,bayX,bayZ,top+.50,bayW,1.74,1.12,false,tile,plaster,seed+31,season);
      meshWindow(mesh,bayX,top+.28,bayZ+.78,.54,.70,night);
      // Gable framing and a recessed loft window replace a uniform triangular cap.
      meshWindow(mesh,x,top+.40,s+.23,.72,.88,night);
      mesh.between([x,top+.10,s+.24],[x,top+rise-.15,s+.24],.075,.075,5,oak,R.timber);
      for(const side of [-1,1])mesh.between([x+side*w*.34,top+.10,s+.24],[x+side*w*.12,top+rise*.62,s+.24],.065,.065,5,oak,R.timber);
      meshChimney(mesh,x-w*.32,top+.18,z-d*.23,rise+.69,false);
      // Chimney courses are independent geometry, retaining a crisp silhouette.
      for(let i=0;i<8;i++)mesh.slab(x-w*.32,top+.35+i*.36,z-d*.23,.64,.055,.64,brick,R.stone);
      if(design.balcony){
        const bx=x+w*.27,by=level+.24,bz=s+.44,bw=Math.min(1.65,w*.35);
        mesh.slab(bx,by,bz,bw,.13,.75,oak,R.timber);
        mesh.slab(bx,by+.76,bz+.37,bw+.10,.09,.10,rim,R.timber);
        for(let i=0;i<7;i++)mesh.slab(bx-bw*.46+i*bw*.153,by+.11,bz+.37,.055,.65,.055,oak,R.timber);
      }
      if(design.shop){
        meshCanopy(mesh,x,y+2.25,s+.12,2.03,.94,design.roof);
        const signX=x-w*.43,signY=y+2.69;
        mesh.between([signX,signY,s+.04],[signX,signY,s+.82],.035,.035,5,'#4f5147',R.metal);
        mesh.slab(signX,signY-.70,s+.61,.63,.53,.09,'#836444',R.timber);
        mesh.slab(signX,signY-.47,s+.665,.42,.035,.035,'#c5ab73',R.metal);
      }
    }
