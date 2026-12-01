require('dotenv').config({quiet:true});
const {Client,GatewayIntentBits,Events,ActivityType,ChannelType,Partials}=require('discord.js');
const {cfg,validate}=require('./config');
validate();
const {db}=require('./services/firebase');
const ui=require('./components/panels');
const {handle,recover,pin,restoreChannel,restoreAll}=require('./modules/tickets');
const {log}=require('./modules/logs');
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMembers,GatewayIntentBits.GuildMessages,GatewayIntentBits.GuildMessageReactions],partials:[Partials.Message,Partials.Channel,Partials.Reaction,Partials.User]});
const verification=require('./modules/verification').createVerification(client,db,log);
const verificationError=e=>console.error('[VERIFICATION]',e.code||e.message);
const scanVerification=()=>verification.scan().catch(verificationError);
client.on(Events.MessageReactionAdd,(r,u)=>{if(ready)void verification.added(r,u).catch(verificationError);});
client.on(Events.MessageReactionRemove,(r,u)=>{if(ready&&verification.matches(r)&&u.id===client.user.id)void scanVerification();});
client.on(Events.MessageReactionRemoveAll,m=>{if(ready&&m.id===cfg.verification.message)void scanVerification();});
client.on(Events.MessageReactionRemoveEmoji,r=>{if(ready&&verification.matches(r))void scanVerification();});
const boosters=require('./modules/boosters').createBoosters(client,log);
const boosterError=e=>console.error('[BOOSTERS]',e.code||e.message);
const scanBoosters=()=>boosters.scan().catch(boosterError);
client.on(Events.GuildMemberUpdate,(oldMember,member)=>{if(ready)void boosters.updated(oldMember,member).catch(boosterError);});
client.on(Events.GuildMemberAdd,member=>{if(ready)void boosters.sync(member.guild,member.id).catch(boosterError);});
let ready=false;
async function mainPanel(refresh=true){const ch=await client.channels.fetch(cfg.panel);if(!ch?.isTextBased())throw Error('Canal principal inválido');const guild=ch.guild;if(refresh){for(const id of Object.values(cfg.categories).flatMap(c=>[c.active,c.backup])){const cat=await guild.channels.fetch(id);if(cat?.type!==ChannelType.GuildCategory)throw Error(`Categoria inválida: ${id}`);}for(const id of cfg.roles)if(!await guild.roles.fetch(id))throw Error(`Cargo inválido: ${id}`);const logs=await guild.channels.fetch(cfg.logs);if(!logs?.isTextBased())throw Error('Canal de logs inválido');}const ref=db.collection('system').doc('mainPanel');const saved=(await ref.get()).data();let m=saved?.messageId?await ch.messages.fetch({message:saved.messageId,force:true}).catch(e=>{if(e.code===10008)return null;throw e;}):null;if(!m){const recent=await ch.messages.fetch({limit:100});m=recent.find(x=>x.author.id===client.user.id&&x.components.some(c=>JSON.stringify(c.toJSON()).includes('gg:open')));}const restored=!m;if(m){if(refresh)await m.edit({...ui.main(),attachments:[]});}else{m=await ch.send(ui.main());}await ref.set({messageId:m.id,channelId:ch.id});if(!m.pinned)await m.pin();if(restored&&!refresh)await log(client,"restore","PAINEL GERAL RESTAURADO",null,null,`Mensagem: ${m.id}`);}
client.once(Events.ClientReady,async()=>{try{console.log('[DISCORD] Conectado como',client.user.tag);await db.collection('system').doc('connection').set({bot:'GG Store',lastConnection:new Date()},{merge:true});console.log('[FIREBASE] Conectado');await mainPanel();await recover(client);client.user.setPresence({activities:[{name:'Atendimento | GG Store',type:ActivityType.Watching}],status:'online'});ready=true;void scanBoosters();setInterval(scanBoosters,300000);void scanVerification();setInterval(scanVerification,300000);void sweep();setInterval(()=>void sweep(),300000);console.log('[SYSTEM] GG Store iniciado.');}catch(e){console.error('[STARTUP]',e.code||e.message);client.destroy();process.exitCode=1;setTimeout(()=>process.exit(1),1000);}});
// Serialize main-panel checks; ticket checks share the existing ticket action lock.
let mainQueue=Promise.resolve(),sweeping=false;
const failures=new Map();
async function reportFailure(channelId,e){
 const code=e.code||e.message||e.name;console.error('[RESTORE]',channelId,code);
 const key=`${channelId}:${code}`,now=Date.now();
 if(now-(failures.get(key)||0)<3600000)return;
 failures.set(key,now);await log(client,'error','FALHA NA RESTAURAÇÃO',null,null,`Canal: ${channelId} • ${code}`);
}
function checkMain(deletedIds){
 const job=mainQueue.catch(()=>{}).then(async()=>{
  if(deletedIds){const saved=(await db.collection('system').doc('mainPanel').get()).data();if(saved?.messageId&&!deletedIds.has(saved.messageId))return;}
  await mainPanel(false);
 });mainQueue=job;return job;
}
async function checkChannel(channelId,deletedIds=null){
 if(!ready||!channelId)return;
 try{if(channelId===cfg.panel)await checkMain(deletedIds);else await restoreChannel(client,channelId,deletedIds);}catch(e){await reportFailure(channelId,e);}
}
async function sweep(){if(!ready||sweeping)return;sweeping=true;try{await checkChannel(cfg.panel);await restoreAll(client,reportFailure);}catch(e){await reportFailure('verificação periódica',e);}finally{sweeping=false;}}
client.on(Events.MessageDelete,m=>{if(m.guildId||m.channel?.guildId)void checkChannel(m.channelId,new Set([m.id]));});
client.on(Events.MessageBulkDelete,(messages,ch)=>{if(ch?.guildId)void checkChannel(ch.id,new Set(messages.keys()));});
client.on(Events.ChannelPinsUpdate,ch=>{if(ch.guildId)void checkChannel(ch.id);});
client.on(Events.ChannelDelete,ch=>{if(!ready||!ch.guildId)return;void (async()=>{if(ch.id===cfg.panel||(await db.collection('tickets').where('channelId','==',ch.id).limit(1).get()).size)await reportFailure(ch.id,Error('Canal excluído; não será recriado automaticamente'));})().catch(e=>reportFailure(ch.id,e));});
client.on(Events.InteractionCreate,async i=>{if(!i.customId?.startsWith('gg:'))return;try{if(!ready)throw Object.assign(Error('Bot inicializando. Tente novamente.'),{public:true});await handle(i);}catch(e){const msg=e.public?e.message:'Não foi possível concluir a operação. A equipe foi informada.';try{if(i.deferred||i.replied)await i.editReply({content:msg,allowedMentions:ui.silent});else await i.reply({content:msg,flags:64,allowedMentions:ui.silent});}catch{}if(!e.public){console.error('[INTERACTION]',e.code||e.name);await log(client,'error','FALHA OPERACIONAL',null,i.user.id,`${i.customId} • ${e.code||e.name}`);}}});
client.on('error',e=>console.error('[DISCORD]',e.code||e.name));
client.login(cfg.token).catch(e=>{console.error('[LOGIN]',e.code||e.name);process.exit(1);});
