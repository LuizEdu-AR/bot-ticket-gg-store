const {cfg}=require('../../config');
function createBoosters(client,log){
 const roleId=cfg.boosterRole, pending=new Map(); let scanning=false;
 const report=e=>console.error('[BOOSTERS]',e.code||e.message);
 async function sync(guild,id){
  if(!guild.roles.cache.has(roleId))return;
  const previous=pending.get(id)||Promise.resolve();
  const job=previous.catch(()=>{}).then(async()=>{
   const member=await guild.members.fetch({user:id,force:true}).catch(e=>{if(e.code===10007)return null;throw e;});
   if(!member||member.user.bot)return;
   const boosting=member.premiumSinceTimestamp!=null;
   if(boosting===member.roles.cache.has(roleId))return;
   if(boosting)await member.roles.add(roleId,'Impulso ativo GG Store');
   else await member.roles.remove(roleId,'Impulso encerrado GG Store');
   await log(client,boosting?'add':'remove',boosting?'BOOSTER GG ATRIBUÍDO':'BOOSTER GG REMOVIDO',null,null,`Usuário: ${id}\nCargo: Booster GG (${roleId})`);
  });
  pending.set(id,job);try{await job;}finally{if(pending.get(id)===job)pending.delete(id);}
 }
 async function scan(){if(scanning)return;scanning=true;try{
  const channel=await client.channels.fetch(cfg.verification.channel);
  const guild=channel.guild;
  if(!await guild.roles.fetch(roleId))throw Error('Cargo Booster GG não encontrado');
  const members=await guild.members.fetch();
  for(const member of members.values())if(!member.user.bot&&((member.premiumSinceTimestamp!=null)!==member.roles.cache.has(roleId)))try{await sync(guild,member.id);}catch(e){report(e);}
 }finally{scanning=false;}}
 async function updated(oldMember,member){
  if(oldMember.premiumSinceTimestamp===member.premiumSinceTimestamp&&oldMember.roles.cache.has(roleId)===member.roles.cache.has(roleId))return;
  await sync(member.guild,member.id);
 }
 return {scan,updated,sync};
}
module.exports={createBoosters};
