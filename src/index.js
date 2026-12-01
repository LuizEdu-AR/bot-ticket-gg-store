require('dotenv').config({quiet:true});
const {Client,GatewayIntentBits,Events,ActivityType,ChannelType}=require('discord.js');
const {cfg,validate}=require('./config');
validate();
const {db}=require('./services/firebase');
const ui=require('./components/panels');
const {handle,recover,pin}=require('./modules/tickets');
const {log}=require('./modules/logs');
const client=new Client({intents:[GatewayIntentBits.Guilds,GatewayIntentBits.GuildMembers]});
let ready=false;
async function mainPanel(){const ch=await client.channels.fetch(cfg.panel);if(!ch?.isTextBased())throw Error('Canal principal inválido');const guild=ch.guild;for(const id of Object.values(cfg.categories).flatMap(c=>[c.active,c.backup])){const cat=await guild.channels.fetch(id);if(cat?.type!==ChannelType.GuildCategory)throw Error(`Categoria inválida: ${id}`);}for(const id of cfg.roles)if(!await guild.roles.fetch(id))throw Error(`Cargo inválido: ${id}`);const logs=await guild.channels.fetch(cfg.logs);if(!logs?.isTextBased())throw Error('Canal de logs inválido');const ref=db.collection('system').doc('mainPanel');const saved=(await ref.get()).data();let m=saved?.messageId?await ch.messages.fetch(saved.messageId).catch(e=>{if(e.code===10008)return null;throw e;}):null;if(!m){const recent=await ch.messages.fetch({limit:100});m=recent.find(x=>x.author.id===client.user.id&&x.components.some(c=>JSON.stringify(c.toJSON()).includes('gg:open')));}if(m){await m.edit({...ui.main(),attachments:[]});}else{m=await ch.send(ui.main());}await ref.set({messageId:m.id,channelId:ch.id});await pin(m);}
client.once(Events.ClientReady,async()=>{try{console.log('[DISCORD] Conectado como',client.user.tag);await db.collection('system').doc('connection').set({bot:'GG Store',lastConnection:new Date()},{merge:true});console.log('[FIREBASE] Conectado');await mainPanel();await recover(client);client.user.setPresence({activities:[{name:'Atendimento | GG Store',type:ActivityType.Watching}],status:'online'});ready=true;console.log('[SYSTEM] GG Store iniciado.');}catch(e){console.error('[STARTUP]',e.code||e.message);client.destroy();process.exitCode=1;setTimeout(()=>process.exit(1),1000);}});
client.on(Events.InteractionCreate,async i=>{if(!i.customId?.startsWith('gg:'))return;try{if(!ready)throw Object.assign(Error('Bot inicializando. Tente novamente.'),{public:true});await handle(i);}catch(e){const msg=e.public?e.message:'Não foi possível concluir a operação. A equipe foi informada.';try{if(i.deferred||i.replied)await i.editReply({content:msg,allowedMentions:ui.silent});else await i.reply({content:msg,flags:64,allowedMentions:ui.silent});}catch{}if(!e.public){console.error('[INTERACTION]',e.code||e.name);await log(client,'error','FALHA OPERACIONAL',null,i.user.id,`${i.customId} • ${e.code||e.name}`);}}});
client.on('error',e=>console.error('[DISCORD]',e.code||e.name));
client.login(cfg.token).catch(e=>{console.error('[LOGIN]',e.code||e.name);process.exit(1);});
