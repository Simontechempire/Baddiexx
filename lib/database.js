'use strict';
const fs=require('fs');
const path=require('path');
class JsonDatabase{
 constructor(directory){this.directory=directory;fs.mkdirSync(directory,{recursive:true});}
 file(name){if(!/^[a-zA-Z0-9_-]+$/.test(name))throw new Error('Invalid database name');return path.join(this.directory,name+'.json');}
 read(name,fallback={}){try{return JSON.parse(fs.readFileSync(this.file(name),'utf8'));}catch(err){if(err.code==='ENOENT'||err instanceof SyntaxError)return fallback;throw err;}}
 write(name,value){const file=this.file(name),tmp=file+'.tmp';fs.writeFileSync(tmp,JSON.stringify(value,null,2));fs.renameSync(tmp,file);return value;}
 update(name,fn,fallback={}){return this.write(name,fn(this.read(name,fallback)));}
}
module.exports={JsonDatabase};
