    const wayfinderStep=1.75;
    const wayfinderCells=188;
    const wayfinderOrigin=-163.625;
    const wayfinderMetres=1;
    const wayfinderDirections=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
    const wayfinderPoint=i=>({x:wayfinderOrigin+(i%wayfinderCells)*wayfinderStep,z:wayfinderOrigin+Math.floor(i/wayfinderCells)*wayfinderStep});
    const wayfinderDistance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

    function waypointLine(a,b) {
      const count=Math.max(1,Math.ceil(wayfinderDistance(a,b)/.36));
      for(let i=1;i<=count;i++){
        const t=i/count,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t;
        if(world.isPointBlocked(x,z,.42)||world.isWaterAt(x,z)) return false;
      }
      return true;
    }

    function wayfinderAnchor(p) {
      const col=Math.round((p.x-wayfinderOrigin)/wayfinderStep),row=Math.round((p.z-wayfinderOrigin)/wayfinderStep);
      let best=-1,dist=Infinity;
      for(let dz=-3;dz<=3;dz++) for(let dx=-3;dx<=3;dx++){
        const x=col+dx,z=row+dz;
        if(x<0||z<0||x>=wayfinderCells||z>=wayfinderCells) continue;
        const id=z*wayfinderCells+x, q=wayfinderPoint(id),d=wayfinderDistance(q,p);
        if(d>=dist||!waypointLine(p,q)) continue;
        best=id;dist=d;
      }
      return best;
    }

    function nearestWayfinderLand(p) {
      if(!Number.isFinite(p?.x)||!Number.isFinite(p?.z)||Math.max(Math.abs(p.x),Math.abs(p.z))>worldLimit) return null;
      if(!world.isPointBlocked(p.x,p.z,.42)&&!world.isWaterAt(p.x,p.z)) return p;
      for(let ring=1;ring<=9;ring++){
        const distance=ring*.5;
        for(let i=0;i<16;i++){
          const angle=i*Math.PI/8;
          const x=p.x+Math.cos(angle)*distance,z=p.z+Math.sin(angle)*distance;
          if(!world.isPointBlocked(x,z,.42)&&!world.isWaterAt(x,z)) return {x,z};
        }
      }
      return null;
    }

    class WayfinderSearch {
      constructor(from,to){
        this.from=from;
        this.to=to;
        this.start=wayfinderAnchor(from);
        this.end=wayfinderAnchor(to);
        this.heap=[];
        this.visited=0;
        this.parents=new Int32Array(wayfinderCells**2).fill(-1);
        this.scores=new Float32Array(this.parents.length).fill(Infinity);
        this.closed=new Uint8Array(this.parents.length);
        this.standable=new Uint8Array(this.parents.length);
        if(this.start<0||this.end<0) return;
        this.scores[this.start]=0;
        this.push({id:this.start,score:0});
      }

      push(newNode){
        const heap=this.heap;
        let i=heap.length;
        heap.push(newNode);
        while(i>0){
          const parent=(i-1)>>1;
          if(heap[parent].score<=newNode.score) break;
          heap[i]=heap[parent];i=parent;
        }
        heap[i]=newNode;
      }

      pop(){
        const heap=this.heap,first=heap[0],last=heap.pop();
        if(!heap.length) return first;
        let i=0;
        while(i*2+1<heap.length){
          let child=i*2+1;
          if(heap[child+1]?.score<heap[child].score) child++;
          if(heap[child].score>=last.score) break;
          heap[i]=heap[child];i=child;
        }
        heap[i]=last;
        return first;
      }

      step(budget=230,deadline=Infinity){
        const goal=this.end;
        if(goal<0||this.start<0) return null;
        while(this.heap.length&&budget-->0&&performance.now()<deadline){
          const {id}=this.pop();
          if(this.closed[id]) continue;
          if(id===goal) return this.finish();
          this.closed[id]=1;
          this.visited++;
          const node=wayfinderPoint(id),col=id%wayfinderCells,row=Math.floor(id/wayfinderCells);
          for(const [dx,dz] of wayfinderDirections){
            const x=col+dx,z=row+dz,next=z*wayfinderCells+x;
            if(x<0||z<0||x>=wayfinderCells||z>=wayfinderCells||this.closed[next]) continue;
            const score=this.scores[id]+(dx&&dz?Math.SQRT2:1)*wayfinderStep;
            if(score>=this.scores[next]) continue;
            const target=wayfinderPoint(next);
            if(!this.standable[next]) this.standable[next]=world.isPointBlocked(target.x,target.z,.42)||world.isWaterAt(target.x,target.z)?2:1;
            if(this.standable[next]===2||!waypointLine(node,target)) continue;
            this.parents[next]=id;this.scores[next]=score;
            this.push({id:next,score:score+wayfinderDistance(target,this.to)*1.035});
          }
        }
        return this.heap.length?undefined:null;
      }

      finish(){
        const points=[this.to];
        for(let id=this.end;id>=0;id=this.parents[id]) points.push(wayfinderPoint(id));
        points.push(this.from);
        points.reverse();
        const out=[points[0]];
        for(let n=0;n<points.length-1;){
          let next=n+1;
          const limit=Math.min(points.length-1,n+13);
          for(let i=limit;i>next;i--){
            if(waypointLine(points[n],points[i])) {next=i;break;}
          }
          out.push(points[next]);n=next;
        }
        return out;
      }
    }

    const wayfinder={route:null,search:null,goal:null,status:'',checked:0,index:1,elapsed:0,metres:null,completed:null};

    function resetWayfinderRoute(){
      Object.assign(wayfinder,{route:null,search:null,goal:null,status:'',checked:0,index:1,elapsed:0,metres:null,completed:null});
    }

    function setWayfinderDestination(point,name='Destino',allowNearby=false) {
      if(!Number.isFinite(point?.x)||!Number.isFinite(point?.z)||Math.max(Math.abs(point.x),Math.abs(point.z))>worldLimit) return false;
      const safe=nearestWayfinderLand(point);
      if(!safe||!allowNearby&&(safe.x!==point.x||safe.z!==point.z)) return false;
      const value=String(name||'Destino').trim().slice(0,90)||'Destino';
      if(mapWaypoint?.x===safe.x&&mapWaypoint?.z===safe.z&&mapWaypoint?.name===value) return true;
      mapWaypoint={x:safe.x,z:safe.z,name:value};
      resetWayfinderRoute();
      if(gameRunning) updateWayfinder(.5);
      return true;
    }

    function clearWayfinderDestination(){
      mapWaypoint=null;
      resetWayfinderRoute();
    }

    function restoreWayfinderDestination(raw){
      clearWayfinderDestination();
      if(raw && typeof raw.name==='string') setWayfinderDestination(raw,raw.name);
    }

    function measureRemainingRoute(pos,points,index){
      if(!points?.[index]) return null;
      let total=wayfinderDistance(pos,points[index]);
      for(let i=index+1;i<points.length;i++) total+=wayfinderDistance(points[i-1],points[i]);
      return Math.round(total*wayfinderMetres);
    }

    function wayfinderDeviation(point,begin,end) {
      const dx=end.x-begin.x,dz=end.z-begin.z;
      const length=dx*dx+dz*dz;
      const progress=length?Math.max(0,Math.min(1,((point.x-begin.x)*dx+(point.z-begin.z)*dz)/length)):0;
      return Math.hypot(point.x-begin.x-dx*progress,point.z-begin.z-dz*progress);
    }

    function updateWayfinder(dt){
      if(!mapWaypoint) return;
      const state=wayfinder, pos=player.pos, endpoint=mapWaypoint;
      state.elapsed+=dt;
      if(wayfinderDistance(pos,endpoint)<1.5){
        if(state.completed!==endpoint){
          state.completed=endpoint;
          showToast('Destino alcançado · '+endpoint.name);
          audio?.playDiscovery();
        }
        mapWaypoint=null;
        state.route=state.search=null;
        state.metres=0;
        return;
      }
      if(state.goal!==endpoint) {
        state.goal=endpoint;state.route=state.search=null;state.status='';
      }
      if(state.elapsed>=.4){
        state.elapsed=0;
        const path=state.route;
        if(path) {
          while(state.index<path.length-1&&wayfinderDistance(pos,path[state.index])<1.9) state.index++;
          if(wayfinderDeviation(pos,path[state.index-1],path[state.index])>5||!waypointLine(pos,path[state.index])) {
            state.route=null;state.status='';
          }
        }
        if(!state.route&&!state.search&&state.status!=='unreachable'){
          const here={x:pos.x,z:pos.z};
          if(waypointLine(here,endpoint)){
            state.route=[here,endpoint];state.status='ready';state.index=1;
          }else{
            state.search=new WayfinderSearch(here,endpoint);state.status='search';
          }
        } else if(state.status==='unreachable'&&(wayfinderDistance(pos,state.failedAt)>4||wayfinderGeometry!==state.failedGeometry)) {
          state.status='';
        }
      }
      if(state.search){
        const path=state.search.step(230,performance.now()+2.6);
        if(path!==undefined){
          state.checked=state.search.visited;
          state.search=null;
          state.route=path&&waypointLine(pos,path[1])?path:null;state.index=1;
          state.status=state.route?'ready':path?'':'unreachable';
          if(!path){state.failedAt={x:pos.x,z:pos.z};state.failedGeometry=wayfinderGeometry;}
        }
      }
      state.metres=measureRemainingRoute(pos,state.route,state.index);
    }
    let wayfinderGeometry=0;
