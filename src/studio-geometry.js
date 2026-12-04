    const showStudioGeometry=new URLSearchParams(location.search).has('geometria');

    function studioGeometryReport(world){
      return world.houses.map(house=>{
        const foundation=reliefFoundation(world,house);
        const door=world.doors.find(item=>item.id==='door_'+house.id);
        const local=new RemasterMesh();
        meshHouse(local,house,foundation.floor,false,false,false,foundation.bottom);
        let minY=Infinity,maxY=-Infinity,finite=true;
        for(let i=0;i<local.vertices.length;i+=7){
          const x=local.vertices[i],y=local.vertices[i+1],z=local.vertices[i+2];
          minY=Math.min(minY,y);
          maxY=Math.max(maxY,y);
          finite&&=Number.isFinite(x)&&Number.isFinite(y)&&Number.isFinite(z);
        }
        let gap=0,buried=0;
        for(let i=0;i<=12;i++) for(let j=0;j<=12;j++){
          const height=reliefSurfaceAt(world,house.minX+house.w*i/12,house.minZ+house.d*j/12);
          gap=Math.max(gap,minY-height);
          buried=Math.max(buried,height-foundation.floor);
        }
        return {id:house.id,gap,buried,finite,minY,maxY,doorAligned:!door||
          Math.abs(door.x-house.x)<.001&&Math.abs(door.z-house.maxZ)<.001};
      });
    }

    const studioNormalSamples=new WeakMap();
    function studioHouseNormals(world,house){
      if(studioNormalSamples.has(house))return studioNormalSamples.get(house);
      const foundation=reliefFoundation(world,house),mesh=new RemasterMesh();
      meshHouse(mesh,house,foundation.floor,false,false,false,foundation.bottom);
      const samples=[],directions=new Set();
      for(let i=0;i<mesh.vertices.length&&samples.length<6;i+=21){
        const a=mesh.vertices.slice(i,i+3),b=mesh.vertices.slice(i+7,i+10),c=mesh.vertices.slice(i+14,i+17);
        const u=b.map((value,axis)=>value-a[axis]),v=c.map((value,axis)=>value-a[axis]);
        const normal=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
        const area=Math.hypot(...normal);
        if(area<.65)continue;
        const unit=normal.map(value=>value/area),key=unit.map(value=>Math.round(value*5)).join('/');
        if(directions.has(key))continue;
        directions.add(key);
        const center=a.map((value,axis)=>(value+b[axis]+c[axis])/3);
        samples.push([center,center.map((value,axis)=>value+unit[axis]*.65)]);
      }
      studioNormalSamples.set(house,samples);
      return samples;
    }

    function paintStudioGeometry(painter,scene){
      const {ctx,width,height}=painter,{x,z,world}=scene;
      const point=(x1,y1,z1)=>{
        const p=projectRelief(x1,z1,x,z,y1);
        return [width/2+p.x*tilePixels,height/2+p.z*tilePixels];
      };
      const line=(a,b,color)=>{
        ctx.beginPath();
        ctx.strokeStyle=color;
        ctx.moveTo(...point(...a));
        ctx.lineTo(...point(...b));
        ctx.stroke();
      };
      const grid=2;
      ctx.save();
      ctx.lineWidth=.65;
      const viewBounds=reliefWorldHalfExtents(scene.halfX,scene.halfZ);
      const minX=Math.floor((x-viewBounds.x-1)/grid)*grid,maxX=x+viewBounds.x+1;
      const radiusZ=viewBounds.z+1;
      const minZ=Math.floor((z-radiusZ)/grid)*grid,maxZ=z+radiusZ;
      for(let ix=minX;ix<maxX;ix+=grid)for(let iz=minZ;iz<maxZ;iz+=grid){
        const q=[ix,reliefSurfaceAt(world,ix,iz)+.025,iz];
        const east=[ix+grid,reliefSurfaceAt(world,ix+grid,iz)+.025,iz];
        const south=[ix,reliefSurfaceAt(world,ix,iz+grid)+.025,iz+grid];
        line(q,east,'#c4e8d76b');
        line(q,south,'#c4e8d76b');
      }
      const mark=(worldX,worldY,worldZ,label,color)=>{
        ctx.fillStyle=color;
        const [px,py]=point(worldX,worldY,worldZ);
        ctx.fillText(label,px+3,py-4);
      };
      const axesX=x+Math.min(scene.halfX*.61,8),axesZ=z+radiusZ*.61;
      const axesY=reliefSurfaceAt(world,axesX,axesZ);
      const base=[axesX,axesY,axesZ],ends=[[axesX+2,axesY,axesZ],[axesX,axesY+2,axesZ],
        [axesX,axesY,axesZ-2]];
      ctx.font='bold 8px system-ui';
      ctx.lineWidth=1.2;
      for(let i=0;i<ends.length;i++){
        const color=['#ffa58d','#95f49f','#8fd6ff'][i];
        line(base,ends[i],color);
        mark(...ends[i],['X','Y','−Z'][i],color);
      }
      const bounds=(a,b,y,n,s,top,color)=>{
        for(const ix of [a,b])for(const iz of [n,s])line([ix,y,iz],[ix,top,iz],color);
        for(const height of [y,top]){
          for(const ix of [a,b])line([ix,height,n],[ix,height,s],color);
          for(const iz of [n,s])line([a,height,iz],[b,height,iz],color);
        }
      };
      bounds(axesX-.5,axesX+.5,axesY,axesZ-.5,axesZ+.5,axesY+1,'#f8ed9f');
      for(const house of world.houses){
        if(!painter.visible(house.x,house.z,120)) continue;
        const {floor,bottom}=reliefFoundation(world,house);
        const model=scene.houseBounds.get(house.id);
        if(!model)continue;
        bounds(model.minX,model.maxX,bottom,model.minZ,model.maxZ,model.maxY,'#ffcf86');
        mark(house.x,floor,house.z,'+','#ffe2a7');
        const y=floor+1;
        line([house.x,y,house.maxZ],[house.x,y,house.maxZ+.95],'#93d8ff');
        mark(house.x,model.maxY,house.maxZ,house.id.replace('h_',''),'#ffdfac');
        for(const [start,end] of studioHouseNormals(world,house))line(start,end,'#79e5f0');
      }
      ctx.strokeStyle='#f7a896a8';
      ctx.lineWidth=.6;
      for(const collider of world.colliders){
        if(!collider.active||!painter.visible(collider.x,collider.z,24)) continue;
        const [sx,sy]=point(collider.x,reliefSurfaceAt(world,collider.x,collider.z)+.03,collider.z);
        ctx.beginPath();
        ctx.ellipse(sx,sy,collider.radius*tilePixels,collider.radius*tilePixels*reliefGroundScale,0,0,Math.PI*2);
        ctx.stroke();
      }
      ctx.fillStyle='#12291deb';
      ctx.fillRect(12,14,228,43);
      ctx.fillStyle='#f7ebbc';
      ctx.fillText('GEOMETRIA · elevação 36° · azimute 16°',19,27);
      ctx.fillText('Âmbar: limites e pivôs · rosa: colisão',19,38);
      ctx.fillText('Ciano: normais de faces da malha',19,49);
      ctx.restore();
    }
