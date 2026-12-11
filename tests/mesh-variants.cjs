const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const api=vm.runInNewContext(fs.readFileSync('src/remaster-shaders.js','utf8')+'\n;({fragment:remasterMeshFragment,specialize:typeof remasterMeshVariantFragment==="function"?remasterMeshVariantFragment:null,key:typeof remasterMeshVariantKey==="function"?remasterMeshVariantKey:null})',{reliefYawCos:Math.cos(.20),reliefYawSin:Math.sin(.20)});
assert.equal(typeof api.specialize,'function','Falta o construtor de variantes de shader.');
const original=api.fragment,base={material:2,shadow:1,water:2,glen:false,reflection:false,fade:false,wind:true,lamps:false};
const a=api.specialize(base);assert.notEqual(a,original);
for(const [type,name,value]of [['int','MaterialQuality','2'],['int','ShadowQuality','1'],['int','WaterQuality','2'],['bool','Glen','false'],['bool','Reflection','false'],['bool','Fade','false'],['bool','Wind','true']])assert.ok(a.includes(`const ${type} u${name}=${value};`));
assert.ok(a.includes('if(false)'));assert.ok(a.includes('uniform float uDaylight;'));assert.ok(a.includes('uniform float uTime;'));assert.ok(a.includes('uniform vec3 uSun;'));
const keys=new Set();for(let material=0;material<4;material++)for(let shadow=0;shadow<3;shadow++)for(let water=0;water<3;water++)for(const fade of [false,true]){const state={...base,material,shadow,water,fade};const key=api.key(state);assert.ok(!keys.has(key));keys.add(key);assert.ok(api.specialize(state).includes(`const int uShadowQuality=${shadow};`));}
assert.equal(keys.size,72);assert.equal(api.fragment,original);assert.notEqual(api.key(base),api.key({...base,lamps:true}));assert.notEqual(api.key(base),api.key({...base,glen:true}));assert.notEqual(api.key(base),api.key({...base,reflection:true}));assert.notEqual(api.key(base),api.key({...base,wind:false}));
console.log('72 combinações de qualidade sem colisão de chave; estado dinâmico e shader de fallback preservados.');
