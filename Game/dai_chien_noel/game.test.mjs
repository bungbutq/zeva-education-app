import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {
  HOUR,RARE,PRECIOUS_BOX,SNOWMAN_PARTS,SAMPLE_WORDS,makeWorld,demoWorld,maxHp,power,view,act,advance,forestReward
} from './engine.mjs';
import {createNoelServer,hashPassword} from './server.mjs';

const time=1_800_000_000_000;
const setup=()=>makeWorld([{id:'a',name:'An'},{id:'b',name:'Bình'},{id:'c',name:'Chi'},{id:'adm',name:'Quản trị viên',role:'admin'}]);
const options=(when=time,rng=()=>0)=>({now:when,rng});
const doAct=(w,id,x,when=time)=>act(w,id,x,options(when));

test('Bảng rơi đồ đủ 100% và không có Sao May Mắn',()=>{
  const counts={};
  for(let i=0;i<10000;i++){
    const r=forestReward(()=>((i+.5)/10000));
    const key=r?r.qty===2?'double':r.item:'empty';
    counts[key]=(counts[key]||0)+1;
  }
  assert.deepEqual(counts,{snow:3000,wood:2000,twig:1000,...Object.fromEntries(RARE.map(id=>[id,200])),double:100,empty:2500});
});
test('Câu sai chờ đủ 30 giây, câu tiếp theo khác, đáp án giữ ở engine',()=>{
  const w=setup();doAct(w,'a',{action:'quizStart'});
  const current=view(w,'a',SAMPLE_WORDS,time).self.quiz;
  assert.deepEqual(Object.keys(current),['status','until','result','prompt']);
  doAct(w,'a',{action:'quizAnswer',answer:'wrong'});
  assert.throws(()=>doAct(w,'a',{action:'quizStart'},time+29999));
  doAct(w,'a',{action:'quizStart'},time+30000);
  assert.notEqual(view(w,'a').self.quiz.prompt,current.prompt);
  doAct(w,'a',{action:'quizAnswer',answer:'   SNOWMAN   '},time+30000);
  assert.equal(w.players.a.stock.snow,1);
  assert.throws(()=>doAct(w,'a',{action:'quizAnswer',answer:'snowman'}));
});
test('Nhà tốn đúng vật liệu, ráp người tuyết theo 13 phần và hoàn trả khi tháo',()=>{
  const w=setup(),a=w.players.a;
  a.stock={snow:65,wood:2,twig:2,button:3,scarf:1,carrot:1,bead:2,coal:1,hat:1};
  doAct(w,'a',{action:'build',item:'house'});
  assert.equal(a.hp,100);assert.equal(a.stock.snow,15);assert.equal(a.stock.wood,undefined);
  assert.throws(()=>doAct(w,'a',{action:'addSnowPart',part:'head'}));
  doAct(w,'a',{action:'addSnowPart',part:'body'});
  assert.equal(a.stock.snow,5);assert.equal(a.hp,100);
  assert.throws(()=>doAct(w,'a',{action:'addSnowPart',part:'body'}));
  doAct(w,'a',{action:'cancelSnowman'});
  assert.equal(a.stock.snow,15);
  for(const part of SNOWMAN_PARTS)doAct(w,'a',{action:'addSnowPart',part:part.id});
  assert.equal(a.placed.snowman,1);assert.equal(a.hp,200);assert.deepEqual(a.stock,{});
});
test('Cây, sao chỉ gắn một lần, kẹo +50, nuôi nhiều thú và chim sửa theo giờ',()=>{
  const w=setup(),a=w.players.a;a.stock={tree:2,star:1,candy:2,penguin:2};
  for(const item of ['tree','tree','candy','candy','penguin','penguin'])doAct(w,'a',{action:'place',item});
  assert.equal(maxHp(a),100);assert.equal(power(a),200);
  doAct(w,'a',{action:'decorate',tree:1});
  assert.throws(()=>doAct(w,'a',{action:'decorate',tree:1}));
  a.hp=22;advance(w,time+HOUR-1);assert.equal(a.hp,22);
  advance(w,time+HOUR);assert.equal(a.hp,42);
});
test('Giá Shop Noel, hộp mở đúng một món, đủ tám phần thưởng Quý',()=>{
  const w=setup(),a=w.players.a;a.socks=175;a.stock.snow=100;
  doAct(w,'a',{action:'shopSell',item:'snow'});assert.equal(a.socks,176);
  doAct(w,'a',{action:'shopBuy',item:'coal'});assert.equal(a.socks,126);
  doAct(w,'a',{action:'shopBuy',item:'rareBox'});assert.equal(a.socks,101);
  assert.equal(doAct(w,'a',{action:'openBox',item:'rareBox'}).item,'button');
  doAct(w,'a',{action:'shopBuy',item:'preciousBox'});assert.equal(a.socks,1);
  const rewards=PRECIOUS_BOX.map((_,i)=>{
    a.stock.preciousBox=1;
    return act(w,'a',{action:'openBox',item:'preciousBox'},options(time,()=> (i+.5)/8)).item;
  });
  assert.deepEqual(rewards,PRECIOUS_BOX);
});
test('Chợ giữ hàng, chỉ chủ tin hủy, mua một lần và kho quản trị vô hạn',()=>{
  const w=setup(),a=w.players.a,b=w.players.b;a.stock.hat=2;b.socks=20;
  doAct(w,'a',{action:'list',item:'hat',qty:2,price:12});assert.equal(a.stock.hat,undefined);
  assert.throws(()=>doAct(w,'b',{action:'cancel',listing:1}));
  doAct(w,'a',{action:'cancel',listing:1});assert.equal(a.stock.hat,2);
  doAct(w,'a',{action:'list',item:'hat',qty:2,price:12});
  doAct(w,'b',{action:'buy',listing:2});assert.equal(b.socks,8);assert.equal(a.socks,12);assert.equal(b.stock.hat,2);
  assert.throws(()=>doAct(w,'b',{action:'buy',listing:2}));
  doAct(w,'adm',{action:'list',item:'preciousBox',qty:10,price:5});assert.deepEqual(w.players.adm.stock,{});
});
test('Chó chặn một con, thời gian sợ chó cộng hồi chiêu, khóa theo mục tiêu',()=>{
  const w=setup(),{a,b,c}=w.players;
  for(const p of [b,c]){p.placed.house=1;p.hp=100;}
  b.placed.pets=[{kind:'chihuahua',readyAt:0},{kind:'corgi',readyAt:0}];
  assert.equal(doAct(w,'a',{action:'attack',target:'b'}).type,'blocked');
  assert.equal(a.fearUntil,time+HOUR);assert.equal(a.cooldowns.b,time+2*HOUR);assert.equal(b.hp,100);
  assert.throws(()=>doAct(w,'a',{action:'attack',target:'c'},time+HOUR-1));
  assert.equal(doAct(w,'a',{action:'attack',target:'c'},time+HOUR).type,'attack');
  assert.throws(()=>doAct(w,'a',{action:'attack',target:'b'},time+2*HOUR-1));
  b.placed.pets=[{kind:'pitbull',readyAt:0}];
  assert.equal(doAct(w,'a',{action:'attack',target:'b'},time+2*HOUR).total,7);
});
test('Bảo hộ không tiêu lượt, sân zero lấy một món hiếm mỗi người cho một đợt',()=>{
  const w=setup(),{a,b,c}=w.players;b.placed.house=1;b.hp=100;b.stock={star:1,bead:4};
  assert.throws(()=>doAct(w,'a',{action:'bless',target:'b',active:true}));
  doAct(w,'adm',{action:'bless',target:'b',active:true});
  assert.throws(()=>doAct(w,'a',{action:'attack',target:'b'}));
  assert.equal(a.cooldowns.b,undefined);
  doAct(w,'adm',{action:'bless',target:'b',active:false});
  assert.equal(doAct(w,'a',{action:'attack',target:'b'}).loot,'bead');
  assert.equal(doAct(w,'c',{action:'attack',target:'b'}).loot,'bead');
  assert.equal(a.stock.bead,1);assert.equal(c.stock.bead,1);assert.equal(b.stock.star,1);
  assert.throws(()=>doAct(w,'a',{action:'attack',target:'b'},time+3*HOUR));
});
test('Tài khoản dùng chung qua HTTP, chợ ghi bền, phân quyền và giới hạn nguồn',async()=>{
  const dir=mkdtempSync(join(tmpdir(),'zeva-noel-test-'));
  const storage=join(dir,'world.sqlite'), password='demo-12-characters';
  const accounts=[{id:'alice',name:'Alice',role:'student'},{id:'staff',name:'Admin',role:'admin'}]
    .map(x=>({...x,passwordHash:hashPassword(password)}));
  let server,base;
  async function start(){
    server=createNoelServer({accounts,storage});
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    base='http://127.0.0.1:'+server.address().port;
  }
  async function post(path,body,cookie='',origin=base){
    return fetch(base+'/api/'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(body)});
  }
  async function login(id){
    const res=await post('login',{login:id,password});
    assert.equal(res.status,200);
    return res.headers.get('set-cookie').split(';')[0];
  }
  const stop=()=>new Promise(resolve=>server.close(resolve));
  try{
    await start();
    assert.equal((await fetch(base+'/api/state')).status,401);
    assert.match(await (await fetch(base)).text(),/name="noel-mode" content="online"/);
    const alice=await login('alice'),staff=await login('staff');
    assert.equal((await post('action',{action:'bless',target:'alice',active:true},alice)).status,400);
    assert.equal((await post('action',{action:'bless',target:'alice',active:true},staff,'https://elsewhere.invalid')).status,403);
    assert.equal((await post('action',{action:'bless',target:'alice',active:true},staff)).status,200);
    assert.equal((await post('action',{action:'list',item:'preciousBox',qty:1,price:99},staff)).status,200);
    const logged=await fetch(base+'/api/state',{headers:{Cookie:alice}}).then(r=>r.json());
    assert.equal(logged.self.blessed,true);assert.equal(logged.listings[0].item,'preciousBox');
    assert.equal((await post('action',{action:'buy',listing:1},alice)).status,400);
    assert.equal((await fetch(base+'/server.mjs')).status,404);
    await stop();await start();
    const roundtrip=await fetch(base+'/api/state',{headers:{Cookie:alice}}).then(r=>r.json());
    assert.equal(roundtrip.self.blessed,true);assert.equal(roundtrip.listings[0].price,99);
  }finally{if(server?.listening)await stop();rmSync(dir,{recursive:true,force:true});}
});
test('Dữ liệu thử mở được màn nhà và chợ',()=>{
  const model=view(demoWorld(time),'player',SAMPLE_WORDS,time);
  assert.equal(model.self.maxHp,600);assert.equal(model.players.length,3);assert.equal(model.listings.length,4);
});
