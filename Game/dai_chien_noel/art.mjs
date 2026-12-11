import {ITEMS} from './engine.mjs';

const spriteGrid=['house','snowman','tree','fence','chihuahua','corgi','pitbull','penguin','candy'];
const glyph={house:'🏠',snowman:'⛄',fence:'🪵'};
const iconCrop={
  snow:[72,266,106,103],wood:[287,269,111,99],twig:[505,265,106,103],button:[729,263,102,104],
  bead:[86,457,93,89],carrot:[289,449,108,98],scarf:[497,449,120,100],coal:[720,452,128,95],
  hat:[66,633,122,103],gloves:[1012,267,252,190],star:[515,630,106,101],preciousBox:[725,630,108,105]
};
const mockup='./assets/mockups/';
export const gallery = [
  ['Sân nhà','san-nha-pc-v2'],['Từ vựng','rung-santa-tu-vung-pc-v1'],['Chờ lượt','rung-santa-cho-luot-pc-v1'],
  ['Tìm được đồ','rung-santa-ket-qua-pc-v1'],['Kho vật phẩm','kho-vat-pham-pc-v1'],['Lắp người tuyết','xay-dung-trang-tri-pc-v1'],
  ['Vật nuôi','cham-soc-vat-nuoi-pc-v1'],['Shop Noel','shop-noel-pc-v1'],['Mở hộp','mo-hop-qua-pc-v1'],
  ['Chợ Noel','cho-noel-pc-v1'],['Đăng tin','rao-ban-cho-noel-pc-v1'],['Chọn mục tiêu','tan-cong-chon-muc-tieu-pc-v1'],
  ['Chó bảo vệ','tan-cong-cho-bao-ve-pc-v1'],['Quản trị','quan-tri-su-kien-pc-v1']
].map(([label,file])=>[label,mockup+file+'.png']);
export function icon(id,size='') {
  const crop=Object.hasOwn(iconCrop,id)?iconCrop[id]:null;
  if(crop)return `<span aria-hidden="true" class="art-icon ${size}"><svg width="${crop[2]}" height="${crop[3]}" viewBox="${crop.join(' ')}"><image href="${mockup}kho-vat-pham-pc-v1.png" width="1368" height="838"/></svg></span>`;
  return `<span aria-hidden="true" class="art-icon ${size}">${ITEMS[id]?.icon||'🧦'}</span>`;
}
export function forestArt(){
  return `<div class="forest-art" aria-hidden="true"><svg viewBox="28 242 738 563" preserveAspectRatio="xMidYMid slice"><image href="${mockup}rung-santa-tu-vung-pc-v1.png" width="1368" height="838"/></svg></div>`;
}
export function sprite(id,x=50,y=100,size=25,options={}){
  const i=spriteGrid.indexOf(id);
  if(i<0)return '';
  const spin=options.pet?' pet':'';
  return `<span aria-hidden="true" class="sprite-wrap${spin}" style="left:${x}%;top:${y}%;--size:${size}%;--depth:${Math.round(y)};--sprite-x:${(i%3)*50}%;--sprite-y:${Math.floor(i/3)*50}%;--period:${options.period||5}s;--delay:${options.delay||0}s"><span class="sprite-art"><span class="fallback-art">${glyph[id]||ITEMS[id]?.icon||''}</span></span>${options.star?'<span class="star-top">★</span>':''}</span>`;
}
export function yard(p,compact=false){
  const q=p.placed;
  const drawings=[];
  const trees=[[17,66],[80,66],[7,54],[92,56],[65,55],[33,53]];
  const snowmen=[[30,85],[72,85],[9,83],[90,87],[48,89],[59,75]];
  if(q.house)drawings.push(sprite('house',50,73,45));
  q.trees.slice(0,6).forEach((t,index)=>drawings.push(sprite('tree',...trees[index],28,{star:t.star})));
  for(let i=0;i<Math.min(6,q.snowman);i++)drawings.push(sprite('snowman',...snowmen[i],23));
  for(let i=0;i<Math.min(6,q.candy);i++)drawings.push(sprite('candy',11+15*i,70+((i%2)*12),12));
  if(q.fence)for(const x of [12,37,62,87])drawings.push(sprite('fence',x,108,28));
  q.pets.slice(0,8).forEach((t,i)=>drawings.push(sprite(t.kind,37+(i%4)*10,90+Math.floor(i/4)*6,15,
    {pet:true,period:4.1+i*.62,delay:-(i+1)*.7})));
  const count=[['Người tuyết',q.snowman],['Cây thông',q.trees.length],['Vật nuôi',q.pets.length]]
    .filter(([,n])=>n).map(([label,n])=>label+' ×'+n).join(' · ');
  return `<div class="yard${compact?' compact':''}" aria-label="Sân tuyết">${drawings.join('')}<span class="yard-label">${count||'Sân tuyết đang chờ bạn xây dựng'}</span></div>`;
}
let snowId=0;
export function snowmanSvg(done,recent){
  const id='snow'+(++snowId);
  const snow=`url(#${id}g)`, dark=`url(#${id}d)`;
  const layer=(key,el)=>done.includes(key)?`<g class="${key===recent?'part-layer':''}">${el}</g>`:'';
  const button=(key,cy)=>layer(key,`<circle cx="150" cy="${cy}" r="10" fill="#7f0618" stroke="#f47171" stroke-width="1.8"/><circle cx="147" cy="${cy-2}" r="1.2" fill="#480a12"/><circle cx="153" cy="${cy-2}" r="1.2" fill="#480a12"/><circle cx="147" cy="${cy+3}" r="1.2" fill="#480a12"/><circle cx="153" cy="${cy+3}" r="1.2" fill="#480a12"/>`);
  return `<svg viewBox="0 0 300 340" role="img" aria-label="Người tuyết đã lắp ${done.length} bộ phận">
  <defs><radialGradient id="${id}g" cx=".37" cy=".23" r=".76"><stop stop-color="#fff"/><stop offset=".51" stop-color="#f4f8ff"/><stop offset=".86" stop-color="#c4cced"/><stop offset="1" stop-color="#8d9bc7"/></radialGradient><radialGradient id="${id}d" cx=".26" cy=".22" r=".79"><stop stop-color="#676579"/><stop offset=".42" stop-color="#262332"/><stop offset="1" stop-color="#10101a"/></radialGradient></defs>
  <ellipse cx="150" cy="315" rx="94" ry="14" fill="#42538c" opacity=".24"/>
  ${!done.includes('body')?'<ellipse cx="150" cy="228" rx="81" ry="83" fill="#e6edff50" stroke="#fff" stroke-width="2" stroke-dasharray="6 6"/>':''}
  ${layer('leftArm','<path d="M89 234L45 199l-21-10m21 10-5-18m5 18-22 3" stroke="#794121" stroke-width="8" fill="none" stroke-linecap="round"/>')}
  ${layer('rightArm','<path d="M211 234l44-37 21-12m-21 12 7-20m-7 20 21 3" stroke="#794121" stroke-width="8" fill="none" stroke-linecap="round"/>')}
  ${layer('body',`<ellipse cx="150" cy="231" rx="81" ry="83" fill="${snow}"/><ellipse cx="111" cy="194" rx="26" ry="12" fill="#fff" opacity=".33" transform="rotate(-39 111 194)"/>`)}
  ${layer('head',`<ellipse cx="150" cy="124" rx="60" ry="57" fill="${snow}"/><ellipse cx="117" cy="139" rx="12" ry="6" fill="#f69ba9" opacity=".47"/><ellipse cx="182" cy="139" rx="12" ry="6" fill="#f69ba9" opacity=".47"/>`)}
  ${button('button1',205)}${button('button2',237)}${button('button3',271)}
  ${layer('scarf','<path d="M100 163Q152 180 204 158l3 18q-52 26-109 4z" fill="#c10c24" stroke="#860e27" stroke-width="2"/><path d="M177 169q20 27 17 74l-24 2q7-39-15-68z" fill="#d32030" stroke="#aa112a" stroke-width="2"/><path d="M176 216l15-1m-9-6 1 14m-6-11 10 7m-1-8-7 9" stroke="white" stroke-width="1.8"/>')}
  ${layer('leftEye',`<circle cx="128" cy="116" r="8.5" fill="${dark}"/><circle cx="125" cy="113" r="2" fill="white"/>`)}
  ${layer('rightEye',`<circle cx="171" cy="116" r="8.5" fill="${dark}"/><circle cx="168" cy="113" r="2" fill="white"/>`)}
  ${layer('nose','<path d="M143 134q0-12 12-10l53 6-54 14q-11 2-11-10" fill="#ff891f" stroke="#b95114" stroke-width="1.8"/><path d="M164 127l-2 9m13-7-2 5" stroke="#c95d14" stroke-width="1.7"/>')}
  ${layer('mouth','<circle cx="128" cy="148" r="3.2" fill="#272330"/><circle cx="137" cy="154" r="3.7" fill="#272330"/><circle cx="149" cy="157" r="3.9" fill="#272330"/><circle cx="161" cy="154" r="3.6" fill="#272330"/><circle cx="171" cy="148" r="3.2" fill="#272330"/>')}
  ${layer('hat',`<g transform="rotate(-8 150 79)"><ellipse cx="150" cy="77" rx="67" ry="13" fill="${dark}"/><path d="M109 73l5-50q40-17 72 0l6 50q-38 13-83 0z" fill="${dark}"/><path d="M110 62q38 10 81-1l1 10q-39 13-83 1z" fill="#df2138"/></g>`)}
  </svg>`;
}
