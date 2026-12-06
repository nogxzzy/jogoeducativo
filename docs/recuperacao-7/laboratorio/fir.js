    function meshRecoveryFir(mesh,tree,y,season,coarse){
      const {x,z,size}=tree,seed=seededPixel(Math.round(x*13),Math.round(z*13),911);
      const noise=(i,j)=>(seededPixel(i,j,seed)%10001)/10000;
      const h=(6.2+noise(0,1)*.68)*size,phase=noise(0,2)*6.28;
      const grove=z< -11&&z> -60&&x> -43&&x< -6;
      const trail=-22.8+1.5*Math.sin((z+34)*.32);
      const paletteSeed=seededPixel(Math.round(x*13),Math.round(z*13),11)%8191;
      const gold=grove&&season<3&&Math.abs(x-trail)<6.6&&seededPixel(0,7,paletteSeed)/4294967296>.34;
      const paint=gold?['#374331','#65643b','#99934e','#c2b46b']:treeSeasonColors.pine[season];
      const wood='#635343';
      const trunk=t=>[x+.16*size*t,y+h*t,z+.12*size*Math.sin(t*2.7)];
      mesh.between(trunk(0),trunk(.72),.25*size,.095*size,7,wood,R.timber,phase);
      mesh.between(trunk(.72),trunk(1.05),.095*size,.012*size,5,wood,R.timber,phase);
      for(let i=0;i<5;i++){
        const a=phase+i*1.2566;
        mesh.between([x+Math.cos(a)*.66*size,y,z+Math.sin(a)*.66*size],trunk(.09),.025*size,.14*size,5,wood,R.timber);
      }
      function fan(origin,a,len,width,fall,tone,tag){
        const dx=Math.cos(a),dz=Math.sin(a),sag=fall*size;
        const pos=(t,w)=>[origin[0]+dx*len*t-dz*w,origin[1]+Math.sin(t*Math.PI)*.10*size-sag*t-Math.abs(w)*.25,origin[2]+dz*len*t+dx*w];
        const ridge=pos(.43,0);ridge[1]+=.10*size;
        const base=pos(-.14,0),tip=pos(1.07,0);
        const lobes=[[.12,.46],[.30,.96],[.43,.54],[.60,.87],[.74,.43],[.88,.48]];
        for(const side of [-1,1]){
          let prev=base;
          for(let i=0;i<lobes.length;i++){
            const [t,w]=lobes[i],edge=pos(t,side*width*w*(.85+.27*noise(i+tag,8)));
            mesh.triangle(prev,ridge,edge,paint[Math.max(0,tone-(side===1?1:0))],R.leaf);prev=edge;
          }
          mesh.triangle(prev,ridge,tip,paint[tone],R.leaf);
        }
      }
      const levels=coarse?5:7;
      for(let level=0;level<levels;level++){
        const t=.22+.73*level/(levels-1),base=trunk(t),radius=(2.46*(1-t)+.18)*size;
        const arms=coarse?5:6;
        for(let arm=0;arm<arms;arm++){
          const a=phase+arm*Math.PI*2/arms+level*1.913+(noise(level,arm)-.5)*.26;
          const reach=radius*(.86+.27*noise(arm,level+10)),fall=(.29+.30*noise(arm,level+11))*(1-t)*size;
          const tip=[base[0]+Math.cos(a)*reach,base[1]-fall,base[2]+Math.sin(a)*reach];
          if(level<levels-2)mesh.between(base,tip,.044*size*(1-t),.009*size,4,wood,R.timber,a);
          const sprays=coarse?2:3;
          for(let j=0;j<sprays;j++){
            const at=(j+.35)/sprays;
            const origin=[base[0]+(tip[0]-base[0])*at,base[1]-fall*at,base[2]+(tip[2]-base[2])*at];
            const len=(.46+.27*(1-t)+.12*noise(j+arm,level))*size;
            const tone=Math.max(0,Math.min(3,Math.round((level/(levels-1))*1.6+.8+noise(arm,level+12)*.8)));
            fan(origin,a+(j%2?.30:-.24),len,(.24+.14*(1-t))*size,.18+.18*(1-t),tone,arm+level*8+j);
          }
        }
      }
      fan(trunk(.99),phase,.33*size,.17*size,-.09,3,999);
    }
    function recoveryFirWanted(tree){
      const {x,z,style}=tree,seed=seededPixel(Math.round(x*13),Math.round(z*13),11);
      const grove=x>-43&&x<-6&&z>-60&&z<-11;
      const edge=x-(-22.8+1.5*Math.sin((z+34)*.32));
      const bank=grove&&Math.hypot((x+27.1)/2.32,(z+34.6)/3.78)<1.51;
      const noise=seededPixel(0,5,seed%8191)/4294967296;
      return style==='pine'||grove&&!bank&&style==='oak'&&noise>(Math.abs(edge)>4.1?.34:.73);
    }
