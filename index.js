'use strict';
require('dotenv').config();
const config=require('./config');
const {logger}=require('./lib/functions');
const {SessionManager}=require('./lib/session');
const {startTelegram}=require('./telegram');
const {startDashboard}=require('./dashboard');
const {createHandler}=require('./handler');

async function main(){
 const sessions=new SessionManager(config);
 const handleMessage=createHandler({config,sessions});
 sessions.on('message',async data=>{try{await handleMessage(data);}catch(err){logger.error({err},'Message handler failed');}});
 sessions.on('connection',e=>logger.info({sessionId:e.sessionId,state:e.state},'WhatsApp connection'));
 sessions.on('warning',e=>logger.warn(e,'Session warning'));
 sessions.on('error',err=>logger.error({err},'Session error'));
 await sessions.restoreSavedSessions();
 if(config.telegram.token) startTelegram({config,sessions});
 else logger.warn('Telegram disabled: TELEGRAM_BOT_TOKEN is missing.');
 if(config.dashboard.enabled) await startDashboard({config,sessions});
 logger.info('Baddiexx is running.');
}
main().catch(err=>{logger.fatal({err},'Startup failed');process.exitCode=1;});
process.on('unhandledRejection',err=>logger.error({err},'Unhandled rejection'));
process.on('uncaughtException',err=>{logger.fatal({err},'Uncaught exception');process.exit(1);});
