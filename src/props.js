// Предметы для игр: мебель, дрон, снежкомёт
import {T,X,get,scene} from './core.js'; import {makeSolid} from './world.js';
export const RUG=0,DRESSER=1,DESK=2,CHAIR=3,STOOL=4,CART=5,PEDI=6,DRONE=7,ROTOR=8,CANNON=9,PLANE=10,OLD=11,NEW=12,BOX=13,LID=14,GULL=15,WING=16,CONE=17,AMBER=18,RACKET=19,PISTOL=20,RIFLE=21,SHOTGUN=22,TARGET=23,LOUNGE=24,FOLD=25,BIN=26,WATER=27,SANDWICH=28,STEAK=29,CAT1=30,CAT2=31,CAT3=32;
let P=null;export const load=()=>P||(P=(async()=>{const[m,b]=await Promise.all([get('office.json','json'),get('office.bin','arrayBuffer')]);return m.map(q=>makeSolid(q.parts.b,b,X.env))})().catch(e=>{P=null;throw e}));
