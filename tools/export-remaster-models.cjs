const { writeFileSync } = require('node:fs');
const path = require('node:path');
const { withBrowser, root } = require('../tests/browser.cjs');

const target = path.resolve(process.argv[2] || path.join(root, 'art/remaster-modelos.glb'));

function normal(a, b, c) {
  const u = b.map((value, i) => value - a[i]);
  const v = c.map((value, i) => value - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const length = Math.hypot(...n);
  return length > 1e-7 ? n.map(value => value / length) : null;
}

function buildGLB({assets,textures}) {
  const names = ['Terreno', 'Alvenaria', 'Madeira', 'Reboco', 'Cerâmica', 'Folhagem',
    'Emissivo', 'Tecido', 'Água', 'Ervas', 'Solo', 'Metal', 'Pavimento'];
  const roughness = [.87, .90, .70, .91, .65, .84, .50, .80, .26, .88, .89, .42, .80];
  const gltf = {
    asset: { version: '2.0', generator: 'Chronos – exportação de malhas originais' },
    scene: 0,
    scenes: [{ name: 'Chronos · Biblioteca 2.5D', nodes: [] }],
    nodes: [], meshes: [], images: [], textures: [], samplers: [{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}], materials: names.map((name, i) => ({
      name, doubleSided: true,
      pbrMetallicRoughness: { metallicFactor: i === 11 ? .28 : 0, roughnessFactor: roughness[i], baseColorTexture: {index:i} },
      ...(i === 6 ? { emissiveFactor: [.30, .15, .05] } : {}),
    })),
    buffers: [{ byteLength: 0 }], bufferViews: [], accessors: [],
  };
  const buffers = [];
  for(const encoded of textures){
    const bytes=Buffer.from(encoded.split(',')[1],'base64');
    const padded=Buffer.concat([bytes,Buffer.alloc((4-bytes.length%4)%4)]);
    const view=gltf.bufferViews.push({buffer:0,byteOffset:gltf.buffers[0].byteLength,byteLength:bytes.length})-1;
    buffers.push(padded);
    gltf.buffers[0].byteLength+=padded.length;
    gltf.images.push({bufferView:view,mimeType:'image/png'});
    gltf.textures.push({sampler:0,source:gltf.images.length-1});
  }
  const attribute = (values, min, max, components=3) => {
    const data = Buffer.from(new Float32Array(values).buffer);
    const byteOffset = gltf.buffers[0].byteLength;
    const bufferView = gltf.bufferViews.push({ buffer: 0, byteOffset, byteLength: data.length, target: 34962 }) - 1;
    buffers.push(data);
    gltf.buffers[0].byteLength += data.length;
    return gltf.accessors.push({
      bufferView, componentType: 5126, type: components===2?'VEC2':'VEC3', count: values.length / components,
      ...(min ? { min, max } : {}),
    }) - 1;
  };

  for (const [index, asset] of assets.entries()) {
    const byMaterial = new Map();
    const { vertices, origin, name } = asset;
    for (let offset = 0; offset + 20 < vertices.length; offset += 21) {
      const material = vertices[offset + 6];
      if (!byMaterial.has(material)) byMaterial.set(material, { points: [], normals: [], shades: [], uvs: [],
        min: [Infinity, Infinity, Infinity], max: [-Infinity, -Infinity, -Infinity] });
      const slot = byMaterial.get(material);
      const positions = [0, 7, 14].map(i => vertices.slice(offset + i, offset + i + 3).map((value, axis) => value - origin[axis]));
      const face = normal(...positions);
      if (!face) continue;
      for (const [vertex, pos] of positions.entries()) {
        slot.points.push(...pos);
        slot.normals.push(...face);
        const world=vertices.slice(offset+7*vertex,offset+7*vertex+3);
        let uv=Math.abs(face[1])>.68?[world[0],world[2]]:Math.abs(face[0])>.53?[world[2],world[1]]:[world[0],world[1]];
        if(material===5||material===9) uv=[world[0]+.37*world[1],world[2]-.44*world[1]];
        if(material===4) uv=[world[0]*1.66,world[2]*.97];
        slot.uvs.push(...uv.map(v=>v*.27));
        slot.shades.push(...vertices.slice(offset + 7 * vertex + 3, offset + 7 * vertex + 6).map(value => Math.min(1, value)));
        for (let axis = 0; axis < 3; axis++) {
          slot.min[axis] = Math.min(slot.min[axis], pos[axis]);
          slot.max[axis] = Math.max(slot.max[axis], pos[axis]);
        }
      }
    }

    const primitives = [];
    for (const [material, values] of byMaterial) {
      if (!values.points.length) continue;
      primitives.push({ material, attributes: {
        POSITION: attribute(values.points, values.min, values.max),
        NORMAL: attribute(values.normals),
        TEXCOORD_0: attribute(values.uvs,null,null,2),
        COLOR_0: attribute(values.shades),
      } });
    }
    const mesh = gltf.meshes.push({ name, primitives }) - 1;
    gltf.scenes[0].nodes.push(gltf.nodes.push({ name, mesh, translation: [index % 5 * 13, 0, Math.floor(index / 5) * 14] }) - 1);
  }
  const json = Buffer.from(JSON.stringify(gltf));
  const padding = Buffer.alloc((4 - json.length % 4) % 4, 0x20);
  const body = Buffer.concat(buffers);
  const header = Buffer.alloc(20);
  header.write('glTF');
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(28 + json.length + padding.length + body.length, 8);
  header.writeUInt32LE(json.length + padding.length, 12);
  header.write('JSON', 16);
  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(body.length, 0);
  binHeader.write('BIN\0', 4);
  return Buffer.concat([header, json, padding, binHeader, body]);
}

(async () => {
  const assets = await withBrowser(path.join(root, 'dist/chronos.html'), async open => {
    const { page } = await open({}, () => localStorage.setItem('chronos.settings', '{"renderer":"classic"}'));
    return page.evaluate(() => {
      const items = [];
      const model = (name, paint, origin = [0, 0, 0]) => {
        const mesh = new RemasterMesh();
        paint(mesh);
        items.push({ name, origin, vertices: mesh.vertices });
      };
      for (const id of ['h_elder', 'h_merchant', 'h_blacksmith', 'h_alchemist', 'h_archive', 'h_quay',
        ...studioHousePlans.map(plan=>plan.id)]) {
        const house = world.houses.find(h => h.id === id);
        model(house.name, mesh => meshHouse(mesh, { ...house, x: 0, z: 0 }, 0, false, false, false));
      }
      model('Ponte de Alvenaria', mesh => meshBridge(mesh, 0, 0));
      model('Barca das Memórias', mesh => meshBoat(mesh, 0, 0, 1, 'vermilion'));
      model('Roda do Moinho', meshMillWheel, [millPivot[0], 0, millPivot[2]]);
      model('Carvalho', mesh => meshTree(mesh, { x: 0, z: 0, size: 1.1, style: 'oak' }, 0, 0, false));
      model('Pinheiro nevado', mesh => meshTree(mesh, { x: 0, z: 0, size: 1.2, style: 'pine' }, 0, 3, false));
      model('Arco Ancestral', mesh => meshArch(mesh, 0, 0, 0, 1.1));
      for (const [asset, name] of [['well', 'Fonte do Vilarejo'], ['lantern', 'Lanterna do Cais'], ['stall', 'Barraca da Feira']]) {
        model(name, mesh => meshProp(mesh, asset, 0, 0, 0, '#658681', true, 123));
      }
      for (const [asset, name] of [['fern', 'Samambaia'], ['cargo', 'Carga do Cais'], ['mossCliff', 'Rochedo com Musgo']]) {
        model(name, mesh => meshFixture(mesh, asset, 0, 0, 0, 1, 99));
      }
      let pixels,size,layers;
      const capture={
        createTexture:()=>0,bindTexture:()=>{},texStorage3D:()=>{},texParameteri:()=>{},generateMipmap:()=>{},
        texSubImage3D:(target,level,x,y,z,w,h,d,format,type,data)=>{pixels=data;size=w;layers=d;}
      };
      makeRemasterMaterials(capture);
      const textures=[];
      for(let k=0;k<layers;k++){
        const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
        const data=new Uint8ClampedArray(pixels.slice(k*size*size*4,(k+1)*size*size*4));
        for(let i=3;i<data.length;i+=4)data[i]=255;
        canvas.getContext('2d').putImageData(new ImageData(data,size,size),0,0);
        textures.push(canvas.toDataURL('image/png'));
      }
      return {assets:items,textures};
    });
  });
  writeFileSync(target, buildGLB(assets));
  console.log(`${assets.assets.length} modelos exportados para ${target}`);
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
