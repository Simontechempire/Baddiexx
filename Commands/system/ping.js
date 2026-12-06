'use strict';
module.exports={name:'ping',description:'Check response',async execute({sock,jid}){
 const start=Date.now();const sent=await sock.sendMessage(jid,{text:'Pong!'});
 await sock.sendMessage(jid,{text:'Response: '+(Date.now()-start)+'ms'},{quoted:sent});
}};
