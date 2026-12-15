import * as THREE from 'three';
import {register,bx,wheel,mesh,sphere,mat,tris} from './kit.js';
const MODELS={
 benzin:{brand:'BENZIN',name:'KOMPAKT',L:4.2,W:1.76,H:1.48,wb:2.6,kind:'hatch',color:'#bb6b49'},
 id3:{brand:'VW',name:'ID.3',L:4.26,W:1.81,H:1.57,wb:2.77,kind:'electric',color:'#93b5c7'},
 modely:{brand:'TESLA',name:'MODEL Y',L:4.75,W:1.92,H:1.62,wb:2.89,kind:'electric',color:'#e2e7e8'},
 dolphin_eu:{brand:'BYD',name:'DOLPHIN',L:4.29,W:1.77,H:1.57,wb:2.70,kind:'electric',color:'#83b9b1'},
 kwid:{brand:'RENAULT',name:'KWID',L:3.68,W:1.58,H:1.47,wb:2.42,kind:'kwid',color:'#e87838'},
 mobi:{brand:'FIAT',name:'MOBI',L:3.57,W:1.63,H:1.50,wb:2.30,kind:'mobi',color:'#dfe5e8'},
 venue:{brand:'HYUNDAI',name:'VENUE',L:4.04,W:1.77,H:1.59,wb:2.52,kind:'suv',color:'#5075a0'},
 onix:{brand:'CHEVROLET',name:'ONIX',L:4.16,W:1.73,H:1.47,wb:2.55,kind:'hatch',color:'#c74438'},
 hb20:{brand:'HYUNDAI',name:'HB20',L:4.02,W:1.72,H:1.47,wb:2.53,kind:'hatch',color:'#b5beca'},
 polo:{brand:'VW',name:'POLO TRACK',L:4.07,W:1.75,H:1.47,wb:2.57,kind:'hatch',color:'#eeeae2'},
 dolphin:{brand:'BYD',name:'DOLPHIN MINI',L:3.78,W:1.72,H:1.58,wb:2.50,kind:'electric',color:'#b5d561'},
 song:{brand:'BYD',name:'SONG PRO',L:4.74,W:1.86,H:1.71,wb:2.71,kind:'suv',color:'#6c8399'},
 haval:{brand:'HAVAL',name:'HAVAL H6',L:4.68,W:1.89,H:1.73,wb:2.74,kind:'suv',color:'#e7e9e9'},
 uno:{brand:'FIAT',name:'UNO MILLE',L:3.69,W:1.55,H:1.45,wb:2.36,kind:'box',color:'#c64a37'},
 kombi:{brand:'VW',name:'KOMBI',L:4.50,W:1.72,H:1.98,wb:2.40,kind:'van',color:'#e9e3cf'},
 hilux:{brand:'TOYOTA',name:'HILUX',L:5.32,W:1.85,H:1.81,wb:3.09,kind:'pickup',color:'#bcc4c9'},
 s10:{brand:'CHEVROLET',name:'S10',L:5.36,W:1.87,H:1.79,wb:3.09,kind:'pickup',color:'#557187'},
 ranger:{brand:'FORD',name:'RANGER',L:5.37,W:1.92,H:1.89,wb:3.27,kind:'pickup',color:'#b66d40'},
 corolla:{brand:'TOYOTA',name:'COROLLA HYBRID',L:4.63,W:1.78,H:1.46,wb:2.70,kind:'sedan',color:'#aeb6c1'},
 corollacross:{brand:'TOYOTA',name:'COROLLA CROSS',L:4.46,W:1.83,H:1.62,wb:2.64,kind:'suv',color:'#b3bfc6'}
};
const textures=new Map();
function texture(kind,text,color='#eeeeee'){
 const key=kind+text+color;if(textures.has(key))return textures.get(key);
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.clearRect(0,0,512,256);x.strokeStyle=color;x.fillStyle=color;x.lineWidth=13;x.lineJoin='round';x.lineCap='round';
 const line=p=>{x.beginPath();p.forEach((v,i)=>i?x.lineTo(...v):x.moveTo(...v));x.stroke();};
 const oval=(cx,cy,rx,ry)=>{x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);x.stroke();};
 if(kind==='logo'){
 if(text==='RENAULT'){line([[256,30],[335,128],[256,226],[177,128],[256,30]]);line([[256,61],[310,128],[256,195],[202,128],[256,61]]);}
 else if(text==='VW'){oval(256,128,100,100);line([[200,58],[256,156],[312,58]]);line([[170,107],[211,200],[256,131],[301,200],[342,107]]);}
 else if(text==='CHEVROLET'){x.fillStyle='#d8b05d';x.beginPath();[[214,78],[313,78],[299,107],[388,107],[366,157],[281,157],[267,184],[168,184],[182,157],[101,157],[123,107],[200,107]].forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill();x.stroke();}
 else if(text==='TOYOTA'){oval(256,128,128,74);oval(256,128,44,71);oval(256,99,103,29);}
 else if(text==='HYUNDAI'){oval(256,128,133,76);line([[223,78],[190,181]]);line([[318,78],[283,181]]);line([[210,130],[300,130]]);}
 else if(text==='FORD'){x.fillStyle='#1f4e8b';x.beginPath();x.ellipse(256,128,170,85,0,0,Math.PI*2);x.fill();x.stroke();x.fillStyle='#ffffff';x.font='italic bold 103px Georgia';x.textAlign='center';x.textBaseline='middle';x.fillText('Ford',256,128);}
 else{x.font='bold '+(text==='HAVAL'?'91':'116')+'px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,128);}
 }else{x.fillStyle='#f2f1ea';x.fillRect(0,0,512,256);x.fillStyle='#17354a';x.fillRect(0,0,512,35);x.font='bold '+(text.length>10?'43':'65')+'px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,143,490);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;textures.set(key,t);return t;
}
function badge(g,brand,x,y,z,w,h,rear=false,kind='logo'){
 const t=texture(kind,brand,kind==='logo'&&brand==='BYD'?'#14252f':'#eeeeee');if(!t)return;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false,toneMapped:false}));m.position.set(x,y,z);if(rear)m.rotation.y=Math.PI;m.castShadow=false;g.add(m);
}
function cabin(g,p,w,h,zfront,zback,roofFront,roofBack){
 // Sloped glass and roof; front is +Z. All panels form one physical car group.
 const base=.83,top=h-.055;
 bx(g,p,w*.94,.08,Math.abs(roofFront-roofBack),0,top,(roofFront+roofBack)/2,.035);
 const pane=(verts,color)=>tris(g,color,[[verts[0],verts[1],verts[2]],[verts[0],verts[2],verts[3]]]);
 const a=w*.47,b=w*.40;
 pane([[-a,base,zfront],[a,base,zfront],[b,top,roofFront],[-b,top,roofFront]],'#263e50');
 pane([[-a,base,zback],[-b,top,roofBack],[b,top,roofBack],[a,base,zback]],'#304859');
 for(const s of [-1,1]){
  pane([[s*a,base,zfront],[s*b,top,roofFront],[s*b,top,roofBack],[s*a,base,zback]],'#324e61');
  bx(g,p,.055,top-base,.11,s*w*.45,base,(roofFront+roofBack)/2,.018);
  bx(g,p,.075,.06,Math.abs(zfront-zback),s*w*.47,base,(zfront+zback)/2,.018);
  bx(g,p,.18,.12,.19,s*(w/2+.065),.90,zfront-.08,.04);
 }
}
register('veiculo_financas',{category:'veiculos',label:'Veículo identificado por modelo',description:'Modelos editoriais originais com marca, placa e carroceria distintas.',params:{modelo:['kwid','modelo'],color:[null,'cor'],rodagem:[null,'intervalo e distância de rodagem'],desmontagem:[null,'keyframes da vista explodida']},make(g,p){
 const m=MODELS[p.modelo]||MODELS.kwid,C=p.color||m.color,{L,W,H,wb}=m;const pickup=m.kind==='pickup',van=m.kind==='van',electric=m.kind==='electric',box=m.kind==='box';
 const radius=pickup?.39:van?.30:.30;const lower=pickup?.43:.26;
 bx(g,'#252b30',W*.94,.19,L+.025,0,lower,0,.07);
 bx(g,C,W,.57,L,0,lower+.13,0,box||van?.045:.16);
 if(van){
  bx(g,C,W*.97,H-.75,L*.95,0,.76,-.02,.12);
  for(const s of [-1,1])for(let i=0;i<4;i++)bx(g,'#354c59',.018,.60,.64,s*W*.488,1.21,1.48-i*.94,.045);
  bx(g,'#334b5a',W*.42,.65,.025,-W*.23,1.20,L*.478,.04);bx(g,'#334b5a',W*.42,.65,.025,W*.23,1.20,L*.478,.04);
 }else{
  const f=L*(pickup?.25:.27),b=pickup?-L*.12:-L*(m.kind==='sedan'?.27:.39);
  cabin(g,C,W,H,f,b,f-.35,b+.16);
  if(pickup){bx(g,'#22292d',W*.83,.06,L*.29,0,.87,-L*.32,.02);for(const s of [-1,1])bx(g,C,.10,.22,L*.34,s*W*.46,.84,-L*.31,.03);}
 }
 const z=L/2+.018;
 const grilleY=pickup?.78:.56, grilleH=m.kind==='suv'||pickup?.36:.23;
 if(!electric)bx(g,'#151d24',W*.61,grilleH,.035,0,grilleY-grilleH/2,z,.04);
 bx(g,'#18242b',W*.67,.17,.045,0,lower+.03,z+.018,.035);
 if(m.kind==='kwid'){
  for(const s of [-1,1]){bx(g,'#e7f5ff',W*.24,.045,.035,s*W*.34,.82,z,.012);bx(g,'#1b2730',W*.23,.22,.035,s*W*.34,.47,z,.04);bx(g,'#e8ecdf',W*.16,.12,.05,s*W*.34,.52,z+.025,.025);}
 }else if(van){for(const s of [-1,1])mesh(sphere(.13,14,10),'#f5efd9',{pos:[s*W*.33,.72,z+.035],scale:[1,1,.3],parent:g});}
 else{for(const s of [-1,1]){
  const lamp=bx(g,'#eef8ff',W*(electric?.23:.21),electric?.10:.15,.04,s*W*.34,pickup?1.01:.75,z+.014,.035);lamp.rotation.z=electric?s*.20:0;
  if(pickup&&m.brand==='FORD')bx(g,'#eaf6ff',.04,.28,.04,s*W*.43,.83,z+.02,.01);
 }}
 if(m.kind==='suv'){
  if(m.brand==='BYD')for(let i=0;i<4;i++)bx(g,'#aebbc3',W*.53,.018,.025,0,grilleY-.12+i*.075,z+.035,.005);
  else for(let i=-3;i<=3;i++)bx(g,'#667b88',.035,grilleH*.80,.022,i*.13,grilleY-grilleH*.4,z+.035,.006);
 }
 // Authentic brand placement on front and rear; model plate keeps identification legible.
 badge(g,m.brand,0,van?1.02:pickup?.84:electric?.79:grilleY,z+.06,van?.40:.32,van?.26:.19);
 badge(g,m.name,0,lower+.16,z+.049,.66,.16,false,'plate');
 badge(g,m.brand,0,.77,-L/2-.028,.30,.18,true);badge(g,m.name,0,.46,-L/2-.03,.65,.15,true,'plate');
 for(const s of [-1,1]){
  bx(g,'#a52e30',van?.15:W*.20,van?.29:.12,.04,s*W*.36,van?.6:.76,-L/2-.016,.02);
  for(const rz of [-wb/2,wb/2])wheel(g,s*(W/2-.01),radius,rz,radius,.18);
  for(const dz of [-.5,.42])bx(g,'#d4dade',.028,.045,.16,s*(W/2+.003),.79,dz,.01);
  if(pickup||m.kind==='suv'||m.kind==='kwid')bx(g,'#252b30',.038,.10,L*.65,s*W/2,lower+.10,0,.02);
 }
 if(m.kind==='mobi')bx(g,'#19232a',W*.84,.49,.024,0,.94,-L/2-.015,.035);
 if(electric){bx(g,'#a32532',W*.84,.045,.032,0,.92,-L/2-.022,.015);for(const s of [-1,1])bx(g,'#192930',.05,.06,L*.38,s*W*.38,H-.01,-.31,.02);}
 if(p.rodagem||p.desmontagem){
  const pieces=g.children.map(o=>({o,base:o.position.clone(),delta:new THREE.Vector3(o.position.x===0?0:Math.sign(o.position.x)*.24,o.position.y>1? .65:o.position.y>.7?.24:0,o.position.z>1?.38:o.position.z<-1?-.30:0)}));
  g.userData.update=t=>{
    if(p.rodagem){const [a,b,d]=p.rodagem;let u=Math.max(0,Math.min(1,(t-a)/(b-a)));u=u*u*(3-2*u);g.traverse(o=>{if(o.userData.wheelRadius)o.rotation.x=u*d/o.userData.wheelRadius;});}
    if(p.desmontagem){const ks=p.desmontagem;let k=ks[0][1];for(let i=1;i<ks.length;i++){if(t>=ks[i][0])k=ks[i][1];else{let u=Math.max(0,Math.min(1,(t-ks[i-1][0])/(ks[i][0]-ks[i-1][0])));u=u*u*(3-2*u);k=ks[i-1][1]+u*(ks[i][1]-ks[i-1][1]);break;}}for(const v of pieces)v.o.position.copy(v.base).addScaledVector(v.delta,k);}
  };
 }
 g.userData.model={id:p.modelo,brand:m.brand,name:m.name};
}});
