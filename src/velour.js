import * as T from 'three';

// Rings follow the same shoulder and hip axes as the plush panels.
const tau=2*Math.PI;
function panel(rows,steps,point){
  const pos=[],uv=[],idx=[],weights=[],colors=[];
  for(let j=0;j<rows.length;j++)for(let i=0;i<=steps;i++){
    const [x,y,z,blend=0,tint]=point(rows[j],tau*i/steps,j);
    pos.push(x,y,z);uv.push(i/steps,j/(rows.length-1));weights.push(blend);
    if(tint)colors.push(tint.r,tint.g,tint.b);
    const k=j*(steps+1)+i,l=k+steps+1;
    if(i<steps&&j<rows.length-1)idx.push(k,l,k+1,k+1,l,l+1);
  }
  const g=new T.BufferGeometry();
  for(const [name,a,n] of [['position',pos,3],['uv',uv,2],['aBlend',weights,1],['color',colors,3]])
    if(a.length)g.setAttribute(name,new T.Float32BufferAttribute(a,n));
  g.setIndex(idx);g.computeVertexNormals();return g;
}

export function velour(q,env,parent,{soft,thread,mesh,flexMaterial,roundLine,sphere,merged}){
  const rose='#a65468',wine='#784052',ivory=new T.Color('#fff5e3');
  const cloth=color=>soft(color,env,{bumpScale:.018,sheen:.52,side:T.DoubleSide});
  const jacket=cloth(rose),edge=thread(wine,env),trim=thread('#d99099',env);
  const metal=new T.MeshStandardMaterial({color:'#eee1d4',metalness:.38,roughness:.36});
  const seam=(pts,r=.007,mat=edge)=>roundLine(pts,r,mat,parent);
  const profile=[[.91,.25],[.82,.336],[.74,.387],[.63,.414],[.54,.431],[.46,.444],[.41,.438],[.383,.406],[.34,.40],[.325,.354]];
  const folds=a=>.008*Math.cos(a*12)+.004*Math.cos(a*19);
  const front=([y,r],a)=>{
    const w=r+folds(a)*Math.min(1,(.94-y)*1.8);
    return [w*Math.sin(a),y,.026+w*.846*Math.cos(a)];
  };
  mesh(panel(profile,96,front),jacket,parent);
  mesh(panel([[.41,.34],[.32,.364],[.264,.304],[.229,.2],[.214,.06]],50,([y,r],a)=>[r*Math.sin(a),y,.023+.79*r*Math.cos(a)]),cloth(wine),parent);
  // Overlapping placket and inset welt pockets on the curved front.
  const placket=profile.slice(1,-1);
  mesh(panel(placket,8,(row,u)=>{
    const [x,y,z]=front(row,-.11+u*.22/tau);
    return [x,y,z+.012];
  }),cloth('#ae6074'),parent);
  for(const s of [-1,1]){
    seam(placket.map(row=>{const [x,y,z]=front(row,s*.11);return[x,y,z+.015]}),.005);
    const pocket=profile.slice(3,7).map((row,i)=>{
      const [x,y,z]=front(row,s*(.63+.055*i));return[x,y,z+.008]
    });
    seam(pocket,.016);seam(pocket.map(([x,y,z])=>[x-.014*s,y,z+.009]),.008,trim);
  }
  seam(Array.from({length:49},(_,i)=>front(profile[7],i*tau/48)),.005);
  // Open standing collar, piping and two pearl snaps.
  const collar=panel([[.923,.365],[.87,.353],[.792,.324],[.727,.356]],64,([y,r],u,j)=>{
    const a=.27+u*(1-.54/tau),lapel=Math.max(0,Math.cos(a))**4;
    return [r*Math.sin(a),y-.086*lapel,.035+r*Math.cos(a)+lapel*(.073-.012*j)]
  });
  mesh(collar,cloth('#b96577'),parent);
  const v=collar.attributes.position;
  seam(Array.from({length:65},(_,i)=>[v.getX(i),v.getY(i),v.getZ(i)]),.009);
  const snaps=[];
  for(const side of [-1,1]){
    seam([[side*.26,.82,.313],[side*.175,.743,.389],[side*.044,.68,.397]],.012,trim);
    snaps.push(sphere(.021,.021,.012,side*.13,.753,.415,14,10));
  }
  mesh(merged(snaps),metal,parent);
  // Each cuff and the three woven stripes share a mesh and bone weights.
  for(let i=0;i<4;i++){
    const arm=i<2,s=i%2?1:-1;
    const base=new T.Color(arm?rose:'#8b465a'),rib=new T.Color(wine);
    const rows=arm?[[.025,.06],[.12,.119],[.26,.152],[.46,.169],[.56,.166],[.64,.177],[.702,.168],[.73,.14],[.74,.132],[.795,.125],[.798,.09]]:
      [[.08,.135],[.2,.18],[.36,.196],[.58,.198],[.73,.201],[.8,.209],[.848,.205],[.87,.19],[.89,.187],[.897,.132]];
    const g=panel(rows,80,([t,r],a,j)=>{
      const h=1-2*t,k=T.MathUtils.smoothstep(t,.34,.66);
      const ribbed=j>=rows.length-3;
      const w=r+(ribbed?.002:.005)*Math.sin(9*a+3*t)+.003*Math.cos(5*a-8*t);
      const x=w*Math.sin(a),z=w*Math.cos(a);
      const angle=Math.atan2(s*x,z);
      const stripe=!ribbed&&Math.abs(angle-1.02)<.37&&Math.abs(Math.sin((angle-1.02)*10))<.8;
      const color=stripe?ivory:ribbed?rib:base;
      return arm?[s*(.362-.183*h)+x*.79,.707+.2*h+s*x*.61,.02+.11*t+z,k,color]:
        [s*(.197+.005*h)+x,.258+.258*Math.sign(h)*Math.abs(h)**.76,.043+.044*t+z*1.12,k,color];
    });
    const m=cloth('#ffffff');m.vertexColors=true;
    mesh(g,flexMaterial(m,q,i),parent).name='velour-'+i;
  }
}
