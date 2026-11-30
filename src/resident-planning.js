    // Each entry describes a cluster around real scenery, its capacity and minimum separation.
    // The capacities are explicit so the plaza and the harbor can reserve pedestrian space.
    const residentDistrictPlan = {
      praca: [[1,46,1,6.5],[-11,47,2,6],[-17,53,2,6],[13,56,2,6],[4,71,3,6]],
      cais: [[26,30,2,5.7],[34,36,2,6.1],[20,41,3,6.4],[29,56,3,6.4]],
      ribeira: [[43,31,2,6.4],[53,34,3,6.3],[48,59,2,6.6],[59,60,2,6.0],[122,6,1,8]],
      hortas: [[-51,53,2,5.8],[-64,58,3,6.25],[-44,68,3,6],[-57,76,2,7]],
      aldeia: [[-73,39,2,6],[-83,47,3,6.6],[-95,39,3,6.5],[-84,63,1,6.4],[-135,5,1,7.7]],
      orla: [[28,61,2,6.6],[36,67,3,6.3],[34,79,3,6.5],[20,79,2,7]],
      bosque: [[-21,-34,2,6.75],[-35,-28,2,7],[-41,-42,3,7],[-35,-11,2,7],[-55,2,1,8]],
      trilhas: [[-30,-55,2,7],[-40,-59,2,7.5],[-49,-60,3,7.5],[-40,-78,3,7.5]],
      marco: [[63,34,2,6.5],[80,41,2,6.75],[86,56,2,7],[73,65,3,6.5],[104,6,1,8]],
      letras: [[-10,34,2,6.4],[-22,32,3,6.8],[-33,37,2,6.75],[-21,17,3,7]],
      brisa: [[-23,61,2,6.5],[-35,69,3,7],[-23,78,2,7],[-15,87,3,7]],
      neve: [[-72,-102,2,7],[-57,-103,2,7.5],[-69,-120,3,7.5],[-82,-140,3,7.5]],
      pedras: [[21,-76,2,7],[-18,-79,2,7.5],[34,-96,2,7.5],[-19,-104,3,7.5],[67,-102,1,8]]
    };

    function chooseResidentStops(entry,occupied,clusterIndex) {
      const points = residentDistrictPlan[entry.district];
      let index = clusterIndex;
      const plan = points.find(cluster=>{
        if (index<cluster[2]) return true;
        index-=cluster[2];
        return false;
      });
      if (!plan) throw new Error('Capacidade excedida em '+entry.district);
      const [x,z,,spacing] = plan;
      const distanceClear = (p,radius)=>occupied.every(other=>
        (other.x-p.x)**2+(other.z-p.z)**2>=radius*radius);
      const noDoors = p=>world.doors.every(door=>
        (door.x-p.x)**2+(door.z-p.z)**2>5.1);
      const noThreats = p=>enemies.every(e=>
        (e.spawn.x-p.x)**2+(e.spawn.z-p.z)**2>(e.boss?17:12)**2);
      for (let ring=0;ring<=19;ring++) {
        const count = ring ? ring*8 : 1;
        for (let i=0;i<count;i++) {
          const yaw = (i/count+entry.phase/256)*Math.PI*2;
          const home = new WorldPoint(x+Math.cos(yaw)*ring*1.6,z+Math.sin(yaw)*ring*1.6);
          if (!residentGround(home.x,home.z) || !distanceClear(home,spacing) || !noDoors(home) || !noThreats(home)) continue;
          const stops = [];
          const toward = Math.atan2(z-home.z,x-home.x);
          for (const radius of [3.65,2.8]) {
            for (let n=0;n<8;n++) {
              const theta = toward+((n===0?0:n%2?Math.ceil(n/2):-n/2)*Math.PI/4);
              const point = new WorldPoint(home.x+Math.cos(theta)*radius,home.z+Math.sin(theta)*radius);
              if (!residentSegment(home,point) || !distanceClear(point,4.15) || !noDoors(point) || !noThreats(point)) continue;
              if (stops.every(at=>residentDistance(at,point)>2.45)) stops.push(point);
              if (stops.length===3) return {home,work:stops[0],rest:stops[1],visit:stops[2]};
            }
          }
        }
      }
      throw new Error('Sem área navegável para '+entry.id);
    }

    const residentTraffic = new Map();
    const trafficCellSize = 2.2;
    const trafficBins = Array.from({length:210},()=>[]);
    let usedTrafficBins = 0;

    function trafficKey(x,z) {
      return x*256+z;
    }

    function updateResidentTraffic() {
      residentTraffic.clear();
      usedTrafficBins=0;
      function register(npc) {
        const {x,z} = npc.pos;
        const key = trafficKey(Math.floor(x/trafficCellSize),Math.floor(z/trafficCellSize));
        let bin = residentTraffic.get(key);
        if (!bin) {
          bin=trafficBins[usedTrafficBins++];
          bin.length=0;
          residentTraffic.set(key,bin);
        }
        bin.push(npc);
      }
      for (const npc of residentCandidates) register(npc);
      for (const npc of legacyResidents) if (npc.sprite.visible && residentDistance(npc.pos,player.pos)<28) register(npc);
    }

    function residentLaneClear(npc,x,z) {
      const cx=Math.floor(x/trafficCellSize),cz=Math.floor(z/trafficCellSize);
      const personalSpace = 1.35;
      for (let ix=cx-1;ix<=cx+1;ix++) for (let iz=cz-1;iz<=cz+1;iz++) {
        const group=residentTraffic.get(trafficKey(ix,iz));
        if (!group) continue;
        for (const other of group) {
          if (other===npc) continue;
          const sq = (other.pos.x-x)**2+(other.pos.z-z)**2;
          if (sq<personalSpace**2 && sq<(other.pos.x-npc.pos.x)**2+(other.pos.z-npc.pos.z)**2) return false;
        }
      }
      return true;
    }
