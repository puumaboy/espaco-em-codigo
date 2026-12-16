// ===== CENÁRIOS ESTILO22 =====
const gate={};
function bedBuild(g){box(g,1.5,.3,2.5,'#8a5a3b',[-1.8,.15,-1.4],[0,0,0],.05);box(g,1.4,.28,2.3,'#fff',[-1.8,.44,-1.4],[0,0,0],.12);box(g,.9,.14,.45,'#fff',[-1.8,.64,-2.35],[0,0,0],.07);box(g,1.6,1.0,.12,'#6b4428',[-1.8,.7,-2.6],[0,0,0],.03);}
// QUARTO
const quarto=mk('quarto','#cfe3f5');
room(quarto,{floor:texWood('#d6a86a','#c99a5c',30,30),wall:'#bcd8f2',wain:'#8fb6dd',base:'#fff'});
bedBuild(quarto);
box(quarto,.9,.7,.7,'#8a5a3b',[.3,.35,-2.5]);lamp(quarto,.9,-2.5);box(quarto,.24,.03,.14,'#222',[.1,.72,-2.4],[0,0,.0],.01);
let quartoPane=windowDeco(quarto,3,2.5,-3,2.2,2.2,false,'#ffd23f');
box(quarto,2.2,.02,1.6,'#e86a4a',[.2,.01,.2],[0,0,0],.005);plant(quarto,-5,-2.2,1.1);frameImg(quarto,-.8,3.2,-2.95,.9,.65,'#ffd9a0','#e86a4a');box(quarto,1.6,2.2,.12,'#8a5a3b',[6,1.1,-2.9]);
const quartoNoite=texGrad('#0b1538','#26398a',true,true),quartoDia=texGrad('#8fd2ff','#eaf7ff'),quartoAlvorada=texGrad('#ffb38a','#ffe9b8');
// COZINHA
const cozinha=mk('cozinha','#ffe9b8');
room(cozinha,{floor:texTile('#f6ead2','#e8d8b4',30,30),wall:'#ffe3a8',wain:'#6fc3a0',base:'#fff'});
const cozPane=windowDeco(cozinha,-2.2,2.5,-3,2.0,1.6,false,'#e86a4a');
const geladeira=new THREE.Group();geladeira.position.set(4.2,0,-2.2);cozinha.add(geladeira);box(geladeira,1.3,2.8,1,'#f1f1f1',[0,1.4,0],[0,0,0],.06);box(geladeira,.05,.8,.05,'#999',[.5,1.6,.55],[0,0,0],.01);
const quadroTex=canvasTex(512,640,()=>{});
plane(geladeira,1.1,1.4,quadroTex.t,[0,1.6,.52]);
const PROMS=['Vir no meu aniversário','Consertar o chuveiro','Me levar no médico','Vir tomar café','Ligar no domingo','Trocar a lâmpada da sala','Almoço do Dia das Mães','Ir na missa comigo','Arrumar a pia','Me ensinar o celular','Passar no Natal','Levar o cachorro no vet','Pintar o portão','Ver o jogo comigo','Buscar o remédio','Visitar a tia Cida'];
function drawQuadro(state){quadroTex.redraw((x,w,h)=>{x.fillStyle='#fffdf0';x.fillRect(0,0,w,h);x.strokeStyle='#8a5a3b';x.lineWidth=10;x.strokeRect(5,5,w-10,h-10);
  if(state==='virado'){x.fillStyle='#d8c8a8';x.fillRect(0,0,w,h);x.strokeStyle='#a08060';x.strokeRect(5,5,w-10,h-10);return;}
  x.fillStyle='#c93c3c';x.font=font(42);x.textAlign='center';x.fillText('PROMESSAS DO CAIO',w/2,66);
  x.textAlign='left';x.font='600 25px "Comic Sans MS","DejaVu Sans",sans-serif';
  for(let i=0;i<PROMS.length;i++){const y=112+i*30;x.strokeStyle='#e3cfc8';x.lineWidth=2;x.beginPath();x.moveTo(36,y+8);x.lineTo(w-36,y+8);x.stroke();
    x.strokeStyle='#c93c3c';x.lineWidth=3;x.strokeRect(42,y-16,20,20);x.fillStyle='#b8302a';x.fillText(PROMS[i],76,y+2);}
  const cy=112+3*30;
  if(state==='visto'||state==='ok'){x.strokeStyle='#d8201f';x.lineWidth=7;x.lineCap='round';x.beginPath();x.moveTo(40,cy-8);x.lineTo(52,cy+6);x.lineTo(74,cy-26);x.stroke();}
  if(state==='apagado'){x.fillStyle='rgba(225,190,180,.75)';x.beginPath();x.ellipse(56,cy-6,26,16,-.3,0,7);x.fill();}
  x.fillStyle='#8a6a60';x.font='600 20px "DejaVu Sans",sans-serif';x.fillText('... e mais 31',76,112+16*30+4);});}
const mesaC=new THREE.Group();mesaC.position.set(-.5,0,-.8);cozinha.add(mesaC);box(mesaC,2.2,.1,1.2,'#8a5a3b',[0,.52,0]);for(const sx of [-1,1])for(const sz of [-1,1])cyl(mesaC,.06,.52,'#6b4428',[sx*.95,.26,sz*.45],8);
for(const sx of [-1,1]){box(mesaC,.5,.08,.5,'#c8643c',[sx*1.55,.19,0],[0,0,0],.03);box(mesaC,.08,.55,.5,'#c8643c',[sx*(1.55+.22),.47,0],[0,0,0],.03);for(const lx of [-.2,.2])for(const lz of [-.2,.2])cyl(mesaC,.025,.17,'#7a3a22',[sx*1.55+lx,.085,lz],6);}
const bolo=new THREE.Group();bolo.position.set(0,.57,0);mesaC.add(bolo);cyl(bolo,.28,.2,'#f5d08a',[0,.1,0],24);cyl(bolo,.29,.05,'#8a4a2b',[0,.22,0],24);sph(bolo,.06,'#d8382f',[0,.3,0]);
for(const x of [-.7,.7])cyl(mesaC,.12,.05,'#fff',[x,.59,.3],16);
box(cozinha,3,.9,.8,'#e8e0cf',[-5.5,.45,-2.5]);box(cozinha,3.2,.1,.9,'#c9b88a',[-5.5,.95,-2.5]);cyl(cozinha,.3,.4,'#999',[-6.2,1.17,-2.5],16);plant(cozinha,6.5,-2,1);
// RUA RESIDENCIAL (dia/noite)
function ruaBuild(name,night){
  const g=mk(name,night?'#0a1030':'#a9ddff',30,80);
  const sky=new THREE.Mesh(new THREE.PlaneGeometry(120,40),new THREE.MeshBasicMaterial({map:night?texGrad('#070d28','#26357a',true,true):texGrad('#7fcfff','#f3fbff')}));sky.position.set(0,12,-30);g.add(sky);
  const rd=new THREE.Mesh(new THREE.PlaneGeometry(60,60),SM(texAsph(30,30),.9));rd.rotation.x=-Math.PI/2;rd.receiveShadow=true;g.add(rd);
  const cal=new THREE.Mesh(new THREE.BoxGeometry(60,.18,3.8),SM(texPave(30,1.9,night),.8));cal.position.set(0,.09,-1.1);cal.receiveShadow=true;g.add(cal);
  box(g,60,.24,.3,night?'#8a889a':'#e4e4e6',[0,.12,.95]);box(g,60,.02,.12,night?'#a89a40':'#f2c230',[0,.011,1.18]);for(let i=-12;i<=12;i++)box(g,1.1,.02,.14,'#f5f0d8',[i*2.2,.01,5]);
  const cores=night?['#3a3a70','#44406e','#2f4a70','#4a3a60']:['#ffd9a0','#bfe6ff','#ffb3a0','#c8f0c0','#f5e0ff','#ffe6a0'];
  for(let i=-6;i<=6;i++){const h=4+((i*7)%4+4)%4*1.1;const b=new THREE.Mesh(new THREE.BoxGeometry(3.6,h,2.6),SM(texFacade(cores[(i+6)%cores.length],night?'#ffd27a':'#ffe9a0'),.9));b.position.set(i*3.9,h/2,-5.6);g.add(b);box(g,3.8,.3,2.8,'#8a5a3b',[i*3.9,h+.05,-5.6],[0,0,0],.02);}
  // casa do Seu Álvaro + portão + muro
  box(g,4.4,2.6,.4,night?'#7a6a5a':'#e8d3a0',[-1.2,1.3,-3.1]);box(g,7,.2,.5,'#8a5a3b',[0,.1,-3.1]);
  box(g,4,.1,4,'#2a6a3a',[0,.02,-2.5]);
  const gt=new THREE.Group();gt.position.set(1.4,0,-2.7);g.add(gt);
  const folhas=[];for(const sx of [-1,1]){const f=new THREE.Group();f.position.set(sx*.65,0,0);gt.add(f);folhas.push(f);for(let i=0;i<6;i++)box(f,.09,1.3,.06,'#3a9a50',[(i-2.5)*.11,.7,0],[0,0,0],.01);box(f,.7,.08,.07,'#3a9a50',[0,.3,0],[0,0,0],.01);box(f,.7,.08,.07,'#3a9a50',[0,1.1,0],[0,0,0],.01);}
  gt.userData.folhas=folhas;for(const sx of [-1,1]){box(gt,.25,1.6,.3,'#d9c9a0',[sx*1.3,.8,0],[0,0,0],.03);}
  const camp=box(gt,.14,.16,.08,'#aaa',[1.15,1.0,.16],[0,0,0],.02);gt.userData.camp=camp;
  box(g,3.2,.9,.3,night?'#7a6a5a':'#d9c9a0',[-3.3,.45,-2.7]);box(g,3.2,.9,.3,night?'#7a6a5a':'#d9c9a0',[5.4,.45,-2.7]);
  gate[name]=gt;
  for(const sx of [-8,8]){const ar=new THREE.Group();ar.position.set(sx,0,-1.6);g.add(ar);cyl(ar,.2,1.9,'#7a4a2b',[0,.95,0],10);sph(ar,1.1,night?'#2f7a40':'#4cae5a',[0,2.6,0]);sph(ar,.7,night?'#3a8a4a':'#5fc46a',[.5,3.2,.2]);}
  for(const lx of [-7.2,5.5]){cyl(g,.06,3.4,'#444',[lx,1.7,.6],8);const lamp=sph(g,.22,'#fff3c0',[lx,3.5,.6]);lamp.material=new THREE.MeshBasicMaterial({color:'#fff3c0'});if(night){const cone=new THREE.Mesh(new THREE.ConeGeometry(1.6,3.3,28,1,true),new THREE.MeshBasicMaterial({color:'#ffe9a0',transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}));cone.position.set(lx,1.85,.6);g.add(cone);}}
  const car=new THREE.Group();car.position.set(-1,0,3.3);g.add(car);box(car,2.8,.7,1.3,'#d8382f',[0,.55,0],[0,0,0],.2);box(car,1.5,.6,1.2,'#bfe6ff',[-.1,1.1,0],[0,0,0],.18);for(const [x,z] of [[-.9,.65],[.9,.65],[-.9,-.65],[.9,-.65]]){const w=cyl(car,.27,.2,'#222',[x,.27,z],18);w.rotation.x=Math.PI/2;}car.visible=false;g.userData.car=car;
  // café
  {const bn=new THREE.Group();bn.position.set(2.6,0,-2.2);g.add(bn);box(bn,1.8,.08,.5,'#8a5a3b',[0,.19,0]);box(bn,1.8,.4,.07,'#8a5a3b',[0,.48,-.24]);for(const sx of [-1,1])box(bn,.08,.19,.5,'#3a3a40',[sx*.8,.095,0]);}
  const cafe=new THREE.Group();cafe.position.set(-4.6,0,-.2);g.add(cafe);cyl(cafe,.45,.06,'#fff',[0,.62,0],20);cyl(cafe,.05,.62,'#555',[0,.31,0],8);for(const sx of [-1,1]){cyl(cafe,.2,.06,'#d8382f',[sx*.8,.33,0],14);cyl(cafe,.03,.33,'#555',[sx*.8,.165,0],6);}cyl(cafe,.07,.1,'#fff',[.15,.7,0],12);cyl(cafe,.07,.1,'#fff',[-.18,.7,.05],12);cafe.visible=false;g.userData.cafe=cafe;
  const mesaZ=new THREE.Group();mesaZ.position.set(-2,0,.1);g.add(mesaZ);box(mesaZ,2,.1,1,'#8a5a3b',[0,.62,0]);for(const sx of [-1,1])cyl(mesaZ,.06,.62,'#6b4428',[sx*.85,.31,0],8);for(const [x,c] of [[-.6,'#fff'],[0,'#fff'],[.6,'#fff']]){cyl(mesaZ,.2,.04,c,[x,.7,0],16);}sph(mesaZ,.15,'#d9a066',[-.6,.79,0]);sph(mesaZ,.15,'#f5e0a0',[0,.79,0]);sph(mesaZ,.15,'#d8382f',[.6,.79,0]);mesaZ.visible=false;g.userData.mesa=mesaZ;
  return g;}
const ruaDia=ruaBuild('rua',false),ruaNoite=ruaBuild('ruaN',true);
// ESCRITÓRIO
const escr=mk('escr','#e8eef5');
room(escr,{floor:texTile('#d7dde6','#c9d0db',30,30),wall:'#eef2f8',wain:'#5b7fb5',base:'#fff',lights:[-6,-2,2,6]});
windowDeco(escr,-6.5,2.6,-3,2.4,2.0,false,'#8fb6dd');windowDeco(escr,6.5,2.6,-3,2.4,2.0,false,'#8fb6dd');
function mesaTrab(x,z,big){box(escr,big?2.6:1.8,.1,big?1.1:.9,'#a67c52',[x,.52,z]);for(const sx of [-1,1])box(escr,.1,.52,big?1:.8,'#7a5a3a',[x+sx*(big?1.2:.8),.26,z]);box(escr,.55,.36,.05,'#2b2f3a',[x+.62,.86,z-.2],[0,-.5,0]);box(escr,.08,.18,.08,'#444',[x+.62,.66,z-.2]);box(escr,.6,.03,.22,'#e8e8ee',[x,.585,z+.12]);}
mesaTrab(-1.8,-1.3,false);mesaTrab(-4.2,-1.3,false);mesaTrab(.8,-1.3,false);mesaTrab(4,-1.7,true);
for(const x of [-1.8,-4.2,.8]){box(escr,.55,.1,.55,'#2b3550',[x,.18,-2.05],[0,0,0],.04);box(escr,.55,.55,.08,'#2b3550',[x,.5,-2.32],[0,0,0],.03);cyl(escr,.04,.14,'#444',[x,.07,-2.05],8);box(escr,.5,.04,.5,'#333',[x,.02,-2.05]);}
box(escr,1.2,1.3,.7,'#c9d0db',[-.5,.65,-2.55]);box(escr,.7,.25,.5,'#fff',[-.5,1.4,-2.55],[0,0,0],.04);const papel=box(escr,.5,.02,.4,'#fff',[-.5,1.55,-2.2],[0,0,0],.005);papel.visible=false;
plant(escr,7.5,-2,1.2);plant(escr,-7.8,-2,1.2);
{const cl=canvasTex(128,128,(x,w,h)=>{x.fillStyle='#fff';x.beginPath();x.arc(64,64,60,0,7);x.fill();x.strokeStyle='#222';x.lineWidth=5;x.beginPath();x.moveTo(64,64);x.lineTo(64,22);x.moveTo(64,64);x.lineTo(92,64);x.stroke();});plane(escr,.9,.9,cl.t,[1.8,3.6,-2.9]);}
// FÁBRICA
const fabrica=mk('fabrica','#f6e2b8');
room(fabrica,{floor:texTile('#d9d2c4','#c9c1b0',30,30),wall:'#f3dca6',wain:'#d98a4a',base:'#fff',lights:[-6,-2,2,6]});
windowDeco(fabrica,-6.5,2.6,-3,2.4,2.0,false,'#ffe08a');windowDeco(fabrica,6.5,2.6,-3,2.4,2.0,false,'#ffe08a');
for(const x of [-5,5]){box(fabrica,1.2,.7,5,'#5a6270',[x,.35,-5],[0,0,0],.05);box(fabrica,1.0,.06,4.8,'#2b2f3a',[x,.73,-5]);for(let k=0;k<4;k++)box(fabrica,.5,.4,.5,'#b98a52',[x,.96,-6.6+k*1.2],[0,0,0],.04);}
for(let k=0;k<3;k++)for(let j=0;j<2;j++)box(fabrica,.9,.7,.8,'#c99a62',[-1.3+k*1.0,.35+j*.7,-3.7],[0,0,0],.04);
box(fabrica,3.2,.9,.14,'#8a4a2a',[0,3.5,-2.95],[0,0,0],.04);
// PRAÇA
const praca=mk('praca','#aee0ff',30,80);
{const g=praca;const sky=new THREE.Mesh(new THREE.PlaneGeometry(120,40),new THREE.MeshBasicMaterial({map:texGrad('#7fcfff','#f3fbff')}));sky.position.set(0,12,-30);g.add(sky);
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(60,60),SM(T(64,64,(x,w,h)=>{x.fillStyle='#6fbf5a';x.fillRect(0,0,w,h);const r=rndf(4);for(let i=0;i<120;i++){x.fillStyle=r()>.5?'#7bcc66':'#5fae4c';x.fillRect(r()*w,r()*h,2,3);}},30,30),.95));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;g.add(gr);
 const pa=new THREE.Mesh(new THREE.BoxGeometry(60,.06,3.4),SM(texPave(30,1.7,false),.8));pa.position.set(0,.03,.6);g.add(pa);
 for(let i=-4;i<=4;i++){const h=5+((i*5)%4+4)%4;const b=new THREE.Mesh(new THREE.BoxGeometry(3.6,h,2.6),SM(texFacade(['#ffd9a0','#bfe6ff','#ffb3a0','#c8f0c0'][(i+4)%4],'#ffe9a0'),.9));b.position.set(i*4.4,h/2,-9);g.add(b);}
 for(const [x,z,s] of [[-7,-3,1.3],[6,-4,1.5],[2,-6,1.2],[-3.5,-6,1.4],[8,-1,1]]){const ar=new THREE.Group();ar.position.set(x,0,z);g.add(ar);cyl(ar,.25*s,2*s,'#7a4a2b',[0,s,0],10);sph(ar,1.2*s,'#4cae5a',[0,2.8*s,0]);sph(ar,.8*s,'#5fc46a',[.6*s,3.4*s,.2]);}
 const bench=new THREE.Group();bench.position.set(-3.6,0,-1.6);g.add(bench);box(bench,2,.1,.6,'#8a5a3b',[0,.18,0]);box(bench,2,.45,.08,'#8a5a3b',[0,.5,-.3]);for(const sx of [-1,1])box(bench,.1,.18,.6,'#444',[sx*.9,.09,0]);
 const mz=new THREE.Group();mz.position.set(-1.6,0,.3);g.add(mz);box(mz,2.2,.1,1,'#fff',[0,.62,0]);for(const sx of [-1,1])cyl(mz,.06,.62,'#888',[sx*.95,.31,0],8);for(const [x,c] of [[-.7,'#d9a066'],[-.2,'#fff'],[.3,'#f5e0a0'],[.8,'#d8382f']]){cyl(mz,.2,.04,'#fff',[x,.7,0],16);sph(mz,.15,c,[x,.79,0]);}cyl(mz,.08,.2,'#ffe14d',[1,.77,.3],12);mz.visible=false;g.userData.mesa=mz;
 for(const lx of [-5.5,5]){cyl(g,.06,3.4,'#444',[lx,1.7,-1],8);sph(g,.2,'#fff3c0',[lx,3.5,-1]);}
 const ch=new THREE.Group();g.add(ch);}
// TEATRO
const teatro=mk('teatro','#2a0f1e',25,60);
room(teatro,{floor:texWood('#5a2a2a','#4a2222',30,30),wall:'#6b1f2e',wain:'#4a1420',base:'#2a0f18',ceil:'#2a0f18',lights:[]});
box(teatro,12,.7,3,'#7a4a2b',[0,.35,-1.4]);
for(const sx of [-1,1]){box(teatro,1.6,4.5,.4,'#b0182c',[sx*4.8,2.4,-2.7],[0,0,0],.1);}box(teatro,12,.8,.4,'#b0182c',[0,4.7,-2.7],[0,0,0],.1);
box(teatro,8,4,.1,'#7d1424',[0,2.4,-2.9]);
{const cone=new THREE.Mesh(new THREE.ConeGeometry(2.2,5,32,1,true),new THREE.MeshBasicMaterial({color:'#fff2c0',transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}));cone.position.set(0,2.9,-1.1);cone.rotation.x=Math.PI;teatro.add(cone);}
const spot=new THREE.SpotLight('#fff0c0',60,16,.5,.5);spot.position.set(0,7,2);spot.target.position.set(0,.7,-1.2);teatro.add(spot);teatro.add(spot.target);
for(let r=0;r<4;r++)for(let c=-5;c<=5;c++){if(Math.abs(c)<.4)continue;box(teatro,.7,.1,.6,'#b0182c',[c*.9,.31,1.4+r*1.3],[0,0,0],.03);box(teatro,.7,.62,.12,'#8c1223',[c*.9,.62,1.1+r*1.3],[0,0,0],.04);box(teatro,.06,.3,.6,'#5a0a14',[c*.9-.36,.15,1.4+r*1.3]);}
// APARTAMENTO
const apto=mk('apto','#f2e7d2');
room(apto,{floor:texWood('#c59a62','#b88a52',30,30),wall:'#f4eadb',wain:'#d9b98a',base:'#fff',lights:[-4,0,4]});
windowDeco(apto,3.6,2.5,-3,2.2,2.0,true,'#d8382f');
for(const [x,z,s,c] of [[-4,-2.2,.9,'#c8935a'],[-3.1,-2.3,.8,'#d9a66a'],[-4,-2.2+0,.6,'#b07a48'],[2,-2.2,.8,'#c8935a'],[-1.2,-2.3,.9,'#b07a48'],[5.4,-2,1,'#d9a66a']])crate(apto,x,0,z,s,c);
crate(apto,-3.8,.9,-2.2,.6,'#d9a66a');
box(apto,2.6,.7,1,'#4a90d9',[.5,.35,-2.3],[0,0,0],.1);box(apto,2.6,.9,.3,'#3b78bd',[.5,.95,-2.65],[0,0,0],.1);
for(let i=0;i<6;i++)box(apto,2.2,.25,.55,'#8a5a3b',[-5.8+0,.12+i*.0,0]).visible=false;
for(let i=0;i<7;i++)box(apto,2.2,.3,.5,'#9a6a3c',[6.2,.15+i*.4,-2.6+i*.0-.0],[0,0,0],.02).position.set(6.2,.15+i*.4,-2.2+i*.28);
// referência para beats

// ÔNIBUS
const onibus=mk('onibus','#9ec8ea',30,70);
room(onibus,{floor:texAsph?texWood('#7d8590','#6f7882',30,30):null,wall:'#d8dde4',wain:'#aab2bd',base:'#fff',ceil:'#eef1f5',lights:[-3,0,3]});
{const sc=canvasTex(1024,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8fd2ff');g.addColorStop(1,'#ffe3b0');x.fillStyle=g;x.fillRect(0,0,w,h);const cols=['#f2b8a2','#b8d8f2','#f6e3a4','#c8e6b8','#e6b8d8'];let px=0;while(px<w){const bw=70+((px*7)%60),bh=90+((px*13)%110);x.fillStyle=cols[(px/70|0)%5];x.fillRect(px,h-bh,bw,bh);x.fillStyle='rgba(60,80,120,.45)';for(let yy=h-bh+14;yy<h-16;yy+=26)for(let xx=px+10;xx<px+bw-14;xx+=22)x.fillRect(xx,yy,10,14);px+=bw+6;}});
 sc.t.wrapS=THREE.RepeatWrapping;sc.t.repeat.set(1,1);const win=new THREE.Mesh(new THREE.PlaneGeometry(7.2,1.5),new THREE.MeshBasicMaterial({map:sc.t}));win.position.set(0,2.35,-2.9);onibus.add(win);onibus.userData.sc=sc.t;
 box(onibus,7.5,.12,.2,'#3a3f4a',[0,3.15,-2.88]);box(onibus,7.5,.12,.2,'#3a3f4a',[0,1.58,-2.88]);for(const px of [-3.6,-1.2,1.2,3.6])box(onibus,.12,1.6,.2,'#3a3f4a',[px,2.35,-2.88]);
 box(onibus,7,.14,.62,'#2f6fb0',[0,.16,-2.5],[0,0,0],.04);box(onibus,7,.7,.12,'#2f6fb0',[0,.55,-2.8],[0,0,0],.04);
 for(const px of [-2.4,2.4]){cyl(onibus,.04,3.3,'#c9ced6',[px,1.65,-1.2]);}box(onibus,7,.06,.06,'#c9ced6',[0,3.2,-1.2]);
 for(const px of [-2.2,-.9,.9,2.2]){box(onibus,.12,.5,.04,'#e8c24a',[px,2.9,-1.2]);}
}

// LOJA (padaria / mercado)
const loja=mk('loja','#f3e6cf',30,70);
room(loja,{floor:texTile('#e9dcc4','#dccdb2',30,30),wall:'#f6ecd8',wain:'#c97b4a',base:'#fff',ceil:'#fbf6ec',lights:[-3,0,3]});
{const g=loja;box(g,3.2,.6,.7,'#b5653a',[0,.3,-.6],[0,0,0],.03);box(g,3.3,.06,.8,'#f2e3c7',[0,.63,-.6]);
 const pao=new THREE.Group();g.add(pao);for(let i=0;i<7;i++){const p=sph(pao,.09,'#d99a4a',[-1.2+i*.4,.71,-.6]);p.scale.set(1.6,.8,1);}g.userData.pao=pao;
 for(const sx of [-1,1]){for(let k=0;k<3;k++){box(g,2.4,.05,.45,'#8a5a3b',[sx*3.2,.6+k*.6,-2.6]);}box(g,.06,1.9,.45,'#6b4428',[sx*3.2-1.2,.95,-2.6]);box(g,.06,1.9,.45,'#6b4428',[sx*3.2+1.2,.95,-2.6]);}
 const cheio=new THREE.Group();g.add(cheio);const cols=['#e94f4f','#f6c344','#4fa3e9','#5fc46a','#f08a3c'];for(const sx of [-1,1])for(let k=0;k<3;k++)for(let i=0;i<8;i++)box(cheio,.22,.3,.3,cols[(i+k)%5],[sx*3.2-1.0+i*.28,.78+k*.6,-2.6],[0,0,0],.02);g.userData.cheio=cheio;
 {const pl=canvasTex(512,128,(x,w,h)=>{x.fillStyle='#c0392b';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 70px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('MERCADO',w/2,h/2);});g.userData.placa=plane(g,2.4,.6,pl.t,[0,2.9,-2.95]);const mk=(tx,c)=>canvasTex(512,128,(x,w,h)=>{x.fillStyle=c;x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 64px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(tx,w/2,h/2);}).t;g.userData.pl={m:pl.t,f:mk('FARMÁCIA','#1f8a4c'),l:mk('LIVRARIA','#7a3b8f')};}
}

// BANHEIRO
const banheiro=mk('banheiro','#d7eef3');
room(banheiro,{floor:texTile('#eef6f8','#cfe3ea',30,30),wall:'#cfe8ef',wain:'#ffffff',base:'#fff'});
{const g=banheiro;const sk=new THREE.Group();sk.position.set(.4,-.2,0);g.add(sk);
 // pia de pedestal
 cyl(sk,.16,.78,'#f4f7f8',[.5,.39,-1.5],18);
 box(sk,.9,.14,.62,'#ffffff',[.5,.85,-1.5],[0,0,0],.08);
 box(sk,.66,.05,.42,'#d3e3ea',[.5,.93,-1.5],[0,0,0],.03);
 cyl(sk,.035,.16,'#b8c2c8',[.5,1.02,-1.72],12);
 box(sk,.05,.05,.2,'#b8c2c8',[.5,1.1,-1.64],[0,0,0],.015);
 box(sk,.07,.06,.07,'#9aa5ab',[.36,1.0,-1.72],[0,0,0],.02);box(sk,.07,.06,.07,'#9aa5ab',[.64,1.0,-1.72],[0,0,0],.02);
 // espelho
 box(g,1.9,1.4,.07,'#ffffff',[.5,2.35,-2.93],[0,0,0],.03);
 const mir=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.2),new THREE.MeshBasicMaterial({map:texGrad('#cfeaf7','#eaf7fc')}));mir.position.set(.5,2.35,-2.88);g.add(mir);
 const br=new THREE.Mesh(new THREE.PlaneGeometry(.18,1.3),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.35}));br.position.set(.1,2.35,-2.87);br.rotation.z=.4;g.add(br);
 // vaso de escovas, saboneteira
 cyl(sk,.06,.13,'#4fa3e9',[1.15,1.0,-1.72],12);box(sk,.02,.2,.02,'#e86a4a',[1.15,1.12,-1.72],[0,0,.15],.005);box(sk,.02,.2,.02,'#5fc46a',[1.17,1.12,-1.72],[0,0,-.12],.005);
 box(sk,.22,.05,.14,'#ffd23f',[-.1,.97,-1.7],[0,0,0],.02);
 // vaso sanitário
 box(g,.6,.4,.5,'#ffffff',[-3.4,.2,-2.4],[0,0,0],.08);cyl(g,.3,.12,'#ffffff',[-3.4,.46,-2.25],24);box(g,.6,.7,.24,'#ffffff',[-3.4,.75,-2.8],[0,0,0],.06);
 // toalha
 box(g,.9,.05,.05,'#b8c2c8',[2.6,1.7,-2.9],[0,0,0],.01);box(g,.7,1.0,.04,'#4fa3e9',[2.6,1.2,-2.88],[0,0,0],.04);
 // box / cortina
 box(g,.06,3.2,.06,'#b8c2c8',[4.6,1.6,-2.8],[0,0,0],.01);box(g,2.6,.06,.06,'#b8c2c8',[5.9,3.2,-2.8],[0,0,0],.01);
 for(let i=0;i<5;i++)box(g,.5,2.8,.05,i%2?'#f6c344':'#ffe9a8',[4.9+i*.5,1.6,-2.75],[0,0,0],.04);
 plant(g,-5.5,-2.3,.9);
 const agua=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.14,10),new THREE.MeshBasicMaterial({color:'#9fe1ff',transparent:true,opacity:.85}));agua.position.set(.5,.99,-1.55);agua.visible=false;sk.add(agua);
 const agua2=new THREE.Mesh(new THREE.CylinderGeometry(.04,.02,.05,10),new THREE.MeshBasicMaterial({color:'#cfefff',transparent:true,opacity:.7}));agua2.position.set(.5,.95,-1.55);agua2.visible=false;sk.add(agua2);
 g.userData.agua=agua;g.userData.agua2=agua2;}
const casaN=mk('casaN','#0a1030',40,120);
{const g=casaN;
 const sky=new THREE.Mesh(new THREE.PlaneGeometry(200,70),new THREE.MeshBasicMaterial({map:texGrad('#050a22','#2a3a85',true,true)}));sky.position.set(0,16,-45);g.add(sky);
 {const pts=[];for(let i=0;i<140;i++)pts.push((Math.random()-.5)*110,6+Math.random()*28,-42);const gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));g.add(new THREE.Points(gm,new THREE.PointsMaterial({color:'#fff6d8',size:.35,sizeAttenuation:true})));}
 const moon=new THREE.Mesh(new THREE.SphereGeometry(2,24,16),new THREE.MeshBasicMaterial({color:'#fff3c8'}));moon.position.set(-17,19,-40);g.add(moon);
 box(g,120,.3,80,'#15301f',[0,-.15,-10]);
 box(g,1.7,.05,14,'#6a6478',[0,.03,9]);
 box(g,8.2,3.2,5,'#cfa97c',[0,1.6,0]);box(g,8.2,3.0,5,'#dcbd90',[0,4.7,0]);box(g,8.6,.25,5.4,'#7a5a3a',[0,3.2,0]);
 box(g,9,.45,6,'#8a3b2b',[0,6.4,0]);box(g,6.6,.45,5.2,'#9c4634',[0,6.85,0]);box(g,4,.4,4.6,'#a85040',[0,7.25,0]);
 box(g,1.3,2.3,.14,'#6b4428',[0,1.15,2.55]);sph(g,.07,'#e8c050',[.4,1.1,2.66]);
 const glowTex=canvasTex(128,128,(x,w,h)=>{const gr=x.createRadialGradient(w/2,h/2,4,w/2,h/2,w/2);gr.addColorStop(0,'rgba(255,225,130,1)');gr.addColorStop(.45,'rgba(255,200,90,.45)');gr.addColorStop(1,'rgba(255,190,80,0)');x.fillStyle=gr;x.fillRect(0,0,w,h);});
 const win=[];
 const WP=[[-2.5,1.8,1.5,1.2],[2.5,1.8,1.5,1.2],[-2.6,4.9,1.5,1.2],[0,4.9,1.5,1.2],[2.6,4.9,1.5,1.2],[0,2.75,1.0,.45]];
 for(const [x,y,w,h] of WP){box(g,w+.3,h+.3,.12,'#f4efe4',[x,y,2.54]);
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:'#1b2552'}));pane.position.set(x,y,2.62);g.add(pane);
  box(g,.06,h,.05,'#f4efe4',[x,y,2.66]);box(g,w,.06,.05,'#f4efe4',[x,y,2.66]);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(w*3.2,h*3.4),new THREE.MeshBasicMaterial({map:glowTex.t,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));gl.position.set(x,y,2.9);gl.visible=false;g.add(gl);win.push({pane,glow:gl});}
 g.userData.win=win;
 for(const sx of [-1,1]){const t=new THREE.Group();t.position.set(sx*7.5,0,1.5);g.add(t);cyl(t,.25,2,'#5a3a22',[0,1,0],10);sph(t,1.4,'#1f5a35',[0,3,0]);sph(t,.9,'#2a7040',[.4,4,.2]);}
 for(let i=-6;i<=6;i++){if(Math.abs(i)<1)continue;box(g,.12,.9,.12,'#e8e0d0',[i*1.1,.45,6.2]);}box(g,14,.1,.1,'#e8e0d0',[0,.75,6.2]);
}

const sceneOrder=['fabrica','banheiro','casaN','loja','onibus','quarto','cozinha','rua','ruaN','escr','praca','teatro','apto'];
