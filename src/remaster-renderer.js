    const reliefChunkSize=16;
    const remasterAtlasWidth=1024;
    const remasterAtlasHeight=1536;
    const remasterWorldModelBudget=384;
    const remasterTerrainBudget=42;

    function meshReliefTerrain(world,cx,cz,season,detail) {
      const mesh=new RemasterMesh(),startX=cx*reliefChunkSize,startZ=cz*reliefChunkSize;
      const count=detail?16:12,step=reliefChunkSize/count,lattice=[];
      const clamp=n=>Math.max(0,Math.min(1,n));
      const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
      const wet=kind=>kind==='water'||kind==='shallow';
      const grit=meshColor(season===3?'#adb2a3':'#ad925f');
      const moss=meshColor(season===3?'#b1c6c0':season===2?'#96834d':'#7e9056');
      const paver=meshColor('#b5a793');
      function trail(x,z){
        const reach=clamp((z+53)*.32)*clamp((-14-z)*.24);
        return reach*clamp((1.67-Math.abs(x+22.8-1.5*Math.sin((z+34)*.32)))*1.25);
      }
      for(let row=0;row<=count;row++)for(let col=0;col<=count;col++){
        const x=startX+col*step,z=startZ+row*step,kind=groundAt(world,x,z,season);
        const shade=seededPixel(Math.floor(x*3),Math.floor(z*3),37)%3;
        const palette=groundPalettes[wet(kind)?'bank':kind];
        const field=(Math.sin(x*.77+Math.cos(z*.61))+Math.sin(z*.67+x*.28)+Math.cos(x*1.88-z*.89))/3;
        let color=meshColor(palette[shade]);
        if(kind==='plaza')color=blend(color,paver,.69);
        else if(kind==='path')color=blend(color,grit,.67);
        else if(kind==='glen'||kind==='forest'){
          const growth=clamp(field*.90+.22);
          color=blend(color,moss,growth*.47);
          color=blend(color,grit,trail(x,z)*(.63+.12*field));
        }
        const exposure=1+field*(kind==='plaza'?.085:.15);
        lattice.push({pos:[x,reliefHeight(world,x,z),z],color:color.map(c=>c*exposure)});
      }
      for(let row=0;row<count;row++)for(let col=0;col<count;col++){
        const x=startX+(col+.5)*step,z=startZ+(row+.5)*step,kind=groundAt(world,x,z,season);
        const i=row*(count+1)+col,a=lattice[i],b=lattice[i+1],c=lattice[i+count+2],d=lattice[i+count+1];
        const seed=seededPixel(Math.floor(x),Math.floor(z),39);
        // The cobbles thin out near the grass, exposing the earth beneath the lane.
        const plaza=Math.hypot(x,z-48)<8.13+(seed%11)*.045;
        const townRoad=kind==='path'&&z>38&&z<58&&Math.abs(x)<33;
        const center=Math.min(Math.abs(z-48-.4*Math.sin(x*.12)),Math.abs(x-.46*Math.sin(z*.09)));
        const paved=plaza||townRoad&&center<.86+(seed%13)*.033;
        const dry=kind==='path'||kind==='plaza'||kind==='bank'||trail(x,z)>.40;
        const mat=paved?R.paving:dry?R.soil:R.ground;
        for(const node of [a,b,c,a,c,d])mesh.vertices.push(...node.pos,...node.color,mat);
        // Exposed pieces of the former lane break up the paving-to-soil edge.
        if(!detail||!dry||paved||kind==='bank'||seed%4===0)continue;
        const sx=x+((seed>>>9)%19)*.028-.26,sz=z+((seed>>>18)%19)*.028-.26;
        const width=(townRoad||kind==='plaza'?.24:.11)+(seed%9)*.013;
        const stone=meshColor(['#b5a58c','#baaf9b','#ae9c83','#a39a7f'][seed%4]);
        const top=[sx,reliefSurfaceAt(world,sx,sz)+.035,sz],edge=[];
        for(let j=0;j<6;j++){
          const angle=j*Math.PI/3+(seed%11)*.22,rad=width*(.76+(seededPixel(j,seed,12)%35)*.01);
          const px=sx+rad*Math.cos(angle),pz=sz+rad*Math.sin(angle)*.78;
          edge.push([px,reliefSurfaceAt(world,px,pz)+.012,pz]);
        }
        for(let j=0;j<6;j++)mesh.triangle(top,edge[j],edge[(j+1)%6],stone,R.soil);
      }
      return mesh;
    }

    function meshReliefWater(world,cx) {
      const mesh=new RemasterMesh(),start=Math.max(-riverSourceX,cx*reliefChunkSize),end=Math.min(riverOutletX,(cx+1)*reliefChunkSize);
      const bands=[-1,-.92,-.73,-.38,.08,.53,.79,.93,1];
      const ink=['#96b6a1','#76a79c','#4b928e','#367f80','#2d717d','#3b8488','#67a196','#8db5a2','#a0bca6'].map(meshColor);
      const section=x=>{
        const width=riverCrossSection(x),middle=world.getRiverZ(x);
        return bands.map((b,j)=>{
          const bend=.14*(1-b*b)*Math.sin(x*.29+b*2.1),z=middle+(b+bend)*width;
          const light=.96+.065*Math.sin(x*.68+b*3.31);
          return [x,-.124,z,...ink[j].map(c=>c*light),R.water];
        });
      };
      let prev=section(start);
      for(let x=start+.5;x<=end;x+=.5){
        const next=section(x);
        for(let j=0;j<bands.length-1;j++)for(const v of [prev[j],next[j],next[j+1],prev[j],next[j+1],prev[j+1]])mesh.vertices.push(...v);
        prev=next;
      }
      return mesh;
    }

    function meshRiverMargins(mesh,world,cx){
      const x0=cx*reliefChunkSize;
      for(let j=0;j<8;j++){
        const id=cx*8+j,seed=seededPixel(id,7,441),x=x0+(j+.16+.62*(seed%101)/101)*2;
        if(x<=-150||x>=165||bridgeCenters.some(v=>Math.abs(v-x)<4.8)||Math.abs(x-52)<2.4||x>14&&x<39)continue;
        const width=riverCrossSection(x),side=(seed&16)?1:-1,sz=world.getRiverZ(x)+side*width*(.78+.15*((seed>>>9)%11)/10);
        const stone=meshColor(['#768579','#8e9281','#6b7b77','#a6a28b'][seed%4]);
        const low=meshColor('#485f60'),rim=[],high=[],r=.15+((seed>>>4)%8)*.046;
        for(let k=0;k<7;k++){
          const a=(k/7+(seed%41)/41)*2*Math.PI,bump=.80+(seededPixel(id,k,18)%30)*.01;
          const dx=r*Math.cos(a)*bump,dz=r*.72*Math.sin(a)*bump;
          rim.push([x+dx,-.24,sz+dz]);high.push([x+dx*.80-.10*r,-.12+r*(.15+.28*(1+Math.cos(a))*.5),sz+dz*.82]);
        }
        for(let k=0;k<7;k++){
          const l=(k+1)%7;
          mesh.quad(rim[k],rim[l],high[l],high[k],low,R.ground);
          mesh.triangle(high[k],high[l],[x-r*.08,-.09+r*.55,sz-r*.12],stone,R.ground);
        }
        if(seed%4===0){
          const z=world.getRiverZ(x)+side*(width+.28);
          if(!world.isPointBlocked(x,z,.18))meshFern(mesh,x,reliefSurfaceAt(world,x,z),z,.59+r,seed%4093,true);
        }
      }
    }

    function meshReliefLake(x=35,z=48,depth=lakeRelief,forest=false) {
      const mesh=new RemasterMesh(), center=[x,-.128,z];
      let edge=[];
      for(let i=0;i<112;i++){
        const angle=i*Math.PI*2/112,dx=Math.cos(angle),dz=Math.sin(angle);
        let lo=0,hi=14;
        for(let j=0;j<12;j++){
          const mid=(lo+hi)*.5;
          if(depth(x+dx*mid,z+dz*mid)<1) lo=mid; else hi=mid;
        }
        edge.push([x+dx*lo,-.128,z+dz*lo]);
      }
      for(let band=0;band<3;band++) {
        const scale=[0,.74,.90,1];
        const point=(v,n)=>[center[0]+(v[0]-center[0])*scale[n],center[1],center[2]+(v[2]-center[2])*scale[n]];
        for(let i=0;i<edge.length;i++){
          const a=edge[i],b=edge[(i+1)%edge.length],color=(forest?['#356b65','#598f79','#88a78a']:['#397c81','#498b87','#76a48a'])[band];
          mesh.quad(point(a,band),point(b,band),point(b,band+1),point(a,band+1),color,R.water);
        }
      }
      return mesh;
    }

    function meshReliefPlants(world,cx,cz,season,detail) {
      const mesh=new RemasterMesh(),startX=cx*reliefChunkSize,startZ=cz*reliefChunkSize;
      for(let i=0;i<(detail?126:72);i++){
        const seed=seededPixel(cx*151+i,cz*17,51),rng=n=>seededPixel(i,n,seed%8297)/4294967296;
        const x=startX+rng(1)*reliefChunkSize,z=startZ+rng(2)*reliefChunkSize;
        const kind=groundAt(world,x,z,season),colors=floraPalettes[kind];
        if(!colors||world.isWaterAt(x,z)||world.isPointBlocked(x,z,.22))continue;
        const grove=kind==='forest'||kind==='glen',growth=Math.sin(x*.81+z*.69)+Math.cos(z*.94-x*.24);
        if(!grove&&growth<-.56)continue;
        const y=reliefSurfaceAt(world,x,z),shadow=meshColor(colors[0]),light=meshColor(colors[1]);
        const middle=shadow.map((n,j)=>n*.44+light[j]*.56);
        if(grove&&seed%8===0){meshFern(mesh,x,y,z,.68+.47*rng(4),seed%863,false);continue;}
        // Blades share roots but bend in different directions. Keep the tallest
        // accents in irregular stands rather than spreading them on a grid.
        const count=(grove?7:5)+(detail?2:0),size=(grove?.74:.60)+.61*rng(5);
        const head=season<3&&growth>.16&&seed%7===0;
        for(let j=0;j<count;j++){
          const a=j*2.4+rng(3)*6.28,dx=Math.cos(a),dz=Math.sin(a);
          const reach=(.12+.37*rng(20+j))*size,h=(.14+.36*rng(30+j))*size;
          const bx=x+dx*.12*size,bz=z+dz*.12*size,w=(.042+.059*rng(40+j))*size;
          const base=[bx,y-.012,bz],knee=[bx+dx*reach*.38,y+h*.73,bz+dz*reach*.38];
          const left=[knee[0]-dz*w,knee[1]-.037,knee[2]+dx*w];
          const tip=[bx+dx*reach,y+h,bz+dz*reach];
          mesh.triangle(base,left,knee,j%3===0?shadow:middle,R.grass);
          mesh.triangle(left,tip,knee,j%3===0?middle:light,R.grass);
          if(head&&j<3){
            const r=(.070+.040*rng(69+j))*size,petals=colors[(seed>>>4)%2+2];
            for(let petal=0;petal<5;petal++){
              const b=petal*Math.PI*.4+a;
              mesh.triangle(tip,[tip[0]+Math.cos(b)*r,tip[1]+r*.48,tip[2]+Math.sin(b)*r],
                [tip[0]+Math.cos(b+.86)*r,tip[1]+r*.55,tip[2]+Math.sin(b+.86)*r],petals,R.cloth);
            }
          }
        }
      }
      return mesh;
    }

    const remasterHarborCrates=[[18.4,29.2],[18.8,30],[27.9,29.4],[28.5,29.5],[31,32.9],[30.6,33.1],[25.05,34],[29.1,34.65]];

    function finishRemasterPipeline(gl,pipeline,names){
      if(!gl.getProgramParameter(pipeline.program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pipeline.program));
      pipeline.u=Object.fromEntries(names.map(name=>[name,gl.getUniformLocation(pipeline.program,'u'+name)]));
      pipeline.pending=false;
      return pipeline;
    }

    function makeRemasterPipeline(gl,vertex,fragment,names,parallel=null) {
      const compile=(type,source)=>{
        const shader=gl.createShader(type);
        gl.shaderSource(shader,source);
        gl.compileShader(shader);
        if(!parallel&&!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){
          const message=gl.getShaderInfoLog(shader);gl.deleteShader(shader);throw new Error(message);
        }
        return shader;
      };
      let vs=null,fs=null,program=null;
      try{
        vs=compile(gl.VERTEX_SHADER,vertex);fs=compile(gl.FRAGMENT_SHADER,fragment);
        program=gl.createProgram();
        gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
        gl.deleteShader(vs);gl.deleteShader(fs);vs=fs=null;
        const pipeline={program,u:null,pending:Boolean(parallel)};
        return parallel?pipeline:finishRemasterPipeline(gl,pipeline,names);
      }catch(error){
        if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);if(program)gl.deleteProgram(program);
        throw error;
      }
    }

    function remasterLayout(gl,buffer,stride,sizes) {
      const vao=gl.createVertexArray();
      gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      let offset=0;
      sizes.forEach((count,index)=>{
        gl.enableVertexAttribArray(index);
        gl.vertexAttribPointer(index,count,gl.FLOAT,false,stride*4,offset*4);
        offset+=count;
      });
      gl.bindVertexArray(null);
      return vao;
    }

    function remasterIndexedVertices(vertices){
      const count=vertices.length/7,bits=new Uint32Array(vertices.buffer,vertices.byteOffset,vertices.length);
      const buckets=new Map(),offsets=new Int32Array(count),links=new Int32Array(count),indices=new Uint32Array(count);
      let unique=0;
      for(let index=0,offset=0;index<count;index++,offset+=7){
        let hash=2166136261;
        for(let j=0;j<7;j++)hash=Math.imul(hash^bits[offset+j],16777619);
        let candidate=buckets.get(hash),found=-1;
        while(candidate!==undefined&&candidate>=0){
          const at=offsets[candidate];let same=true;
          for(let j=0;j<7;j++)if(bits[at+j]!==bits[offset+j]){same=false;break;}
          if(same){found=candidate;break;}candidate=links[candidate];
        }
        if(found<0){found=unique++;offsets[found]=offset;links[found]=buckets.get(hash)??-1;buckets.set(hash,found);}
        indices[index]=found;
      }
      const compact=unique<=65535?new Uint16Array(indices):indices;
      if(unique*28+compact.byteLength>=vertices.byteLength*.94)return {vertices,indices:null,unique:count};
      const packed=new Float32Array(unique*7);
      for(let i=0;i<unique;i++)packed.set(vertices.subarray(offsets[i],offsets[i]+7),i*7);
      return {vertices:packed,indices:compact,unique};
    }

    class RemasterScene {
      constructor() {
        this.canvas=document.createElement('canvas');
        this.canvas.className='remaster-world';
        this.canvas.setAttribute('aria-hidden','true');
        const gl=this.canvas.getContext('webgl2',{alpha:false,antialias:true,stencil:true,powerPreference:'high-performance'});
        if(!gl) throw new Error('WebGL 2 indisponível');
        this.gl=gl;
        const debug=gl.getExtension('WEBGL_debug_renderer_info');
        const renderer=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):'';
        this.software=/swiftshader|llvmpipe|mesa offscreen|software/i.test(renderer);
        this.canvas.addEventListener('webglcontextlost',event=>{
          event.preventDefault();
          this.lost=true;
          this.meshPrograms=null;
          this.canvas.hidden=true;
        });
        this.canvas.addEventListener('webglcontextrestored',()=>{
          this.ready=false;
          this.lost=false;
        });
        this.atlas=document.createElement('canvas');
        this.atlas.width=remasterAtlasWidth;
        this.atlas.height=remasterAtlasHeight;
        this.atlasContext=this.atlas.getContext('2d');
        this.spriteVertices=new Float32Array(480*6*10);
        this.ready=false;
      }

      initialize(){
        const gl=this.gl;
        this.mesh=makeRemasterPipeline(gl,remasterMeshVertex,remasterMeshFragment,
          ['Center','HalfView','Projection','Time','Wind','Sun','SunColor','Ambient','ShadowArea','SunTangent','Shadow','ShadowStep','Materials',
           'ShadowQuality','WaterQuality','MaterialQuality','Hero','Sight[0]','Fade','Reflection','Rotor','Daylight','Mist','Glen','FogColor','Lamps[0]']);
        this.meshPrograms?.dispose();
        this.meshPrograms=new RemasterMeshPrograms(gl,Object.keys(this.mesh.u));
        this.meshProgramState={};
        this.occlusionBroadphase??=true;
        this.light=makeRemasterPipeline(gl,remasterShadowVertex,remasterShadowFragment,['ShadowArea','SunTangent','Time','Wind','Rotor']);
        this.sprite=makeRemasterPipeline(gl,remasterSpriteVertex,remasterSpriteFragment,['HalfView','Atlas','Tint','Fog','Shadow','ShadowStrength','ShadowStep']);
        this.materialTexture=makeRemasterMaterials(gl);
        this.spritesBuffer=gl.createBuffer();
        this.spriteLayout=remasterLayout(gl,this.spritesBuffer,10,[3,2,1,4]);
        this.contactBuffer=gl.createBuffer();
        this.contactLayout=remasterLayout(gl,this.contactBuffer,7,[3,3,1]);
        this.contactVertices=new Float32Array(0);
        this.contactHouses=[];this.contactHouseScratch=[];this.contactStatic=new Float32Array(0);
        this.contactCircle=Array.from({length:13},(_,i)=>[Math.cos(i*Math.PI/6),Math.sin(i*Math.PI/6)]);
        gl.bindBuffer(gl.ARRAY_BUFFER,this.spritesBuffer);
        gl.bufferData(gl.ARRAY_BUFFER,this.spriteVertices.byteLength,gl.DYNAMIC_DRAW);
        this.spriteTexture=gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,this.spriteTexture);
        gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,this.atlas.width,this.atlas.height);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        this.terrain=new Map();
        this.models=new Map();
        this.modelSerial=0;
        this.batchCache=new Map();
        this.batchCandidates=new Map();
        this.batchBytes=0;
        this.batchSources=new Map();
        this.batchSourceBytes=0;
        this.batchView=[];
        this.batchViewFrames=0;
        this.houseBounds=new Map();
        this.shadowSize=0;
        this.shadowTarget=null;
        this.shadowDepth=null;
        this.shadowKey='';
        this.lamps = new Float32Array(8*4);
        this.sight = new Float32Array(3*4);
        this.stats={contactAllocations:0,contactUploadBytes:0,drawCalls:0,triangles:0,billboards:0,actorBillboards:0,spriteOverflow:0,shadows:0,reflections:0,resolution:100};
        this.frameModels=[];
        this.ready=true;
      }

      buffer(cache,key,budget,builder) {
        if(cache.has(key)){
          const model=cache.get(key);
          model.frame=this.painter.frame;
          if(this.batchSources.has(model)){
            const source=this.batchSources.get(model);
            this.batchSources.delete(model);
            this.batchSources.set(model,source);
          }
          cache.delete(key);
          cache.set(key,model);
          return model;
        }
        const gl=this.gl, mesh=builder();
        const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
        for(let i=0;i<mesh.vertices.length;i+=7){
          for(let axis=0;axis<3;axis++){
            const coordinate=mesh.vertices[i+axis];
            min[axis]=Math.min(min[axis],coordinate);
            max[axis]=Math.max(max[axis],coordinate);
          }
        }
        const vertices=new Float32Array(mesh.vertices);
        const gpu=this.uploadModel(vertices);
        const model={...gpu,count:vertices.length/7,id:this.modelSerial++,frame:this.painter.frame,
          center:min.map((value,i)=>(value+max[i])*.5),extent:min.map((value,i)=>(max[i]-value)*.5)};
        const sourceBudget=24*1024*1024;
        if(vertices.byteLength<=sourceBudget){
          for(const [previous] of this.batchSources){
            if(this.batchSourceBytes+vertices.byteLength<=sourceBudget)break;
            this.dropBatchSource(previous);
          }
          this.batchSources.set(model,vertices);
          this.batchSourceBytes+=vertices.byteLength;
        }
        cache.set(key,model);
        for(const [key,expired] of cache){
          if(cache.size<=budget||expired.frame===this.painter.frame)break;
          gl.deleteVertexArray(expired.vao);
          gl.deleteBuffer(expired.buffer);
          if(expired.indexBuffer)gl.deleteBuffer(expired.indexBuffer);
          this.dropBatchSource(expired);
          cache.delete(key);
        }
        return model;
      }

      uploadModel(vertices){
        const gl=this.gl,data=this.indexMeshes===false?{vertices,indices:null,unique:vertices.length/7}:remasterIndexedVertices(vertices);
        const buffer=gl.createBuffer(),vao=remasterLayout(gl,buffer,7,[3,3,1]);
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,data.vertices,gl.STATIC_DRAW);
        let indexBuffer=null,indexType=null;
        if(data.indices){
          indexBuffer=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indexBuffer);
          gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data.indices,gl.STATIC_DRAW);gl.bindVertexArray(null);
          indexType=data.indices instanceof Uint16Array?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT;
        }
        return {buffer,vao,indexBuffer,indexType,uniqueVertices:data.unique,gpuBytes:data.vertices.byteLength+(data.indices?.byteLength||0)};
      }

      dropBatchSource(model){
        const source=this.batchSources.get(model);
        if(!source)return;
        this.batchSourceBytes-=source.byteLength;
        this.batchSources.delete(model);
      }

      object(key,draw,fade=false,cast=true,layer='solid',reflect=false){
        const model=this.buffer(this.models,key,remasterWorldModelBudget,()=>{
          const mesh=new RemasterMesh();
          draw(mesh);
          return mesh;
        });
        this.frameModels.push({model,fade,cast,layer,reflect});
      }

      begin(painter,world,season,time,night,preview) {
        this.world=world;
        this.season=season;
        this.time=time;
        this.night=night;
        this.painter=painter;
        this.preview=preview;
        this.x=(painter.left+painter.width/2)/tilePixels;
        this.z=(painter.top+painter.height/2)/tilePixels;
        this.halfX=painter.width/(2*tilePixels*painter.zoom);
        this.halfZ=painter.height/(2*tilePixels*painter.zoom);
        this.wind=uiSettings.environment&&!reducedMotion&&!showStudioGeometry;
        const requested=uiSettings.shadows>1?3:uiSettings.lighting>1?2:uiSettings.environment?1:0;
        this.adaptiveLevel=uiSettings.adaptiveEffects?(this.software?2:combatEffectTier):0;
        this.detail=Math.max(0,requested-this.adaptiveLevel);
        this.sunlight=preview?1:daylight;
        this.inForest=this.z<7&&this.z>-66&&Math.abs(this.x)<46;
        this.mist=showStudioGeometry?0:uiSettings.lighting?(this.inForest?.25:.12)
          +(weatherState==='Névoa Mística'?.27:weatherState==='Chuva Suave'?.10:0):.035;
        this.fog=meshColor(this.sunlight<.41?'#697993':this.inForest?'#789e95':'#c9ccaa');
        this.frameModels.length=0;
        Object.assign(this.stats,{drawCalls:0,triangles:0,billboards:0,actorBillboards:0,spriteOverflow:0,shadows:0,reflections:0,variantDraws:0,genericDraws:0});
        const adaptive=[1,.84,.70][this.adaptiveLevel];
        const factor=[.82,.86,.92,1][this.detail]*uiSettings.resolution*.01*adaptive;
        const limit=this.software?820:this.detail>=3?2560:1920;
        const maxHeight=this.software?540:this.detail>=3?1600:1200;
        const pixelRatio=this.software?1:Math.max(1,Math.min(this.detail>=3?2:1.5,window.devicePixelRatio||1));
        const sizing=Math.min(pixelRatio,limit/painter.screenWidth,maxHeight/painter.screenHeight)*factor;
        const width=Math.max(1,Math.round(painter.screenWidth*sizing));
        const height=Math.max(1,Math.round(painter.screenHeight*sizing));
        if(this.canvas.width!==width||this.canvas.height!==height) {
          this.canvas.width=width;
          this.canvas.height=height;
        }
        this.stats.resolution=Math.round(sizing*100);
        this.visibleLandscape();
        this.meshPrograms.poll();
      }

      visibleLandscape(){
        const {world,season,painter}=this;
        const span=reliefChunkSize;
        const bounds=reliefWorldHalfExtents(this.halfX+2,this.halfZ+3);
        const halfX=bounds.x,halfZ=bounds.z;
        const x0=Math.floor((this.x-halfX)/span),x1=Math.floor((this.x+halfX)/span);
        const z0=Math.floor((this.z-halfZ)/span),z1=Math.floor((this.z+halfZ+1)/span);
        for(let cz=z0;cz<=z1;cz++) for(let cx=x0;cx<=x1;cx++){
          // Keep a single tessellation across a frame so neighbouring tiles share their edges.
          const near=Math.abs((cx+.5)*span-this.x)<halfX&&Math.abs((cz+.5)*span-this.z)<halfZ;
          const cover=near?this.detail:0;
          const terrain=this.buffer(this.terrain,season+'/'+cx+'/'+cz+'/'+cover,remasterTerrainBudget,()=>{
            const mesh=meshReliefTerrain(world,cx,cz,season,true);
            if(cover>0)mesh.vertices=mesh.vertices.concat(meshReliefPlants(world,cx,cz,season,cover>=2).vertices);
            return mesh;
          });
          this.frameModels.push({model:terrain,fade:false,cast:false,layer:'ground'});
        }
        const frontierViews=[['north',-this.z,halfZ,this.x,halfX],['south',this.z,halfZ,this.x,halfX],
          ['west',-this.x,halfX,this.z,halfZ],['east',this.x,halfX,this.z,halfZ]];
        for(const [side,distance,depth,along,extent] of frontierViews){
          if(distance+depth<148)continue;
          const lo=Math.max(-13,Math.floor((along-extent-9)/16)),hi=Math.min(12,Math.floor((along+extent+9)/16));
          for(let slot=lo;slot<=hi;slot++)this.object('range/'+side+'/'+slot+'/'+season,
            mesh=>meshFrontierRange(mesh,world,side,slot,season),true,false);
        }
        this.drawTreeSectors(world.trees);
        if(this.z-halfZ<=33&&this.z+halfZ>=7) {
          if(painter.visible(-155,world.getRiverZ(-150),220))this.object('western-spring',mesh=>meshRiverSpring(mesh,world),true,false);
          for(let cx=x0;cx<=x1;cx++) if((cx+1)*span>-riverSourceX&&cx*span<riverOutletX) {
            this.object('river-margin/'+cx,mesh=>meshRiverMargins(mesh,world,cx),false,false);
            this.object('water/'+cx,mesh=>{mesh.vertices=meshReliefWater(world,cx).vertices;},false,false,'water');
          }
        }
        if(painter.visible(35,48,205)) this.object('lake',mesh=>{mesh.vertices=meshReliefLake().vertices;},false,false,'water');
        if(painter.visible(-27.1,-34.6,90)) this.object('studio-pool',
          mesh=>{mesh.vertices=meshReliefLake(-27.1,-34.6,studioPoolRelief,true).vertices;},false,false,'water');
        if(painter.visible(0,46,66)) this.object('plaza',mesh=>meshPlaza(mesh,world),false,false);
        for(const x of bridgeCenters) {
          const z=world.getRiverZ(x);
          if(painter.visible(x,z,100)) this.object('bridge/'+x,mesh=>meshBridge(mesh,x,z),false,true,'solid',true);
        }
        if(painter.visible(26,29,190)) {
          this.object('harbor/deck',mesh=>{
            const {left,right,top,bottom}=harborDeck;
            mesh.slab((left+right)/2,-.38,(top+bottom)/2,right-left,.56,bottom-top,'#a27d5c',R.timber);
            for(let x=left+.22;x<right;x+=1.95){
              mesh.slab(x,-.72,top+.14,.19,1.34,.19,'#765a45',R.timber);
              if(x<right-.6) mesh.slab(x+.73,.63,top+.12,1.51,.125,.13,'#967455',R.timber);
            }
          },false,true,'solid',true);
          this.object('harbor/wheel',meshMillWheel,false,true,'rotor',true);
          this.object('harbor/wheel-support',mesh=>{
            const [x,y,z]=millPivot;
            for (const side of [-1,1]) {
              mesh.slab(x+side*.39,-.27,z-.36,.14,y+.45,.14,'#796149',R.timber);
              mesh.between([x+side*.65,-.18,z-.35],[x+side*.24,y+.15,z-.35],.092,.084,6,'#9f7950',R.timber);
            }
            mesh.between([x-.50,y,z-.35],[x+.50,y,z-.35],.11,.11,7,'#6e5643',R.timber);
          });
          for(const boat of harborMoorings) {
            if(painter.visible(boat.x,boat.z,95)) this.object('boat/'+boat.scheme,
              mesh=>meshBoat(mesh,boat.x,boat.z,boat.scale,boat.scheme),false,true,'solid',true);
          }
          for(const [x,z] of harborLamps) this.prop('lantern',x,z,{});
          for(const [x,z] of remasterHarborCrates) this.prop('crate',x,z,{});
        }
        if(world.invisibleIslandUnlocked && painter.visible(52,16,180)){
          this.object('crystal/crossing',mesh=>{
            mesh.slab(52,-.172,20.6,1.86,.28,12.7,'#90bfc2',R.metal);
            mesh.pile(52,-.14,13.6,1.82,.35,.93,'#82a98b',R.stone,17,11);
          });
        }
      }

      house(house,door,inside) {
        const {floor,bottom}=reliefFoundation(this.world,house);
        const key='house/'+house.id+'/'+Boolean(door?.isOpen)+'/'+inside+'/'+this.night+'/'+(this.season===3);
        this.object(key,mesh=>{
          meshHouse(mesh,house,floor,Boolean(door?.isOpen),inside,this.night,bottom,this.season);
          if(!showStudioGeometry)return;
          const bound={minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity,maxY:-Infinity};
          for(let i=0;i<mesh.vertices.length;i+=7){
            const [x,y,z]=[mesh.vertices[i],mesh.vertices[i+1],mesh.vertices[i+2]];
            bound.minX=Math.min(bound.minX,x);bound.maxX=Math.max(bound.maxX,x);
            bound.minZ=Math.min(bound.minZ,z);bound.maxZ=Math.max(bound.maxZ,z);
            bound.maxY=Math.max(bound.maxY,y);
          }
          this.houseBounds.set(house.id,bound);
        },!inside);
      }

      tree(tree) {
        const {x,z}=tree;
        const coarse=this.detail===0||this.detail<3&&Math.hypot(x-this.x,z-this.z)>(this.detail===1?10:14);
        const key='tree/'+x+'/'+z+'/'+this.season+'/'+coarse;
        const reflect=riverDepth(this.world,x,z)<2.2||waterBasinRelief(x,z)<1.8;
        this.object(key,mesh=>meshTree(mesh,tree,reliefSurfaceAt(this.world,x,z),this.season,coarse),true,true,'solid',reflect);
      }

      drawTreeSectors(trees){
        if(this.trees!==trees){
          this.trees=trees;
          this.treeSectors=new Map();
          for(const tree of trees){
            const cx=Math.floor(tree.x/8),cz=Math.floor(tree.z/8);
            const reflect=riverDepth(this.world,tree.x,tree.z)<2.2||waterBasinRelief(tree.x,tree.z)<1.8;
            const key=cx+'/'+cz+'/'+reflect;
            if(!this.treeSectors.has(key))this.treeSectors.set(key,{x:cx*8+4,z:cz*8+4,reflect,trees:[],size:0});
            const sector=this.treeSectors.get(key);
            sector.trees.push(tree);
            sector.size=Math.max(sector.size,tree.size);
          }
        }
        for(const [key,sector] of this.treeSectors){
          const crown=4+sector.size*3.4;
          const lift=(1+sector.size*5.9)*reliefHeightScale;
          const point=projectRelief(sector.x,sector.z,this.x,this.z);
          const offset=point.z;
          const shadowMargin=uiSettings.shadows?3:0;
          if(Math.abs(point.x)>this.halfX+crown+shadowMargin||
            offset+crown*reliefGroundScale+shadowMargin < -this.halfZ||
            offset-crown*reliefGroundScale-lift-shadowMargin > this.halfZ) continue;
          const coarse=this.detail===0||this.detail<3&&Math.hypot(sector.x-this.x,sector.z-this.z)>21;
          this.object('trees/'+key+'/'+this.season+'/'+coarse,mesh=>{
            for(const tree of sector.trees) meshTree(mesh,tree,reliefSurfaceAt(this.world,tree.x,tree.z),this.season,coarse);
          },true,true,'solid',sector.reflect);
        }
      }

      fixture(id,x,z,scale){
        if(!reliefFixtureKinds.has(id)) return false;
        const seed=seededPixel(Math.round(x*10),Math.round(z*10))%255;
        const casts=['garden','pergola','arch','mossCliff','iceCliff','cargo'].includes(id);
        this.object('fixture/'+id+'/'+x+'/'+z,mesh=>meshFixture(mesh,id,x,reliefFoot(this.world,x,z),z,scale,seed),
          id==='arch'||id==='pergola',casts);
        return true;
      }

      watchingTree(tree) {
        const {x,z}=tree,y=reliefHeight(this.world,x,z);
        this.object('watch-tree/'+this.season,mesh=>{
          meshTree(mesh,{x,z,size:1.41,style:'dark'},y,this.season,false);
          for(const i of [-1,1]){
            mesh.slab(x+i*.17,y+2.4,z+.28,.163,.113,.051,'#322c2b',R.timber);
            mesh.slab(x+i*.17,y+2.43,z+.313,.085,.055,.011,'#e7c279',R.light);
          }
        },true);
      }

      prop(kind,x,z,options={}){
        if(!meshPropKinds.has(kind)) return false;
        const y=reliefFoot(this.world,x,z);
        const seed=seededPixel(Math.round(x*7),Math.round(z*7),47)%713;
        const key='prop/'+kind+'/'+x+'/'+z+'/'+(options.color||'')+'/'+(kind==='lantern'&&this.night);
        const canReflect=kind==='lantern'&&riverDepth(this.world,x,z)<1.9;
        this.object(key,mesh=>meshProp(mesh,kind,x,y,z,options.color,this.night,seed),
          kind==='well'||kind==='stall',true,'solid',canReflect);
        return true;
      }

      makeShadow(size) {
        if(this.shadowSize===size) return;
        const gl=this.gl;
        gl.deleteTexture(this.shadowDepth);
        gl.deleteFramebuffer(this.shadowTarget);
        this.shadowDepth=gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D,this.shadowDepth);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,size,size,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
        this.shadowTarget=gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER,this.shadowTarget);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shadowDepth,0);
        gl.drawBuffers([gl.NONE]);
        gl.readBuffer(gl.NONE);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw new Error('Framebuffer de sombras incompleto');
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
        this.shadowSize=size;
        this.shadowKey='';
      }

      updateLight(){
        const hour=this.preview?8.3:worldClockMinutes/60,day=this.sunlight;
        const azimuth=Math.max(-1,Math.min(1,(hour-12)/6));
        const solar=day>.27 ? [-azimuth*.83,.57+(1-Math.abs(azimuth))*.39,.39] : [-.27,.78,.55];
        const length=Math.hypot(...solar);
        this.sun=solar.map(v=>v/length);
        const late=day>.25?Math.abs(azimuth):0;
        this.sunColor=[1.34+late*.15,1.16-late*.17,.87-late*.24].map((value,i)=>value*day+.17*(1-day)*(i+.95));
        this.ambient=uiSettings.lighting?[.14+.19*day,.20+.20*day,.32+.16*day]:[.90,.90,.90];
        this.lamps.fill(0);
        if(uiSettings.lighting&&day<.74){
          const sites=[...townTorches,...harborLamps,...fidelityLocalLights]
            .map(([x,z])=>({x,z,d:Math.hypot(x-this.x,z-this.z)})).filter(site=>site.d<27).sort((a,b)=>a.d-b.d).slice(0,8);
          for(let i=0;i<sites.length;i++){
            const {x,z}=sites[i],flicker=this.wind?.94+Math.sin(this.time*4.4+x)*.06:1;
            this.lamps.set([x,reliefFoot(this.world,x,z)+1.5,z,(.84-day)*flicker],i*4);
          }
        }
      }

      shadowPass(quality) {
        const gl=this.gl;
        this.makeShadow(quality===2?1024:quality===1?512:1);
        if(!quality) return;
        const x=Math.round(this.x*2)/2,z=Math.round(this.z*2)/2;
        const bounds=reliefWorldHalfExtents(this.halfX,this.halfZ);
        const area=[x,z,bounds.x+9,bounds.z+10];
        const tangent=[this.sun[0]/this.sun[1],this.sun[2]/this.sun[1]];
        const casters=this.frameModels.filter(item=>item.cast&&item.model.count);
        const sun=tangent.map(value=>Math.round(value*512)).join('/');
        const phase=this.wind?Math.floor(this.time*6):'still';
        const key=[...area,sun,phase,casters.map(item=>item.model.id).join('/')].join('/');
        if(key===this.shadowKey)return;
        this.shadowKey=key;
        this.shadowArea=area;
        this.sunTangent=tangent;
        gl.bindFramebuffer(gl.FRAMEBUFFER,this.shadowTarget);
        gl.viewport(0,0,this.shadowSize,this.shadowSize);
        gl.clear(gl.DEPTH_BUFFER_BIT);
        gl.useProgram(this.light.program);
        const {u}=this.light;
        gl.uniform1f(u.Time,this.time);
        gl.uniform1i(u.Wind,this.wind);
        gl.uniform4fv(u.ShadowArea,this.shadowArea);
        gl.uniform2fv(u.SunTangent,this.sunTangent);
        this.stats.shadows=this.drawWorldModels(casters,u,'shadow');
        gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      }

      drawMesh(model){
        if(!model.count) return;
        const gl=this.gl;
        gl.bindVertexArray(model.vao);
        if(model.indexBuffer)gl.drawElements(gl.TRIANGLES,model.count,model.indexType,0);
        else gl.drawArrays(gl.TRIANGLES,0,model.count);
        this.stats.drawCalls++;
        this.stats.triangles+=model.count/3;
      }

      modelVisible(model,pass){
        const [x,y,z]=model.center,[ex,ey,ez]=model.extent;
        const margin=this.wind?(pass==='reflection'?.45:.25):.002;
        if(pass==='shadow'){
          const [cx,cz,hx,hz]=this.shadowArea,[sx,sz]=this.sunTangent;
          return Math.abs(x-sx*y-cx)<=hx+ex+Math.abs(sx)*ey+margin
            &&Math.abs(z-sz*y-cz)<=hz+ez+Math.abs(sz)*ey+margin;
        }
        const point=projectRelief(x,z,this.x,this.z,pass==='reflection'?-.248-y:y);
        const width=ex*reliefYawCos+ez*reliefYawSin;
        const height=(ex*reliefYawSin+ez*reliefYawCos)*reliefGroundScale+ey*reliefHeightScale;
        return Math.abs(point.x)<=this.halfX+width+margin&&Math.abs(point.z)<=this.halfZ+height+margin;
      }

      batchModels(models){
        if(models.length<3)return null;
        const key=models.map(model=>model.id).join('/'),cache=this.batchCache;
        const previous=cache.get(key);
        if(previous){
          cache.delete(key);
          cache.set(key,previous);
          return previous;
        }
        // The buffers depend on mesh IDs, not camera coordinates. Allow a
        // moving camera to reuse a stable visible mesh set without rebuilding it.
        if(this.motionBatches===false){if(this.batchViewFrames<3)return null;}
        else {
          const candidates=this.batchCandidates,frame=this.painter.frame;
          let candidate=candidates.get(key);
          if(!candidate||candidate.frame<frame-1)candidate={frame,count:1};
          else if(candidate.frame!==frame){candidate.frame=frame;candidate.count++;}
          candidates.delete(key);candidates.set(key,candidate);
          while(candidates.size>128)candidates.delete(candidates.keys().next().value);
          if(candidate.count<3)return null;
        }
        const sources=models.map(model=>this.batchSources.get(model));
        if(sources.some(source=>!source))return null;
        const gl=this.gl, stride=7*Float32Array.BYTES_PER_ELEMENT;
        const count=models.reduce((sum,model)=>sum+model.count,0),bytes=count*stride,budget=16*1024*1024;
        if(bytes>budget)return null;
        for(const [key,expired] of cache){
          if(this.batchBytes+bytes<=budget&&cache.size<28)break;
          gl.deleteVertexArray(expired.vao);
          gl.deleteBuffer(expired.buffer);
          if(expired.indexBuffer)gl.deleteBuffer(expired.indexBuffer);
          this.batchBytes-=expired.gpuBytes??expired.count*stride;
          cache.delete(key);
        }
        const vertices=new Float32Array(count*7);
        let offset=0;
        for(const source of sources){
          vertices.set(source,offset);
          offset+=source.length;
        }
        const model={...this.uploadModel(vertices),count};
        cache.set(key,model);
        this.batchBytes+=model.gpuBytes;
        return model;
      }

      drawWorldModels(items,u,pass='world') {
        const gl=this.gl;
        const run=[];
        const submit=()=>{
          if(!run.length)return;
          let drawU=u;
          if(u===this.mesh.u){
            const state=this.meshProgramState;
            state.fade=fade;state.reflection=pass==='reflection';
            const program=this.specializePrograms===false?null:this.meshPrograms.request(state);
            drawU=this.bindMeshProgram(program||this.mesh,state.reflection);
            this.stats[program?'variantDraws':'genericDraws']++;
          }
          if(drawU.Fade)gl.uniform1i(drawU.Fade,fade);
          gl.uniform4fv(drawU.Rotor,rotor?[...millPivot,this.time*1.18]:[0,0,0,0]);
          const batch=this.batchModels(run);
          if(batch)this.drawMesh(batch);
          else for(const model of run)this.drawMesh(model);
          run.length=0;
        };
        let fade=null,rotor=null,visible=0;
        for(const item of items) {
          const nextRotor=item.layer==='rotor'&&this.wind;
          if(!item.model.count||!nextRotor&&!this.modelVisible(item.model,pass))continue;
          const nextFade=Boolean(u.Fade&&!this.preview&&!showStudioGeometry&&item.fade
            &&(pass!=='world'||this.occlusionBroadphase!==true||this.modelNeedsFade(item.model)));
          if(fade!==nextFade||rotor!==nextRotor)submit();
          fade=nextFade;
          rotor=nextRotor;
          run.push(item.model);
          visible++;
        }
        submit();
        return visible;
      }

      modelNeedsFade(model){
        const [x,y,z]=model.center,[ex,ey,ez]=model.extent;
        const center=projectRelief(x,z,this.x,this.z,y);
        // Conservative projected bounds include wind and player displacement.
        const width=ex*reliefYawCos+ez*reliefYawSin+.4;
        const height=(ex*reliefYawSin+ez*reliefYawCos)*reliefGroundScale+ey*reliefHeightScale+.4;
        for(let i=0;i<3;i++){
          const at=i*4,size=this.sight[at+3];if(!size)continue;
          const target=projectRelief(this.sight[at],this.sight[at+2],this.x,this.z,this.sight[at+1]);
          if(Math.abs(center.x-target.x)>width+.94)continue;
          if(center.z+height<target.z-size*.97||center.z-height>target.z+size*.05)continue;
          return true;
        }
        return false;
      }

      drawWaterAndReflections(water,u){
        if(!water.length) return;
        const gl=this.gl;
        const reflected=!showStudioGeometry&&uiSettings.reflections===2&&combatEffectTier===0&&this.adaptiveLevel===0
          ? this.frameModels.filter(item=>item.reflect) : [];
        if(!reflected.length){this.drawWorldModels(water,u);return;}
        gl.enable(gl.STENCIL_TEST);
        gl.stencilMask(0xFF);
        gl.stencilFunc(gl.ALWAYS,1,0xFF);
        gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);
        this.drawWorldModels(water,u);
        gl.stencilMask(0x00);
        gl.stencilFunc(gl.EQUAL,1,0xFF);
        gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
        this.stats.reflections=this.drawWorldModels(reflected,u,'reflection');
        gl.disable(gl.BLEND);
        gl.stencilMask(0xFF);
        gl.disable(gl.STENCIL_TEST);
        gl.enable(gl.DEPTH_TEST);
      }

      render(queue){
        const gl=this.gl;
        const view=[this.x,this.z,this.halfX,this.halfZ];
        this.batchViewFrames=view.every((coordinate,i)=>coordinate===this.batchView[i])?this.batchViewFrames+1:1;
        this.batchView=view;
        this.updateLight();
        const preparedSprites=this.earlySpriteUpload===false?null:this.prepareBillboards(queue);
        gl.enable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        gl.depthMask(true);
        gl.depthFunc(gl.LEQUAL);
        const shadow=uiSettings.lighting&&!showStudioGeometry?Math.max(0,uiSettings.shadows-this.adaptiveLevel):0;
        this.shadowPass(shadow);
        gl.viewport(0,0,this.canvas.width,this.canvas.height);
        gl.clearColor(.22,.32,.29,1);
        gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
        Object.assign(this.meshProgramState,{material:this.detail,shadow,
          water:Math.max(0,uiSettings.reflections-Math.max(combatEffectTier,this.adaptiveLevel)),
          glen:this.inForest&&!showStudioGeometry&&Boolean(uiSettings.lighting),wind:this.wind,
          lamps:Math.fround(this.sunlight)<Math.fround(.74)});
        this.sight.fill(0);
        const targets=[player,duoEnabled?partyCompanion:null,focusedInteraction?.obj];
        for(let i=0;i<targets.length;i++){
          const actor=targets[i];
          if(!actor?.pos||!actor.sprite?.visible) continue;
          const {x,z}=actor.pos;
          this.sight.set([x,reliefFoot(this.world,x,z),z,Math.max(1.6,actor.sprite.size)],i*4);
        }
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D,this.shadowDepth);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D_ARRAY,this.materialTexture);
        const u=this.mesh.u;
        this.drawWorldModels(this.frameModels.filter(item=>item.layer==='ground'),u);
        this.drawWaterAndReflections(this.frameModels.filter(item=>item.layer==='water'),u);
        const solids=this.frameModels.filter(item=>item.layer==='solid'||item.layer==='rotor');
        this.drawWorldModels(solids,u);
        gl.depthMask(true);
        this.bindMeshProgram(this.mesh,false);
        gl.uniform4f(u.Rotor,0,0,0,0);
        this.drawContactShadows(queue,u);
        this.billboardPass(queue,preparedSprites);
      }

      bindMeshProgram(pipeline,reflection=false){
        const gl=this.gl,u=pipeline.u;
        gl.useProgram(pipeline.program);
        gl.uniform1i(u.Reflection,reflection);
        if(pipeline.uniformFrame===this.painter.frame)return u;
        pipeline.uniformFrame=this.painter.frame;
        gl.uniform2f(u.Center,this.x,this.z);
        gl.uniform2f(u.HalfView,this.halfX,this.halfZ);
        gl.uniform2f(u.Projection,reliefGroundScale,reliefHeightScale);
        gl.uniform1f(u.Time,this.wind?this.time:0);
        gl.uniform1i(u.Wind,this.wind);
        gl.uniform3fv(u.Sun,this.sun);
        gl.uniform3fv(u.SunColor,uiSettings.lighting?this.sunColor:[.22,.22,.22]);
        gl.uniform3fv(u.Ambient,this.ambient);
        gl.uniform3fv(u.FogColor,this.fog);
        gl.uniform1f(u.Daylight,this.sunlight);
        gl.uniform1f(u.Mist,this.mist);
        gl.uniform1i(u.Glen,this.inForest&&!showStudioGeometry&&Boolean(uiSettings.lighting));
        gl.uniform1i(u.WaterQuality,this.meshProgramState.water);
        gl.uniform1i(u.MaterialQuality,this.detail);
        gl.uniform4fv(u['Lamps[0]'],this.lamps);
        gl.uniform3f(u.Hero,player.pos.x,reliefFoot(this.world,player.pos.x,player.pos.z),player.pos.z);
        gl.uniform4fv(u['Sight[0]'],this.sight);
        gl.uniform4fv(u.ShadowArea,this.shadowArea||[0,0,1,1]);
        gl.uniform2fv(u.SunTangent,this.sunTangent||[0,0]);
        gl.uniform1i(u.ShadowQuality,this.meshProgramState.shadow);
        gl.uniform1f(u.ShadowStep,(this.meshProgramState.shadow===2?1.45:.88)/this.shadowSize);
        gl.uniform1i(u.Shadow,0);
        gl.uniform1i(u.Materials,1);
        return u;
      }

      drawContactShadows(queue,u){
        const houses=this.contactHouseScratch;houses.length=0;
        if(uiSettings.lighting)for(const house of this.world.houses){
          if(this.painter.visible(house.x,house.z,120))houses.push(house);
        }
        if(houses.length!==this.contactHouses.length||houses.some((h,i)=>h!==this.contactHouses[i])){
          this.contactHouses=houses.slice();
          let count=0;for(const house of houses)count+=reliefHouseContact(this.world,house).length;
          this.contactStatic=new Float32Array(count);let at=0;
          for(const house of houses){const v=reliefHouseContact(this.world,house);this.contactStatic.set(v,at);at+=v.length;}
        }
        let actors=0;for(const item of queue)if(item.actorInfo?.shadow)actors++;
        const length=this.contactStatic.length+actors*2*12*3*7;
        if(!length)return;
        const gl=this.gl;
        gl.bindBuffer(gl.ARRAY_BUFFER,this.contactBuffer);
        if(this.contactVertices.length<length){
          this.contactVertices=new Float32Array(Math.max(4096,2**Math.ceil(Math.log2(length))));
          gl.bufferData(gl.ARRAY_BUFFER,this.contactVertices.byteLength,gl.DYNAMIC_DRAW);
          this.stats.contactAllocations++;
        }
        const data=this.contactVertices;data.set(this.contactStatic);let at=this.contactStatic.length;
        const vertex=(x,y,z,opacity)=>{data[at++]=x;data[at++]=y;data[at++]=z;data[at++]=opacity;data[at++]=0;data[at++]=0;data[at++]=13;};
        for(const {actorInfo,x,z} of queue){
          if(!actorInfo?.shadow)continue;
          const size=actorInfo.spriteSize*.25,y=reliefFoot(this.world,x,z)+.024;
          for(let ring=0;ring<2;ring++){
            const radius=ring===0?1.13:.71,opacity=ring===0?.12:.20;
            for(let i=0;i<12;i++){
              vertex(x,y,z,opacity);
              vertex(x+this.contactCircle[i][0]*size*radius,y,z+this.contactCircle[i][1]*size*.71*radius,opacity);
              vertex(x+this.contactCircle[i+1][0]*size*radius,y,z+this.contactCircle[i+1][1]*size*.71*radius,opacity);
            }
          }
        }
        gl.uniform1i(u.Fade,false);gl.uniform4f(u.Rotor,0,0,0,0);
        gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
        gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,length);
        this.stats.contactUploadBytes=length*4;
        this.drawMesh({vao:this.contactLayout,count:length/7});
        gl.depthMask(true);gl.disable(gl.BLEND);
      }

      prepareBillboards(queue){
        if(!queue.length)return [];
        const gl=this.gl,ctx=this.atlasContext;
        const {painter}=this;
        const slots=[];
        for (const item of queue) {
          const [w,h,pivot]=item.billboard||(item.pad<=25?[48,64,45]:item.pad>=100?[240,198,151]:[85,112,83]);
          const point=projectRelief(item.x,item.z,this.x,this.z,reliefFoot(this.world,item.x,item.z));
          const left=point.x-Math.floor(w/2)/tilePixels,right=left+w/tilePixels;
          const top=point.z-pivot/tilePixels,bottom=top+h/tilePixels;
          if (right < -this.halfX || left > this.halfX || bottom < -this.halfZ || top > this.halfZ) continue;
          slots.push({item,w,h,pivot,left,right,top,bottom,depth:point.depth});
        }
        if(!slots.length)return [];
        const packing=[...slots].sort((a,b)=>Number(Boolean(b.item.actorInfo?.essential))
          -Number(Boolean(a.item.actorInfo?.essential))||b.h-a.h);
        let x=1,y=1,band=0;
        for(const slot of packing){
          if(x+slot.w+1>this.atlas.width){x=1;y+=band+2;band=0;}
          if(y+slot.h+1>this.atlas.height) break;
          slot.x=x;
          slot.y=y;
          x+=slot.w+2;
          band=Math.max(band,slot.h);
        }
        const atlasW=this.atlas.width,atlasH=this.atlas.height;
        ctx.setTransform(1,0,0,1,0,0);
        ctx.clearRect(0,0,atlasW,Math.min(atlasH,y+band+2));
        ctx.imageSmoothingEnabled=false;
        slots.sort((a,b)=>b.depth-a.depth);
        for(const slot of slots){
          if(!slot.x)continue;
          const {item,w,h,pivot,left,right,top,bottom}=slot;
          const sx=Math.round(item.x*tilePixels-painter.left),sy=Math.round(item.z*tilePixels-painter.top);
          ctx.save();
          ctx.beginPath();
          ctx.rect(slot.x,slot.y,w,h);
          ctx.clip();
          ctx.translate(slot.x+Math.floor(w/2)-sx,slot.y+pivot-sy);
          item.draw(sx,sy);
          ctx.restore();
        }
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D,this.spriteTexture);
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,atlasW,Math.min(atlasH,y+band+2),gl.RGBA,gl.UNSIGNED_BYTE,this.atlas);
        this.stats.spriteUploadBytes=atlasW*Math.min(atlasH,y+band+2)*4;
        return slots;
      }

      billboardPass(queue,prepared=null){
        const slots=prepared||this.prepareBillboards(queue);
        if(!slots.length)return;
        const gl=this.gl,metrics=this.spriteVertices;
        const atlasW=this.atlas.width,atlasH=this.atlas.height;
        let offset=0,actors=0;
        for(const slot of slots){
          if(!slot.x||offset+60>metrics.length){this.stats.spriteOverflow++;continue;}
          const {item,w,h,pivot,left,right,top,bottom}=slot;
          if(item.actorInfo)actors++;
          const depth=slot.depth-.028/reliefDepthRange;
          const distance=(this.x-item.x)*reliefYawSin+(this.z-item.z)*reliefYawCos;
          const mist=Math.min(.66,Math.max(0,(distance-4)/(this.halfZ*1.4+2))*this.mist);
          const u0=slot.x/atlasW,u1=(slot.x+w)/atlasW,v0=slot.y/atlasH,v1=(slot.y+h)/atlasH;
          const [cx,cz,hx,hz]=this.shadowArea||[0,0,1,1];
          const [sunX,sunZ]=this.sunTangent||[0,0];
          const sampleHeight=reliefFoot(this.world,item.x,item.z)+Math.min(1.1,(item.actorInfo?.spriteSize||0)*.38);
          const light=[(item.x-sunX*sampleHeight-cx)/hx*.5+.5,
            (item.z-sunZ*sampleHeight-cz)/hz*.5+.5,.4985-sampleHeight/80,item.actorInfo?.shadow?1:0];
          const corners=[[left,top,u0,v0],[right,top,u1,v0],[right,bottom,u1,v1],
            [left,top,u0,v0],[right,bottom,u1,v1],[left,bottom,u0,v1]];
          for(const [px,py,tx,ty] of corners){
            metrics.set([px,py,depth,tx,ty,mist,...light],offset);
            offset+=10;
          }
        }
        if(!offset)return;
        gl.useProgram(this.sprite.program);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D,this.spriteTexture);

        gl.bindVertexArray(this.spriteLayout);
        gl.bindBuffer(gl.ARRAY_BUFFER,this.spritesBuffer);
        gl.bufferSubData(gl.ARRAY_BUFFER,0,metrics,0,offset);
        const {u}=this.sprite;
        gl.uniform1i(u.Atlas,0);
        gl.uniform2f(u.HalfView,this.halfX,this.halfZ);
        gl.uniform3f(u.Tint,.70+this.sunlight*.35,.79+this.sunlight*.24,.93+this.sunlight*.07);
        gl.uniform3fv(u.Fog,this.fog.map(value=>value<=.0031308?value*12.92:1.055*value**(1/2.4)-.055));
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D,this.shadowDepth);
        gl.uniform1i(u.Shadow,1);
        gl.uniform1f(u.ShadowStep,1/this.shadowSize);
        gl.uniform1f(u.ShadowStrength,uiSettings.shadows?this.sunlight*.24:0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.drawArrays(gl.TRIANGLES,0,offset/10);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        this.stats.drawCalls++;
        this.stats.triangles+=offset/30;
        this.stats.billboards=offset/60;this.stats.actorBillboards=actors;
      }
    }
