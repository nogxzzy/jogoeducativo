    // A botanical canopy of folded individual leaves, rather than solid crown lobes.
    function meshRecoveryOak(mesh,tree,y,season,coarse){
      const {x,z,size}=tree,seed=seededPixel(Math.round(x*13),Math.round(z*13),719);
      const rand=(i,k)=>(seededPixel(i,k,seed)%10001)/10000;
      const colors=treeSeasonColors[tree.style]||treeSeasonColors.oak;
      const palette=colors[season],bark='#70513d';
      const height=(4.7+rand(0,1)*1.1)*size;
      const center=[x+.22*size,y+height*.74,z+.10*size];
      const root=[x,y-.05,z],fork=[x+.12*size,y+height*.44,z-.06*size];
      mesh.between(root,fork,.25*size,.17*size,7,bark,R.timber,.23);
      mesh.between(fork,[center[0],y+height*.96,center[2]],.17*size,.035*size,6,'#806044',R.timber,.23);
      for(let k=0;k<5;k++){
        const a=k*Math.PI*2/5+.4;
        mesh.between([x+Math.cos(a)*.67*size,y-.02,z+Math.sin(a)*.67*size],[x,y+.51*size,z],.025*size,.15*size,5,'#654b39',R.timber);
      }
      const clusters=[];
      for(let k=0;k<9;k++){
        const a=k*2.39996+rand(k,2)*.31;
        const radius=(k<6?1.23:.66)*size;
        const end=[center[0]+Math.cos(a)*radius,y+height*(k<6?.68:.88)+rand(k,3)*.22*size,center[2]+Math.sin(a)*radius];
        mesh.between(fork,end,.085*size,.022*size,5,bark,R.timber,a);
        clusters.push(end);
      }
      const leaves=coarse?16:32;
      for(let c=0;c<clusters.length;c++)for(let i=0;i<leaves;i++){
        const a=i*2.39996+rand(c,4)*6.28,vertical=1-2*(i+.5)/leaves;
        const ring=Math.sqrt(Math.max(0,1-vertical*vertical)),radius=(.71+rand(i,c+5)*.32)*size;
        const [cx,cy,cz]=clusters[c];
        const ox=cx+Math.cos(a)*ring*radius,oy=cy+vertical*radius*.83,oz=cz+Math.sin(a)*ring*radius;
        const angle=a+(rand(i,c+17)-.5)*.95,length=(.64+rand(i,c+11)*.39)*size,width=(.22+rand(i,c+12)*.16)*size;
        const dx=Math.cos(angle),dz=Math.sin(angle),lift=(.14+rand(i,c+13)*.14)*size;
        const tip=[ox+dx*length*.62,oy+lift*.24,oz+dz*length*.62],base=[ox-dx*length*.43,oy-.05*size,oz-dz*length*.43];
        const mid=[ox,oy+lift,oz],left=[ox-dz*width,oy,oz+dx*width],right=[ox+dz*width,oy-.04*size,oz-dx*width];
        const tone=Math.min(3,Math.max(0,Math.floor((vertical+.95)*1.55)+(i%7===0?1:0)));
        mesh.triangle(base,left,mid,palette[tone],R.leaf);mesh.triangle(left,tip,mid,palette[tone],R.leaf);
        mesh.triangle(base,mid,right,palette[Math.max(0,tone-1)],R.leaf);mesh.triangle(mid,tip,right,palette[Math.max(0,tone-1)],R.leaf);
      }
    }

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
