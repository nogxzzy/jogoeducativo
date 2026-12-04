    class CollisionGrid {
      constructor(colliders,size=5) {
        this.cells=new Map();
        this.size=size;
        for (const circle of colliders) {
          const x0=Math.floor((circle.x-circle.radius)/size),x1=Math.floor((circle.x+circle.radius)/size);
          const z0=Math.floor((circle.z-circle.radius)/size),z1=Math.floor((circle.z+circle.radius)/size);
          for (let z=z0; z<=z1; z++) for (let x=x0; x<=x1; x++) {
            const key=x*128+z;
            if (!this.cells.has(key)) this.cells.set(key,[]);
            this.cells.get(key).push(circle);
          }
        }
      }

      segmentBlocked(ax,az,bx,bz,radius){
        const dx=bx-ax,dz=bz-az,lengthSquared=dx*dx+dz*dz;
        const x0=Math.floor((Math.min(ax,bx)-radius)/this.size);
        const x1=Math.floor((Math.max(ax,bx)+radius)/this.size);
        const z0=Math.floor((Math.min(az,bz)-radius)/this.size);
        const z1=Math.floor((Math.max(az,bz)+radius)/this.size);
        const visited=new Set();
        for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
          for(const circle of this.cells.get(x*128+z)||[]){
            if(!circle.active||visited.has(circle))continue;
            visited.add(circle);
            const t=lengthSquared?Math.max(0,Math.min(1,((circle.x-ax)*dx+(circle.z-az)*dz)/lengthSquared)):0;
            const distanceSquared=(ax+dx*t-circle.x)**2+(az+dz*t-circle.z)**2;
            const margin=radius+circle.radius;
            if(distanceSquared>=margin*margin-1e-9)continue;
            // A legacy save may start slightly inside a collider. Permit an
            // outward step whose nearest point is the existing starting point.
            if(t===0&&(bx-circle.x)**2+(bz-circle.z)**2>(ax-circle.x)**2+(az-circle.z)**2)continue;
            return true;
          }
        }
        return false;
      }

      blocked(x,z,radius) {
        const x0=Math.floor((x-radius)/this.size),x1=Math.floor((x+radius)/this.size);
        const z0=Math.floor((z-radius)/this.size),z1=Math.floor((z+radius)/this.size);
        for (let row=z0; row<=z1; row++) for (let col=x0; col<=x1; col++) {
          const bucket=this.cells.get(col*128+row);
          if (!bucket) continue;
          for (const c of bucket) {
            if (c.active && (x-c.x)**2+(z-c.z)**2<(radius+c.radius)**2) return true;
          }
        }
        return false;
      }
    }

    function moveWorldBody(position,dx,dz,radius,avoidWater=false){
      if(!Number.isFinite(dx)||!Number.isFinite(dz))return false;
      const startX=position.x,startZ=position.z;
      const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.18));
      const sx=dx/count,sz=dz/count;
      const blocked=(x,z)=>world.isSegmentBlocked(position.x,position.z,x,z,radius,avoidWater);
      for(let step=0;step<count;step++){
        const x=position.x+sx,z=position.z+sz;
        if(!blocked(x,z)){
          position.set(x,z);
          continue;
        }
        if(sx&&!blocked(x,position.z))position.x=x;
        if(sz&&!blocked(position.x,z))position.z=z;
      }
      return Math.hypot(position.x-startX,position.z-startZ)>.00001;
    }

    function nearestPassable(x,z,radius=0.35) {
      if (!world.isPointBlocked(x,z,radius)) return new WorldPoint(x,z);
      for (let n=1;n<=6;n++) for (let a=0;a<8;a++) {
        const angle=a*Math.PI/4;
        const nx=x+Math.sin(angle)*n*0.55, nz=z+Math.cos(angle)*n*0.55;
        if (!world.isPointBlocked(nx,nz,radius)) return new WorldPoint(nx,nz);
      }
      return null;
    }

    const navDirections=[[0,-1],[1,0],[0,1],[-1,0],[1,-1],[1,1],[-1,1],[-1,-1]];
    let routeBudget=1;

    function walkableLine(from,to,lookLimit=Infinity) {
      const dx=to.x-from.x,dz=to.z-from.z;
      const full=Math.hypot(dx,dz);
      if (full<0.1) return true;
      const distance=Math.min(full,lookLimit);
      const steps=Math.ceil(distance/0.36);
      for (let i=1;i<=steps;i++) {
        const t=distance/full*i/steps;
        if (world.isPointBlocked(from.x+dx*t,from.z+dz*t,0.32)) return false;
      }
      return true;
    }

    function planRoute(from,to) {
      const unit=1.05;
      const sx=Math.round(from.x/unit),sz=Math.round(from.z/unit);
      const tx=Math.round(to.x/unit),tz=Math.round(to.z/unit);
      const lowerX=Math.min(sx,tx)-10,upperX=Math.max(sx,tx)+10;
      const lowerZ=Math.min(sz,tz)-10,upperZ=Math.max(sz,tz)+10;
      const root={x:sx,z:sz,g:0,rank:Math.hypot(sx-tx,sz-tz),parent:null};
      const pending=[root];
      const costs=new Map([[sx*512+sz,0]]);
      for (let n=0; n<700 && pending.length; n++) {
        let smallest=0;
        for (let i=1;i<pending.length;i++) if (pending[i].rank<pending[smallest].rank) smallest=i;
        const cell=pending[smallest];
        pending[smallest]=pending.at(-1);
        pending.pop();
        if (Math.hypot(cell.x-tx,cell.z-tz)<1.25 && walkableLine({x:cell.x*unit,z:cell.z*unit},to)) {
          const path=[to];
          let cursor=cell;
          while (cursor.parent) {
            path.push(new WorldPoint(cursor.x*unit,cursor.z*unit));
            cursor=cursor.parent;
          }
          return path.reverse();
        }
        for (const [dx,dz] of navDirections) {
          const x=cell.x+dx,z=cell.z+dz,key=x*512+z;
          const g=cell.g+(dx&&dz?1.414:1);
          if (x<lowerX || x>upperX || z<lowerZ || z>upperZ || costs.get(key)<=g) continue;
          const fromPoint=cell.parent ? {x:cell.x*unit,z:cell.z*unit} : from;
          if (!walkableLine(fromPoint,{x:x*unit,z:z*unit})) continue;
          costs.set(key,g);
          pending.push({x,z,g,rank:g+Math.hypot(x-tx,z-tz),parent:cell});
        }
      }
      return [];
    }

    function scheduledHome(npc) {
      const house=world.houses.find(h=>npc.home.x>h.minX&&npc.home.x<h.maxX&&npc.home.z>h.minZ&&npc.home.z<h.maxZ);
      return house ? nearestPassable(house.x+0.6,house.maxZ+1.4) || npc.work : nearestPassable(npc.home.x,npc.home.z) || npc.work;
    }

    function walkNPC(npc,destination,dt) {
      if (npc.navGoal!==destination) {
        npc.navGoal=destination;
        npc.navTarget=nearestPassable(destination.x,destination.z);
        npc.path=[];
        npc.routeRetry=0;
      }
      const goal=npc.navTarget;
      if (!goal || Math.hypot(goal.x-npc.pos.x,goal.z-npc.pos.z)<0.55) return false;
      npc.routeRetry-=dt;
      while (npc.path.length && Math.hypot(npc.path[0].x-npc.pos.x,npc.path[0].z-npc.pos.z)<0.27) npc.path.shift();
      if (!npc.path.length && !walkableLine(npc.pos,goal,1.65) && npc.routeRetry<=0 && routeBudget>0) {
        routeBudget--;
        npc.path=planRoute(npc.pos,goal);
        npc.routeRetry=1.8;
      }
      const waypoint=npc.path[0]||goal;
      const dx=waypoint.x-npc.pos.x,dz=waypoint.z-npc.pos.z;
      const distance=Math.hypot(dx,dz);
      if (distance<0.05) return false;
      const meters=Math.min(distance,2.1*dt);
      const x=npc.pos.x+dx/distance*meters,z=npc.pos.z+dz/distance*meters;
      if (world.isSegmentBlocked(npc.pos.x,npc.pos.z,x,z,0.32)) {
        npc.path=[];
        return false;
      }
      npc.pos.set(x,z);
      npc.sprite.facing=Math.atan2(dx,dz);
      return true;
    }
