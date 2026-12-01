'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
function checkProject(base = root) {
 const read = p => fs.readFileSync(path.join(base,p),'utf8');
 const entry = read('src/index.js');
 const boot = read('src/bootstrap.js');
 assert.match(entry, /require\(['"]\.\/bootstrap\.js['"]\)/, 'Arquivo principal sobrescrito: bootstrap ausente');
 assert.match(boot, /client\.login\s*\(/, 'Bootstrap sem login Discord');
 assert.match(boot, /createVerification\(/, 'Verificação ausente');
 assert.match(boot, /Events\.ClientReady/, 'Evento de inicialização ausente');
 assert.match(read('src/config/index.js'), /module\.exports\s*=\s*\{cfg,validate\}/, 'Configuração inválida');
 function walk(dir) { for (const item of fs.readdirSync(dir,{withFileTypes:true})) { const file=path.join(dir,item.name); if(item.isDirectory())walk(file); else if(item.name.endsWith('.js')) { const result=spawnSync(process.execPath,['--check',file],{encoding:'utf8'}); assert.equal(result.status,0,result.stderr||file); const source=fs.readFileSync(file,'utf8'); for(const m of source.matchAll(/require\(['"](\.[^'"]+)['"]\)/g)) require.resolve(path.resolve(path.dirname(file),m[1])); } } }
 walk(path.join(base,'src'));
}
if(require.main===module){try{checkProject();console.log('[CHECK] Estrutura, sintaxe e imports locais OK');}catch(e){console.error('[CHECK]',e.message);process.exitCode=1;}}
module.exports={checkProject};
