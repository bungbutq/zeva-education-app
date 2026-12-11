import {createServer} from 'node:http';
import {createHash,randomBytes,randomInt,scryptSync,timingSafeEqual} from 'node:crypto';
import {readFileSync,statSync,mkdirSync} from 'node:fs';
import {dirname,join,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {makeWorld,act,advance,view,SAMPLE_WORDS} from './engine.mjs';

const root=dirname(fileURLToPath(import.meta.url));
export function hashPassword(value,salt=randomBytes(16).toString('hex')){
  if(typeof value!=='string'||value.length<12||value.length>128)throw new Error('Mật khẩu cần từ 12 đến 128 ký tự.');
  return salt+':'+scryptSync(value,salt,64).toString('hex');
}
const DUMMY='f1f1f1f1f1f1f1f1f1f1f1f1f1f1f1f1:'+Buffer.alloc(64).toString('hex');
function checkPassword(value,stored){
  if(typeof value!=='string'||value.length<12||value.length>128)return false;
  const [salt,hash]=stored.split(':');
  return timingSafeEqual(scryptSync(value,salt,64),Buffer.from(hash,'hex'));
}
function digest(token){return createHash('sha256').update(token).digest('hex');}
const types={html:'text/html; charset=utf-8',mjs:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',png:'image/png'};
const assetPattern=/^\/assets\/(?:[a-z0-9-]+\.png|mockups\/[a-z0-9-]+\.png)$/;
const staticNames=new Set(['/','/index.html','/styles.css','/app.mjs','/engine.mjs','/art.mjs']);
const headers={
  'X-Content-Type-Options':'nosniff',
  'Referrer-Policy':'same-origin',
  'Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'"
};
const now=()=>Date.now();
export function createNoelServer({accounts,storage=':memory:',words=SAMPLE_WORDS,origin,secure=false}){
  if(!Array.isArray(accounts)||!accounts.length)throw new Error('Cần danh sách tài khoản.');
  if(!Array.isArray(words)||words.length<2||words.some(row=>!Array.isArray(row)||row.length<2||row.some(part=>typeof part!=='string'||!part.trim()||part.length>120)))throw new Error('Danh sách từ vựng không hợp lệ.');
  const roster=new Map();
  for(const a of accounts){
    if(!a||typeof a.id!=='string'||!/^[a-z0-9_-]{1,48}$/.test(a.id)||['constructor','prototype','__proto__'].includes(a.id)||typeof a.name!=='string'||!a.name.trim()||a.name.length>90||!['student','admin'].includes(a.role)||typeof a.passwordHash!=='string'||!/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(a.passwordHash)||roster.has(a.id))throw new Error('Có tài khoản cấu hình sai hoặc trùng.');
    roster.set(a.id,a);
  }
  if(storage!==':memory:')mkdirSync(dirname(resolve(storage)),{recursive:true});
  const db=new DatabaseSync(storage);
  db.exec('PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS world_state (id INTEGER PRIMARY KEY CHECK (id=1), value TEXT NOT NULL); CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, actor TEXT NOT NULL, expires INTEGER NOT NULL);');
  const read=db.prepare('SELECT value FROM world_state WHERE id=1');
  const save=db.prepare('INSERT INTO world_state (id,value) VALUES (1,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value');
  const session=db.prepare('SELECT actor FROM sessions WHERE token_hash=? AND expires>?');
  const grant=db.prepare('INSERT INTO sessions (token_hash,actor,expires) VALUES (?,?,?)');
  const revoke=db.prepare('DELETE FROM sessions WHERE token_hash=?');
  const prune=db.prepare('DELETE FROM sessions WHERE expires<=?');
  const windowMs=8*3_600_000;
  const attempts=new Map();
  function cookie(token,seconds){return 'noel_session='+token+'; Path=/; Max-Age='+seconds+'; HttpOnly; SameSite=Strict'+(secure?'; Secure':'');}
  function json(res,status,data,extra={}){
    res.writeHead(status,{...headers,'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...extra});res.end(JSON.stringify(data));
  }
  function transact(handler){
    db.exec('BEGIN IMMEDIATE');
    try{
      const payload=read.get();
      const world=payload?JSON.parse(payload.value):makeWorld([...roster.values()]);
      for(const account of roster.values()){
        if(!Object.hasOwn(world.players,account.id))world.players[account.id]=makeWorld([account]).players[account.id];
        Object.assign(world.players[account.id],{name:account.name,role:account.role});
      }
      const value=handler(world);
      save.run(JSON.stringify(world));db.exec('COMMIT');return value;
    }catch(error){db.exec('ROLLBACK');throw error;}
  }
  async function jsonBody(req){
    if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw new Error('Dữ liệu yêu cầu không hợp lệ.');
    const chunks=[];let bytes=0;
    for await(const chunk of req){
      bytes+=chunk.length;
      if(bytes>8192)throw new Error('Dữ liệu gửi lên quá dài.');
      chunks.push(chunk);
    }
    const body=JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if(!body||Array.isArray(body)||typeof body!=='object')throw new Error('Dữ liệu yêu cầu không hợp lệ.');
    return body;
  }
  const server=createServer(async(req,res)=>{
    try{
      const url=new URL(req.url,'http://localhost'), path=url.pathname, time=now();
      if(path.startsWith('/api/')){
        const token=(req.headers.cookie||'').match(/(?:^|;\s*)noel_session=([a-f0-9]{64})(?:;|$)/)?.[1];
        const tokenHash=token?digest(token):'';
        const actor=tokenHash?session.get(tokenHash,time)?.actor:null;
        const signedIn=actor&&roster.has(actor);
        if(path==='/api/state'&&req.method==='GET'){
          if(!signedIn)return json(res,401,{error:'Hãy đăng nhập Đại Chiến Noel.'});
          return json(res,200,transact(world=>{advance(world,time);return view(world,actor,words,time);}));
        }
        if(req.method!=='POST')return json(res,405,{error:'Phương thức không hợp lệ.'});
        const expected=origin||'http://'+req.headers.host;
        if(req.headers.origin!==expected||req.headers['sec-fetch-site']==='cross-site')return json(res,403,{error:'Yêu cầu khác nguồn bị từ chối.'});
        if(path==='/api/login'){
          const ip=req.socket.remoteAddress||'';
          if(attempts.size>1000)for(const [id,data] of attempts)if(data.until<=time)attempts.delete(id);
          if(attempts.size>4000&&!attempts.has(ip))return json(res,429,{error:'Vui lòng thử lại ít phút nữa.'});
          let a=attempts.get(ip);
          if(!a||time>=a.until){a={until:time+60_000,n:0};attempts.set(ip,a);}
          if(a.n>=12)return json(res,429,{error:'Quá nhiều lần thử. Vui lòng chờ một phút.'});
          a.n++;
          const {login,password}=await jsonBody(req);
          const account=typeof login==='string'?roster.get(login.trim().toLowerCase()):null;
          const ok=checkPassword(password,account?.passwordHash||DUMMY);
          if(!ok||!account)return json(res,401,{error:'Tài khoản hoặc mật khẩu không đúng.'});
          a.n--;
          const newToken=randomBytes(32).toString('hex');
          prune.run(time);if(tokenHash)revoke.run(tokenHash);grant.run(digest(newToken),account.id,time+windowMs);
          return json(res,200,{ok:true},{'Set-Cookie':cookie(newToken,windowMs/1000)});
        }
        if(!signedIn)return json(res,401,{error:'Phiên đã hết. Hãy đăng nhập lại.'});
        if(path==='/api/logout'){
          revoke.run(tokenHash);return json(res,200,{ok:true},{'Set-Cookie':cookie('',0)});
        }
        if(path==='/api/action'){
          const body=await jsonBody(req);
          const result=transact(world=>{
            const env={now:time,words,rng:()=>randomInt(1_000_000)/1_000_000};
            const event=act(world,actor,body,env);
            return {state:view(world,actor,words,time),event};
          });
          return json(res,200,result);
        }
        return json(res,404,{error:'Không tìm thấy.'});
      }
      if(!['GET','HEAD'].includes(req.method)||(!staticNames.has(path)&&!assetPattern.test(path)))return json(res,404,{error:'Không tìm thấy.'});
      const file=join(root,path==='/'?'index.html':path.slice(1));
      if(!file.startsWith(root+sep)||!statSync(file,{throwIfNoEntry:false})?.isFile())return json(res,404,{error:'Không tìm thấy tệp.'});
      const ext=file.split('.').at(-1), data=readFileSync(file);
      const contents=ext==='html'?Buffer.from(data.toString('utf8').replace('name="noel-mode" content="demo"','name="noel-mode" content="online"')):data;
      res.writeHead(200,{...headers,'Content-Type':types[ext],'Content-Length':contents.length,'Cache-Control':ext==='png'?'public, max-age=3600':'no-cache'});
      res.end(req.method==='HEAD'?undefined:contents);
    }catch(error){
      if(res.headersSent){res.end();return;}
      if(error.code?.startsWith?.('ERR_SQLITE')||error.code==='SQLITE_BUSY'){console.error('Noel storage error:',error.code);json(res,503,{error:'Dữ liệu tạm thời bận.'});return;}
      json(res,400,{error:error instanceof SyntaxError?'Dữ liệu yêu cầu không hợp lệ.':error.message||'Không thể thực hiện.'});
    }
  });
  server.on('close',()=>db.close());
  return server;
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(process.argv.includes('--hash-password')){
    const parts=[];for await(const chunk of process.stdin)parts.push(chunk);
    console.log(hashPassword(Buffer.concat(parts).toString('utf8').replace(/\r?\n$/, '')));
  }else{
    if(!process.env.NOEL_ACCOUNTS_FILE)throw new Error('Thiếu NOEL_ACCOUNTS_FILE. Xem README.md.');
    const accounts=JSON.parse(readFileSync(process.env.NOEL_ACCOUNTS_FILE,'utf8').replace(/^\uFEFF/,''));
    const words=process.env.NOEL_WORDS_FILE?JSON.parse(readFileSync(process.env.NOEL_WORDS_FILE,'utf8').replace(/^\uFEFF/,'')):SAMPLE_WORDS;
    const port=Number(process.env.PORT||8788), host=process.env.HOST||'127.0.0.1';
    const origin=process.env.NOEL_ORIGIN;
    if(host!=='127.0.0.1'&&host!=='localhost'&&!origin)throw new Error('Cần NOEL_ORIGIN khi chạy ngoài localhost.');
    createNoelServer({accounts,words,storage:process.env.NOEL_DB||'./noel-data/world.sqlite',origin,secure:origin?.startsWith('https://')})
      .listen(port,host,()=>console.log(`Đại Chiến Noel đang chạy tại http://${host}:${port}`));
  }
}
