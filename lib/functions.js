'use strict';
const pino=require('pino');
const logger=pino({level:process.env.LOG_LEVEL||'info'});
function normalizePhone(value){return String(value||'').replace(/\D/g,'');}
function safeId(value){const id=String(value||'').trim();if(!/^[a-zA-Z0-9_-]{1,32}$/.test(id))throw new Error('Session ID must contain 1-32 letters, numbers, _ or -');return id;}
function isOwnerJid(jid,owners){const number=String(jid||'').split('@')[0].split(':')[0];return owners.includes(number);}
module.exports={logger,normalizePhone,safeId,isOwnerJid};
