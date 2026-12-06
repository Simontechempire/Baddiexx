'use strict';
const fs=require('fs');
const path=require('path');
const {EventEmitter}=require('events');
const pino=require('pino');
const {safeId,normalizePhone}=require('./functions');
class SessionManager extends EventEmitter{
 constructor(config){super();this.config=config;this.sessions=new Map();this.logger=pino({level:'silent'});fs.mkdirSync(config.sessionsDir,{recursive:true});}
 list(){return [...this.sessions.values()].map(s=>({id:s.id,state:s.state,user:s.sock?.user?.id||null}));}
 get(id){return this.sessions.get(safeId(id));}
 async start(id,phoneNumber){
  id=safeId(id);
  if(this.sessions.has(id))return this.sessions.get(id);
  if(this.sessions.size>=this.config.maxSessions)throw new Error('Maximum number of sessions reached');
  const baileys=require('@whiskeysockets/baileys');
  const makeWASocket=baileys.default||baileys;
  const {useMultiFileAuthState,fetchLatestBaileysVersion}=baileys;
  const authDir=path.join(this.config.sessionsDir,id);
  fs.mkdirSync(authDir,{recursive:true});
  const {state,saveCreds}=await useMultiFileAuthState(authDir);
  let version;
  try{({version}=await fetchLatestBaileysVersion());}catch(err){this.emit('warning',{sessionId:id,message:'Using installed Baileys version metadata.'});}
  const sock=makeWASocket({...(version?{version}:{}),auth:state,logger:this.logger,printQRInTerminal:false,browser:['Baddiexx','Chrome','1.0.0'],markOnlineOnConnect:false,syncFullHistory:false});
  const entry={id,sock,state:'connecting',authDir};
  this.sessions.set(id,entry);
  sock.ev.on('creds.update',saveCreds);
  sock.ev.on('connection.update',update=>{
   if(update.connection==='open')entry.state='connected';
   else if(update.connection==='close')entry.state='disconnected';
   if(update.qr)this.emit('qr',{sessionId:id,qr:update.qr});
   this.emit('connection',{sessionId:id,state:entry.state,update});
   if(update.connection==='close'){
    const reason=update.lastDisconnect?.error?.output?.statusCode;
    const loggedOut=reason===baileys.DisconnectReason?.loggedOut;
    this.sessions.delete(id);
    if(!loggedOut)setTimeout(()=>this.start(id).catch(err=>this.emit('error',err)),3000).unref();
   }
  });
  sock.ev.on('messages.upsert',({messages,type})=>{
   if(type==='notify')for(const message of messages||[])if(!message.key?.fromMe&&message.message)this.emit('message',{sessionId:id,sock,message});
  });
  if(phoneNumber&&!state.creds.registered){
   const phone=normalizePhone(phoneNumber);
   if(phone.length<8||phone.length>15)throw new Error('Enter a valid phone number with country code');
   entry.phoneNumber=phone;
   const code=await sock.requestPairingCode(phone);
   this.emit('pairing-code',{sessionId:id,code});
  }
  return entry;
 }
 async stop(id,removeAuth=false){
  id=safeId(id);const entry=this.sessions.get(id);
  if(entry){this.sessions.delete(id);try{entry.sock.end(undefined);}catch(_){}}
  if(removeAuth)fs.rmSync(path.join(this.config.sessionsDir,id),{recursive:true,force:true});
  return Boolean(entry);
 }
 async restoreSavedSessions(){
  const ids=fs.readdirSync(this.config.sessionsDir,{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).filter(x=>/^[a-zA-Z0-9_-]{1,32}$/.test(x));
  for(const id of ids.slice(0,this.config.maxSessions)){try{await this.start(id);}catch(err){this.emit('warning',{sessionId:id,message:err.message});}}
 }
}
module.exports={SessionManager};
