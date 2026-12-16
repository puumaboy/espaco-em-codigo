// ===== PROPS estilo23 =====
const PK={};
function pkDef(kind,n,build){const pool=[];for(let i=0;i<n;i++){const g=new THREE.Group();g.visible=false;scene.add(g);build(g,i);addOutlines(g,.008,.02);pool.push(g);}PK[kind]=pool;}
const UCOLS=['#e8453c','#4a90d9','#ffd23f','#3fae7a','#b48bff','#ff8a3d','#2b3550','#ff6b8b'];
pkDef('guarda',18,(g,i)=>{const c=UCOLS[i%UCOLS.length];cyl(g,.015,.8,'#8a5a3b',[0,.4,0],6);const cn=new THREE.Mesh(new THREE.ConeGeometry(.5,.25,10),M(c));cn.position.set(0,.78,0);cn.rotation.z=(i%2?.35:-.3);g.add(cn);const h=cyl(g,.03,.14,'#444',[0,.02,0],6);g.rotation.z=0;g.userData.tilt=(i%2?1:-1)*(.9+(i%3)*.15);});
pkDef('pneu',10,(g,i)=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.26,.1,12,22),M('#222'));t.rotation.x=Math.PI/2;t.position.y=.1;g.add(t);cyl(g,.15,.05,'#aab',[0,.08,0],14);});
pkDef('copo',4,(g,i)=>{g.userData.big=1;const c=cyl(g,.055,.13,'#ffffff',[0,.065,0],12);cyl(g,.06,.025,'#6b4428',[0,.14,0],12);cyl(g,.057,.05,'#8a5a3b',[0,.06,0],12);});
pkDef('poca',3,(g,i)=>{const p=cyl(g,.55,.012,'#7fc4ff',[0,.012,0],24);p.scale.set(1.3,1,1);const r=cyl(g,.4,.014,'#b8e2ff',[0,.016,0],24);r.scale.set(1.2,1,.9);});
pkDef('onibus',2,(g,i)=>{box(g,3.4,1.1,1.1,'#e8453c',[0,.75,0],[0,0,0],.12);box(g,3.42,.2,1.12,'#ffffff',[0,.45,0],[0,0,0],.03);box(g,3.45,.04,1.15,'#ffd23f',[0,1.2,0],[0,0,0],.01);
 for(let k=-3;k<=3;k++){box(g,.4,.4,1.12,'#7fc4ff',[k*.45-.0,.95,0],[0,0,0],.04);}
 const sk=['#f6d2b0','#c98e62','#e8b58a','#a8714a'];const cl=['#4aa3df','#4cae5a','#ffd23f','#b48bff','#ff8a3d','#2b3550'];
 for(let k=-3;k<=3;k++)for(const z of [-.32,.32]){sph(g,.11,sk[(k+z*5+9|0)%4],[k*.45,.92,z*1.0]);sph(g,.08,cl[(k+4)%6],[k*.45,.78,z*1.0],[1.2,.7,1]);}
 for(const x of [-1.1,1.1])for(const z of [-.55,.55])cyl(g,.24,.16,'#222',[x,.24,z],14).rotation.x=Math.PI/2;
 box(g,.12,.3,.5,'#fff3c0',[1.72,.55,0],[0,0,0],.03);});
pkDef('carro',1,(g,i)=>{box(g,2.8,.7,1.3,'#d8382f',[0,.55,0],[0,0,0],.2);box(g,1.5,.6,1.2,'#bfe6ff',[-.1,1.1,0],[0,0,0],.18);for(const x of [-.9,.9])for(const z of [-.65,.65])cyl(g,.27,.2,'#222',[x,.27,z],14).rotation.x=Math.PI/2;box(g,.12,.2,.5,'#fff3c0',[1.4,.55,0],[0,0,0],.03);});
pkDef('papel',10,(g,i)=>{for(let k=0;k<7;k++)box(g,.42,.018,.3,'#ffffff',[(k%2?.01:-.01),.01+k*.019,0],[0,k*.04,0],.004);box(g,.3,.004,.02,'#7a9ad8',[0,.15,.06]);});
pkDef('imp',3,(g,i)=>{box(g,.5,.24,.4,'#cfd4dc',[0,.12,0],[0,0,0],.04);box(g,.34,.02,.22,'#fff',[0,.26,.12],[-.3,0,0],.004);box(g,.12,.02,.04,'#d8382f',[.16,.2,.2]);});
const monTex=canvasTex(128,80,(x,w,h)=>{x.fillStyle='#1b4fd0';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 18px sans-serif';x.textAlign='center';x.fillText('ERRO',w/2,34);x.fillText(':(',w/2,60);});
pkDef('mon',4,(g,i)=>{box(g,.58,.38,.05,'#222',[0,.34,0],[0,0,0],.02);plane(g,.5,.3,monTex.t,[0,.34,.03]);box(g,.06,.18,.06,'#444',[0,.09,0]);box(g,.24,.02,.14,'#444',[0,.01,0]);});
pkDef('prato',3,(g,i)=>{cyl(g,.19,.02,'#ffffff',[0,.01,0],20);const r=sph(g,.09,'#fffdf0',[-.05,.06,0],[1.2,.6,1]);sph(g,.06,'#6b3a1f',[.07,.05,.04],[1.2,.5,1]);cyl(g,.06,.015,'#ffd23f',[.02,.04,-.08],14);});
pkDef('pratov',2,(g,i)=>{cyl(g,.19,.02,'#ffffff',[0,.01,0],20);cyl(g,.12,.005,'#efe9dc',[0,.022,0],20);});
pkDef('panela',3,(g,i)=>{cyl(g,.16,.13,'#aab3c2',[0,.065,0],22);cyl(g,.165,.02,'#7d8798',[0,.14,0],22);cyl(g,.04,.03,'#4a5160',[0,.17,0],12);});
pkDef('suco',1,(g,i)=>{cyl(g,.055,.13,'#ff9a3d',[0,.065,0],12);});
// ponto de ônibus
function addPonto(g){const s=new THREE.Group();s.position.set(-1.6,0,-1.9);g.add(s);box(s,2.6,.08,1.1,'#2f6fb0',[0,2.3,0],[0,0,0],.03);for(const sx of [-1,1]){box(s,.07,2.3,.07,'#aab2bd',[sx*1.2,1.15,.45]);box(s,.07,2.3,.07,'#aab2bd',[sx*1.2,1.15,-.45]);}box(s,2.4,1.5,.05,'#bfe6ff',[0,1.4,-.5],[0,0,0],.01).material=new THREE.MeshBasicMaterial({color:'#bfe6ff',transparent:true,opacity:.35,depthWrite:false});box(s,1.6,.08,.4,'#8a5a3b',[0,.45,-.3]);for(const sx of [-1,1])box(s,.06,.45,.4,'#444',[sx*.7,.22,-.3]);
 cyl(g,.04,2.6,'#555',[1.2,1.3,-.2],8);{const pl=canvasTex(256,128,(x,w,h)=>{x.fillStyle='#2f6fb0';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='bold 54px sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('ÔNIBUS',w/2,h/2);});plane(g,.9,.45,pl.t,[1.2,2.3,-.15]);}}
addPonto(scenes.rua.g);addPonto(scenes.ruaN.g);
// atores extras
makeActor('marcelo2',{shirt:'#33405a',pants:'#33405a',shoe:'#222',gravata:'#c93c3c',hairc:'#222',height:.97});
makeActor('bebe',{shirt:'#ffd7e6',pants:'#ffd7e6',shoe:'#fff',hairc:'#7a4a2b',height:.4,headScale:1.3});
function PROPS(t,t0,sp){
 for(const k in PK)PK[k].forEach(g=>g.visible=false);const cnt={};
 if(!sp.pr)return;
 for(const e of sp.pr){const [kind,x,y,z,ry,pop,ex]=e;const pool=PK[kind];if(!pool)continue;const i=cnt[kind]=(cnt[kind]||0);cnt[kind]++;const g=pool[i];if(!g)continue;const o=ex||{};const dt=t-t0-(pop||0);if(dt<0)continue;g.visible=true;
  let px=x+(o.vx||0)*(t-t0),py=y;if(o.stopX!==undefined)px=Math.min(px,o.stopX);if(o.fall){py=Math.max(o.ground||0,y-4.9*dt*dt);}
  const s=o.fall?1:(dt<.35?(1+.3*Math.sin(Math.min(1,dt/.35)*Math.PI))*Math.min(1,dt/.2):1);
  g.position.set(px,py,z);g.rotation.set(0,D(ry||0),kind==='guarda'?(g.userData.tilt||0):D(o.rz||0));g.scale.setScalar((o.sc||(kind==='copo'?1.7:1))*s);}
}
function drawExtra(t,sp,t0,b){
  if(sp.tags){for(const tg of sp.tags){const A=actors[tg[0]];if(!A||!A.root.visible)continue;const dt=t-t0-(tg[3]||0);if(dt<0)continue;const hp=new THREE.Vector3();A.J.head.getWorldPosition(hp);hp.y+=(tg[4]!=null?tg[4]:.62);hp.project(cam);const x=(hp.x*.5+.5)*W,y=(-hp.y*.5+.5)*H;
    let txt=tg[1];if(Array.isArray(txt)){const k=Math.min(1,dt/(tg[5]||4));txt=Math.round(txt[0]+(txt[1]-txt[0])*k);}
    const lab=txt+' h';const s=Math.min(1,dt*6);const pop=s<1?(1.25-.25*s)*s:1;ctx.save();ctx.translate(x,y);ctx.scale(pop*(tg[6]||1),pop*(tg[6]||1));ctx.font='900 54px "Liberation Sans",Arial,sans-serif';const bw=ctx.measureText(lab).width+44,bh=78;
    ctx.fillStyle='rgba(15,18,30,.92)';ctx.strokeStyle=tg[2]||'#ffd23f';ctx.lineWidth=6;ctx.beginPath();ctx.roundRect(-bw/2,-bh/2,bw,bh,22);ctx.fill();ctx.stroke();
    ctx.fillStyle=tg[2]||'#ffd23f';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(lab,0,3);ctx.restore();}}
 const dt=t-t0;
 // medidor
 let mb=null;for(let k=b;k>=0;k--){if(BEATS[k].mult!==undefined){mb=BEATS[k];break;}}
 if(mb&&!sp.nomult){ctx.save();const x0=W-300,y0=22;ctx.fillStyle='rgba(18,16,24,.9)';ctx.beginPath();ctx.roundRect(x0,y0,276,104,16);ctx.fill();ctx.strokeStyle=mb.multCol||'#ff4d4d';ctx.lineWidth=4;ctx.stroke();ctx.fillStyle='#cfd3dc';ctx.font='800 22px "Liberation Sans",Arial,sans-serif';ctx.textAlign='left';ctx.fillText(mb.multLab||'PROBLEMAS',x0+20,y0+34);ctx.fillStyle=mb.multCol||'#ff4d4d';ctx.font='900 56px "Liberation Sans",Arial,sans-serif';ctx.textAlign='right';ctx.fillText(mb.mult,x0+256,y0+88);ctx.restore();}
 if(sp.rain){ctx.save();ctx.fillStyle='rgba(30,50,90,.18)';ctx.fillRect(0,0,W,H);ctx.strokeStyle='rgba(200,225,255,.65)';ctx.lineWidth=2;for(let i=0;i<110;i++){const s=((i*97.3)%1000)/1000;const x=((i*131.7+t*220)%(W+200))-100;const y=((i*57.1+t*900*(.6+s))%(H+100))-50;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-14,y+46);ctx.stroke();}ctx.restore();}
 if(sp.alert){const a=(Math.sin(t*14)>0?.28:.0);ctx.save();ctx.fillStyle='rgba(255,40,40,'+a+')';ctx.fillRect(0,0,W,H);ctx.restore();}
 if(sp.splash&&dt<.9){ctx.save();const a=Math.max(0,1-dt/.9);ctx.fillStyle='rgba(110,185,255,'+(.45*a)+')';ctx.fillRect(0,0,W,H);ctx.fillStyle='rgba(220,240,255,'+a+')';for(let i=0;i<26;i++){const ang=i*2.4,r=80+dt*420*(.5+(i%5)/5);ctx.beginPath();ctx.arc(W/2+Math.cos(ang)*r,H*.5+Math.sin(ang)*r*.7-dt*60,6+(i%4)*3,0,7);ctx.fill();}ctx.restore();}
 if(sp.stamp){const ds=dt-(sp.stampAt||.15);if(ds>=0){ctx.save();const p=Math.min(1,ds*6);const sc=(1.6-.6*p)*(1+Math.sin(ds*5)*.015);ctx.globalAlpha=Math.min(1,ds*8);ctx.translate(W*(sp.stampX||.5),H*(sp.stampY||.40));ctx.rotate(-.1);ctx.scale(sc,sc);ctx.font='900 '+(sp.stampSz||150)+'px "Liberation Sans",Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=22;ctx.strokeStyle='#0b0713';ctx.fillStyle=sp.stampCol||'#ff4d4d';ctx.strokeText(sp.stamp,0,0);ctx.fillText(sp.stamp,0,0);ctx.restore();}}
}
