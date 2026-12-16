// ===== ANIMAIS =====
const animals={};
function cone(g,r,h,c,p,rot=[0,0,0],seg=12){const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,seg),M(c));m.position.set(...p);m.rotation.set(...rot);g.add(m);return m;}
function newAnimal(id,kind,build,opt={}){const root=new THREE.Group();root.visible=false;scene.add(root);const J={};const A=Object.assign({id,kind,root,J,by:.35},opt);build(root,J,A);addOutlines(root,.008,.02);animals[id]=A;return A;}
function eyeP(g,x,y,z,r,c='#fff',pc='#151318'){sph(g,r,c,[x,y,z]);sph(g,r*.55,pc,[x,y,z+r*.72]);}
function makeDog(id,o){
 return newAnimal(id,'dog',(g,J,A)=>{
  const bg=new THREE.Group();bg.position.set(0,A.by,0);g.add(bg);J.bodyG=bg;
  sph(bg,.2,o.body,[0,0,0],[.85,.85,1.45]);sph(bg,.17,o.belly,[0,-.07,.05],[.8,.65,1.2]);
  if(o.patch)sph(bg,.12,o.patch,[.09,.1,-.06],[.9,.5,1.1]);
  const h=new THREE.Group();h.position.set(0,.2,.28);bg.add(h);J.head=h;
  h.scale.setScalar(1.3);sph(h,.15,o.body,[0,0,0],[1.05,1,1]);sph(h,.085,o.snout,[0,-.05,.13],[.95,.75,1.2]);sph(h,.04,'#1b1618',[0,-.02,.238]);
  for(const s of [-1,1]){eyeP(h,s*.065,.05,.115,.04);if(o.old){box(h,.07,.016,.02,'#4a4048',[s*.065,.105,.14],[0,0,-s*.35],.005);}
   const ear=new THREE.Group();ear.position.set(s*.12,.1,-.02);h.add(ear);J['ear'+(s<0?'L':'R')]=ear;sph(ear,.07,o.ear,[s*.03,-.07,0],[.45,1.3,.8]);ear.rotation.z=-s*(o.old?.6:.3);ear.userData.base=-s*(o.old?.6:.3);}
  const jaw=new THREE.Group();jaw.position.set(0,-.09,.08);h.add(jaw);J.jaw=jaw;sph(jaw,.06,o.snout,[0,-.01,.07],[.9,.4,1.3]);sph(jaw,.035,'#e8616f',[0,.015,.07],[1,.3,1.2]);
  const col=new THREE.Mesh(new THREE.TorusGeometry(.115,.02,8,18),M(o.collar||'#d8382f'));col.position.set(0,.12,.22);col.rotation.x=Math.PI/2.4;bg.add(col);
  const cp=new THREE.Group();cp.position.set(0,.04,.24);bg.add(cp);J.collar=cp;
  J.legs=[];for(const [x,z] of [[-.1,.2],[.1,.2],[-.1,-.2],[.1,-.2]]){const lg=new THREE.Group();lg.position.set(x,-.05,z);bg.add(lg);cyl(lg,.04,.26,o.body,[0,-.13,0],10);sph(lg,.05,o.paw||o.snout,[0,-.27,.02],[1,.6,1.3]);J.legs.push(lg);}
  J.hau=[];for(const s of [-1,1]){const hh=sph(bg,.12,o.body,[s*.13,-.14,-.2],[.8,1,1]);hh.visible=false;J.hau.push(hh);}
  const tl=new THREE.Group();tl.position.set(0,.05,-.28);bg.add(tl);J.tail=tl;const tc=cyl(tl,.025,.26,o.old?o.body:(o.tail||o.body),[0,.11,-.05],8);tc.rotation.x=-.5;
  A.bubY=.55;
 },{old:!!o.old});
}
function makeCat(id){
 return newAnimal(id,'cat',(g,J,A)=>{
  const c='#f0a04a',cd='#c97a2a',cw='#fff3e0';
  const bg=new THREE.Group();bg.position.set(0,A.by,0);g.add(bg);J.bodyG=bg;
  sph(bg,.2,c,[0,0,0],[.8,.78,1.3]);sph(bg,.16,cw,[0,-.06,.1],[.75,.7,1.1]);
  for(const z of [-.08,.04,.16])box(bg,.3,.025,.05,cd,[0,.15,z],[0,0,0],.01);
  const h=new THREE.Group();h.position.set(0,.2,.25);bg.add(h);J.head=h;
  sph(h,.17,c,[0,0,0],[1.1,.95,1]);sph(h,.07,cw,[0,-.06,.12],[1.3,.8,1]);
  cone(h,.06,.13,c,[-.1,.16,0],[0,0,.25]);cone(h,.06,.13,c,[.1,.16,0],[0,0,-.25]);cone(h,.035,.09,'#f6a8b8',[-.1,.15,.025],[0,0,.25]);cone(h,.035,.09,'#f6a8b8',[.1,.15,.025],[0,0,-.25]);
  for(const s of [-1,1]){eyeP(h,s*.075,.04,.14,.05,'#cfe86a');box(h,.1,.012,.012,cd,[s*.14,.1,.15],[0,0,s*.25],.004);for(const k of [-1,0,1])box(h,.14,.006,.006,'#fff',[s*.2,-.03+k*.03,.14],[0,0,k*.12],.002);}
  sph(h,.022,'#f27a96',[0,-.025,.165],[1.2,.8,.8]);
  const jaw=new THREE.Group();jaw.position.set(0,-.07,.1);h.add(jaw);J.jaw=jaw;sph(jaw,.04,'#7a2a3a',[0,-.01,.05],[1,.3,1]);
  J.legs=[];for(const [x,z] of [[-.09,.18],[.09,.18],[-.09,-.18],[.09,-.18]]){const lg=new THREE.Group();lg.position.set(x,-.05,z);bg.add(lg);cyl(lg,.04,.26,c,[0,-.13,0],10);sph(lg,.05,cw,[0,-.27,.02],[1,.6,1.3]);J.legs.push(lg);}
  J.hau=[];for(const s of [-1,1]){const hh=sph(bg,.12,c,[s*.12,-.14,-.2],[.8,1,1]);hh.visible=false;J.hau.push(hh);}
  const tl=new THREE.Group();tl.position.set(0,.05,-.25);bg.add(tl);J.tail=tl;const t1=cyl(tl,.03,.34,c,[0,.14,-.08],8);t1.rotation.x=-.6;const t2=cyl(tl,.03,.2,cd,[0,.34,-.2],8);t2.rotation.x=-.2;
  A.bubY=.5;
 });
}
function makePigeon(id){
 return newAnimal(id,'pigeon',(g,J,A)=>{
  const gc='#9aa3b2',gd='#76808f';
  const bg=new THREE.Group();bg.position.set(0,.2,0);g.add(bg);J.bodyG=bg;
  sph(bg,.17,gc,[0,.1,0],[.9,.85,1.3]);sph(bg,.12,'#7a5fb0',[0,.2,.12],[1,.8,.9]);sph(bg,.1,'#4fae8a',[0,.17,.17],[1.05,.55,.7]);
  for(const s of [-1,1]){sph(bg,.1,gd,[s*.15,.12,-.02],[.3,.75,1.25]);}
  box(bg,.12,.03,.22,'#3f4654',[0,.1,-.26],[.2,0,0],.01);
  const h=new THREE.Group();h.position.set(0,.31,.14);bg.add(h);J.head=h;
  sph(h,.085,gd,[0,0,0]);cone(h,.025,.07,'#f0a04a',[0,-.01,.1],[Math.PI/2,0,0]);for(const s of [-1,1])eyeP(h,s*.05,.02,.05,.025,'#ffb347');
  const jaw=new THREE.Group();h.add(jaw);J.jaw=jaw;
  for(const s of [-1,1]){const lg=new THREE.Group();lg.position.set(s*.05,0,.02);g.add(lg);cyl(lg,.012,.16,'#e07a8a',[0,.1,0],6);box(lg,.07,.015,.09,'#e07a8a',[0,.01,.03],[0,0,0],.005);(J.legs=J.legs||[]).push(lg);}
  A.bubY=.5;
 });
}
function makeParrot(id){
 return newAnimal(id,'parrot',(g,J,A)=>{
  const bg=new THREE.Group();bg.position.set(0,.02,0);g.add(bg);J.bodyG=bg;
  sph(bg,.13,'#e53935',[0,.36,0],[.85,1.35,.85]);sph(bg,.1,'#ff7a5c',[0,.33,.07],[.8,1.1,.5]);
  J.wings=[];for(const s of [-1,1]){const w=new THREE.Group();w.position.set(s*.12,.45,-.02);bg.add(w);sph(w,.09,'#2f6fe0',[s*.02,-.15,0],[.28,1.5,.7]);sph(w,.06,'#ffd23f',[s*.02,-.3,0],[.3,.9,.6]);J.wings.push(w);w.rotation.z=s*.1;}
  box(bg,.1,.34,.03,'#2f6fe0',[0,.13,-.1],[-.25,0,0],.01);box(bg,.05,.3,.02,'#ffd23f',[0,.1,-.115],[-.25,0,0],.01);
  const h=new THREE.Group();h.position.set(0,.56,.02);bg.add(h);J.head=h;
  sph(h,.1,'#e53935',[0,0,0]);sph(h,.07,'#ffffff',[0,.01,.06],[1.3,1,.6]);for(const s of [-1,1])eyeP(h,s*.06,.03,.075,.03,'#fff');
  sph(h,.055,'#f2d9a0',[0,-.02,.11],[.8,1,1.1]);cone(h,.03,.07,'#f2d9a0',[0,-.07,.13],[2.6,0,0]);
  const jaw=new THREE.Group();jaw.position.set(0,-.05,.1);h.add(jaw);J.jaw=jaw;sph(jaw,.035,'#d9b878',[0,-.01,.03],[1,.45,1.1]);
  for(const s of [-1,1])box(bg,.03,.05,.07,'#444',[s*.05,.17,.03],[0,0,0],.01);
  A.bubY=.45;
 });
}
function makeFish(parent,id,col,x,y,z,sz=1){
 const root=new THREE.Group();parent.add(root);const J={};
 const bg=new THREE.Group();root.add(bg);bg.scale.setScalar(sz);
 sph(bg,.06,col,[0,0,0],[1.5,1,.55]);cone(bg,.05,.07,col,[0,0,-.1],[-Math.PI/2,0,0],3);sph(bg,.03,'#fff',[.012,.02,.065],[.8,.8,.5]);sph(bg,.014,'#151318',[.012,.02,.078]);
 for(const s of [-1,1])eyeP(bg,s*.035,.015,.07,.018);
 box(bg,.01,.06,.06,'#ffffff',[0,.06,-.01],[0,0,0],.003);
 const hd=new THREE.Group();hd.position.set(0,.03,.08);bg.add(hd);J.head=hd;
 const A={id,kind:'fish',root,J,fixed:true,bubY:.28,ph:Math.random(),x0:x,y0:y,z0:z};A.root.position.set(x,y,z);animals[id]=A;return A;
}
// aquário no escritório
const aq=new THREE.Group();escr.add(aq);aq.position.set(-1.85,.57,-1.2);
{const gl=new THREE.Mesh(new THREE.BoxGeometry(.82,.46,.46),new THREE.MeshBasicMaterial({color:'#7fd0ff',transparent:true,opacity:.28,depthWrite:false}));gl.position.y=.23;aq.add(gl);
 box(aq,.86,.03,.5,'#2b2f3a',[0,.012,0]);box(aq,.86,.03,.5,'#2b2f3a',[0,.47,0]);box(aq,.8,.05,.44,'#e8d8a0',[0,.06,0]);
 for(const [x,h] of [[-.28,.22],[.25,.3],[.3,.18]]){const p=cyl(aq,.012,h,'#3f9e52',[x,.08+h/2,-.12],5);p.rotation.z=.15;}
 sph(aq,.06,'#8a8f99',[-.1,.09,.05],[1.4,.8,1]);
 aq.userData.fish=[makeFish(aq,'peixe1','#ff8a3d',-.15,.26,0,1.2),makeFish(aq,'peixe2','#ffd23f',.1,.3,.05,1.0),makeFish(aq,'peixe3','#4aa3df',.0,.2,-.05,1.1)];
 aq.userData.bub=[];for(let i=0;i<7;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.012+i%3*.004,8,6),new THREE.MeshBasicMaterial({color:'#e8f8ff'}));aq.add(b);aq.userData.bub.push(b);}
}
function aqUpdate(t){const F=aq.userData.fish;F.forEach((A,i)=>{const w=.7+i*.18,ph=i*2.1;const a=t*w+ph;const x=A.x0+Math.sin(a)*.26,y=A.y0+Math.sin(t*1.1+ph)*.06,z=A.z0+Math.cos(a*1.3)*.07;A.root.position.set(x,y,z);A.root.rotation.y=Math.cos(a)>0?D(90):D(-90);});
 aq.userData.bub.forEach((b,i)=>{const p=((t*.25+i*.14)%1);b.position.set(.3+Math.sin(i*5+t)*.04,.07+p*.36,-.08+i*.01);});}
// poste + corda
function addPoste(g){const p=new THREE.Group();p.position.set(4.35,0,-1.35);g.add(p);cyl(p,.08,2.7,'#6b6f7a',[0,1.35,0],10);cyl(p,.12,.1,'#4a4e58',[0,.05,0],10);box(p,.5,.1,.1,'#6b6f7a',[0,2.65,0],[0,0,0],.02);sph(p,.1,'#fff3c0',[.2,2.62,0]);cyl(p,.095,.05,'#c8c8c8',[0,.9,0],10);}
addPoste(scenes.rua.g);addPoste(scenes.ruaN.g);
const rope=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,1,6),M('#7a4a2a'));rope.visible=false;scene.add(rope);
function ropeSet(a,b){const d=b.clone().sub(a);const L=d.length();rope.position.copy(a).add(b).multiplyScalar(.5);rope.scale.set(1,Math.max(.01,L),1);rope.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());rope.visible=true;}
// baguete
const baguete=new THREE.Group();scene.add(baguete);baguete.visible=false;
{const b=cyl(baguete,.045,.5,'#d9a65a',[0,0,0],10);b.rotation.z=Math.PI/2;for(let i=-2;i<=2;i++){const s=box(baguete,.03,.012,.06,'#b97a35',[i*.09,.04,0],[0,0,.5],.004);}}
// personagens
makeDog('vizinho',{body:'#c68a4a',belly:'#e9c99a',snout:'#e9c99a',ear:'#8a5a2a',paw:'#e9c99a',collar:'#4a90d9'});
makeDog('velho',{body:'#a7a29a',belly:'#d9d4cc',snout:'#d9d4cc',ear:'#7a766f',paw:'#d9d4cc',old:true,collar:'#8a3a2a'});
makeCat('gato');makeCat('gato2');makePigeon('pombo');makeParrot('papagaio');
function animalPose(A,mode,t,e){
 const J=A.J,s=Math.sin;A.root.userData.yoff=0;
 if(A.kind==='dog'||A.kind==='cat'){
  const bg=J.bodyG;bg.rotation.set(0,0,0);bg.position.y=A.by;J.head.rotation.set(0,0,0);J.jaw.rotation.x=0;J.tail.rotation.set(0,0,0);for(const l of J.legs){l.rotation.set(0,0,0);l.visible=true;}J.hau.forEach(h=>h.visible=false);
  if(J.earL){J.earL.rotation.z=J.earL.userData.base;J.earR.rotation.z=J.earR.userData.base;}
  if(mode==='sit'||mode==='sad'){bg.rotation.x=-.6;bg.position.y=A.by-.06;J.legs[0].rotation.x=.6;J.legs[1].rotation.x=.6;J.legs[2].visible=false;J.legs[3].visible=false;J.hau.forEach(h=>h.visible=true);J.head.rotation.x=.5;}
  const ta=A.kind==='cat'?.4:.25;
  switch(mode){
   case 'idle':case 'sit':J.tail.rotation.z=s(t*2.2)*ta;J.head.rotation.y=s(t*.8)*.15;bg.position.y+=s(t*2)*.004;break;
   case 'sad':J.head.rotation.x=1.05;J.head.rotation.y=s(t*.5)*.08;J.tail.rotation.z=0;J.tail.rotation.x=.5;bg.position.y+=s(t*1.4)*.003;if(J.earL){J.earL.rotation.z+=.25;J.earR.rotation.z-=.25;}break;
   case 'bark':{const m=Math.max(0,s(t*13));J.jaw.rotation.x=m*.7;J.head.rotation.x=-m*.25;A.root.userData.yoff=Math.abs(s(t*6.5))*.07;J.tail.rotation.z=s(t*16)*.6;break;}
   case 'excited':A.root.userData.yoff=Math.abs(s(t*8))*.12;J.tail.rotation.z=s(t*18)*.8;J.jaw.rotation.x=.4;J.head.rotation.x=-.1;break;
   case 'talk':J.jaw.rotation.x=Math.max(0,s(t*11))*.4;J.tail.rotation.z=s(t*3)*ta;break;
   case 'walk':{const w=s(t*9);J.legs[0].rotation.x=w*.6;J.legs[3].rotation.x=w*.6;J.legs[1].rotation.x=-w*.6;J.legs[2].rotation.x=-w*.6;A.root.userData.yoff=Math.abs(s(t*9))*.025;J.tail.rotation.z=s(t*10)*.5;J.head.rotation.x=.05;break;}
   case 'stretch':J.head.rotation.x=.2;J.tail.rotation.z=s(t*4)*.3;break;
  }
 }else if(A.kind==='pigeon'){
  const bg=J.bodyG;J.head.rotation.set(0,0,0);J.head.position.set(0,.31,.14);bg.rotation.set(0,0,0);
  switch(mode){
   case 'peck':{const k=Math.max(0,s(t*9));bg.rotation.x=k*.7;J.head.rotation.x=k*.5;break;}
   case 'walk':{const k=s(t*10);J.head.position.z=.14+k*.04;A.root.userData.yoff=Math.abs(k)*.015;J.legs[0].rotation.x=k*.6;J.legs[1].rotation.x=-k*.6;break;}
   default:J.head.position.z=.14+s(t*2.6)*.025;J.head.rotation.y=s(t*.9)*.3;
  }
 }else if(A.kind==='parrot'){
  const bg=J.bodyG;bg.rotation.set(0,0,0);J.head.rotation.set(0,0,0);J.jaw.rotation.x=0;J.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*.1);
  switch(mode){
   case 'talk':J.jaw.rotation.x=Math.max(0,s(t*12))*.5;J.head.rotation.z=s(t*3)*.15;J.head.rotation.y=s(t*1.5)*.2;bg.rotation.z=s(t*3)*.04;break;
   case 'flap':J.wings.forEach((w,i)=>w.rotation.z=(i?1:-1)*(.3+Math.abs(s(t*14))*.9));A.root.userData.yoff=Math.abs(s(t*7))*.05;break;
   default:J.head.rotation.z=s(t*1.5)*.1;
  }
 }
}
