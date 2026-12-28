// Прогресс: на устройстве и копия в облаке Telegram, чтобы не пропал при переустановке
const FREE={santa:1,flower:1,sred:1,sgreen:1,santag:1,vteal:1,vcoral:1},KEY='god-2026',blank=()=>({v:1,at:0,opened:{},done:{},coupons:{},seen:{},rub:0,bat:0,best:{},own:{...FREE},wear:null});let D=blank(),cloud=null;
const parse=s=>{try{const q=JSON.parse(s);return q&&q.v===1?{...blank(),...q,own:{...FREE,...q.own}}:null}catch(e){return null}};
try{D=parse(localStorage.getItem(KEY))||D}catch(e){}
export const get=()=>D;
export function save(){D.at=Date.now();const s=JSON.stringify(D);try{localStorage.setItem(KEY,s)}catch(e){}if(cloud)try{cloud.setItem(KEY,s)}catch(e){}}
export function link(tg,changed){if(!tg||!tg.isVersionAtLeast||!tg.isVersionAtLeast('6.9')||!tg.initData)return;cloud=tg.CloudStorage;try{cloud.getItem(KEY,(e,s)=>{const q=!e&&s&&parse(s);if(q){const w=k=>Object.keys(q[k]).length-Object.keys(D[k]).length,far=w('done')+w('coupons')+w('opened')+w('own'),base=far>0||(far===0&&q.at>D.at)?q:D,o={...base};for(const k of['opened','done','coupons','seen','own'])o[k]={...q[k],...D[k]};D=o;save();changed()}else if(D.at)save()})}catch(e){}}
export function reset(){D=blank();save()}
