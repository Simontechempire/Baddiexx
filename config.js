'use strict';
const path=require('path');
const csv=value=>String(value||'').split(',').map(x=>x.trim()).filter(Boolean);
module.exports=Object.freeze({
 name:process.env.BOT_NAME||'Baddiexx',
 prefix:process.env.PREFIX||'.',
 ownerName:process.env.OWNER_NAME||'Owner',
 ownerNumbers:csv(process.env.OWNER_NUMBERS),
 maxSessions:Math.max(1,Number.parseInt(process.env.MAX_SESSIONS||'5',10)),
 sessionsDir:path.join(__dirname,'sessions'),
 databaseDir:path.join(__dirname,'database'),
 telegram:{token:process.env.TELEGRAM_BOT_TOKEN||'',ownerIds:csv(process.env.TELEGRAM_OWNER_IDS)},
 dashboard:{
  enabled:Boolean(process.env.DASHBOARD_PASSWORD),
  user:process.env.DASHBOARD_USER||'admin',
  password:process.env.DASHBOARD_PASSWORD||'',
  // Render requires public services to bind to 0.0.0.0.
  host:process.env.DASHBOARD_HOST||'0.0.0.0',
  // Render injects PORT at runtime; use it instead of a hard-coded port.
  port:Math.max(1,Number.parseInt(process.env.PORT||process.env.DASHBOARD_PORT||'3000',10))
 }
});
