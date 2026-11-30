const fs = require('node:fs');
const path = require('node:path');
const playwright = process.env.CHRONOS_PLAYWRIGHT || 'playwright';
const { chromium } = require(playwright);
const gameURL = 'http://chronos.local/';

async function withBrowser(file, run) {
  const browser = await chromium.launch({
    ...(process.env.CHRONOS_CHROMIUM ? {executablePath:process.env.CHRONOS_CHROMIUM}:{}),
    args:['--no-sandbox',...(process.env.CHRONOS_WEBGL==='1'?['--enable-unsafe-swiftshader','--use-angle=swiftshader']
      :process.env.CHRONOS_WEBGL==='native'?[]:['--disable-webgl'])]
  });
  const source = fs.readFileSync(file);
  const errors = [];
  async function open(options = {}, setup = null, search = '') {
    const context = await browser.newContext({viewport:{width:1200,height:760},acceptDownloads:true,...options});
    if (setup) await context.addInitScript(setup);
    await context.route('http://chronos.local/**', route =>
      new URL(route.request().url()).pathname === '/'
        ? route.fulfill({body:source,contentType:'text/html; charset=utf-8'})
        : route.fulfill({status:204,body:''}));
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if(message.type()==='error') errors.push(message.text()); });
    await page.goto(gameURL + search);
    await page.waitForFunction(() => typeof painter !== 'undefined' && painter?.frame > 1);
    return {page,context};
  }
  try { return await run(open, errors); }
  finally { await browser.close(); }
}

async function start(page) {
  await page.getByRole('button',{name:'Iniciar aventura',exact:true}).click();
  await page.waitForFunction(() => gameRunning);
}

async function benchmark(page) {
  return page.evaluate(async () => {
    const cpu = [];
    const frames = [];
    let previous;
    for (let n = 0; n < 128; n++) {
      if (n < 8) await new Promise(requestAnimationFrame);
      const begin = performance.now();
      updateSimulation(1 / 60);
      painter.render(world,cameraFocus,currentSeasonIdx,n/60);
      if (n >= 8) cpu.push(performance.now()-begin);
    }
    for (let n = 0; n < 121; n++) {
      const time = await new Promise(requestAnimationFrame);
      if (previous !== undefined) frames.push(time-previous);
      previous = time;
    }
    const summary = values => {
      values.sort((a,b)=>a-b);
      return {median:+values[Math.floor(values.length/2)].toFixed(2),p95:+values[Math.floor(values.length*0.95)].toFixed(2)};
    };
    return {ticks:cpu.length,view:`${innerWidth}x${innerHeight}`,cpuMs:summary(cpu),frameMs:summary(frames),
      estimatedFps:+(1000/(frames.reduce((a,b)=>a+b,0)/frames.length)).toFixed(1)};
  });
}

module.exports = {withBrowser,start,benchmark,root:path.resolve(__dirname,'..')};
