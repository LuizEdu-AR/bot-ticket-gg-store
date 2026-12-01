const test=require('node:test');const assert=require('node:assert/strict');const ui=require('../src/components/panels');const fs=require('node:fs');
const t={id:'0001',category:'support',owner:'123456789012345678',createdAt:Date.now(),members:[],description:'Teste ``` @everyone',pronouns:'',status:'open'};
function walk(v){return [v,...(v.components||[]).flatMap(walk),...(v.accessory?[v.accessory]:[])];}
test('painel principal com arquivos existentes e botão',()=>{const p=ui.main();assert.equal(p.flags,32768);assert.ok(p.files.every(f=>fs.existsSync(f.attachment)));assert.ok(walk(p.components[0]).some(c=>c.custom_id==='gg:open'));});
test('painel aberto possui sete ações, sem menções automáticas',()=>{const p=ui.ticket(t);assert.equal(walk(p.components[0]).filter(c=>c.type===2).length,7);assert.ok(p.components[0].components.length<=10);assert.deepEqual(p.allowedMentions.parse,[]);assert.ok(!JSON.stringify(p).includes('@everyone'));});
test('encerrado não possui botões',()=>assert.equal(walk(ui.ticket({...t,status:'closed',closedBy:t.owner,closeReason:'Resolvido'}).components[0]).filter(c=>c.type===2).length,0));
test('modal quatro categorias e pronomes opcionais',()=>{const m=ui.openModal();assert.equal(m.components[0].component.options.length,4);assert.equal(m.components[1].component.required,false);assert.equal(m.components[2].component.required,true);});
test('transferência exclui categoria atual',()=>assert.equal(ui.actionModal('transfer',t).components[0].component.options.length,3));
