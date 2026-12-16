// ===== PERSONAGENS =====
const actors={};
function makeActor(id,o){
  const ch=makeToon({height:(o.height||.9)*1.32,top:o.shirt,pants:o.pants,shoe:o.shoe,skin:o.skin||'#f6d2b0',hairc:o.hairc||'#2b1b12',
    hair:o.hair||(o.fem?(o.bun?'bun':'long'):'short'),suit:!!o.gravata,tie:o.gravata,skirt:o.skirt,pig:o.pig,bow:o.bow,hat:o.capc,glasses:o.glasses,beard:o.beard,mustache:o.mustache,sleeves:o.sleeves});
  const J=ch.joints;
  const phone=new THREE.Mesh(new RoundedBoxGeometry(.075,.14,.022,2,.01),M('#1b1d2a'));phone.position.set(0,-.05,.05);phone.rotation.set(0,0,0);phone.visible=false;const scr=new THREE.Mesh(new THREE.PlaneGeometry(.06,.115),new THREE.MeshBasicMaterial({color:'#7fd0ff'}));scr.position.set(0,0,.012);phone.add(scr);const scr2=scr.clone();scr2.rotation.y=Math.PI;scr2.position.z=-.012;phone.add(scr2);J.handR.add(phone);
  const violin=new THREE.Group();violin.visible=false;J.handL.add(violin);box(violin,.07,.26,.04,'#a0522d',[0,0,.03],[0,0,0],.02);box(violin,.02,.18,.02,'#222',[0,.19,.03],[0,0,0],.01);
  const crate=new THREE.Group();crate.visible=false;J.chest.add(crate);cyl(crate,.17,.04,'#ffffff',[0,-.06,.25],20);cyl(crate,.15,.14,'#7a4a2a',[0,.03,.25],20);cyl(crate,.152,.03,'#fff3e0',[0,.11,.25],20);sph(crate,.03,'#e53935',[0,.14,.25]);
  const parts={armL:J.armL,armR:J.armR,legL:J.legL,legR:J.legR,head:J.head,tronco:J.spine};
  const root=ch.root;root.visible=false;scene.add(root);
  const A={id,root,ch,parts,grin:!!o.grin,phone,violin,J,crate};root.updateMatrixWorld(true);
  {const v=new THREE.Vector3();J.legL.getWorldPosition(v);A.hip0=v.y;J.footL.getWorldPosition(v);A.ank=v.y;const s=root.scale.x;A.L1=J.shinL.position.length()*s;A.L2=J.footL.position.length()*s;}
  actors[id]=A;return A;
}
makeActor('caio',{shirt:'#e86a4a',pants:'#3b4a6b',shoe:'#f4f1ea',hairc:'#2b1b12',height:.9});
makeActor('caioP',{shirt:'#9ac8f0',pants:'#9ac8f0',shoe:'#d8d8e8',hairc:'#2b1b12',height:.9});
makeActor('caioT',{shirt:'#33405a',pants:'#33405a',shoe:'#222',hairc:'#2b1b12',gravata:'#c93c3c',height:.9});
makeActor('mae',{shirt:'#ee8fbf',pants:'#7a5a8a',shoe:'#a05a3a',hairc:'#d9d9d9',bun:true,height:.8,fem:true,skirt:'#7a5a8a'});
makeActor('alvaro',{shirt:'#8a6a3a',pants:'#4a4a4a',shoe:'#3a2a1a',hairc:'#e6e6e6',capc:'#7a5a3a',hair:'bald',mustache:'#eeeeee',height:.84,skin:'#efc29a'});
makeActor('marcelo',{shirt:'#33405a',pants:'#33405a',shoe:'#222',gravata:'#c93c3c',hairc:'#222',height:.97});
makeActor('rita',{shirt:'#4cae5a',pants:'#2b3550',shoe:'#fff',hairc:'#7a3a22',height:.86,fem:true,skirt:'#2e7d3a',bow:null});
makeActor('estag',{shirt:'#4aa3df',pants:'#555',shoe:'#fff',hairc:'#c8935a',height:.8});
makeActor('ze',{shirt:'#7a6a55',pants:'#4a4238',shoe:'#3a2a1a',hairc:'#5a4a3a',beard:'#5a4a3a',height:.86,skin:'#e8b58a'});
makeActor('tato',{shirt:'#3fae7a',pants:'#2b3550',shoe:'#fff',hairc:'#1b1612',height:.95});
makeActor('bia',{shirt:'#ffd23f',pants:'#d85c9a',shoe:'#d8382f',hairc:'#7a4a2b',pig:true,height:.52,headScale:1.1,fem:true,skirt:'#d85c9a',bow:'#ff4f8b'});
makeActor('ex1',{shirt:'#4aa3df',pants:'#3a3a4a',shoe:'#fff',hairc:'#2b1b12',height:.88});
makeActor('ex2',{shirt:'#e86a4a',pants:'#556',shoe:'#333',hairc:'#c8935a',height:.84});
makeActor('ex3',{shirt:'#7fcf6a',pants:'#665a8a',shoe:'#fff',hair:'bald',hairc:'#5a4a3a',height:.9});
makeActor('ex4',{shirt:'#f5c542',pants:'#2b3550',shoe:'#a05a3a',hairc:'#7a4a2b',height:.8});
makeActor('ex5',{shirt:'#b48bff',pants:'#3a3a4a',shoe:'#fff',hairc:'#1b1612',height:.86,fem:true,skirt:'#6a4aaf'});
makeActor('ex6',{shirt:'#ff8a3d',pants:'#2b3550',shoe:'#333',hairc:'#c8935a',height:.9,glasses:true});
makeActor('ex7',{shirt:'#2e8a8a',pants:'#555',shoe:'#fff',hairc:'#3b2a1e',height:.84,fem:true,hair:'bun',skirt:'#1f5f5f'});
makeActor('ex8',{shirt:'#e8e0cf',pants:'#4a4238',shoe:'#3a2a1a',hairc:'#bdbdbd',height:.82,skin:'#e8b58a'});
makeActor('ex9',{shirt:'#d8382f',pants:'#2b3550',shoe:'#fff',hairc:'#2b1b12',height:.6,skin:'#c98e62'});
makeActor('ex10',{shirt:'#4cae5a',pants:'#3a3a4a',shoe:'#fff',hairc:'#7a3a22',height:.88,fem:true,skirt:'#2e7d3a',skin:'#c98e62'});
makeActor('ex11',{shirt:'#33405a',pants:'#33405a',shoe:'#222',gravata:'#3a7ad9',hairc:'#222',height:.92,skin:'#a8714a'});
makeActor('ex12',{shirt:'#ffd23f',pants:'#555',shoe:'#fff',hairc:'#1b1612',height:.58,pig:true,fem:true,skirt:'#4a90d9'});
makeActor('ex13',{shirt:'#ff6b8b',pants:'#2b3550',shoe:'#fff',hairc:'#5a3a22',height:.86,fem:true,skirt:'#c94a6b',skin:'#a8714a'});
makeActor('ex14',{shirt:'#7a8a9a',pants:'#3a3a4a',shoe:'#222',hairc:'#3b2a1e',height:.9,beard:'#3b2a1e'});

makeActor('armando',{shirt:'#ee7a5a',pants:'#3b4a6b',shoe:'#f4f1ea',hairc:'#2b1b12',mustache:'#2b1b12',height:.98});
makeActor('lucio',{shirt:'#4aa3df',pants:'#3a3a4a',shoe:'#fff',hairc:'#3b2a1e',height:.84});
