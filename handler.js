'use strict';
const fs=require('fs');
const path=require('path');
const {isOwnerJid}=require('./lib/functions');
function loadCommands(){
 const root=path.join(__dirname,'Commands'),commands=new Map();
 if(!fs.existsSync(root))return commands;
 for(const category of fs.readdirSync(root,{withFileTypes:true}).filter(x=>x.isDirectory())){
  const dir=path.join(root,category.name);
  for(const file of fs.readdirSync(dir).filter(x=>x.endsWith('.js'))){
   const command=require(path.join(dir,file));
   if(!command?.name||typeof command.execute!=='function')continue;
   commands.set(command.name.toLowerCase(),command);
   for(const alias of command.aliases||[])commands.set(alias.toLowerCase(),command);
  }
 }
 return commands;
}
function createHandler({config,sessions}){
 const commands=loadCommands();
 return async({sessionId,sock,message})=>{
  const jid=message.key.remoteJid;
  const body=message.message?.conversation||message.message?.extendedTextMessage?.text||message.message?.imageMessage?.caption||message.message?.videoMessage?.caption||'';
  if(!body.startsWith(config.prefix))return;
  const parts=body.slice(config.prefix.length).trim().split(/\s+/);
  const name=(parts.shift()||'').toLowerCase(),command=commands.get(name);
  if(!command)return;
  const sender=message.key.participant||jid,isOwner=isOwnerJid(sender,config.ownerNumbers);
  if(command.ownerOnly&&!isOwner){await sock.sendMessage(jid,{text:'This command is for the bot owner only.'},{quoted:message});return;}
  await command.execute({sock,message,jid,args:parts,sessionId,config,sessions,isOwner});
 };
}
module.exports={createHandler,loadCommands};
