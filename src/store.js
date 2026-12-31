// Прогресс: на устройстве и копия в облаке Telegram, чтобы не пропал при переустановке
const FREE={santa:1,flower:1,sred:1,sgreen:1,santag:1,vteal:1,vcoral:1},KEY='god-2026-4',blank=()=>({v:1,at:0,opened:{},done:{},coupons:{},seen:{},rub:0,bat:0,best:{},own:{...FREE},wear:null});let D=blank(),cloud=null;
// битое сохранение не роняет игру: каждое поле проверяем, негодное берём пустым
const parse=s=>{try{const q=JSON.parse(s);if(!q||q.v!==1)return null;const b=blank(),o={...b,...q};for(const k in b){const t=b[k];if(typeof t==='number'){if(!Number.isFinite(o[k]))o[k]=t}else if(t&&(typeof o[k]!=='object'||!o[k]||Array.isArray(o[k])))o[k]=t}if(typeof o.wear!=='object'||Array.isArray(o.wear))o.wear=null;o.rub=Math.max(0,o.rub);o.bat=Math.max(0,o.bat);o.own={...FREE,...o.own};return o}catch(e){return null}}, put=o=>{for(const k in D)delete D[k];Object.assign(D,o)};
try{D=parse(localStorage.getItem(KEY))||D}catch(e){}
export const get=()=>D;
// Метки начислений путешествуют вместе с балансом, в том числе при выборе облачной копии.
function wardrobeBonus(){
  let bonus=0;
  for(const id of ['idea','photo']){
    const key='wardrobe25_'+id;
    if(D.done[id]&&!D[key]){D[key]=true;bonus+=3000}
  }
  if(D.done.idea&&D.done.photo)D.own.suit=1;
  D.bat+=bonus;
  return bonus;
}
export function complete(id,coins=0){
  D.done[id]=D.done[id]||Date.now();
  D.bat+=coins;
  return coins+wardrobeBonus();
}
if(wardrobeBonus())save();
export function save(){D.at=Date.now();const s=JSON.stringify(D);try{localStorage.setItem(KEY,s)}catch(e){}if(cloud)try{cloud.setItem(KEY,s)}catch(e){}}
export function link(tg,changed){if(!tg||!tg.isVersionAtLeast||!tg.isVersionAtLeast('6.9')||!tg.initData)return;cloud=tg.CloudStorage;try{cloud.getItem(KEY,(e,s)=>{const q=!e&&s&&parse(s);if(q){const w=k=>Object.keys(q[k]).length-Object.keys(D[k]).length,far=w('done')+w('coupons')+w('own'),base=far>0||(far===0&&q.at>D.at)?q:D,o={...base};for(const k of['done','coupons','own'])o[k]={...q[k],...D[k]};put(o);wardrobeBonus();save();changed()}else if(D.at)save()})}catch(e){}}
export function reset(){put(blank());save()}
