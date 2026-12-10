const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const text=fs.readFileSync('src/settings.js','utf8').split('    function restoreSettings')[0];
const settings=vm.runInNewContext(text+';({graphicOptions,qualityPresets,uiSettings,sanitizeSettings})',{matchMedia:()=>({matches:false}),difficultyModes:{adventure:{}},seasonModes:['auto']});
const limits=[0,30,60,90,120,144,165,240];for(const n of limits){assert.ok(Object.hasOwn(settings.graphicOptions.fps.choices,n),'Falta opção funcional '+n);settings.sanitizeSettings({fps:n});assert.equal(settings.uiSettings.fps,n);}settings.sanitizeSettings({fps:123});assert.equal(settings.uiSettings.fps,240);
for(const p of ['performance120','competitive','economy'])assert.ok(settings.qualityPresets[p],'Falta perfil '+p);
assert.equal(settings.qualityPresets.performance120.fps,120);assert.equal(settings.qualityPresets.competitive.fps,0);
for(const key of ['shadows','reflections','lighting','environment','resolution','particles'])assert.equal(settings.qualityPresets.performance120[key],settings.qualityPresets.high[key],'Perfil 120 reduziu '+key);
const scheduler=fs.readFileSync('src/input.js','utf8').split('    let nextDraw=')[1].split('    function animate')[0];const rows=[];
for(const limit of limits){let ticks=0;const p=vm.runInNewContext('let nextDraw='+scheduler+';({canDrawFrame,stepStudioSimulation})',{uiSettings:{fps:limit},updateSimulation:()=>ticks++});let draws=0;for(let f=0;f<2400;f++){p.stepStudioSimulation(1/240);if(p.canDrawFrame(f*1000/240,false))draws++;}assert.ok(Math.abs(draws-(limit||240)*10)<=1,JSON.stringify({limit,draws}));assert.ok(ticks>=599&&ticks<=600);rows.push({limit,draws,ticks});}
console.log(JSON.stringify(rows));
