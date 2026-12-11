import {act,advance,view,demoWorld,ITEMS,RARE,PETS,TIER,RECIPES,SHOP,SNOWMAN_PARTS,HOUR,FOREST_RATES}
  from './engine.mjs';
import {icon,forestArt,gallery,sprite,yard,snowmanSvg} from './art.mjs';

const online=document.querySelector('meta[name=noel-mode]').content==='online';
const screen=document.querySelector('#screen'), nav=document.querySelector('#tabs'), dialog=document.querySelector('#dialog');
const account=document.querySelector('#account'), mode=document.querySelector('#mode'), notice=document.querySelector('#notice');
const demoKey='zeva.noel.v1';
let demo=demoWorld(), actor='player', model=null, page='home', build='snowman', filter='all', marketFilter='all', selected='snow', target='', search='', marketSearch='', lastPart='', syncing=false, busy=false, tabsClock=0, noticeTimer;
const tabs=[
  ['home','M2 10l10-8 10 8M5 9v12h5v-6h4v6h5V9','Sân nhà'],
  ['forest','M12 2l-5 6h2l-5 6h4l-5 5h18l-5-5h4l-5-6h2zM12 19v3','Rừng Santa'],
  ['inventory','M7 7V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2M5 7h14l2 4v9H3v-9zM3 13h18M10 12v3h4v-3','Kho đồ'],
  ['shop','M3 9l2-6h14l2 6M3 9v3a3 3 0 0 0 4.5 1.8 3 3 0 0 0 4.5 0 3 3 0 0 0 4.5 0A3 3 0 0 0 21 12V9zM4 15v6h16v-6M10 21v-5h4v5','Shop Noel'],
  ['market','M12 3v18M6 21h12M4 7h16M4 7l-3 8h6zM20 7l-3 8h6zM10 5l2-2 2 2','Chợ Noel'],
  ['raid','M12 2l2.5 7 7.5 3-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-3z','Tấn công']
];
const esc=(value)=>String(value??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fmt=(value)=>Number(value||0).toLocaleString('vi-VN');
const get=(key)=>model?.self.stock[key]||0;
const chip=(text,style='')=>`<span class="chip ${style}">${esc(text)}</span>`;
const btn=(label,action,key='',classes='',disabled=false)=>`<button type="button" class="btn ${classes}" data-action="${action}" data-key="${esc(key)}"${disabled?' disabled':''}>${esc(label)}</button>`;
const group=(title,content,right='')=>`<section class="panel"><header class="panel-title"><h2>${esc(title)}</h2>${right}</header><div class="panel-content">${content}</div></section>`;
const itemName=(key)=>key==='socks'?'Tất':ITEMS[key]?.name||key;
const labelTier=(id)=>ITEMS[id]?.tier==='box'?(id==='rareBox'?'Hiếm':'Quý'):TIER[ITEMS[id]?.tier];
const tierStyle=(id)=>ITEMS[id]?.tier==='box'?(id==='rareBox'?'rare':'precious'):ITEMS[id]?.tier;
const buttons=(items,current,action)=>items.map(([key,label])=>btn(label,action,key,key===current?'primary small':'small')).join('');
const filters=[['all','Tất cả'],['common','Thường'],['rare','Hiếm'],['precious','Quý'],['box','Hộp quà']];
const available=(p,stamp=model.now)=>!p.blessed&&p.maxHp>0&&!p.alreadyLooted&&p.cooldownUntil<=stamp&&model.self.fearUntil<=stamp;
const left=(until)=>Math.max(0,until-(Date.now()+tabsClock));
const clock=(ms)=>{const s=Math.ceil(ms/1000);return s<60?`00:${String(s).padStart(2,'0')}`:`${Math.floor(s/3600)?Math.floor(s/3600)+' giờ ':''}${Math.ceil((s%3600)/60)} phút`;};
function flash(text){
  const target=dialog.open?dialog.querySelector('.dialog-notice')||notice:notice;
  target.textContent=text;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{target.textContent='';},3800);
}
function choose(next){
  if(next==='admin'&&model?.self.role!=='admin')return;
  page=next;draw();screen.focus({preventScroll:true});
}
function show(title,html){
  if(dialog.open)dialog.close();
  dialog.innerHTML=`<header class="panel-title"><h2 id="dialog-title">${esc(title)}</h2><button type="button" class="close" aria-label="Đóng" data-action="close">×</button></header><div class="panel-content">${html}<p class="dialog-notice" role="status"></p></div>`;
  dialog.showModal();
  dialog.querySelector('input,select,button.btn')?.focus();
}
async function api(path,body){
  const opts={credentials:'same-origin',cache:'no-store'};
  if(body){opts.method='POST';opts.headers={'Content-Type':'application/json'};opts.body=JSON.stringify(body);}
  const response=await fetch('./api/'+path,opts);
  const result=await response.json();
  if(!response.ok){const error=new Error(result.error||'Không thể tải game.');error.status=response.status;throw error;}
  return result;
}
function readDemo(){
  try{const stored=localStorage.getItem(demoKey);if(stored){const parsed=JSON.parse(stored);if(parsed.version===1&&parsed.players.player)demo=parsed;}}catch{}
}
function saveDemo(){try{localStorage.setItem(demoKey,JSON.stringify(demo));}catch{}}
async function refresh(redraw=true){
  if(online)model=await api('state');
  else{readDemo();advance(demo,Date.now());model=view(demo,actor);saveDemo();}
  tabsClock=model.now-Date.now();
  if(redraw)draw();else updateTime();
}
async function run(command,success=''){
  if(busy)return false;
  busy=true;
  try{
    if(online){const r=await api('action',command);model=r.state;tabsClock=model.now-Date.now();draw();if(r.event)eventModal(r.event);}
    else{
      readDemo();const e=act(demo,actor,command);saveDemo();model=view(demo,actor);tabsClock=0;draw();if(e)eventModal(e);
    }
    if(success)flash(success);
    return true;
  }catch(e){
    if(e.status===401){model=null;dialog.close();draw();}
    flash(e.message||'Chưa thực hiện được.');
    return false;
  }finally{busy=false;}
}
function tile(id,mini=false){
  return `<button type="button" class="item-tile ${!mini&&id===selected?'active':''}" data-action="item" data-key="${id}"><span class="qty">×${fmt(get(id))}</span>${icon(id)}${mini?'':`<span>${esc(itemName(id))}</span>${chip(labelTier(id),tierStyle(id))}`}</button>`;
}
function home(p){
  const quick=['snow','wood','twig','button','bead','carrot','scarf','gloves','preciousBox'];
  const stats=`<div class="row">${chip('⬡ Độ bền '+fmt(p.hp)+'/'+fmt(p.maxHp),'good')}${chip('✦ Tấn công '+fmt(p.power))}</div>`;
  return `<div class="layout">${group('Sân nhà của tôi',yard(p)+`<div class="yard-actions">${btn('Xây dựng','buildTab','house','outline')}${btn('Trang trí','buildTab','tree','outline')}${btn('Vật nuôi','go','pets','outline')}</div>`,stats)}
    ${group('Kho vật phẩm',`<div class="stack"><div class="inventory-grid three">${quick.map(id=>tile(id,true)).join('')}</div><p class="status">${p.blessed?'♜ Đang được Thần Bụng Bự bảo hộ':p.maxHp&&p.hp===0?'Sân nhà đã hết độ bền':'⬡ Sân nhà của bạn'}</p>${btn('Xem kho đồ','go','inventory','outline')}</div>`)}</div>`;
}
function forest(p){
  const q=p.quiz;
  let content;
  if(q.status==='question')content=`<p class="copy">Gõ từ tiếng Anh tương ứng</p><div class="question">${esc(q.prompt)}</div><form class="stack" data-form="quiz"><label class="form-label"><span>Nhập từ tiếng Anh</span><input class="control" name="answer" autocomplete="off" required maxlength="120" spellcheck="false"></label><button class="btn primary">Trả lời</button></form><p class="muted">Trả lời sai phải chờ 30 giây.</p>`;
  else if(q.status==='wait')content=`<p class="status warn">Chưa đúng</p><p class="countdown" data-time="forest">${clock(left(q.until))}</p><p class="muted">Lượt sau sẽ có câu hỏi khác.</p>${btn('Lượt mới','quizStart','','primary full',left(q.until)>0)}`;
  else if(q.status==='result')content=`<p class="status">Trả lời đúng</p>${q.result?icon(q.result.item,'large'):''}<h3>${q.result?esc(itemName(q.result.item))+' ×'+q.result.qty:'Không tìm thấy gì'}</h3>${q.result?chip(labelTier(q.result.item),tierStyle(q.result.item)):''}${btn('Lượt mới','quizStart','','primary full')}`;
  else content=`<h3>Tìm tài nguyên trong Rừng Santa</h3><p class="copy">Trả lời một từ vựng để bắt đầu lượt tìm đồ.</p>${btn('Vào rừng','quizStart','','primary full')}`;
  return `<div class="layout forest">${group('Rừng Santa',forestArt())}${group('Câu hỏi từ vựng',`<div class="forest-card">${content}</div>`)}</div>`;
}
function inventory(){
  const keys=Object.keys(ITEMS).filter(id=>get(id)>0&&(filter==='all'||ITEMS[id].tier===filter)), id=keys.includes(selected)?selected:keys[0];
  const detail=id?`<div class="stack center">${icon(id,'large')}<h3>${esc(itemName(id))}</h3><div>${chip(labelTier(id),tierStyle(id))}</div><p class="status">Trong kho: ${fmt(get(id))}</p>${['rareBox','preciousBox'].includes(id)?btn('Mở hộp quà','openBox',id,'primary'):''}${btn('Rao bán','listItem',id,'outline')}${['tree','candy','star',...Object.keys(PETS)].includes(id)?btn('Về sân để sử dụng','buildTab',id in PETS?'pet':'tree') : ''}</div>`:'<p class="empty">Chọn một vật phẩm để xem.</p>';
  return `<div class="layout">${group('Kho vật phẩm',`<div class="stack"><div class="row">${buttons(filters,filter,'filter')}</div><div class="inventory-grid">${keys.map(id=>tile(id)).join('')}</div>${keys.length?'':'<p class="empty">Bạn chưa có vật phẩm trong nhóm này.</p>'}</div>`)}${group('Chi tiết vật phẩm',detail)}</div>`;
}
function construction(p){
  const choices=[['house','Nhà tuyết'],['snowman','Người tuyết'],['tree','Cây thông và đồ trang trí'],['fence','Hàng rào'],['pet','Vật nuôi']];
  let detail;
  if(build==='snowman'){
    const done=p.snowmanParts;
    const parts=SNOWMAN_PARTS.map(part=>{
      const mounted=done.includes(part.id), available=(!part.after||done.includes(part.after))&&get(part.item)>=part.qty;
      return `<button class="btn part ${mounted?'done':''}" type="button" data-action="addSnowPart" data-key="${part.id}"${mounted||!available?' disabled':''}><strong>${mounted?'✓ ':''}${part.name}</strong><small>${part.qty} ${esc(itemName(part.item))} · Kho ${fmt(get(part.item))}</small></button>`;
    }).join('');
    detail=`<div class="layout equal"><div class="snow-stage">${snowmanSvg(done,lastPart)}</div><div class="stack tight"><div class="row spread"><h3>Lắp từng bộ phận</h3>${chip(done.length+'/'+SNOWMAN_PARTS.length,done.length?'good':'')}</div><div class="parts-list">${parts}</div><div class="row spread"><p class="muted">Hoàn thành nhận thêm 100 độ bền.</p>${done.length?btn('Tháo và trả đồ','cancelSnowman','','small outline'):''}</div></div></div>`;
  } else if(build==='house'||build==='fence') {
    const rows=Object.entries(RECIPES[build]).map(([id,n])=>`<div class="list-row">${icon(id,'mini')}<div class="meta"><strong>${esc(itemName(id))}</strong></div>${chip(fmt(get(id))+' / '+n,get(id)>=n?'good':'')}</div>`).join('');
    const ok=Object.entries(RECIPES[build]).every(([id,n])=>get(id)>=n)&&!p.placed[build];
    detail=`<div class="layout equal">${yard(p,true)}<div class="stack tight"><h3>Nguyên liệu</h3>${rows}${btn(p.placed[build]?'Đã hoàn thành':'Xây dựng','build',build,'primary',!ok)}</div></div>`;
  } else if(build==='tree'){
    detail=`<div class="layout equal">${yard(p,true)}<div class="stack tight"><div class="list-row">${icon('tree','mini')}<div class="meta"><strong>Cây thông Noel</strong><small>+50 độ bền · Kho ${get('tree')}</small></div>${btn('Đặt cây','place','tree','small',!get('tree'))}</div><div class="list-row">${icon('candy','mini')}<div class="meta"><strong>Cây kẹo Giáng sinh</strong><small>+50 tấn công khi đặt · Kho ${get('candy')}</small></div>${btn('Đặt kẹo','place','candy','small',!get('candy'))}</div><h3>Sao May Mắn</h3>${p.placed.trees.length?p.placed.trees.map((t,i)=>`<div class="list-row"><span>Cây thông ${i+1}</span>${t.star?chip('Đã treo sao','gold'):btn('Gắn sao','decorate',i,'small',!get('star'))}</div>`).join(''):'<p class="muted">Đặt cây thông để gắn sao.</p>'}</div></div>`;
  } else detail=pets(p,false);
  return group('Xây dựng và trang trí',`<div class="stack"><div class="row">${buttons(choices,build,'buildTab')}</div>${detail}</div>`);
}
function pets(p,wrapper=true){
  const content=`<div class="pets-grid">${Object.entries(PETS).map(([id,d],i)=>{
    const units=p.placed.pets.filter(k=>k.kind===id);
    return `<article class="pet-card"><h3>${d.label}</h3>${sprite(id,0,0,100,{pet:true,period:4+i*.65,delay:-i})}<p>${d.repair?'Sửa 10 độ bền mỗi giờ':'Chặn 1 lượt · Sợ chó '+d.fear+' giờ'}</p>${d.cooldown?`<p>Hồi chiêu ${d.cooldown} giờ</p>`:''}${chip('Đang nuôi '+units.length+' · Kho '+get(id),'good')}${btn('Nuôi thêm','place',id,'small outline',!get(id))}</article>`;
  }).join('')}</div>`;
  return wrapper?group('Vật nuôi',content):content;
}
function shop(p){
  const products=[['rareBox','Hộp quà Hiếm',SHOP.rareBox],['preciousBox','Hộp quà Quý',SHOP.preciousBox],['bead','Vật phẩm Hiếm',SHOP.rareBuy]];
  const row=(id,n,action)=>`<div class="list-row">${icon(id,'mini')}<div class="meta"><strong>${esc(n)}</strong><small>Nhận 1 tất</small></div>${action}</div>`;
  return `<div class="stack">${group('Shop Noel',`<div class="product-grid">${products.map(([id,title,price],i)=>`<article class="product">${icon(id,'large')}<h3>${title}</h3>${chip(price+' tất','gold')}${btn(i===2?'Chọn vật phẩm':'Mua',i===2?'chooseBuy':'shopBuy',id,'primary full',p.socks<price)}${i<2?btn('Xem tỉ lệ','boxRates',id,'small'):''}</article>`).join('')}</div>`)}${group('Bán cho shop',`<div class="stack tight">${row('snow','100 cục tuyết',btn('Bán','shopSell','snow','small',get('snow')<100))}${row('button','1 vật phẩm Hiếm',btn('Chọn để bán','chooseSell','','small',!RARE.some(id=>get(id))))}</div>`)}</div>`;
}
function market(p){
  const own=model.listings.filter(x=>x.sellerId===p.id);
  const marketRows=model.listings.filter(x=>x.sellerId!==p.id&&(marketFilter==='all'||ITEMS[x.item].tier===marketFilter)&&
    (itemName(x.item)+' '+x.seller).toLowerCase().includes(marketSearch.toLowerCase()));
  const line=(x,own)=>`<article class="list-row">${icon(x.item,'mini')}<div class="meta"><strong>${esc(itemName(x.item))} ×${x.qty}</strong><small>${esc(x.seller)}</small></div>${chip(fmt(x.price)+' tất','gold')}${btn(own?'Hủy tin':'Mua',own?'cancelListing':'buyListing',x.id,'small outline',!own&&p.socks<x.price)}</article>`;
  const opts=`<div class="row spread"><div class="row">${buttons(filters,marketFilter,'marketFilter')}</div>${btn('Rao bán','listItem','','primary small')}</div><form class="row" data-form="marketSearch"><input aria-label="Tìm vật phẩm" class="control" name="search" value="${esc(marketSearch)}" placeholder="Tìm vật phẩm hoặc người bán"></form>`;
  return `<div class="layout market">${group('Chợ Noel',`<div class="stack">${opts}${marketRows.map(x=>line(x,false)).join('')||'<p class="empty">Chưa có món phù hợp.</p>'}</div>`)}${group('Tin rao của tôi',`<div class="stack tight">${own.map(x=>line(x,true)).join('')||'<p class="empty">Bạn chưa có tin đang rao.</p>'}</div>`)}</div>`;
}
function statusOf(x,p){
  if(x.blessed)return chip('Phước lành Thần Bụng Bự','good');
  if(!x.maxHp)return chip('Chưa xây công trình','common');
  if(x.cooldownUntil>model.now)return chip('Hồi chiêu '+clock(left(x.cooldownUntil)));
  if(p.fearUntil>model.now)return chip('Đang sợ chó');
  if(x.alreadyLooted&&!x.hp)return chip('Đã cướp lượt này');
  return chip(x.hp?'Có thể tấn công':'Sân đã hết độ bền','good');
}
function raid(p){
  const others=model.players.filter(x=>x.name.toLowerCase().includes(search.toLowerCase()));
  const x=others.find(x=>x.id===target)||others[0];
  const rows=others.map((t,i)=>`<article class="list-row ${x&&x.id===t.id?'selected':''}">${icon(['corgi','penguin','chihuahua'][i%3],'mini')}<div class="meta"><strong>${esc(t.name)}</strong><small>${statusOf(t,p)}</small></div>${btn('Xem sân','target',t.id,'small outline')}</article>`).join('');
  const detail=x?`<div class="stack tight">${yard(x,true)}<div class="row">${chip('Độ bền '+fmt(x.hp)+'/'+fmt(x.maxHp),'good')}${chip('Sức tấn công '+p.power)}${chip('Hồi chiêu theo mục tiêu 1 giờ')}</div>${statusOf(x,p)}${btn(x.hp?'Tấn công':'Cướp 1 vật phẩm Hiếm','attack',x.id,'primary full',!available(x,model.now)||p.role==='admin')}</div>`:'<p class="empty">Chưa có mục tiêu để xem.</p>';
  return `<div class="layout equal">${group('Chọn người chơi',`<div class="stack"><form data-form="raidSearch"><input class="control" name="search" value="${esc(search)}" placeholder="Tìm người chơi" aria-label="Tìm người chơi"></form>${rows}</div>`)}${group(x?'Sân nhà của '+x.name:'Xem sân nhà',detail)}</div>`;
}
function admin(){
  const roster=model.players.map(x=>`<div class="list-row"><div class="meta"><strong>${esc(x.name)}</strong>${x.blessed?'<small>Đang được bảo hộ</small>':''}</div>${btn(x.blessed?'Gỡ phước':'Ban phước','bless',x.id,'small '+(x.blessed?'outline':'primary'))}</div>`).join('');
  return `<div class="layout equal">${group('Rao bán lên Chợ Noel',`<div class="stack"><p class="status">Kho quản trị vô hạn</p><p class="copy">Tin rao xuất hiện chung với tin của học sinh trên Chợ Noel.</p>${btn('Đăng tin','listItem','','primary')}</div>`)}${group('Phước lành Thần Bụng Bự',`<div class="stack tight"><p class="copy">Phước lành bảo hộ đến khi quản trị viên gỡ.</p>${roster}</div>`)}</div>`;
}
function draw(){
  if(!model){
    nav.innerHTML='';account.innerHTML='';mode.innerHTML='';
    screen.innerHTML=group('Đăng nhập Đại Chiến Noel',`<form class="stack" data-form="login" style="max-width:360px;margin:14px auto"><label class="form-label">Tài khoản<input class="control" name="login" placeholder="Tài khoản" required autocomplete="username"></label><label class="form-label">Mật khẩu<input class="control" name="password" type="password" required autocomplete="current-password"></label><button class="btn primary">Đăng nhập</button></form>`);
    return;
  }
  const p=model.self;
  account.innerHTML=chip('🧦 '+fmt(p.socks)+' tất')+chip('⭐ '+fmt(p.points)+' điểm','gold')+
    '<button type="button" class="icon-btn" data-action="help" aria-label="Xem hướng dẫn">?</button>';
  mode.innerHTML=`<div class="mode-line">${online?esc(p.name):'Bản chơi thử trên máy này · '+esc(p.name)}${p.role==='admin'?btn('Quản trị','go','admin','small'):''}${online?btn('Đăng xuất','logout','','small'):btn(p.role==='admin'?'Thử vai học sinh':'Thử vai quản trị','switch','','small')}</div>`;
  nav.innerHTML=tabs.map(([id,mark,label])=>`<button type="button" class="tab" data-action="go" data-key="${id}"${page===id||id==='home'&&['build','pets'].includes(page)?' aria-current="page"':''}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${mark}"/></svg>${label}</button>`).join('');
  const output={home,forest,inventory,build:construction,pets,shop,market,raid,admin};
  screen.innerHTML=(output[page]||home)(p);
}
function eventModal(e){
  if(e.type==='box'){
    show(e.box==='preciousBox'?'Mở hộp quà Quý':'Mở hộp quà Hiếm',`<div class="stack center">${icon(e.item,'large')}<h3>${esc(e.item==='socks'?e.qty+' tất':itemName(e.item))}</h3><div>${chip(e.box==='preciousBox'?'12,5%':'1/7 khả năng','gold')}</div>${e.item==='star'?'<p>Treo trên ngọn cây thông Noel.</p>':''}${btn('Đã nhận','close','','primary full')}</div>`);
  } else if(e.type==='blocked'){
    show('Bị '+PETS[e.pet].label+' chặn',`<div class="stack center"><div class="pet-card">${sprite(e.pet,0,0,100,{pet:true})}</div><p class="status warn">Sợ chó ${e.fear} giờ</p><p>Đánh lại ${esc(e.name)} sau <b>${e.total} giờ</b>.</p>${btn('Đã hiểu','close','','primary full')}</div>`);
  } else if(e.type==='attack'){
    show(e.hp?'Kết quả tấn công':'Sân đã hết độ bền',`<div class="stack center"><p>Độ bền sân ${esc(e.name)} còn <b>${e.hp}/${e.maxHp}</b>.</p>${e.damage?`<p>Độ bền giảm ${e.damage}.</p>`:''}${e.loot?`<p class="status">Nhận 1 ${esc(itemName(e.loot))}.</p>`:!e.hp?'<p>Đối thủ không còn vật phẩm Hiếm để lấy.</p>':''}${btn('Đã hiểu','close','','primary full')}</div>`);
  } else if(e.type==='snowman')show('Hoàn thành người tuyết',`<div class="stack center"><div class="snow-stage">${snowmanSvg(SNOWMAN_PARTS.map(x=>x.id))}</div><p class="status">+100 độ bền sân nhà</p>${btn('Về sân nhà','closeGo','home','primary full')}</div>`);
}
function listForm(item){
  const admin=model.self.role==='admin', keys=Object.keys(ITEMS).filter(id=>admin||get(id)>0);
  if(!keys.length){flash('Chưa có vật phẩm để rao.');return;}
  const options=keys.map(id=>`<option value="${id}"${id===item?' selected':''}>${esc(itemName(id))} · ${admin?'Kho vô hạn':'Kho '+get(id)}</option>`).join('');
  show('Rao bán vật phẩm',`<form class="stack" data-form="list"><label class="form-label">Vật phẩm<select class="control" aria-label="Vật phẩm" name="item">${options}</select></label><label class="form-label">Số lượng<input class="control" name="qty" type="number" min="1" max="1000" value="1" required></label><label class="form-label">Tổng giá tin rao bằng tất<input class="control" name="price" type="number" min="1" max="1000000" required></label><p class="status">${admin?'Kho quản trị vô hạn · Đăng lên Chợ Noel':'Vật phẩm được giữ riêng khi đang rao bán.'}</p><div class="row spread">${btn('Hủy','close','','outline')}<button class="btn primary">Đăng tin</button></div></form>`);
}
function rates(box){
  const rewards=box==='rareBox'?RARE:['socks','star','tree','candy',...Object.keys(PETS)];
  const rows=rewards.map(item=>`<div class="list-row">${icon(item,'mini')}<div class="meta"><strong>${esc(item==='socks'?'50 tất':itemName(item))}</strong></div>${chip(box==='rareBox'?'1/7':'12,5%')}</div>`);
  show('Tỉ lệ '+itemName(box).toLowerCase(),`<div class="stack tight"><p>Mỗi hộp cho đúng một phần thưởng, các phần thưởng có tỉ lệ bằng nhau.</p>${rows.join('')}</div>`);
}
async function click(e){
  const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;
  const {action,key}=b.dataset;
  switch(action){
    case 'go':choose(key);break;
    case 'close':dialog.close();break;
    case 'closeGo':dialog.close();choose(key);break;
    case 'help':
      show('Đại Chiến Noel',`<div class="stack"><p class="copy">Tìm tài nguyên, xây sân Noel, đổi vật phẩm lấy tất và bảo vệ sân nhà.</p><p class="copy">Tìm đồ ở Rừng Santa: 30% tuyết, 20% gỗ, 10% cành cây, 2% cho mỗi món Hiếm, 1% ×2 đồ Hiếm và 25% tay trắng.</p><h3>Bộ ảnh giao diện</h3><div class="gallery">${gallery.map(([title,url])=>`<a href="${url}" target="_blank" rel="noopener"><img src="${url}" loading="lazy" alt="">${title}</a>`).join('')}</div></div>`);break;
    case 'switch':actor=actor==='admin'?'player':'admin';page=actor==='admin'?'admin':'home';await refresh();break;
    case 'logout':try{await api('logout',{});model=null;page='home';draw();}catch(err){flash(err.message);}break;
    case 'filter':filter=key;draw();break;
    case 'marketFilter':marketFilter=key;draw();break;
    case 'item':selected=key;filter='all';choose('inventory');break;
    case 'target':target=key;draw();break;
    case 'buildTab':build=key;lastPart='';choose('build');break;
    case 'addSnowPart':lastPart=key;await run({action,part:key});break;
    case 'cancelSnowman':
      show('Tháo người tuyết đang làm',`<div class="stack"><p>Tất cả nguyên liệu đã lắp sẽ trở về kho.</p>${btn('Tháo và trả đồ','confirmSnowCancel','','primary')}</div>`);break;
    case 'confirmSnowCancel':if(await run({action:'cancelSnowman'},'Đã trả nguyên liệu về kho.'))dialog.close();break;
    case 'build':await run({action,item:key},'Đã xây xong.');break;
    case 'place':await run({action,item:key},'Đã đặt trong sân.');break;
    case 'decorate':await run({action,tree:Number(key)},'Đã treo Sao May Mắn.');break;
    case 'shopBuy':if(await run({action,item:key},'Đã mua vật phẩm.'))dialog.close();break;
    case 'shopSell':if(await run({action,item:key},'Đã đổi lấy 1 tất.'))dialog.close();break;
    case 'chooseBuy':
    case 'chooseSell': {
      const buy=action==='chooseBuy';
      show(buy?'Chọn vật phẩm Hiếm để mua':'Chọn vật phẩm Hiếm để bán',`<div class="stack tight">${RARE.map(id=>`<div class="list-row">${icon(id,'mini')}<div class="meta"><strong>${esc(itemName(id))}</strong><small>Trong kho ${get(id)}</small></div>${btn(buy?'Mua · 50 tất':'Bán · 1 tất',buy?'shopBuy':'shopSell',id,'small primary',!buy&&!get(id))}</div>`).join('')}</div>`);break;
    }
    case 'openBox':await run({action,item:key});break;
    case 'boxRates':rates(key);break;
    case 'listItem':listForm(key);break;
    case 'buyListing': {
      const x=model.listings.find(x=>x.id===Number(key));
      if(x)show('Xác nhận mua',`<div class="stack"><p>Mua ${x.qty} ${esc(itemName(x.item))} với giá ${fmt(x.price)} tất.</p>${btn('Mua','confirmBuy',key,'primary')}</div>`);break;
    }
    case 'confirmBuy':if(await run({action:'buy',listing:Number(key)},'Đã mua và chuyển về kho.'))dialog.close();break;
    case 'cancelListing':await run({action:'cancel',listing:Number(key)},'Đã hủy tin rao.');break;
    case 'quizStart':if(await run({action}))screen.querySelector('input[name=answer]')?.focus();break;
    case 'attack':await run({action,target:key});break;
    case 'bless':{
      const x=model.players.find(x=>x.id===key);if(x)await run({action,target:key,active:!x.blessed},x.blessed?'Đã gỡ phước lành.':'Đã ban phước lành.');break;
    }
  }
}
async function form(e){
  const kind=e.target.dataset.form;if(!kind)return;
  e.preventDefault();
  const values=Object.fromEntries(new FormData(e.target));
  if(kind==='raidSearch'){search=values.search;draw();return;}
  if(kind==='marketSearch'){marketSearch=values.search;draw();return;}
  if(kind==='quiz'){await run({action:'quizAnswer',answer:values.answer});return;}
  if(kind==='list'){if(await run({action:'list',item:values.item,qty:Number(values.qty),price:Number(values.price)},'Đã đăng lên Chợ Noel.'))dialog.close();return;}
  if(kind==='login'&&!busy){
    busy=true;try{await api('login',values);page='home';await refresh();}catch(err){flash(err.message);}finally{busy=false;}
  }
}
function updateTime(){
  if(!model)return;
  const prior=model.now;
  model.now=Date.now()+tabsClock;
  const countdown=screen.querySelector('[data-time=forest]');
  if(countdown){const remaining=left(model.self.quiz.until);countdown.textContent=clock(remaining);screen.querySelector('[data-action=quizStart]').disabled=remaining>0;}
  if(page==='raid'&&!dialog.open&&document.activeElement?.tagName!=='INPUT'){
    const ended=(until)=>prior<until&&model.now>=until;
    if(ended(model.self.fearUntil)||model.players.some(x=>ended(x.cooldownUntil)))draw();
  }
}
document.addEventListener('click',click);document.addEventListener('submit',form);
document.querySelector('#back').addEventListener('click',()=>choose('home'));
Promise.all(['yard.png','yard-sprites.png'].map(file=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(true);img.onerror=()=>resolve(false);img.src='./assets/'+file;})))
  .then(values=>{if(values.every(Boolean))document.documentElement.classList.add('has-sprites');});
refresh().catch(e=>{model=null;draw();if(e.status!==401)flash(e.message);});
setInterval(updateTime,250);
if(online)setInterval(async()=>{
  if(!model||busy||syncing||dialog.open||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;
  syncing=true;try{await refresh();}catch(e){if(e.status===401){model=null;draw();}}finally{syncing=false;}
},12_000);
else setInterval(()=>{
  if(model&&['raid','home','pets'].includes(page)&&!busy&&!dialog.open)refresh();
},20_000);
