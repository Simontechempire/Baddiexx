'use strict';
module.exports={name:'menu',aliases:['help'],description:'Show commands',async execute({sock,jid,config}){
 const text=['╭━━━〔 '+config.name+' 〕━━━╮','│ SYSTEM','│ .menu - Show commands','│ .ping - Check response','│ OWNER','│ .status - Session status','╰━━━━━━━━━━━━━━━━━━╯'].join('\n');
 await sock.sendMessage(jid,{text});
}};
