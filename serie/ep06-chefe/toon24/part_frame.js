// ===== QUADRO =====
const CLIPTXT0=['Amanhã eu te ligo.','Semana que vem a gente se vê.','Domingo eu passo aí, juro.','Prometo!','Prometo!','Prometo que eu vou ficar rico!','Prometo entregar em cinco minutos!','Prometo!','Prometo!','Prometo!','Prometo.','Tato… prometo que a gente nunca mais briga.','Prometo!','Prometo ser alguém que cumpre.','Eu sei.','Prometo.','Eu disse que vinha.','Hoje eu vim.','Eu errei.','Desculpa.','Bia… qual é o nome da música?','Quero.','Prometo.'];
const NARR=TLN.filter(e=>e.type==='n');const CL=TLN.filter(e=>e.type==='c');
const SEGS=await (await fetch('./asr_final.json')).json();
const TAKES=(()=>{const b=new Set();for(const e of TLN)b.add(+e.t0.toFixed(3));for(const e of TLN)if(e.type==='n'&&e.t1-e.t0>7)for(const g of SEGS)if(g.t0>e.t0+2.5&&g.t0<e.t1-1.5)b.add(+g.t0.toFixed(3));for(const e of TLN)if(e.type==='c')b.add(+(e.t1+.25).toFixed(3));
  const a=[...b].sort((x,y)=>x-y);const out=[0];for(const x of a)if(x-out[out.length-1]>=1.4)out.push(x);return out;})();
function takeAt(t){let lo=0,hi=TAKES.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(TAKES[m]<=t)lo=m;else hi=m-1;}return {k:lo,t0:TAKES[lo],t1:TAKES[lo+1]||DUR};}
const NT={};NARR.forEach(e=>NT[e.i]=e);
const presets=[[0,.12,3.1],[1.6,.15,2.6],[-1.2,.08,2.2],[.9,-.28,2.2],[0,.6,4.9],[-1.7,.12,2.6],[.3,.04,1.6],[2.5,.35,3.7],[.15,3.4,.7],[1.5,2.3,1.9]];
const EX={
 rua:[['ex1',-7.5,.9,70,'idle'],['ex2',7.5,.4,-70,'talk'],['ex5',0,-1.35,0,'walk',.55],['ex6',4,-1.55,0,'walk',-.45],['ex9',-3,-1.4,0,'walk',.5],['ex8',6.4,-2.3,0,'idle']],
 ruaN:[],
 praca:[['ex1',4.5,.6,-60,'talk'],['ex2',5.4,.5,-120,'idle'],['ex3',1.5,-3,10,'idle'],['ex5',-6,-.45,0,'walk',.45],['ex12',3.2,-2.2,0,'happy'],['ex13',4.1,-2.0,-30,'idle'],['ex8',-1,-.6,0,'walk',-.3]],
 teatro:[['ex1',.9,1.45,180,'sit'],['ex2',-.9,2.75,180,'sit'],['ex3',2.7,1.45,180,'sit'],['ex4',-3.6,4.05,180,'sit'],['ex5',-2.7,1.45,180,'sit'],['ex6',1.8,2.75,180,'sit'],['ex7',-.9,1.45,180,'sit'],['ex8',3.6,2.75,180,'sit'],['ex9',-2.7,2.75,180,'sit'],['ex10',.9,4.05,180,'sit'],['ex11',-1.8,4.05,180,'sit'],['ex12',2.7,4.05,180,'sit'],['ex13',-3.6,2.75,180,'sit'],['ex14',3.6,1.45,180,'sit']],
 escr:[['ex6',6.0,-1.8,-120,'talk'],['ex7',5.3,-1.6,60,'idle'],['ex11',3.4,-.4,-30,'idle']],
 quarto:[],cozinha:[],apto:[],loja:[],onibus:[]};
const CAIOS=['caio','caioP','caioT','armando'];
const v3=(a)=>new THREE.Vector3(...a);
function beatAt(t){let li=0;for(const e of NARR)if(e.t0<=t)li=e.i;let b=0;for(let k=0;k<BEATS.length;k++)if(BEATS[k].l<=li)b=k;return {b,li};}
function wrap(ctx2,text,maxW){const words=text.split(' ');const lines=[];let cur='';for(const w of words){const test=cur?cur+' '+w:w;if(ctx2.measureText(test).width>maxW&&cur){lines.push(cur);cur=w;}else cur=test;}if(cur)lines.push(cur);return lines;}
const grainPat=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');const im=x.createImageData(128,128);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}x.putImageData(im,0,0);return ctx.createPattern(c,'repeat');})();
let lastQuadro='';

const PALMPTS=[[-.3,.75],[-.3,.5],[-.05,.5],[-.05,.25],[.25,.25],[.25,0],[-.15,0],[-.15,-.25],[.2,-.25],[.2,-.5],[-.05,-.5],[-.05,-.72]];
const GPSPTS=[[1,9],[1,7],[4,7],[4,5],[7,5],[7,8],[9,8],[9,5],[9,3],[6,3],[6,1],[3,1]];
function gpsPos(p){const n=GPSPTS.length-1;p=Math.max(0,Math.min(n,p));const i=Math.min(n-1,Math.floor(p)),f=p-i;const a=GPSPTS[i],b=GPSPTS[i+1];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];}
function drawGPS(t,sp,t0){const G=sp.gps;if(!G)return;const dt=t-t0;const sc=Math.min(1,dt*6);const q=Math.min(1,dt*.9);const r=G.r0+(G.r1-G.r0)*q,p=G.p0+(G.p1-G.p0)*q;
 const S=33,CW=330,CH=330,cx=W-CW-22,cy=26;
 ctx.save();ctx.globalAlpha=sc;ctx.shadowColor='rgba(0,0,0,.5)';ctx.shadowBlur=24;ctx.shadowOffsetY=8;ctx.fillStyle='#fff';ctx.beginPath();ctx.roundRect(cx-8,cy-8,CW+16,CH+16+54,30);ctx.fill();ctx.shadowColor='transparent';
 ctx.save();ctx.beginPath();ctx.roundRect(cx,cy,CW,CH,24);ctx.clip();ctx.translate(cx,cy);
 ctx.fillStyle='#eaf0e2';ctx.fillRect(0,0,CW,CH);
 const cols=['#dfe7d2','#e6e1d5','#d9dfe7','#e9e4cf'];
 for(let i=0;i<10;i++)for(let j=0;j<10;j++){ctx.fillStyle=cols[(i*7+j*13+((i*j)%3))%4];ctx.fillRect(i*S+4,j*S+4,S-8,S-8);}
 ctx.fillStyle='#a9d68a';ctx.fillRect(1*S+4,2*S+4,3*S-8,2*S-8);ctx.fillStyle='#8cc7e8';ctx.beginPath();ctx.ellipse(2.5*S,3*S,S*.7,S*.4,0,0,6.283);ctx.fill();
 ctx.fillStyle='#4a8a3a';ctx.font='900 12px "Liberation Sans",Arial,sans-serif';ctx.textAlign='center';ctx.fillText('PARQUE',2.5*S,2.55*S);
 ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#c9cfd6';ctx.lineWidth=13;ctx.beginPath();for(let k=0;k<=10;k++){ctx.moveTo(k*S,0);ctx.lineTo(k*S,CH);ctx.moveTo(0,k*S);ctx.lineTo(CW,k*S);}ctx.stroke();
 ctx.strokeStyle='#fff';ctx.lineWidth=8;ctx.beginPath();for(let k=0;k<=10;k++){ctx.moveTo(k*S,0);ctx.lineTo(k*S,CH);ctx.moveTo(0,k*S);ctx.lineTo(CW,k*S);}ctx.stroke();
 const n=GPSPTS.length-1,pt=(i)=>[GPSPTS[i][0]*S,GPSPTS[i][1]*S];
 ctx.save();ctx.setLineDash([3,14]);ctx.strokeStyle='#7a8696';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(...pt(0));for(let i=1;i<=n;i++)ctx.lineTo(...pt(i));ctx.stroke();ctx.restore();
 if(r>0){const full=Math.floor(r);const path=()=>{ctx.beginPath();ctx.moveTo(...pt(0));for(let i=1;i<=Math.min(n,full);i++)ctx.lineTo(...pt(i));if(full<n&&r>full){const a=pt(full),b=pt(full+1),f=r-full;ctx.lineTo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f);}};
  ctx.strokeStyle='#fff';ctx.lineWidth=15;path();ctx.stroke();ctx.strokeStyle='#2f7cf6';ctx.lineWidth=9;path();ctx.stroke();}
 const d=pt(n);ctx.fillStyle='#e53935';ctx.beginPath();ctx.arc(d[0],d[1]-16,15,0,6.283);ctx.fill();ctx.beginPath();ctx.moveTo(d[0]-9,d[1]-9);ctx.lineTo(d[0],d[1]+4);ctx.lineTo(d[0]+9,d[1]-9);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(d[0],d[1]-16,6,0,6.283);ctx.fill();
 const me=gpsPos(p);const mx=me[0]*S,my=me[1]*S;ctx.fillStyle='rgba(47,124,246,'+(.35-.2*((t*1.6)%1))+')';ctx.beginPath();ctx.arc(mx,my,14+((t*1.6)%1)*22,0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(mx,my,13,0,6.283);ctx.fill();ctx.fillStyle='#2f7cf6';ctx.beginPath();ctx.arc(mx,my,9,0,6.283);ctx.fill();
 ctx.fillStyle='#1b1b2b';ctx.font='900 13px "Liberation Sans",Arial,sans-serif';ctx.fillText('VOCÊ',mx,my+30);ctx.fillText('LIVRARIA',d[0]+(d[0]<80?32:0),d[1]+16);
 ctx.restore();
 const left=Math.max(0,GPSPTS.length-1-p);const km=Math.round(left);ctx.fillStyle='#1b1b2b';ctx.beginPath();ctx.roundRect(cx,cy+CH+6,CW,44,16);ctx.fill();ctx.fillStyle='#fff';ctx.font='900 26px "Liberation Sans",Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(km<=0?'CHEGOU':'GPS · FALTAM '+km+' KM',cx+CW/2,cy+CH+29);
 ctx.restore();}
function drawPalm(t,sp,t0){const P=sp.palm;if(!P)return;const dt=t-t0-(P.d||0);if(dt<0)return;const sc=Math.min(1,dt*6);
 ctx.save();
 if(P.v){ctx.fillStyle='rgba(8,6,14,'+(.62*sc)+')';ctx.fillRect(0,0,W,H);}
 ctx.translate(W/2,H*(P.y||.60));const k=(P.sc||.92)*(.8+.2*sc);ctx.scale(k,k);ctx.rotate(-.04);ctx.globalAlpha=sc;
 const skinG=ctx.createRadialGradient(-20,-70,20,0,-40,250);skinG.addColorStop(0,'#fbdcbc');skinG.addColorStop(.7,'#f1c29c');skinG.addColorStop(1,'#e2a982');
 
 // manga (moletom)
 const edge='#b97c56',cre='#d39a72';
 const FING=[[-81,190,-.07],[-27,218,-.02],[27,198,.03],[81,150,.11]];
 const shapes=()=>{ctx.beginPath();ctx.roundRect(-84,130,168,150,34);
  ctx.roundRect(-116,-110,232,290,64);
  for(const [x,len,ang] of FING){ctx.save();ctx.translate(x,-84);ctx.rotate(ang);ctx.roundRect(-26,-len,52,len+60,26);ctx.restore();}
  ctx.save();ctx.translate(-104,62);ctx.rotate(-.98);ctx.roundRect(-31,-150,62,196,31);ctx.restore();};
 ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=30;ctx.shadowOffsetY=12;
 ctx.lineJoin='round';ctx.strokeStyle=edge;ctx.lineWidth=11;shapes();ctx.stroke();ctx.shadowColor='transparent';
 ctx.fillStyle=skinG;shapes();ctx.fill();
 // manga do moletom
 ctx.fillStyle='#e86a4a';ctx.strokeStyle='#b8472b';ctx.lineWidth=5;ctx.beginPath();ctx.roundRect(-112,238,224,120,34);ctx.fill();ctx.stroke();ctx.strokeStyle='rgba(120,40,20,.35)';ctx.lineWidth=5;for(let x=-84;x<=84;x+=28){ctx.beginPath();ctx.moveTo(x,248);ctx.lineTo(x,290);ctx.stroke();}
 // dobras dos dedos
 ctx.strokeStyle=cre;ctx.lineWidth=3.5;ctx.lineCap='round';
 for(const [x,len,ang] of FING){ctx.save();ctx.translate(x,-84);ctx.rotate(ang);for(const f of [.36,.68]){ctx.beginPath();ctx.moveTo(-15,-len*f);ctx.quadraticCurveTo(0,-len*f+6,15,-len*f);ctx.stroke();}ctx.restore();}
 ctx.save();ctx.translate(-104,62);ctx.rotate(-.98);ctx.beginPath();ctx.moveTo(-18,-82);ctx.quadraticCurveTo(0,-75,18,-82);ctx.stroke();ctx.restore();
 // linhas da palma
 ctx.strokeStyle=cre;ctx.lineWidth=4.5;ctx.beginPath();ctx.moveTo(-92,-44);ctx.quadraticCurveTo(0,-76,96,-40);ctx.stroke();ctx.beginPath();ctx.moveTo(-96,2);ctx.quadraticCurveTo(0,-20,84,18);ctx.stroke();ctx.beginPath();ctx.moveTo(-58,-70);ctx.quadraticCurveTo(-108,30,-44,132);ctx.stroke();
 ctx.fillStyle='rgba(255,255,255,.16)';ctx.beginPath();ctx.ellipse(30,-20,46,70,.2,0,6.283);ctx.fill();ctx.fillStyle='rgba(190,120,80,.16)';ctx.beginPath();ctx.ellipse(-70,70,40,60,.5,0,6.283);ctx.fill();
 if(!P.e){
  const n=PALMPTS.length-1;const p=P.f+(P.t-P.f)*Math.min(1,dt*1.3);
  const pt=(i)=>[PALMPTS[i][0]*300,PALMPTS[i][1]*155+25];
  if(P.g){ctx.save();ctx.setLineDash([4,16]);ctx.strokeStyle='rgba(94,242,255,.35)';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(...pt(0));for(let i=1;i<=n;i++)ctx.lineTo(...pt(i));ctx.stroke();ctx.restore();}
  if(p>0){const full=Math.floor(p);let head=pt(0);const path=()=>{ctx.beginPath();ctx.moveTo(...pt(0));head=pt(0);for(let i=1;i<=Math.min(n,full);i++){head=pt(i);ctx.lineTo(...head);}if(full<n&&p>full){const a=pt(full),b=pt(full+1),f=p-full;head=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];ctx.lineTo(...head);}};
   ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle='rgba(94,242,255,.22)';ctx.lineWidth=34;path();ctx.stroke();ctx.strokeStyle='rgba(94,242,255,.45)';ctx.lineWidth=20;path();ctx.stroke();ctx.strokeStyle='#d9fbff';ctx.lineWidth=7;ctx.shadowColor='#5ef2ff';ctx.shadowBlur=26;path();ctx.stroke();ctx.restore();
   const dd=(P.g&&p<n)?pt(n):head;ctx.save();const gl=ctx.createRadialGradient(dd[0],dd[1],2,dd[0],dd[1],60);gl.addColorStop(0,'rgba(255,70,70,.55)');gl.addColorStop(1,'rgba(255,70,70,0)');ctx.fillStyle=gl;ctx.beginPath();ctx.arc(dd[0],dd[1],60,0,6.283);ctx.fill();ctx.fillStyle='#ff3b3b';ctx.shadowColor='#ff3b3b';ctx.shadowBlur=30;ctx.beginPath();ctx.arc(dd[0],dd[1],15+4*Math.sin(t*9),0,6.283);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(dd[0],dd[1],5,0,6.283);ctx.fill();ctx.restore();}
 }
 if(P.c){const r=64*Math.min(1,dt*1.2);ctx.save();ctx.strokeStyle='rgba(94,242,255,.3)';ctx.lineWidth=30;ctx.beginPath();ctx.arc(0,25,r,-1.57,-1.57+6.283*Math.min(1,dt*.9));ctx.stroke();ctx.strokeStyle='#d9fbff';ctx.lineWidth=9;ctx.shadowColor='#5ef2ff';ctx.shadowBlur=30;ctx.beginPath();ctx.arc(0,25,r,-1.57,-1.57+6.283*Math.min(1,dt*.9));ctx.stroke();ctx.restore();}
 if(P.T){ctx.fillStyle='#121018';ctx.strokeStyle='#3a3a4a';ctx.lineWidth=4;ctx.beginPath();ctx.roundRect(-102,196,204,70,22);ctx.fill();ctx.stroke();ctx.fillStyle='#5ef2ff';ctx.shadowColor='#5ef2ff';ctx.shadowBlur=14;ctx.font='900 48px "Liberation Sans",Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(P.T,0,231);}
 ctx.restore();
 if(P.v){ctx.save();ctx.textAlign='center';ctx.globalAlpha=sc;ctx.lineJoin='round';ctx.lineWidth=16;ctx.strokeStyle='#0b0713';
  P.v.forEach((l,i)=>{let fs=i?66:104;ctx.font='900 '+fs+'px "Liberation Sans",Arial,sans-serif';while(ctx.measureText(l).width>W-80&&fs>30){fs-=3;ctx.font='900 '+fs+'px "Liberation Sans",Arial,sans-serif';}ctx.fillStyle=i?'#ffffff':'#ffd23f';ctx.strokeText(l,W/2,H*.14+i*118);ctx.fillText(l,W/2,H*.14+i*118);});ctx.restore();}
}


let WGT=0;
function drawWgt(t,sp,t0){if(sp.weight===undefined)return;const dt=t-t0;const w0=sp.weight0===undefined?sp.weight:sp.weight0;const w=w0+(sp.weight-w0)*Math.min(1,dt*1.2);if(w<=0.005&&w0<=0.005)return;
 ctx.save();const x=26,y=H*.30,bw=46,bh=H*.30;ctx.shadowColor='rgba(0,0,0,.45)';ctx.shadowBlur=14;ctx.fillStyle='rgba(18,16,28,.88)';ctx.beginPath();ctx.roundRect(x-8,y-44,bw+16,bh+92,16);ctx.fill();ctx.shadowColor='transparent';
 ctx.fillStyle='#fff';ctx.font='900 17px "Liberation Sans",Arial,sans-serif';ctx.textAlign='center';ctx.fillText('PESO',x+bw/2,y-22);
 ctx.fillStyle='#2b2938';ctx.beginPath();ctx.roundRect(x,y,bw,bh,12);ctx.fill();
 const h=bh*Math.min(1,w),g=ctx.createLinearGradient(0,y+bh,0,y);g.addColorStop(0,'#5fe08a');g.addColorStop(.55,'#ffd23f');g.addColorStop(1,'#ff4b4b');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y+bh-h,bw,h,12);ctx.fill();
 ctx.fillStyle='#fff';ctx.font='900 20px "Liberation Sans",Arial,sans-serif';ctx.fillText(Math.round(w*80)+' kg',x+bw/2,y+bh+30);ctx.restore();}
function drawTag(t,sp,t0){const G=sp.tag;if(!G)return;const dt=t-t0;const sc=Math.min(1,dt*7);const dark=G.c==='dark',split=G.c==='split';
 const draw=(cx,cy,tt,ss,col)=>{ctx.save();ctx.translate(cx,cy-60);ctx.rotate(Math.sin(t*1.7+cx)*.07);ctx.scale((.85+.15*sc)*.78,(.85+.15*sc)*.78);ctx.globalAlpha=sc;
  ctx.strokeStyle='#8a6a2a';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-26);ctx.lineTo(0,10);ctx.stroke();
  ctx.shadowColor=col==='dark'?'rgba(255,60,60,.7)':'rgba(255,200,60,.8)';ctx.shadowBlur=26;ctx.fillStyle=col==='dark'?'#17151f':'#f6c344';ctx.strokeStyle=col==='dark'?'#d63b3b':'#b8860b';ctx.lineWidth=6;
  ctx.beginPath();ctx.moveTo(-150,28);ctx.lineTo(-120,6);ctx.lineTo(120,6);ctx.lineTo(150,28);ctx.lineTo(150,120);ctx.lineTo(-150,120);ctx.closePath();ctx.fill();ctx.stroke();ctx.shadowColor='transparent';
  ctx.fillStyle=col==='dark'?'#17151f':'#fff7da';ctx.beginPath();ctx.arc(0,26,8,0,6.283);ctx.fill();
  ctx.textAlign='center';ctx.fillStyle=col==='dark'?'#ff6a6a':'#3a2a00';let fs=30;ctx.font='900 '+fs+'px "Liberation Sans",Arial,sans-serif';while(ctx.measureText(tt).width>270&&fs>14){fs-=2;ctx.font='900 '+fs+'px "Liberation Sans",Arial,sans-serif';}ctx.fillText(tt,0,68);
  ctx.fillStyle=col==='dark'?'#ddd':'#6b4c06';let f2=20;ctx.font='bold '+f2+'px "Liberation Sans",Arial,sans-serif';while(ctx.measureText(ss).width>270&&f2>11){f2-=1;ctx.font='bold '+f2+'px "Liberation Sans",Arial,sans-serif';}ctx.fillText(ss,0,100);ctx.restore();};
 if(split){draw(W*.28,190,'DÍVIDA DO TIAGO','VISITA ATRASADA','dark');draw(W*.74,190,'DÍVIDA DO PAI','25 ANOS GUARDADA','gold');}
 else draw(W*.69,190,G.t,G.s||'',dark?'dark':'gold');
 ctx.restore&&0;}


function drawSub(t){const e=[...NARR].reverse().find(x=>t>=x.t0-.05&&t<=x.t1+.35);if(!e)return;ctx.save();ctx.textAlign='center';ctx.font='900 50px "Liberation Sans","DejaVu Sans",Arial,sans-serif';const ls=wrap(ctx,e.txt,620);const lh=60;let y=H*.80-ls.length*lh/2;ctx.lineJoin='round';ctx.lineWidth=12;ctx.strokeStyle='#0b0713';ctx.fillStyle='#fff';for(const l of ls){ctx.strokeText(l,W/2,y);ctx.fillText(l,W/2,y);y+=lh;}ctx.restore();}

function drawThink(t,sp,t0){if(!sp.think)return;const dt=t-t0-(sp.thinkAt||0);if(dt<0)return;const cid=sp.thinkWho||CAIOS.find(k=>actors[k].root.visible);if(!cid)return;const A=actors[cid]||animals[cid];const hp=new THREE.Vector3();A.J.head.getWorldPosition(hp);hp.y+=(A.bubY!=null?A.bubY:.75);hp.project(cam);let x=(hp.x*.5+.5)*W,y=(-hp.y*.5+.5)*H;
 const s=Math.min(1,dt*7);const pop=s<1?(1.25-.25*s)*s:1+Math.sin(dt*6)*.02;ctx.save();ctx.font='900 64px "Liberation Sans","DejaVu Sans",Arial,sans-serif';const ls=wrap(ctx,sp.think,560);const lh=72;const bw=Math.max(...ls.map(l=>ctx.measureText(l).width))+70,bh=ls.length*lh+44;
 x=Math.min(W-bw/2-18,Math.max(bw/2+18,x));y=Math.max(bh+170,Math.min(H*.62,y-40));ctx.translate(x,y-bh/2);ctx.scale(pop,pop);ctx.rotate(-.03);
 ctx.fillStyle='rgba(255,210,63,.35)';ctx.beginPath();ctx.roundRect(-bw/2-12,-bh/2-12,bw+24,bh+24,34);ctx.fill();
 ctx.fillStyle='#fff7d6';ctx.strokeStyle='#151318';ctx.lineWidth=8;ctx.beginPath();ctx.roundRect(-bw/2,-bh/2,bw,bh,28);ctx.fill();ctx.stroke();
 for(const [cx,cy,r] of [[0,bh/2+26,14],[8,bh/2+56,9]]){ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.stroke();}
 ctx.fillStyle=sp.thinkCol||'#d8382f';ctx.textAlign='center';ctx.textBaseline='middle';ls.forEach((l,i)=>ctx.fillText(l,0,-bh/2+22+lh*(i+.5)));ctx.restore();}
function drawMsg(t,sp,t0){if(!sp.msg)return;const dt=t-t0-(sp.msgAt||0);if(dt<0)return;const s=Math.min(1,dt*5);ctx.save();ctx.globalAlpha=s;ctx.translate(W/2,H*.40+(1-s)*60);const pw=420,ph=560;ctx.fillStyle='#151318';ctx.beginPath();ctx.roundRect(-pw/2,-ph/2,pw,ph,46);ctx.fill();ctx.fillStyle='#eef1f6';ctx.beginPath();ctx.roundRect(-pw/2+16,-ph/2+16,pw-32,ph-32,34);ctx.fill();
 ctx.fillStyle='#151318';ctx.font='900 30px "Liberation Sans",Arial,sans-serif';ctx.textAlign='center';ctx.fillText(sp.msgTitle||'Caio',0,-ph/2+70);ctx.fillStyle='#9aa1ad';ctx.font='700 22px "Liberation Sans",Arial,sans-serif';ctx.fillText('agora',0,-ph/2+100);
 ctx.font='900 46px "Liberation Sans",Arial,sans-serif';const ls=wrap(ctx,sp.msg,300);const bw=Math.max(...ls.map(l=>ctx.measureText(l).width))+50,bh=ls.length*56+30;ctx.fillStyle=sp.msgColor||'#2f7cf6';ctx.beginPath();ctx.roundRect(-bw/2,-bh/2,bw,bh,28);ctx.fill();ctx.fillStyle='#fff';ctx.textBaseline='middle';ls.forEach((l,i)=>ctx.fillText(l,0,-bh/2+15+56*(i+.5)));
 ctx.font='900 60px "Liberation Sans",Arial,sans-serif';if(sp.msgIcon!=='')ctx.fillText(sp.msgIcon||'❤',0,bh/2+60);ctx.restore();}

function drawFast(t,sp){if(!sp.fast&&!sp.tint)return;ctx.save();if(sp.tint){const nb=BEATS[BEATS.indexOf(sp)+1];const t0=NT[sp.l].t0,t1=nb?NT[nb.l].t0:t0+4;const k=Math.min(1,Math.max(0,(t-t0)/(t1-t0)));const c=sp.tint;const cols=[[255,170,60,.0],[255,120,40,.35],[120,40,120,.45],[10,15,50,.6]];const p=k*(cols.length-1),i=Math.min(cols.length-2,Math.floor(p)),f=p-i;const a=cols[i],bb=cols[i+1];const m=a.map((v,j)=>v+(bb[j]-v)*f);ctx.fillStyle=`rgba(${m[0]|0},${m[1]|0},${m[2]|0},${m[3]})`;ctx.globalCompositeOperation='multiply';ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='source-over';}
 if(sp.fast>1){ctx.strokeStyle='rgba(255,255,255,.55)';ctx.lineWidth=3;for(let i=0;i<26;i++){const s=Math.sin(i*91.7+Math.floor(t*12)*13.1)*.5+.5;const a=i/26*Math.PI*2+s*.3;const r0=W*.42+s*60,r1=r0+110+s*140;const cx=W/2,cy=H*.45;ctx.beginPath();ctx.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0*1.6);ctx.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1*1.6);ctx.stroke();}
  ctx.fillStyle='#ffd23f';ctx.strokeStyle='#0b0713';ctx.lineWidth=8;ctx.font='900 46px "Liberation Sans",Arial,sans-serif';ctx.textAlign='right';ctx.strokeText('⏩ '+sp.fast+'x',W-24,70);ctx.fillText('⏩ '+sp.fast+'x',W-24,70);}
 ctx.restore();}

function drawSheep(t,sp,t0){if(!sp.sheep)return;const dt=t-t0;ctx.save();const n=sp.sheep==='sleep'?5:Math.min(1000,Math.floor(30+dt*dt*90));
 const fx=W/2,fy=H*.5;ctx.fillStyle='#7a5a3a';ctx.fillRect(fx-90,fy-10,180,14);ctx.fillRect(fx-80,fy-60,12,74);ctx.fillRect(fx+68,fy-60,12,74);ctx.fillRect(fx-90,fy-50,180,12);
 const one=(x,y,z,sl)=>{ctx.save();ctx.translate(x,y);ctx.scale(z,z);ctx.fillStyle='#fff';ctx.strokeStyle='#151318';ctx.lineWidth=5;for(const [cx,cy,r] of [[-30,0,28],[0,-12,30],[30,0,28],[0,12,28],[-15,18,22],[18,18,22]]){ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();ctx.stroke();}ctx.fillStyle='#2b2230';ctx.beginPath();ctx.ellipse(48,-10,20,16,0,0,7);ctx.fill();ctx.fillStyle='#fff';if(!sl){ctx.beginPath();ctx.arc(54,-14,4,0,7);ctx.fill();}else{ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(49,-14);ctx.lineTo(58,-14);ctx.stroke();}ctx.fillStyle='#2b2230';for(const lx of [-26,-8,10,28])ctx.fillRect(lx,30,8,22);ctx.restore();};
 if(sp.sheep==='sleep'){for(let i=0;i<4;i++){one(W*.2+i*W*.2,fy+60,.8,true);}ctx.fillStyle='#ffffff';ctx.strokeStyle='#151318';ctx.lineWidth=7;ctx.font='900 54px "Liberation Sans",Arial,sans-serif';ctx.textAlign='center';for(let i=0;i<4;i++){const zz=(dt*.8+i*.3)%1;ctx.globalAlpha=1-zz;ctx.strokeText('z',W*.2+i*W*.2+40,fy-10-zz*60);ctx.fillText('z',W*.2+i*W*.2+40,fy-10-zz*60);}ctx.globalAlpha=1;}
 else{const sp2=1.2+dt*.5;for(let i=0;i<3;i++){const ph=((dt*sp2+i/3)%1);const x=-80+ph*(W+160);const y=fy-20-Math.max(0,Math.sin(Math.PI*Math.min(1,Math.max(0,(x-(fx-200))/400))))*170;one(x,y,.9,false);}}
 ctx.fillStyle='#ffd23f';ctx.strokeStyle='#0b0713';ctx.lineWidth=12;ctx.lineJoin='round';ctx.font='900 72px "Liberation Sans",Arial,sans-serif';ctx.textAlign='center';const s=sp.sheep==='sleep'?'ELES DORMIRAM':'CARNEIRINHOS: '+n;ctx.strokeText(s,W/2,H*.30);ctx.fillText(s,W/2,H*.30);ctx.restore();}
function clockDraw(min){ // min: minutos desde 00:00 (pode passar de 1440)
  const m=((min%1440)+1440)%1440,hh=Math.floor(m/60),mm=Math.floor(m%60);
  const cx0=104,cy0=104,R=70;ctx.save();ctx.fillStyle='rgba(21,19,24,.92)';ctx.beginPath();ctx.arc(cx0,cy0,R,0,7);ctx.fill();ctx.strokeStyle='#ffd23f';ctx.lineWidth=5;ctx.stroke();
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(cx0,cy0,R-9,0,7);ctx.fill();
  ctx.strokeStyle='#222';ctx.lineWidth=3;for(let i=0;i<12;i++){const a=i/12*Math.PI*2;ctx.beginPath();ctx.moveTo(cx0+Math.sin(a)*(R-15),cy0-Math.cos(a)*(R-15));ctx.lineTo(cx0+Math.sin(a)*(R-11),cy0-Math.cos(a)*(R-11));ctx.stroke();}
  const ah=((m/60)%12)/12*Math.PI*2,am=(m%60)/60*Math.PI*2;ctx.lineCap='round';ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(cx0,cy0);ctx.lineTo(cx0+Math.sin(ah)*(R-34),cy0-Math.cos(ah)*(R-34));ctx.stroke();ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(cx0,cy0);ctx.lineTo(cx0+Math.sin(am)*(R-20),cy0-Math.cos(am)*(R-20));ctx.stroke();
  ctx.fillStyle='#d8382f';ctx.beginPath();ctx.arc(cx0,cy0,5,0,7);ctx.fill();
  ctx.fillStyle='rgba(21,19,24,.92)';ctx.beginPath();ctx.roundRect(cx0-48,cy0+R+6,96,34,10);ctx.fill();ctx.fillStyle='#ffd23f';ctx.font='900 24px "Liberation Sans","DejaVu Sans",Arial,sans-serif';ctx.textAlign='center';ctx.fillText(String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0'),cx0,cy0+R+31);ctx.restore();}
function drawOverlay(t,sp,u,flash,cap,bubble,clk,quoteLine){
  ctx.setTransform(SS,0,0,SS,0,0);ctx.drawImage(renderer.domElement,0,0,W,H);
  ctx.save();ctx.globalCompositeOperation='saturation';ctx.fillStyle=`rgba(128,128,128,${sp.gray?.9:.22})`;ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation='soft-light';ctx.fillStyle='rgba(255,185,120,.22)';ctx.fillRect(0,0,W,H);
  if(sp.dim){ctx.save();ctx.globalCompositeOperation='multiply';const dd=sp.dimTo!==undefined?sp.dim+(sp.dimTo-sp.dim)*Math.min(1,Math.max(0,(t-NT[sp.l].t0)/.45)):sp.dim;ctx.fillStyle=`rgb(${Math.round(255*(1-.62*dd))},${Math.round(255*(1-.55*dd))},${Math.round(255*(1-.28*dd))})`;ctx.fillRect(0,0,W,H);ctx.restore();}
  ctx.globalCompositeOperation='source-over';const vg=ctx.createRadialGradient(W/2,H/2,H*.38,W/2,H/2,H*.95);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(10,6,20,.62)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  ctx.globalAlpha=.07;ctx.globalCompositeOperation='overlay';const gx=(Math.floor(t*30)*37)%128,gy=(Math.floor(t*30)*91)%128;ctx.fillStyle=grainPat;ctx.translate(-gx,-gy);ctx.fillRect(0,0,W+128,H+128);ctx.restore();
  if(clk!==null&&clk!==undefined)clockDraw(clk);
  if(sp.title){ctx.save();const a=Math.min(1,u*4);ctx.globalAlpha=a;ctx.fillStyle='rgba(15,10,30,.72)';ctx.fillRect(0,H*.62,W,H*.3);ctx.textAlign='center';ctx.fillStyle='#ffd23f';ctx.font='900 84px "Liberation Sans","DejaVu Sans",Arial,sans-serif';ctx.fillText(sp.title[0],W/2,H*.75);ctx.fillStyle='#fff';ctx.font='900 58px "Liberation Sans","DejaVu Sans",Arial,sans-serif';ctx.fillText(sp.title[1],W/2,H*.86);ctx.restore();}
  if(cap){ctx.save();ctx.font=(quoteLine?'900 42px':'900 52px')+' "Liberation Sans","DejaVu Sans",Arial,sans-serif';const ls=wrap(ctx,cap,620);const lh=quoteLine?50:62;const bw=Math.max(...ls.map(l=>ctx.measureText(l).width))+64;const bh=ls.length*lh+22;const a=Math.min(1,u*8+.3);const y=H-bh-26+(1-a)*24;ctx.globalAlpha=a;ctx.fillStyle=quoteLine?'#fff6c8':'#fff';ctx.strokeStyle='#151318';ctx.lineWidth=7;ctx.beginPath();ctx.roundRect((W-bw)/2,y,bw,bh,18);ctx.fill();ctx.stroke();ctx.fillStyle='#151318';ctx.textAlign='center';ls.forEach((l,i)=>ctx.fillText(l,W/2,y+lh*(i+1)-6));ctx.restore();}
  if(bubble){ctx.save();ctx.font='900 40px "Liberation Sans","DejaVu Sans",Arial,sans-serif';const ls=wrap(ctx,bubble.text,420);const bw=Math.max(...ls.map(l=>ctx.measureText(l).width))+44,bh=ls.length*48+22;let bx=Math.min(W-bw-20,Math.max(20,bubble.x-bw/2)),by=Math.max(20,bubble.y-bh-40);ctx.fillStyle='#fff';ctx.strokeStyle='#151318';ctx.lineWidth=6;ctx.beginPath();ctx.roundRect(bx,by,bw,bh,22);ctx.fill();ctx.stroke();ctx.beginPath();const tx=Math.min(bx+bw-30,Math.max(bx+30,bubble.x));ctx.moveTo(tx-14,by+bh-2);ctx.lineTo(tx,by+bh+26);ctx.lineTo(tx+14,by+bh-2);ctx.fill();ctx.fillStyle='#e86a4a';ctx.textAlign='center';ls.forEach((l,i)=>ctx.fillText(l,bx+bw/2,by+48*(i+1)-4));ctx.restore();}
  if(flash>0){ctx.fillStyle=`rgba(255,255,255,${flash})`;ctx.fillRect(0,0,W,H);}
}
function frame(f){
  const t=Math.min(f/FPS,DUR-.01);
  const {b,li}=beatAt(t);let sp=BEATS[b];const nextB=BEATS[b+1];
  const t0=NT[sp.l].t0,t1=nextB?NT[nextB.l].t0:DUR,len=Math.max(.5,t1-t0),u=Math.min(1,(t-t0)/len);
  if(sp.ext&&(t-t0)>=sp.ext.at)sp=Object.assign({},sp,sp.ext.over);
  for(const n of sceneOrder)scenes[n].g.visible=n===sp.s;
  WGT=sp.weight||0;const bgc=sp.night&&sp.s==='cozinha'?'#0d1230':scenes[sp.s].bg;scene.background=new THREE.Color(bgc);scene.fog=new THREE.Fog(bgc,scenes[sp.s].fogN,scenes[sp.s].fogF);
  const dark=(sp.s==='casaN'||sp.s==='ruaN'||sp.night||sp.s==='teatro'||(sp.s==='quarto'&&sp.win==='noite'));amb.intensity=dark?.5:1.5;sol.intensity=dark?.35:2.0;
  // janela do quarto
  quartoPane.material.map=sp.win==='noite'?quartoNoite:(sp.win==='alvorada'?quartoAlvorada:quartoDia);quartoPane.material.needsUpdate=true;cozPane.material.map=(sp.night||sp.win==='noite')?quartoNoite:quartoDia;cozPane.material.needsUpdate=true;
  // quadro
  if((sp.quadro||'')!==lastQuadro||true){drawQuadro(sp.quadro||'vazio');lastQuadro=sp.quadro||'';}
  bolo.visible=sp.bolo!==false&&!(sp.boloOff&&t-t0>sp.boloOff);papel.visible=!!sp.papel;
  for(const nm of ['rua','ruaN']){const g=scenes[nm].g;g.userData.car.visible=!!sp.car&&sp.s===nm;g.userData.cafe.visible=!!sp.cafe&&sp.s===nm;const gt=gate[nm];const br=sp.gate==='broken';gt.userData.folhas.forEach((fo,i)=>{fo.rotation.z=br?(i?-.2:.12):0;fo.position.y=br?-.1:0;fo.position.x=(i?1:-1)*.65;});gt.userData.camp.visible=sp.gate!=='bellbroken';}
  if(sp.s==='casaN'){const lt=sp.litT||[];scenes.casaN.g.userData.win.forEach((w,i)=>{const on=lt[i]!==undefined&&(t-t0)>=lt[i];w.pane.material.color.set(on?'#ffe08a':'#1b2552');w.glow.visible=on;if(on){const k=Math.min(1,(t-t0-lt[i])/.3);w.glow.material.opacity=.9*k;w.glow.scale.setScalar(.75+.25*k);}});}
  praca.userData.mesa.visible=!!sp.mesaZ;
  // atores
  for(const k in actors){actors[k].root.visible=false;actors[k].phone.visible=false;actors[k].violin.visible=false;actors[k].crate.visible=false;}
  const clipA=CL.find(c=>t>=c.t0&&t<=c.t1+.12);
  const curLine=NT[li]?NT[li].txt:'';const isQuote=curLine.startsWith('"');
  const spk=(sp.talk&&(isQuote||sp.talkAll))?sp.talk:null;
  const placed={};
  for(const k in sp.a){const [x,z,ry,mode,x2,z2,mv,after]=sp.a[k];const A=actors[k];A.root.visible=true;let px=x,pz=z,m=mode;if(x2!==undefined){const w=sm(0,Math.min(1,(mv||2.5)/len),u);px=x+(x2-x)*w;pz=z+(z2-z)*w;if(w<1)m=mode;else m=after||'idle';}
    const onClip=!!(clipA&&CAIOS.includes(k));const speaking=(spk===k)||onClip;
    if(onClip&&m!=='sleep')m=(m==='sit'||m.startsWith('sit_'))?'sit_phone':'phone';A.seatH=(sp.seat&&sp.seat[k]!=null)?sp.seat[k]:null;
    A.crate.visible=(m==='carry');const TT=(sp.fast&&!CAIOS.includes(k))?t*sp.fast:t;pose(A,m,TT+k.length,u,!!speaking);if(onClip)A.phone.visible=true;const y=(A.root.userData.yoff||0)+((sp.s==='teatro'&&(k==='bia'||k==='caio'||k==='marcelo')&&pz<.2)?.7:0);A.root.position.set(px,y,pz);A.root.rotation.y=D(ry);placed[k]=true;
    if(sp.phone===k){A.phone.visible=true;}if(sp.violin===k){A.violin.visible=true;}}
  for(const k in animals){if(!animals[k].fixed)animals[k].root.visible=false;}
  if(sp.an)for(const k in sp.an){const o=sp.an[k];const A=animals[k];A.root.visible=true;let px=o.x,pz=o.z,m=o.m||'idle';if(o.x2!==undefined){const w=sm(0,1,(t-t0-(o.dl||0))/(o.mv||2.5));px=o.x+(o.x2-o.x)*w;pz=o.z+(o.z2-o.z)*w;if(w>=1)m=o.after||'idle';else if(w<=0&&o.dl)m=o.m0||o.m||'idle';}
    const TT=sp.fast?t*sp.fast:t;animalPose(A,m,TT+k.length*1.7,t-t0);A.root.position.set(px,(o.y||0)+(A.root.userData.yoff||0),pz);A.root.rotation.y=D(o.ry||0);if(o.sc)A.root.scale.setScalar(o.sc);else A.root.scale.setScalar(1);}
  aqUpdate(t);
  for(const [id,x0,z,ry0,md,spd] of (sp.noex?[]:(EX[sp.s]||[]))){if(placed[id])continue;const A=actors[id];A.root.visible=true;A.seatH=null;const TT=sp.fast?t*sp.fast:t;let x=x0,ry=ry0;if(spd){x=((x0+spd*TT+9)%18+18)%18-9;ry=spd>0?90:-90;}pose(A,md||'idle',TT+x0*3,0,md==='talk');A.root.position.set(x,(A.root.userData.yoff||0),z);A.root.rotation.y=D(ry);}
  {const cz=actors.caio;const dorm=sp.s==='quarto'&&cz.root.visible&&Math.abs(cz.root.rotation.x)>1;cobertor.visible=sp.s==='quarto';
   if(dorm){const sw=Math.sin(t*1.6)*.006;cobertor.position.set(-1.8,.78+sw,cz.root.position.z-.22);}else cobertor.position.set(-1.8,.62,-1.1);
   colher.visible=false;const ma=actors.mae;
   if(sp.s==='cozinha'&&ma.root.visible&&sp.l>=11&&sp.l<=16){ma.root.updateMatrixWorld(true);const hp=new THREE.Vector3();ma.J.handL.getWorldPosition(hp);
     if(sp.l<15){colher.visible=true;colher.position.copy(hp);colher.position.y-=.05;colher.rotation.set(0,0,.3);}
     else{const tt=sp.l===15?(t-t0):5;if(!window._cq||window._cq.l!==t0){window._cq={l:t0,p:hp.clone()};}const p0=window._cq.p;const g=Math.min(tt,Math.sqrt(2*(p0.y-.03)/9.8));const y=Math.max(.03,p0.y-4.9*g*g);
       colher.visible=true;colher.position.set(p0.x+tt*.25>p0.x+.35?p0.x+.35:p0.x+tt*.25,y,p0.z+Math.min(.2,tt*.15));const land=y<=.031;colher.rotation.set(land?1.57:tt*9,tt*3,land?.4:tt*6);}}}
  // foco
  let fo;if(sp.f)fo=v3(sp.f);else{let sx=0,sz=0,n=0;for(const k in sp.a){const a=sp.a[k];const x2=a[4]!==undefined?a[0]+(a[4]-a[0])*sm(0,Math.min(1,(a[6]||2.5)/len),u):a[0];const z2=a[5]!==undefined?a[1]+(a[5]-a[1])*sm(0,Math.min(1,(a[6]||2.5)/len),u):a[1];sx+=x2;sz+=z2;n++;}fo=n?v3([sx/n,1.0,sz/n]):v3([0,1.2,-1]);}
  // câmera
  const tk=takeAt(t);const si=tk.k,su=Math.min(1,(t-tk.t0)/Math.max(.5,tk.t1-tk.t0));const firstTake=tk.t0<=t0+.05;
  let pi=(si*5+(sp.cam||0))%presets.length;if(firstTake&&sp.cam0!==undefined)pi=sp.cam0;if(sp.s==='quarto'&&sp.a.caio&&(sp.a.caio[3]==='sleep'||sp.a.caio[3]==='awake'))pi=(firstTake&&sp.cam0!==undefined)?sp.cam0:(si%2?8:9);if(pi===4)pi=9;const pr=presets[pi];
  const zoom=Math.max(.85,sp.zoom||1);const e=sm(0,1,su);const dz=1-.1*e;const orb=D((si%2?1:-1)*5*(e-.5));
  const clipNow=CL.find(c=>t>=c.t0-.05&&t<=c.t1+.25);const cA=clipNow&&CAIOS.map(k=>actors[k]).find(A=>A.root.visible&&Math.abs(A.root.rotation.x)<.1);
  if(cA&&!sp.camPos){const h=cA.root.position.clone();const sc=cA.root.scale.x;const seated=(cA.root.userData.yoff||0)<-.05;h.y+=(seated?.78:.98)*sc;const ry=cA.root.rotation.y;const side=(clipNow.n%2?1:-1)*.45;
    cam.position.set(h.x+Math.sin(ry)*1.85*dz+Math.cos(ry)*side,h.y+.04,h.z+Math.cos(ry)*1.85*dz-Math.sin(ry)*side);cam.lookAt(h.x,h.y-.1,h.z);}
  else if(sp.camPos){const cp=v3(sp.camPos);cp.lerp(fo,.06*e);cp.z+=(sp.dolly||0)*e;cam.position.copy(cp);cam.lookAt(fo.x,fo.y,fo.z);}
  else{const ox=pr[0]*zoom*dz,oz=pr[2]*zoom*dz;cam.position.set(fo.x+ox*Math.cos(orb)-oz*Math.sin(orb),fo.y+pr[1],fo.z+ox*Math.sin(orb)+oz*Math.cos(orb));if(cam.position.z>8.5)cam.position.z=8.5;cam.lookAt(fo.x,fo.y+.02,fo.z);}
  cam.position.x+=Math.sin(t*.5)*.015;cam.position.y+=Math.sin(t*.7+1)*.01;

  if(sp.look){for(const who in sp.look){const A=actors[who];if(!A||!A.root.visible)continue;let tg=null;for(const [ts,spec] of sp.look[who])if(t-t0>=ts)tg=spec;if(!tg)continue;const [kind,oid]=tg.split(':');const O=actors[oid]||animals[oid];if(!O)continue;scene.updateMatrixWorld(true);const tp=new THREE.Vector3();O.J.head.getWorldPosition(tp);tp.y+=kind==='bubble'?1.5:.05;
   const hd=A.J.head,hp=new THREE.Vector3();hd.getWorldPosition(hp);const q=new THREE.Quaternion();hd.parent.getWorldQuaternion(q);const d=tp.sub(hp).applyQuaternion(q.invert());const yaw=Math.max(-1.2,Math.min(1.2,Math.atan2(d.x,d.z))),pit=Math.max(-.85,Math.min(.6,-Math.atan2(d.y,Math.hypot(d.x,d.z))));
   const k=Math.min(1,(t-t0)*4);hd.rotation.set(hd.rotation.x+(pit-hd.rotation.x)*k,hd.rotation.y+(yaw-hd.rotation.y)*k,0);}}
  rope.visible=false;baguete.visible=false;
  scene.updateMatrixWorld(true);
  {const P=(spec)=>{if(Array.isArray(spec))return v3(spec);const [id,part]=spec.split(':');const O=actors[id]||animals[id];const v=new THREE.Vector3();(O.J[part]||O.J.head).getWorldPosition(v);return v;};
   if(sp.rope)ropeSet(P(sp.rope[0]),P(sp.rope[1]));
   if(sp.pao){const hc=actors.caio;const hp=new THREE.Vector3();hc.J.handR.getWorldPosition(hp);const dl=sp.paoDrop;const e=t-t0;baguete.visible=false;
     if(dl!=null&&e>dl){const tt=e-dl;const g=Math.min(tt,Math.sqrt(2*Math.max(.01,hp.y-.04)/9.8));const y=Math.max(.04,hp.y-4.9*g*g);baguete.position.set(hp.x+.1,y,hp.z+.1);baguete.rotation.set(0,.5,y<=.041?0:tt*4);}
     else{baguete.position.set(hp.x-.12,hp.y-.02,hp.z+.14);baguete.rotation.set(0,0,.2);}}}
  PROPS(t,t0,sp);
  if(sp.s==='loja'){const u=scenes.loja.g.userData;u.pao.visible=!!sp.pao;u.cheio.visible=!sp.vazio;u.placa.visible=!sp.vazio;u.placa.material.map=u.pl[sp.sign||'m'];u.placa.material.needsUpdate=true;}
  if(sp.s==='banheiro'){const u=scenes.banheiro.g.userData;u.agua.visible=!!sp.water;u.agua2.visible=!!sp.water;}
  if(sp.s==='onibus'){scenes.onibus.g.userData.sc.offset.x=-t*.12;}
  renderer.render(scene,cam);
  // balão do Caio
  let bubble=null;if(clipA){const cid=CAIOS.find(k=>actors[k].root.visible);if(cid){const hp=actors[cid].root.position.clone();hp.y+=1.95;hp.project(cam);bubble={text:CLIPTXT[clipA.n-1],x:(hp.x*.5+.5)*W,y:(-hp.y*.5+.5)*H};}}
  // clock
  let clk=sp.clk;if(sp.clkTo!=null){const nb=BEATS[b+1];const t1b=nb?NT[nb.l].t0:t0+4;clk=sp.clk+(sp.clkTo-sp.clk)*Math.min(1,(t-t0)/Math.max(.5,t1b-t0));}else if(clk!==undefined&&clk!==null){const pb=b>0?BEATS.slice(0,b).reverse().find(x=>x.clk!==undefined&&x.clk!==null):null;const pc=pb?(pb.clkTo!=null?pb.clkTo:pb.clk):null;if(pb&&pc!==clk){clk=pc+(clk-pc)*sm(0,1.8,t-t0);}}
  let flash=0,dip=0;if(b>0&&BEATS[b-1].s!==sp.s)dip=Math.max(0,.9-(t-t0)*3.5);
  if(sp.flash)flash=Math.max(flash,.9-(t-t0)*2.2);
  let tag=null;{const pb=b>0?BEATS.slice(0,b).reverse().find(x=>x.clk!=null):null;if(sp.cap&&sp.clk!=null&&(!pb||Math.abs(sp.clk-pb.clk)>=30)&&!sp.title&&t-t0<3)tag={text:sp.cap,a:Math.min(1,(t-t0)*5,(3-(t-t0))*4)};}
  let meter=null;{const done=CL.filter(c=>c.n>=4&&c.n<=14&&c.t0<=t).length;const last=CL.filter(c=>c.n>=4&&c.n<=14&&c.t0<=t).pop();if(last&&t-last.t1<4&&b>=9){meter={n:done,a:Math.min(1,(t-last.t0)*4,(4-(t-last.t1))*3),pulse:Math.max(0,1-(t-last.t0)*2)};}}
  drawOverlay(t,sp,u,flash,'',null,clk,false);drawFast(t,sp);drawSheep(t,sp,t0);drawThink(t,sp,t0);drawPalm(t,sp,t0);drawGPS(t,sp,t0);drawTag(t,sp,t0);drawWgt(t,sp,t0);drawMsg(t,sp,t0);drawExtra(t,sp,t0,b);drawSub(t);if(sp.bigcap){ctx.save();ctx.textAlign='center';let fs=120;ctx.font='900 '+fs+'px "Liberation Sans",Arial,sans-serif';while(ctx.measureText(sp.bigcap).width>W-90&&fs>40){fs-=4;ctx.font='900 '+fs+'px "Liberation Sans",Arial,sans-serif';}ctx.lineWidth=18;ctx.lineJoin='round';ctx.strokeStyle='#0b0713';ctx.fillStyle='#ffd23f';const a=Math.min(1,(t-t0)*6);ctx.globalAlpha=a;ctx.translate(W/2,H*.30);ctx.rotate(-.05);ctx.strokeText(sp.bigcap,0,0);ctx.fillText(sp.bigcap,0,0);ctx.restore();}if(dip>0){ctx.fillStyle=`rgba(8,6,14,${dip})`;ctx.fillRect(0,0,W,H);}
  const CALL={};const cl=NARR.find(e=>CALL[e.i]&&t>=e.t0&&t<e.t0+2.2);
  if(cl){const k=t-cl.t0,a=Math.min(1,k*6,(2.2-k)*5);ctx.save();ctx.globalAlpha=Math.max(0,a);ctx.fillStyle='rgba(10,8,18,.55)';ctx.fillRect(0,0,W,H);
    const vx=Math.sin(k*70)*3*(k%0.6<.35?1:0),pw=300,ph=560,px=W/2-pw/2+vx,py=H/2-ph/2+30*(1-Math.min(1,k*4));
    ctx.fillStyle='#f6d2b0';ctx.beginPath();ctx.ellipse(px+pw/2,py+ph+40,190,90,0,0,7);ctx.fill();
    ctx.fillStyle='#16151d';ctx.beginPath();ctx.roundRect(px,py,pw,ph,46);ctx.fill();const g=ctx.createLinearGradient(0,py,0,py+ph);g.addColorStop(0,'#2b3a6b');g.addColorStop(1,'#151a33');ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(px+14,py+14,pw-28,ph-28,34);ctx.fill();
    ctx.fillStyle='#000';ctx.beginPath();ctx.roundRect(px+pw/2-50,py+24,100,24,12);ctx.fill();
    ctx.textAlign='center';ctx.fillStyle='rgba(255,255,255,.75)';ctx.font='600 20px "Liberation Sans",Arial,sans-serif';ctx.fillText('21:00',px+pw/2,py+90);
    const r=62+Math.sin(k*8)*4;ctx.fillStyle='rgba(255,210,63,.25)';ctx.beginPath();ctx.arc(px+pw/2,py+200,r+18,0,7);ctx.fill();ctx.fillStyle='#ffd23f';ctx.beginPath();ctx.arc(px+pw/2,py+200,r,0,7);ctx.fill();
    ctx.fillStyle='#1d1a22';ctx.font='900 56px "Liberation Sans",Arial,sans-serif';ctx.fillText(CALL[cl.i][0],px+pw/2,py+220);
    ctx.fillStyle='#fff';ctx.font='900 40px "Liberation Sans",Arial,sans-serif';ctx.fillText(CALL[cl.i],px+pw/2,py+320);ctx.font='500 22px "Liberation Sans",Arial,sans-serif';ctx.fillStyle='rgba(255,255,255,.7)';ctx.fillText('chamando…',px+pw/2,py+355);
    for(const [dx,c] of [[-70,'#e8443a'],[70,'#3fbf5a']]){ctx.fillStyle=c;ctx.beginPath();ctx.arc(px+pw/2+dx,py+ph-90,34,0,7);ctx.fill();}
    ctx.restore();}
  if(tag){ctx.save();ctx.globalAlpha=Math.max(0,tag.a);ctx.translate(30,H*.47);ctx.rotate(-.04);ctx.font='900 36px "Liberation Sans","DejaVu Sans",Arial,sans-serif';const w=ctx.measureText(tag.text).width+56;ctx.shadowColor='rgba(0,0,0,.35)';ctx.shadowBlur=14;ctx.shadowOffsetY=5;ctx.fillStyle='#fffdf6';ctx.fillRect(0,0,w,64);ctx.shadowColor='transparent';ctx.fillStyle='rgba(255,214,90,.75)';ctx.fillRect(w/2-46,-12,92,24);ctx.fillStyle='#1d1a22';ctx.textAlign='center';ctx.fillText(tag.text,w/2,45);ctx.restore();}
  if(meter){ctx.save();ctx.globalAlpha=Math.max(0,meter.a);const x0=W-380,y0=34;ctx.fillStyle='rgba(18,16,24,.88)';ctx.beginPath();ctx.roundRect(x0,y0,340,92,14);ctx.fill();ctx.strokeStyle='#ffd23f';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#ffd23f';ctx.font='800 17px "Liberation Sans",Arial,sans-serif';ctx.textAlign='left';ctx.fillText('PROMESSAS CUMPRIDAS HOJE',x0+16,y0+26);for(let i=0;i<11;i++){const on=i<meter.n;ctx.fillStyle=on?`hsl(${48-i*4},95%,${55+(i===meter.n-1?meter.pulse*25:0)}%)`:'rgba(255,255,255,.14)';ctx.fillRect(x0+16+i*28,y0+38,22,16);}ctx.fillStyle='#fff';ctx.font='900 22px "Liberation Sans",Arial,sans-serif';ctx.fillText(meter.n+(meter.n===1?' PROMESSA':' PROMESSAS'),x0+16,y0+80);ctx.restore();}
}
window.renderFrame=(f)=>{frame(f);return out.toDataURL('image/jpeg',.9);};
window.renderThumb=(f,off,hy,fov,who)=>{frame(f);const A=actors[who||'caio'];for(const k in actors){if(actors[k]!==A&&k!=='mae')actors[k].root.visible=false;}const p=A.root.position;const ry=A.root.rotation.y;
  cam.fov=fov||38;cam.updateProjectionMatrix();
  const c=Math.cos(ry),s=Math.sin(ry);cam.position.set(p.x+off[0]*c+off[2]*s,p.y+off[1],p.z-off[0]*s+off[2]*c);cam.lookAt(p.x,p.y+(hy||1.5),p.z);
  renderer.render(scene,cam);return renderer.domElement.toDataURL('image/jpeg',.95);};

window.A_=actors;window.TOTAL=Math.ceil(DUR*FPS);
window.ready=true;
} catch(e){window.err=String(e);console.error(e);}
</script></body></html>
