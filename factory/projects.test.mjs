import test from 'node:test';import assert from 'node:assert/strict';import {projectPayload,formatProject,presets} from './projects.js';
const d={business:' Café ',services:['photo','web','video','photo'],objective:' Lanzamiento ',cadence:'both',budget_band:'500to1000',preferred_plan:'circulo',locale:'es',status:'concluída',user_id:'forged'};
test('normalizes and strips privileged fields',()=>assert.deepEqual(projectPayload(d),{business:'Café',services:['photo','web','video'],objective:'Lanzamiento',cadence:'both',budget_band:'500to1000',preferred_plan:'circulo',locale:'es'}));
test('rejects empty or unknown services',()=>{assert.throws(()=>projectPayload({...d,services:[]}));assert.throws(()=>projectPayload({...d,services:['admin']}))});
test('rejects invalid limits and plan',()=>{for(const x of [{objective:' '},{business:'x'.repeat(121)},{preferred_plan:'paid'},{locale:'en'}])assert.throws(()=>projectPayload({...d,...x}))});
test('preset launch combines production',()=>assert.ok(presets.presetLaunch.services.includes('web')&&presets.presetLaunch.services.includes('photo')));
test('format retains text literally',()=>assert.match(formatProject(projectPayload({...d,objective:'<script>test</script>'}),x=>x),/<script>test<\/script>/));
