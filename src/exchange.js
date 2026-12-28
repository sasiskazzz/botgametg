// «Обменник»: сколько батов отдать за рубли. Баты набираются купюрами
import {X,$,wait,view,burst,confetti,GOLD} from './core.js'; import * as snd from './sound.js';
const POOL=[[[400,2],[300,2],[600,2]],[[700,2],[900,2],[500,2]],[[900,3],[600,3],[1200,3]],[[1000,2.5],[1500,2.5],[500,2.5]],[[2000,2.5],[2400,3],[1800,2]]], FIRST=[[400,2],[700,2],[900,3],[1000,2.5],[2000,2.5]], NOTES=[500,100,50,20,10,5];
const fmt=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0'), num=n=>String(n).replace('.',','); let ui,Q={};
export const init=u=>{ui=u;$('xn').innerHTML=NOTES.map(n=>`<button type="button" class="nt n${n}" data-n="${n}" aria-label="Положить ${n} бат">${face(n)}</button>`).join('');
  $('xn').addEventListener('click',e=>{const b=e.target.closest('.nt');if(b)add(+b.dataset.n,b)});$('xt').addEventListener('click',e=>{const b=e.target.closest('.nt');if(b)take(+b.dataset.k)});$('xc').onclick=()=>{if(Q.busy||!Q.tray.length)return;snd.note();Q.tray=[];draw()};$('xo').onclick=give};
const face=n=>n>10?`<b>${n}</b><small>бат</small><i></i>`:`<b>${n}</b>`;
function add(n,b){if(Q.busy)return;if(Q.tray.length>=12){ui.toast('Лоток полный, возьми купюры покрупнее');return}Q.tray.push({n,k:++Q.k,r:(Q.k*37%17)-8});snd.note();ui.buzz('light');draw(Q.k)}
function take(k){if(Q.busy)return;Q.tray=Q.tray.filter(q=>q.k!==k);snd.note();draw()}
const sum=()=>Q.tray.reduce((a,q)=>a+q.n,0);
function draw(fresh){const n=Q.tray.length,w=$('xt').clientWidth-76,st=n>1?Math.min(46,w/(n-1)):0;$('xt').innerHTML=Q.tray.map((q,i)=>`<button type="button" class="nt n${q.n}${q.k===fresh?' in':''}" data-k="${q.k}" aria-label="Убрать ${q.n} бат" style="left:calc(50% - 34px + ${(i-(n-1)/2)*st}px);--r:${q.r*.7}deg">${face(q.n)}</button>`).join('')||'<span>Нажимай на деньги внизу</span>';$('xs').textContent=fmt(sum());$('xo').disabled=!n}
function board(){$('xr').innerHTML=`<small>Курс ${Q.i+1} из ${Q.list.length}</small><b>1 бат = ${num(Q.rate)} руб.</b>`;$('xq').innerHTML=`Меняем <b>${fmt(Q.rub)} руб.</b> Сколько это бат?`}
async function give(){if(Q.busy)return;const s=sum(),need=Q.rub/Q.rate;if(!s)return;
  if(s!==need){Q.miss++;Q.tip=0;tips();snd.no();ui.buzz('medium');$('xt').classList.remove('bad');void $('xt').offsetWidth;$('xt').classList.add('bad');X.she.sad=true;setTimeout(()=>X.she.sad=false,1200);$('xq').innerHTML=Q.miss>1?`Подсказка: ${fmt(Q.rub)} : ${num(Q.rate)} = ${Q.miss>2?need:'?'}`:s>need?'Многовато! Убери лишнее.':'Маловато, добавь ещё.';return}
  Q.busy=true;const tip=Q.tip;Q.won+=need;Q.tips+=tip;X.she.happy=X.he.happy=1.3;snd.wave(Q.i);ui.buzz('success');$('xq').innerHTML=`<b>Верно!</b> ${fmt(Q.rub)} : ${num(Q.rate)} = ${fmt(need)}`;if(tip)ui.big('+'+tip+' за скорость');burst(3.1,1.9,-7,26,{c:GOLD,s:2.4,up:2.4,g:4});$('xt').classList.add('fly');Q.pay(Q.real?Q.rub:0,(Q.real?need:0)+tip);await wait(1150);if(Q.off)return;$('xt').classList.remove('fly');Q.i++;if(Q.i>=Q.list.length){Q.done({won:Q.won,tips:Q.tips});return}next()}
function next(){[Q.rub,Q.rate]=Q.list[Q.i];Q.tray=[];Q.miss=0;Q.tip=50;Q.t=0;Q.busy=false;draw();board();tips();const p=$('xp');p.classList.remove('slide');void p.offsetWidth;p.classList.add('slide');p.innerHTML='<b>'+fmt(Q.rub)+'</b><small>руб.</small>';snd.paper()}
const tips=()=>{$('xb').style.width=Q.tip*2+'%';$('xf').textContent=Q.tip?'Чаевые '+Q.tip:'Без чаевых'};
const tail=()=>{let left=ui.rub(),i=FIRST.length;while(i>0&&left>0)left-=FIRST[--i][0];return FIRST.slice(i)}; // если ушли посреди обмена, продолжаем с того же места
// real: первый раз меняем деньги из письма; потом это тренировка за чаевые
export function begin(real,pay){view('exchange');X.cover=false;const pick=a=>a[Math.random()*a.length|0];Q={i:0,k:0,tray:[],won:0,tips:0,real,pay,list:real?tail():POOL.map(pick)};$('xch').hidden=false;X.game=G;X.go=true;next();return new Promise(r=>Q.done=r)}
export function stop(){Q.off=true;$('xch').hidden=true;X.game=null;X.go=false}
export const G={Q:()=>Q,tick(dt){if(Q.busy||!Q.tip)return;Q.t+=dt;const t=Math.max(10,50-Math.max(0,Math.floor((Q.t-6)/2.2))*10);if(t!==Q.tip){Q.tip=t;tips()}}};
export {fmt};
