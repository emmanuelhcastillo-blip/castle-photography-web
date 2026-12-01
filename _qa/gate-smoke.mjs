import { chromium } from 'playwright';import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CASTLE_CHROMIUM||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const base=process.env.CASTLE_BUSINESS_URL||'http://127.0.0.1:8766/';
try{
for(const width of [1440,390,320]){
 const context=await browser.newContext({viewport:{width,height:900},reducedMotion:'reduce'});const p=await context.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'?lang=es');const gate=p.locator('.castle-gate-dock .castle-gate');await gate.waitFor();assert.equal(await gate.isVisible(),true);assert.match(await gate.innerText(),/Otro lado/i);await p.evaluate(()=>document.fonts.ready);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
 await Promise.all([p.waitForURL('**/negocios/?lang=es'),gate.click()]);assert.match(await p.locator('h1').innerText(),/una marca/i);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
 const back=p.locator('.mast .castle-gate');await Promise.all([p.waitForURL(u=>u.pathname.endsWith('/')&&!u.pathname.includes('negocios')&&u.searchParams.get('lang')==='es'),back.click()]);assert.equal(await p.locator('.frame').count(),17);assert.deepEqual(errors,[]);await context.close();console.log('round trip '+width+' passed');
}
const context=await browser.newContext({javaScriptEnabled:false,reducedMotion:'reduce'});const p=await context.newPage();await p.goto(base);await Promise.all([p.waitForURL('**/negocios/'),p.locator('.castle-gate-dock .castle-gate').click()]);await Promise.all([p.waitForURL(base),p.locator('.mast .castle-gate').click()]);console.log('no JS round trip passed');await context.close();
}finally{await browser.close()}
