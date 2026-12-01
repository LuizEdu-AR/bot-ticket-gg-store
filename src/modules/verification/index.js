const path=require('node:path');
const {cfg}=require('../../config');
const {silent}=require('../../components/panels');
function createVerification(client,db,log){
 const ids=cfg.verification, pending=new Map(); let scanning=false;
 const matches=r=>r.message.id===ids.message&&r.message.channelId===ids.channel&&r.emoji.id===ids.emoji;
 async function grant(guild,user){
  if(user.bot)return;
  if(pending.has(user.id))return pending.get(user.id);
  const job=(async()=>{
   const member=await guild.members.fetch({user:user.id,force:true}).catch(e=>{if(e.code===10007)return null;throw e;});
   if(!member)return;
   const ref=db.collection('termsAcceptances').doc(`${guild.id}_${user.id}`);
   const previous=(await ref.get()).data();
   if(previous&&member.roles.cache.has(ids.role))return;
   if(!member.roles.cache.has(ids.role))await member.roles.add(ids.role,'Aceite dos termos GG Store');
   if(previous)return;
   const acceptedAt=new Date();
   const created=await db.runTransaction(async tx=>{if((await tx.get(ref)).exists)return false;tx.create(ref,{guildId:guild.id,userId:user.id,channelId:ids.channel,messageId:ids.message,emojiId:ids.emoji,roleId:ids.role,recordedAt:acceptedAt});return true;});
   if(!created)return;
   await log(client,'verification','ACEITE DOS TERMOS',null,null,`Usuário: ${user.id}\nCargo atribuído: Membro (${ids.role})\nStatus: Acesso liberado`);
   await user.send({embeds:[{title:'BEM-VINDO(A) | GG STORE',description:'Você aceitou os termos da GG Store com sucesso!\n\nSeu acesso à comunidade foi liberado. Agora você pode conhecer nossos produtos, acompanhar novidades e solicitar atendimento.\n\nAgradecemos por fazer parte da nossa comunidade!',color:cfg.color,thumbnail:{url:'attachment://logo.png'},footer:{text:'GG Store • Acesso liberado'},timestamp:acceptedAt.toISOString()}],files:[{attachment:path.join(__dirname,'../../../assets/logo.png'),name:'logo.png'}],allowedMentions:silent}).catch(e=>console.warn('[VERIFICATION] DM indisponível',user.id,e.code||e.name));
  })();pending.set(user.id,job);try{return await job;}finally{pending.delete(user.id);}
 }
 async function scan(){if(scanning)return;scanning=true;try{
  const channel=await client.channels.fetch(ids.channel);const message=await channel.messages.fetch({message:ids.message,force:true});
  let reaction=message.reactions.cache.find(r=>r.emoji.id===ids.emoji);
  if(!reaction?.me)reaction=await message.react(ids.emoji);
  let after;while(true){const users=await reaction.users.fetch({limit:100,...(after?{after}:{})});for(const user of users.values()){try{await grant(channel.guild,user);}catch(e){console.error('[VERIFICATION] Usuário',user.id,e.code||e.message);}}if(users.size<100)break;after=users.lastKey();}
 }finally{scanning=false;}}
 async function added(r,user){if(!matches(r)||user.bot)return;const channel=await client.channels.fetch(ids.channel);await grant(channel.guild,user);}
 return {scan,added,matches};
}
module.exports={createVerification};
