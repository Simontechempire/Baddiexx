'use strict';
const {Telegraf}=require('telegraf');
const {normalizePhone,safeId,logger}=require('../lib/functions');

function startTelegram({config,sessions}){
 const bot=new Telegraf(config.telegram.token);
 const allowed=ctx=>config.telegram.ownerIds.includes(String(ctx.from?.id));
 bot.use(async(ctx,next)=>{
  if(!allowed(ctx)){if(ctx.chat?.type==='private')await ctx.reply('Access denied.');return;}
  return next();
 });
 bot.start(ctx=>ctx.reply('Baddiexx control is online. Use /help.'));
 bot.help(ctx=>ctx.reply('/pair <session_id> <phone> - Link an authorized WhatsApp account\n/status - List sessions\n/stop <session_id> - Disconnect'));

 bot.command('status',ctx=>{
  const rows=sessions.list();
  return ctx.reply(rows.length?rows.map(x=>x.id+': '+x.state).join('\n'):'No active sessions.');
 });

 bot.command('pair',async ctx=>{
  let timer;
  let listener;
  try{
   const [,rawId,rawPhone]=ctx.message.text.trim().split(/\s+/);
   if(!rawId||!rawPhone)return ctx.reply('Usage: /pair <session_id> <phone_with_country_code>');
   const id=safeId(rawId),phone=normalizePhone(rawPhone);
   if(phone.length<8||phone.length>15)return ctx.reply('Enter a valid phone number with country code.');
   if(sessions.get(id))return ctx.reply('Session '+id+' already exists. Use /status.');
   const pairing=new Promise((resolve,reject)=>{
    listener=data=>{
     if(data.sessionId!==id)return;
     sessions.off('pairing-code',listener);
     clearTimeout(timer);
     resolve(data.code);
    };
    sessions.on('pairing-code',listener);
    timer=setTimeout(()=>{
     sessions.off('pairing-code',listener);
     reject(new Error('Timed out waiting for pairing code'));
    },60000);
   });
   pairing.catch(()=>{});
   await sessions.start(id,phone);
   const code=await pairing;
   await ctx.reply('Pairing code for '+id+': '+code+'\nWhatsApp → Linked devices → Link with phone number.');
  }catch(err){
   if(listener)sessions.off('pairing-code',listener);
   if(timer)clearTimeout(timer);
   await ctx.reply('Pairing failed: '+err.message);
  }
 });

 bot.command('stop',async ctx=>{
  const [,id]=ctx.message.text.trim().split(/\s+/);
  if(!id)return ctx.reply('Usage: /stop <session_id>');
  try{await sessions.stop(id,false);await ctx.reply('Disconnected '+id+'. Saved credentials kept.');}
  catch(err){await ctx.reply(err.message);}
 });

 bot.launch().then(()=>logger.info('Telegram controller started')).catch(err=>logger.error({err},'Telegram failed'));
 const shutdown=()=>bot.stop('shutdown');
 process.once('SIGINT',shutdown);
 process.once('SIGTERM',shutdown);
 return bot;
}
module.exports={startTelegram};
