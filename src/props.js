// Предметы для игр: мебель, дрон, снежкомёт
import {T,X,get,scene} from './core.js'; import {makeSolid} from './world.js';
export const RUG=0,DRESSER=1,DESK=2,CHAIR=3,STOOL=4,CART=5,PEDI=6,DRONE=7,ROTOR=8,CANNON=9;
let P=null;export const load=()=>P||(P=(async()=>{const[m,b]=await Promise.all([get('office.json','json'),get('office.bin','arrayBuffer')]);return m.map(q=>makeSolid(q.parts.b,b,X.env))})().catch(e=>{P=null;throw e}));
