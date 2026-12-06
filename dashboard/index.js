'use strict';
const express=require('express');
const path=require('path');
const crypto=require('crypto');
const {logger}=require('../lib/functions');
function equal(a,b){const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y);}
async function startDashboard({config,sessions}){
 const app=express();app.disable('x-powered-by');app.use(express.json({limit:'16kb'}));
 app.use((req,res,next)=>{
  const [scheme,encoded]=(req.headers.authorization||'').split(' ');let ok=false;
  if(scheme==='Basic'&&encoded){try{const raw=Buffer.from(encoded,'base64').toString('utf8'),i=raw.indexOf(':');ok=i>=0&&equal(raw.slice(0,i),config.dashboard.user)&&equal(raw.slice(i+1),config.dashboard.password);}catch(_){}}
  if(!ok){res.set('WWW-Authenticate','Basic realm="Baddiexx Dashboard"');return res.status(401).send('Authentication required');}next();
 });
 app.get('/api/status',(_req,res)=>res.json({name:config.name,sessions:sessions.list(),uptime:Math.floor(process.uptime())}));
 app.post('/api/sessions/:id/stop',async(req,res)=>{try{await sessions.stop(req.params.id,false);res.json({ok:true});}catch(err){res.status(400).json({ok:false,error:err.message});}});
 app.use(express.static(path.join(__dirname,'public'),{index:'index.html'}));
 return new Promise((resolve,reject)=>{const server=app.listen(config.dashboard.port,config.dashboard.host,()=>{logger.info({host:config.dashboard.host,port:config.dashboard.port},'Dashboard started');resolve(server);});server.once('error',reject);});
}
module.exports={startDashboard};
