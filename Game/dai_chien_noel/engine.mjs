export const HOUR = 3_600_000;
export const FOREST_WAIT = 30_000;
export const RARE = ['button','bead','scarf','carrot','coal','hat','gloves'];
export const PETS = {
  chihuahua: {fear:1, cooldown:1, label:'Chihuahua'},
  corgi: {fear:1, cooldown:2, label:'Corgi'},
  pitbull: {fear:6, cooldown:1, label:'Pitbull'},
  penguin: {repair:10, label:'Chim cánh cụt ZEVA'}
};
export const ITEMS = Object.fromEntries([
  ['snow','Cục tuyết','common','❄️'], ['wood','Khối gỗ','common','🪵'], ['twig','Cành cây','common','🌿'],
  ['button','Cúc áo','rare','🔴'], ['bead','Bi đen','rare','⚫'], ['scarf','Khăn choàng','rare','🧣'],
  ['carrot','Cà rốt','rare','🥕'], ['coal','Than','rare','◼️'], ['hat','Mũ','rare','🎩'], ['gloves','Bao tay','rare','🧤'],
  ['star','Sao May Mắn','precious','⭐'], ['tree','Cây thông Noel','precious','🎄'], ['candy','Cây kẹo Giáng sinh','precious','🍬'],
  ['chihuahua',PETS.chihuahua.label,'precious','🐕'], ['corgi',PETS.corgi.label,'precious','🐶'],
  ['pitbull',PETS.pitbull.label,'precious','🐕‍🦺'], ['penguin',PETS.penguin.label,'precious','🐧'],
  ['rareBox','Hộp quà Hiếm','box','🎁'], ['preciousBox','Hộp quà Quý','box','🎁']
].map(([id,name,tier,icon])=>[id,{name,tier,icon}]));
export const PRECIOUS_BOX = ['socks','star','tree','candy','chihuahua','corgi','pitbull','penguin'];
export const FOREST_RATES = {snow:30,wood:20,twig:10,rareEach:2,double:1,empty:25};
export const RECIPES = {
  house:{snow:50,wood:2},
  snowman:{snow:15,twig:2,button:3,scarf:1,carrot:1,bead:2,coal:1,hat:1},
  fence:{wood:4}
};
export const SNOWMAN_PARTS = [
  {id:'body',name:'Thân dưới',item:'snow',qty:10},
  {id:'head',name:'Đầu',item:'snow',qty:5,after:'body'},
  {id:'leftArm',name:'Tay trái',item:'twig',qty:1,after:'body'},
  {id:'rightArm',name:'Tay phải',item:'twig',qty:1,after:'body'},
  {id:'button1',name:'Cúc áo trên',item:'button',qty:1,after:'body'},
  {id:'button2',name:'Cúc áo giữa',item:'button',qty:1,after:'body'},
  {id:'button3',name:'Cúc áo dưới',item:'button',qty:1,after:'body'},
  {id:'scarf',name:'Khăn choàng',item:'scarf',qty:1,after:'head'},
  {id:'nose',name:'Mũi cà rốt',item:'carrot',qty:1,after:'head'},
  {id:'leftEye',name:'Mắt trái',item:'bead',qty:1,after:'head'},
  {id:'rightEye',name:'Mắt phải',item:'bead',qty:1,after:'head'},
  {id:'mouth',name:'Miệng',item:'coal',qty:1,after:'head'},
  {id:'hat',name:'Mũ',item:'hat',qty:1,after:'head'}
];
export const POINTS = {house:100,snowman:40,fence:50,tree:25,star:30,candy:15,pet:20};
export const DURABILITY = {house:100,snowman:100,tree:50,fence:200};
export const SHOP = {snowSell:100,rareSell:1,rareBuy:50,rareBox:25,preciousBox:100};
export const SAMPLE_WORDS = [
  ['cà rốt','carrot'],['người tuyết','snowman'],['bông tuyết','snowflake'],['quà tặng','gift','present'],
  ['ngôi sao','star'],['khăn choàng','scarf'],['mùa đông','winter'],['khối gỗ','wooden block'],
  ['cành cây','branch','twig'],['cây thông','pine tree'],['đèn lồng','lantern'],['hoa tuyết','snowflake'],
  ['chuông','bell'],['chim cánh cụt','penguin'],['tất Giáng sinh','Christmas stocking','stocking'],
  ['lò sưởi','fireplace'],['hàng rào','fence'],['cánh cửa','door'],['khu rừng','forest'],
  ['cục tuyết','snowball'],['cây kẹo gậy','candy cane'],['cúc áo','button'],['tuyết','snow'],['đôi găng tay','gloves']
];
export const TIER = {common:'Thường',rare:'Hiếm',precious:'Quý',box:'Hộp quà'};
export const own = (obj,key) => typeof key==='string' && Object.hasOwn(obj,key);
const has = (p,item,n=1) => (p.stock[item]||0)>=n;
const change = (p,item,n) => {p.stock[item]=(p.stock[item]||0)+n; if(!p.stock[item])delete p.stock[item];};
const requireRule = (ok,msg) => {if(!ok)throw new Error(msg);};
const norm = (s) => String(s??'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase();
const pick = (values,rng) => values[Math.min(values.length-1,Math.max(0,Math.floor(rng()*values.length)))];
const validQuantity = (value,max=1_000_000) => Number.isSafeInteger(value)&&value>=1&&value<=max;
export function forestReward(rng=Math.random) {
  const roll=rng()*100;
  if(roll<30)return {item:'snow',qty:1};
  if(roll<50)return {item:'wood',qty:1};
  if(roll<60)return {item:'twig',qty:1};
  if(roll<74)return {item:RARE[Math.floor((roll-60)/2)],qty:1};
  if(roll<75)return {item:pick(RARE,rng),qty:2};
  return null;
}
export function makeWorld(people) {
  return {version:1, nextListing:1, listings:[], players:Object.fromEntries(people.map(x=>[x.id,{
    id:x.id, name:x.name, role:x.role==='admin'?'admin':'student', stock:{}, socks:0, points:0,
    placed:{house:0,snowman:0,fence:0,candy:0,trees:[],pets:[]}, hp:0, lastRepair:null, blessed:false,
    fearUntil:0, cooldowns:{}, lootedBy:[], snowmanParts:[], quiz:{status:'idle',index:-1,until:0,result:null}
  }]))};
}
export function maxHp(p) {
  return p.placed.house*100+p.placed.snowman*100+p.placed.trees.length*50+p.placed.fence*200;
}
export function power(p) {return 100+50*p.placed.candy;}
function repair(p,now) {
  const penguins=p.placed.pets.filter(x=>x.kind==='penguin').length;
  if(!penguins || p.lastRepair===null)return;
  const passed=Math.floor((now-p.lastRepair)/HOUR);
  if(passed<1)return;
  p.lastRepair+=passed*HOUR;
  const wasBroken=p.hp===0;
  p.hp=Math.min(maxHp(p),p.hp+passed*PETS.penguin.repair*penguins);
  if(wasBroken&&p.hp>0)p.lootedBy=[];
}
function publicYard(p) {
  const {house,snowman,fence,candy,trees,pets}=p.placed;
  return {id:p.id,name:p.name,hp:p.hp,maxHp:maxHp(p),points:p.points,blessed:p.blessed,
    placed:{house,snowman,fence,candy,trees:trees.map(x=>({star:x.star})),pets:pets.map(x=>({kind:x.kind}))}};
}
export function view(world,id,words=SAMPLE_WORDS,now=Date.now()) {
  requireRule(own(world.players,id),'Tài khoản không tồn tại.');
  const p=world.players[id];
  const quiz=p.quiz;
  const self={...publicYard(p),role:p.role,stock:{...p.stock},socks:p.socks,power:power(p),fearUntil:p.fearUntil,
    placed:structuredClone(p.placed),snowmanParts:[...(p.snowmanParts||[])],quiz:{status:quiz.status,until:quiz.until,result:quiz.result,
      prompt:quiz.status==='question'?(words[quiz.index]?.[0]||null):null}};
  return {self,now,players:Object.values(world.players).filter(x=>x.id!==id&&x.role!=='admin').map(x=>({
    ...publicYard(x), cooldownUntil:p.cooldowns[x.id]||0, alreadyLooted:x.lootedBy.includes(id)
  })),listings:world.listings.map(x=>({...x,seller:world.players[x.sellerId].name}))};
}
export function advance(world,now){for(const p of Object.values(world.players))repair(p,now);}
function grant(p,reward) {
  if(!reward)return;
  if(reward.item==='socks')p.socks+=reward.qty;
  else change(p,reward.item,reward.qty);
}
function addBuilding(p,type) {
  const old=p.hp;
  p.placed[type]++;
  p.hp+=DURABILITY[type];
  p.points+=POINTS[type];
  if(old===0)p.lootedBy=[];
}
export function act(world,id,command,{now=Date.now(),rng=Math.random,words=SAMPLE_WORDS}={}) {
  requireRule(own(world.players,id)&&command&&typeof command==='object','Lệnh không hợp lệ.');
  const p=world.players[id];
  advance(world,now);
  const {action,item,target}=command;
  let event=null;
  switch(action){
    case 'quizStart': {
      requireRule(p.quiz.status!=='question','Hãy trả lời câu hỏi hiện tại.');
      requireRule(now>=p.quiz.until,'Lượt mới chưa sẵn sàng.');
      requireRule(words.length>=2,'Chưa có đủ câu từ vựng.');
      const options=words.map((_,i)=>i).filter(i=>i!==p.quiz.index);
      p.quiz={status:'question',index:pick(options,rng),until:0,result:null};break;
    }
    case 'quizAnswer': {
      requireRule(p.quiz.status==='question'&&typeof command.answer==='string'&&command.answer.length<=120&&norm(command.answer),'Hãy nhập từ tiếng Anh.');
      const right=words[p.quiz.index].slice(1).some(answer=>norm(answer)===norm(command.answer));
      const reward=right?forestReward(rng):null;
      if(right)grant(p,reward);
      Object.assign(p.quiz,{status:right?'result':'wait',until:right?0:now+FOREST_WAIT,result:reward});break;
    }
    case 'build': {
      requireRule(own(RECIPES,item),'Công trình không hợp lệ.');
      requireRule(item!=='snowman','Hãy lắp từng bộ phận trong màn Người tuyết.');
      requireRule(!p.placed[item],'Sân đã có công trình này.');
      const needs=Object.entries(RECIPES[item]);
      requireRule(needs.every(([key,n])=>has(p,key,n)),'Chưa đủ nguyên liệu.');
      for(const [key,n] of needs)change(p,key,-n);
      addBuilding(p,item);break;
    }
    case 'addSnowPart': {
      const part=SNOWMAN_PARTS.find(x=>x.id===command.part);
      const mounted=p.snowmanParts??=[];
      requireRule(part&&!mounted.includes(part.id),'Bộ phận đã lắp hoặc không hợp lệ.');
      requireRule(!part.after||mounted.includes(part.after),'Lắp phần thân hoặc đầu trước.');
      requireRule(has(p,part.item,part.qty),'Chưa đủ nguyên liệu cho bộ phận này.');
      change(p,part.item,-part.qty);
      mounted.push(part.id);
      if(mounted.length===SNOWMAN_PARTS.length){
        p.snowmanParts=[];addBuilding(p,'snowman');event={type:'snowman'};
      }
      break;
    }
    case 'cancelSnowman': {
      for(const part of SNOWMAN_PARTS)if(p.snowmanParts?.includes(part.id))change(p,part.item,part.qty);
      p.snowmanParts=[];break;
    }
    case 'place': {
      requireRule((item==='tree'||item==='candy'||own(PETS,item))&&has(p,item),'Vật phẩm này chưa có trong kho.');
      change(p,item,-1);
      if(item==='tree'){
        if(!p.hp)p.lootedBy=[];
        p.placed.trees.push({star:false});p.hp+=DURABILITY.tree;p.points+=POINTS.tree;
      } else if(item==='candy'){p.placed.candy++;p.points+=POINTS.candy;}
      else {
        if(item==='penguin'&&!p.placed.pets.some(x=>x.kind==='penguin'))p.lastRepair=now;
        p.placed.pets.push({kind:item,readyAt:0});p.points+=POINTS.pet;
      }
      break;
    }
    case 'decorate': {
      const t=Number.isSafeInteger(command.tree)?p.placed.trees[command.tree]:null;
      requireRule(t&&!t.star&&has(p,'star'),'Cần một cây chưa gắn sao và một Sao May Mắn.');
      t.star=true;change(p,'star',-1);p.points+=POINTS.star;break;
    }
    case 'shopBuy': {
      const price=RARE.includes(item)?SHOP.rareBuy:(item==='rareBox'||item==='preciousBox')?SHOP[item]:0;
      requireRule(price&&p.socks>=price,price?'Bạn chưa đủ tất.':'Vật phẩm này không có trong Shop Noel.');
      p.socks-=price;change(p,item,1);break;
    }
    case 'shopSell': {
      const qty=item==='snow'?SHOP.snowSell:RARE.includes(item)?1:0;
      requireRule(qty&&has(p,item,qty),qty?'Bạn chưa đủ vật phẩm để bán.':'Shop Noel không thu mua món này.');
      change(p,item,-qty);p.socks++;break;
    }
    case 'openBox': {
      requireRule((item==='rareBox'||item==='preciousBox')&&has(p,item),'Bạn chưa có hộp quà này.');
      change(p,item,-1);
      const reward=pick(item==='rareBox'?RARE:PRECIOUS_BOX,rng);
      event={type:'box',box:item,item:reward,qty:reward==='socks'?50:1};
      grant(p,event);break;
    }
    case 'list': {
      const {qty,price}=command;
      requireRule(own(ITEMS,item)&&validQuantity(qty,1000)&&validQuantity(price),'Hãy chọn vật phẩm, số lượng và giá hợp lệ.');
      requireRule(p.role==='admin'||has(p,item,qty),'Số lượng trong kho không đủ.');
      if(p.role!=='admin')change(p,item,-qty);
      world.listings.push({id:world.nextListing++,sellerId:id,item,qty,price});break;
    }
    case 'cancel':
    case 'buy': {
      const index=world.listings.findIndex(x=>x.id===command.listing);
      requireRule(index!==-1,'Tin rao không còn hiệu lực.');
      const listing=world.listings[index], seller=world.players[listing.sellerId];
      if(action==='cancel'){
        requireRule(listing.sellerId===id,'Bạn chỉ có thể hủy tin của mình.');
        if(seller.role!=='admin')change(seller,listing.item,listing.qty);
      }else{
        requireRule(listing.sellerId!==id,'Bạn đang là người bán tin này.');
        requireRule(p.socks>=listing.price,'Bạn chưa đủ tất.');
        p.socks-=listing.price;seller.socks+=listing.price;change(p,listing.item,listing.qty);
      }
      world.listings.splice(index,1);break;
    }
    case 'attack': {
      requireRule(p.role!=='admin'&&target!==id&&own(world.players,target),'Mục tiêu không hợp lệ.');
      const defender=world.players[target];
      requireRule(defender.role!=='admin'&&maxHp(defender)>0,'Mục tiêu chưa có công trình.');
      requireRule(!defender.blessed,'Người chơi này đang được Thần Bụng Bự bảo hộ.');
      requireRule(now>=p.fearUntil,'Bạn đang trong thời gian sợ chó.');
      requireRule(now>=(p.cooldowns[target]||0),'Mục tiêu này đang hồi chiêu.');
      requireRule(defender.hp>0||!defender.lootedBy.includes(id),'Bạn đã cướp lượt phá này.');
      const ready=defender.hp>0&&defender.placed.pets.filter(x=>PETS[x.kind]?.fear&&x.readyAt<=now).sort((a,b)=>PETS[b.kind].fear-PETS[a.kind].fear)[0];
      if(ready){
        const guard=PETS[ready.kind];
        ready.readyAt=now+guard.cooldown*HOUR;
        p.fearUntil=now+guard.fear*HOUR;
        p.cooldowns[target]=p.fearUntil+HOUR;
        event={type:'blocked',pet:ready.kind,name:defender.name,fear:guard.fear,total:guard.fear+1};break;
      }
      p.cooldowns[target]=now+HOUR;
      const damage=Math.min(defender.hp,power(p));
      defender.hp-=damage;
      let loot=null;
      if(defender.hp===0){
        defender.lootedBy.push(id);
        const available=RARE.filter(key=>has(defender,key));
        if(available.length){loot=pick(available,rng);change(defender,loot,-1);change(p,loot,1);}
      }
      event={type:'attack',name:defender.name,damage,hp:defender.hp,maxHp:maxHp(defender),loot};break;
    }
    case 'bless': {
      requireRule(p.role==='admin'&&own(world.players,target)&&world.players[target].role!=='admin'&&typeof command.active==='boolean','Thao tác quản trị không hợp lệ.');
      world.players[target].blessed=command.active;break;
    }
    default: throw new Error('Lệnh không được hỗ trợ.');
  }
  return event;
}
export function demoWorld(now=Date.now()) {
  const w=makeWorld([{id:'player',name:'Bạn'}, {id:'an',name:'An'}, {id:'binh',name:'Bình'},
    {id:'chi',name:'Chi'}, {id:'admin',name:'Quản trị viên',role:'admin'}]);
  const P=w.players;
  Object.assign(P.player,{stock:{snow:124,wood:18,twig:30,button:8,bead:42,carrot:16,scarf:5,coal:7,hat:4,gloves:6,tree:1,star:1,candy:1,corgi:1,penguin:1,rareBox:2,preciousBox:3},socks:175,points:1240,hp:600,lastRepair:now});
  P.player.placed={house:1,snowman:2,fence:1,candy:0,trees:[{star:false},{star:true}],pets:[{kind:'corgi',readyAt:0},{kind:'penguin',readyAt:0}]};
  for(const id of ['an','binh','chi']){
    P[id].placed.house=1;P[id].placed.fence=1;P[id].placed.trees=[{star:false}];
    P[id].placed.snowman=1;P[id].hp=maxHp(P[id]);P[id].stock={scarf:1,hat:3,bead:4};P[id].socks=80;
  }
  P.an.placed.pets=[{kind:'chihuahua',readyAt:0}];
  P.chi.blessed=true;
  act(w,'an',{action:'list',item:'scarf',qty:1,price:12},{now});
  act(w,'binh',{action:'list',item:'hat',qty:1,price:18},{now});
  act(w,'admin',{action:'list',item:'preciousBox',qty:1,price:100},{now});
  act(w,'admin',{action:'list',item:'tree',qty:1,price:62},{now});
  return w;
}
