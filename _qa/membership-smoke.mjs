import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const url=process.env.CASTLE_URL||'http://127.0.0.1:8774/';
const browser=await chromium.launch({executablePath:process.env.CASTLE_CHROMIUM||'/usr/bin/google-chrome',args:['--no-sandbox']});
try{for(const width of [1440,1024,390,320])for(const lang of ['pt','es']){
 const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto(url+'?lang='+lang);await p.evaluate(()=>document.fonts.ready);
 assert.equal(await p.locator('.members-plan').count(),0);assert.equal(await p.locator('.castle-gate-feature').count(),1);assert.equal(await p.locator('.frame').count(),17);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
 assert.equal(await p.locator('#castle-gate-h span').textContent(),lang==='es'?'El Castillo abre sus puertas.':'O Castelo abre suas portas.');
 if(width<981){await p.locator('.nav__mobile summary').click();assert.ok(await p.locator('.nav__mobile .members-nav').isVisible());await p.locator('.nav__mobile summary').click()}else{assert.ok(await p.locator('.nav__desktop .members-nav').isVisible())}
 await p.locator('.castle-gate-copy a').click();await p.waitForFunction(()=>!document.querySelector('#submit').disabled);assert.equal(await p.locator('.members-plan').count(),3);assert.deepEqual(await p.locator('.members-price').allTextContents(),[119,299,579].map(n=>'R$ '+n+(lang==='es'?'/mes':'/mês')));assert.equal(await p.locator('.members-delivery').count(),3);assert.doesNotMatch(await p.locator('#membership-plans').textContent(),/cr[eé]ditos?|credits?/i);await p.locator('.members-plan--focus a').click();
 await p.waitForFunction(()=>document.querySelector('[data-mode=signup]')?.getAttribute('aria-pressed')==='true');
 assert.equal(await p.locator('#plan').inputValue(),'circulo');
 assert.equal(await p.locator('#private-history').isVisible(),false);assert.equal(await p.locator('#plan').inputValue(),'circulo');
 assert.deepEqual(errors,[]);console.log(width,lang,'passed');await p.close();
}}finally{await browser.close()}
