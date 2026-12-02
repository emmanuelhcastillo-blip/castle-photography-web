import {chromium} from 'playwright';import assert from 'node:assert/strict';
const base=process.env.CASTLE_URL||'http://127.0.0.1:8774/';
const browser=await chromium.launch({executablePath:process.env.CASTLE_CHROMIUM||'/usr/bin/google-chrome',args:['--no-sandbox']});
try{for(const width of [1440,390,320])for(const lang of ['pt','es']){
const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.addInitScript(()=>{window.csp=[];document.addEventListener('securitypolicyviolation',e=>window.csp.push(e.effectiveDirective))});
await p.goto(base+'factory/?lang='+lang+'&plan=coroa');await p.waitForFunction(()=>!document.querySelector('#submit').disabled);
assert.equal(await p.locator('#private-history').isVisible(),false);assert.equal(await p.locator('#plan').inputValue(),'coroa');assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
await p.locator('[data-preset=presetLaunch]').click();assert.deepEqual(await p.locator('[name=services]:checked').evaluateAll(x=>x.map(y=>y.value)),['photo','web','capture','video','design']);assert.equal(await p.locator('#cadence').inputValue(),'both');
await p.locator('[name=services][value=presenter]').check();await p.locator('[name=services][value=promotion]').check();await p.locator('#business').fill('Café & arte');await p.locator('#brief').fill('Test <script> + #');await p.locator('#budget').selectOption('1000to2000');
await p.locator('#project-submit').click();assert.equal(await p.locator('[data-mode=signup]').getAttribute('aria-pressed'),'true');assert.equal(await p.locator('#confirm').isVisible(),true);assert.equal(await p.locator('#business').inputValue(),'Café & arte');assert.equal(await p.locator('#private-history').isVisible(),false);
await p.locator('#language').selectOption(lang==='es'?'pt':'es');assert.equal(await p.locator('#business').inputValue(),'Café & arte');assert.equal(await p.locator('[name=services]:checked').count(),7);
await p.locator('#language').selectOption(lang);assert.equal(await p.locator('html').getAttribute('lang'),lang==='es'?'es':'pt-BR');assert.deepEqual(await p.evaluate(()=>window.csp),[]);
await p.route('https://wa.me/**',r=>r.fulfill({status:200,body:'intercepted',contentType:'text/plain'}));const [r]=await Promise.all([p.waitForRequest('https://wa.me/**'),p.locator('#guest-wa').click()]);const u=new URL(r.url());assert.equal(u.pathname,'/5595991476397');const msg=u.searchParams.get('text');assert.match(msg,/Café & arte/);assert.match(msg,/<script>/);assert.match(msg,/R\$ 1\.000/);assert.match(msg,/579/);assert.deepEqual(errors,[]);console.log(width,lang,'integrated guest flow passed');await p.close();
}}finally{await browser.close()}
