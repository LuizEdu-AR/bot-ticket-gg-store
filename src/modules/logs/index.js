const {cfg}=require('../../config');
const {safe,silent}=require('../../components/panels');
const colors={open:0x57f287,add:0x57f287,claim:0x5865f2,notify:0x5865f2,transfer:0xfee75c,rename:0xfee75c,close:0xed4245,remove:0xed4245,error:0xed4245,backup:cfg.color};
async function log(client,event,title,t,actor,detail=''){try{const ch=await client.channels.fetch(cfg.logs);await ch.send({embeds:[{title:`LOG | ${title}`,color:colors[event]||cfg.color,description:[t?`**Ticket:** #${t.id} • ${cfg.categories[t.category]?.label||''}\n**Solicitante:** <@${t.owner}>\n${t.channelId?`**Canal:** <#${t.channelId}>`:''}`:'',actor?`**Responsável:** <@${actor}>`:'',safe(detail,3000)].filter(Boolean).join('\n'),timestamp:new Date().toISOString(),footer:{text:'GG Store • Logs Administrativos'}}],allowedMentions:silent});}catch(e){console.error('Falha no log:',e.code||e.name);}}
module.exports={log};
