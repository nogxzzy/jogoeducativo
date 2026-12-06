const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../src/remaster-renderer.js'),'utf8');const context={Float32Array,Uint32Array,Uint16Array,Int32Array,Map,Math};vm.createContext(context);const helper=source.slice(source.indexOf('    function remasterIndexedVertices'),source.indexOf('    class RemasterScene'));vm.runInContext(helper+'\nthis.pack=remasterIndexedVertices',context);
const tests=[];
for(const count of [6,3000,210006]){
 const input=new Float32Array(count*7);for(let i=0;i<count;i++){const at=i*7,v=count===210006?i%66000:i%3;input.set([v,.3,v*.4,.5,.6,.7,4],at);}
 const packed=context.pack(input),expanded=new Float32Array(input.length);
 if(packed.indices){for(let i=0;i<count;i++)expanded.set(packed.vertices.subarray(packed.indices[i]*7,packed.indices[i]*7+7),i*7);}else expanded.set(packed.vertices);
 assert.deepEqual(Buffer.from(expanded.buffer),Buffer.from(input.buffer));tests.push({count,unique:packed.unique,bytesBefore:input.byteLength,bytesAfter:packed.vertices.byteLength+(packed.indices?.byteLength||0)});
}
assert.ok(tests[1].bytesAfter<tests[1].bytesBefore*.2);console.log(JSON.stringify(tests));
