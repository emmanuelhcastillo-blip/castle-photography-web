import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({executablePath:process.env.CASTLE_CHROMIUM||'/usr/bin/google-chrome',args:['--no-sandbox']});
const base=process.env.CASTLE_BUSINESS_URL||'http://127.0.0.1:8766/';
try{
const p=await browser.newPage({viewport:{width:1440,height:900},colorScheme:'dark',reducedMotion:'no-preference'});
await p.addInitScript(()=>{sessionStorage.setItem('castle-intro','1');addEventListener('pagereveal',e=>{if(e.viewTransition){const v=e.viewTransition;sessionStorage.setItem('gate-reveal','present');v.ready.then(()=>{sessionStorage.setItem('gate-reveal','ready');sessionStorage.setItem('gate-animations',JSON.stringify(document.getAnimations().map(a=>a.animationName).filter(Boolean)))}).catch(()=>sessionStorage.setItem('gate-reveal','skipped'));v.finished.then(()=>sessionStorage.setItem('gate-finished','yes'));}})});
await p.goto(base+'?lang=es');await p.waitForTimeout(1600);
for(const selector of ['.castle-gate-dock .castle-gate','.mast .castle-gate']){
 await p.evaluate(()=>{sessionStorage.removeItem('gate-reveal');sessionStorage.removeItem('gate-finished')});
 await p.locator(selector).click();
 await p.waitForFunction(()=>sessionStorage.getItem('gate-reveal')==='ready',{},{timeout:6000});
 await p.waitForFunction(()=>sessionStorage.getItem('gate-finished')==='yes',{},{timeout:6000});
 const names=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('gate-animations')));
 assert.ok(names.includes('castle-iris-open'));assert.ok(names.includes('castle-iris-close'));console.log(selector+': both iris animations completed');
}
}finally{await browser.close()}
