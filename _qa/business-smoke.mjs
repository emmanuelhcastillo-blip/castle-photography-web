import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CASTLE_CHROMIUM||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const url=process.env.CASTLE_BUSINESS_URL||'http://127.0.0.1:8766/';
const results=[];
try{
for(const [width,height] of [[1440,900],[390,844],[320,740]]){
 const context=await browser.newContext({viewport:{width,height},colorScheme:'dark',permissions:['clipboard-read','clipboard-write']});
 const page=await context.newPage(),errors=[],failed=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>failed.push({url:r.url(),error:r.failure()?.errorText}));
 await page.addInitScript(()=>{window.csp=[];document.addEventListener('securitypolicyviolation',e=>window.csp.push(e.effectiveDirective));});
 await page.goto(url+'negocios/?lang=pt');await page.evaluate(()=>document.fonts.ready);assert.equal(await page.locator('html').getAttribute('lang'),'pt-BR');assert.equal(await page.locator('.catalog article').count(),5);assert.equal(await page.locator('.contact-sheet img').evaluateAll(els=>els.every(x=>x.complete&&x.naturalWidth>0)),true);
 for(const lang of ['pt','es','en']){await page.locator('#language').selectOption(lang);assert.equal(await page.locator('html').getAttribute('lang'),lang==='pt'?'pt-BR':lang);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);}
 if(process.env.CASTLE_CAPTURE_DIR){await page.locator('#language').selectOption('pt');await page.screenshot({path:process.env.CASTLE_CAPTURE_DIR+'/business-'+width+'-dark.png',fullPage:true});}
 await page.locator('#theme').click();assert.equal(await page.locator('html').getAttribute('data-theme'),'light');if(process.env.CASTLE_CAPTURE_DIR)await page.screenshot({path:process.env.CASTLE_CAPTURE_DIR+'/business-'+width+'-light.png',fullPage:true});
 await page.locator('#language').selectOption('es');assert.match(await page.locator('h1').innerText(),/una marca/i);
 await page.locator('button[type=submit]').click();assert.equal(await page.locator('#error').isVisible(),true);await page.locator('[data-recurring]').click();assert.equal(await page.locator('#frequency').inputValue(),'monthly');
 await page.locator('input[value=web]').check();await page.locator('input[value=film]').check();await page.locator('#business').fill('Café & Arte');await page.locator('#budget').fill('450');await page.locator('#goal').fill('<script>prueba</script> + #foto');
 assert.match(await page.locator('#message').innerText(),/Café & Arte/);assert.equal(await page.locator('#message script').count(),0);assert.match(await page.locator('#message').innerText(),/Paquete mensual/);
 await page.locator('#copy').click();await page.waitForFunction(()=>document.getElementById('status').textContent.length>0);assert.match(await page.locator('#status').innerText(),/Mensaje copiado/);assert.match(await page.evaluate(()=>navigator.clipboard.readText()),/Café & Arte/);
 assert.deepEqual(await page.evaluate(()=>window.csp),[]);
 await page.route('https://wa.me/**',r=>r.fulfill({status:200,contentType:'text/plain',body:'Intercepted test; nothing sent.'}));
 const [req]=await Promise.all([page.waitForRequest('https://wa.me/**'),page.locator('button[type=submit]').click()]);
 await page.waitForURL('https://wa.me/**');await page.waitForLoadState('load');assert.match(await page.locator('body').innerText(),/Intercepted test/);
 const u=new URL(req.url());assert.equal(u.pathname,'/5595991476397');assert.deepEqual([...u.searchParams.keys()],['text']);assert.match(u.searchParams.get('text'),/Café & Arte/);assert.match(u.searchParams.get('text'),/<script>prueba<\/script> \+ #foto/);assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
 results.push({viewport:[width,height],services:5,languages:3,themes:2,validation:true,clipboard:true,monthly:true,whatsappIntercepted:true,cspViolations:0,errors:0,failedRequests:0});await context.close();
}
{const context=await browser.newContext({javaScriptEnabled:false});const p=await context.newPage();await p.goto(url+'negocios/');assert.equal(await p.locator('noscript a').getAttribute('href'),'https://wa.me/5595991476397');assert.equal(await p.locator('noscript a').isVisible(),true);await context.close();}
const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await p.goto(url+'?lang=es');assert.equal(await p.locator('.frame').count(),17);assert.equal(await p.locator('a[data-castle-gate="business"]').count(),2);await p.locator('.frame').first().click();assert.equal(await p.locator('.lb').isVisible(),true);await p.keyboard.press('Escape');assert.equal(await p.locator('.lb').isVisible(),false);await p.locator('#f-nome').fill('Teste & Cliente');const msg=await p.locator('#form-reserva').evaluate(f=>{f.addEventListener('submit',e=>e.preventDefault(),{once:true});f.requestSubmit();return document.getElementById('f-text').value});assert.match(msg,/Teste & Cliente/);results.push({originalGallery:true,originalBooking:true,footerLink:true,noJsFallback:true});console.log(JSON.stringify(results,null,2));
}finally{await browser.close()}
