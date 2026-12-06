'use strict';
module.exports={name:'status',ownerOnly:true,description:'Show session status',async execute({sock,jid,sessionId,sessions}){
 const session=sessions.get(sessionId);
 await sock.sendMessage(jid,{text:'Baddiexx session: '+sessionId+'\nState: '+(session?.state||'unknown')});
}};
