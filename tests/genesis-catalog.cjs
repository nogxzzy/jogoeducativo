const fs=require('node:fs');
const assert=require('node:assert/strict');
const {chromium}=require(process.env.CHRONOS_PLAYWRIGHT || 'playwright');

(async()=>{
  const browser=await chromium.launch({
    ...(process.env.CHRONOS_CHROMIUM ? {executablePath:process.env.CHRONOS_CHROMIUM}:{}),args:['--no-sandbox']
  });
  const page=await browser.newPage({viewport:{width:390,height:710}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  try {
    const source=fs.readFileSync('dist/catalogo.html');
    await page.route('**/*',route=>route.request().url()==='http://catalog.local/'
      ? route.fulfill({body:source,contentType:'text/html; charset=utf-8'}) : route.abort());
    await page.goto('http://catalog.local/');
    assert.equal(await page.locator('#cards article').count(),160);
    await page.getByRole('searchbox').fill('Nerissa');
    assert.equal(await page.locator('#cards article:visible').count(),1);
    await page.getByText('Perfil e validação',{exact:true}).filter({visible:true}).click();
    await page.getByText('ID, nome e skin verificados',{exact:false}).filter({visible:true}).waitFor();
    await page.waitForFunction(()=>{
      const ctx=document.querySelector('article:not([hidden]) canvas').getContext('2d');
      return ctx.getImageData(0,0,48,52).data.some(pixel=>pixel!==0);
    });
    const frame=await page.locator('article:visible canvas').evaluate(c=>c.toDataURL());
    await page.getByLabel('Direção').selectOption('3');
    await page.getByLabel('Animação').selectOption('walk');
    await page.waitForFunction(frame=>document.querySelector('article:not([hidden]) canvas').toDataURL()!==frame,frame);
    await page.getByRole('searchbox').fill('');
    await page.getByLabel('Distrito ou comunidade').selectOption('Porto das Memórias');
    assert.equal(await page.locator('#cards article:visible').count(),21);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
    assert.deepEqual(errors,[]);
    console.log('Catálogo offline validado. Busca, filtro, 160 fichas e animação confirmados em tela de 390 px.');
  } finally {
    await browser.close();
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
