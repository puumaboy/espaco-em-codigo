// ===== DECORAÇÃO EXTRA (estilo22 v5) =====
const books=(g,x,y,z,w=1.2)=>{let cx=x-w/2+.05;const cols=['#d8382f','#4a90d9','#ffd23f','#3fae7a','#8a5a3b','#e86a4a','#6a5acd','#f5f1e6'];let i=0;while(cx<x+w/2-.06){const bw=.05+(i*37%5)*.012,bh=.2+(i*53%4)*.03;box(g,bw,bh,.18,cols[i%cols.length],[cx+bw/2,y+bh/2,z]);cx+=bw+.008;i++;}};
const shelf=(g,x,y,z,w=1.4,n=2)=>{for(let k=0;k<n;k++){box(g,w,.05,.25,'#9a6a42',[x,y+k*.45,z]);books(g,x-.15,y+k*.45+.025,z,w*.65);}sph(g,.09,'#3fae7a',[x+w/2-.18,y+.12,z]);cyl(g,.07,.12,'#e8e0cf',[x+w/2-.18,y+.06,z],12);};
const pendant=(g,x,y,z,c='#ffd23f')=>{cyl(g,.01,.6,'#333',[x,y+.3,z],6);const s=new THREE.Mesh(new THREE.ConeGeometry(.28,.25,20,1,true),M(c));s.material.side=THREE.DoubleSide;s.position.set(x,y,z);g.add(s);const b=sph(g,.08,'#fff6c8',[x,y-.1,z]);b.material=new THREE.MeshBasicMaterial({color:'#fff6c8'});};
const rug=(g,x,z,w,d,c1,c2)=>{const t=T(64,64,(cx,ww,hh)=>{cx.fillStyle=c1;cx.fillRect(0,0,ww,hh);cx.strokeStyle=c2;cx.lineWidth=5;for(let r=6;r<40;r+=9){cx.beginPath();cx.ellipse(32,32,r,r*.8,0,0,7);cx.stroke();}});const m=new THREE.Mesh(new THREE.CircleGeometry(1,40),SM(t,.95));m.scale.set(w/2,d/2,1);m.rotation.x=-Math.PI/2;m.position.set(x,.012,z);m.receiveShadow=true;g.add(m);};
const door=(g,x,z,c='#8a5a3b')=>{box(g,1.1,2.2,.08,c,[x,1.1,z]);box(g,1.25,.08,.1,'#f5f1e6',[x,2.24,z]);sph(g,.05,'#d9b44a',[x+.4,1.05,z+.06]);for(const yy of [.6,1.6])box(g,.8,.7,.02,'#7a4a2b',[x,yy,z+.045]);};
const poster=(g,x,y,z,w,h,c1,c2,txt)=>{const t=T(128,128*h/w,(cx,ww,hh)=>{cx.fillStyle=c1;cx.fillRect(0,0,ww,hh);cx.fillStyle=c2;cx.beginPath();cx.arc(ww/2,hh*.42,ww*.28,0,7);cx.fill();if(txt){cx.fillStyle='#fff';cx.font='900 '+Math.round(ww*.13)+'px sans-serif';cx.textAlign='center';cx.fillText(txt,ww/2,hh*.88);}});const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t.t||t,roughness:.9}));m.position.set(x,y,z);g.add(m);box(g,w+.06,h+.06,.02,'#2b2f3a',[x,y,z-.012]);};
// QUARTO
shelf(quarto,-4.2,1.5,-2.85,1.6,2);pendant(quarto,.3,3.2,-.5,'#e86a4a');rug(quarto,.2,.2,3.4,2.4,'#f0c37a','#e8a24a');
box(quarto,1.4,.06,.7,'#c9a06a',[3.2,.75,-2.5]);for(const sx of [-1,1])box(quarto,.06,.75,.65,'#a67c52',[3.2+sx*.65,.375,-2.5]);box(quarto,.5,.32,.04,'#2b2f3a',[3.2,.95,-2.7]);box(quarto,.44,.26,.01,'#7fd0ff',[3.2,.95,-2.675]);
cyl(quarto,.22,.06,'#2b3550',[3.2,.32,-1.9],16);cyl(quarto,.03,.3,'#444',[3.2,.15,-1.9],6);
poster(quarto,1.6,2.2,-2.93,.7,1,'#4a90d9','#ffd23f','GOL!');poster(quarto,-3,2.6,-2.93,.6,.8,'#e86a4a','#fff3c0','');
box(quarto,.5,.2,.35,'#f5f1e6',[-.2,.82,-2.5]);
// COZINHA
for(let i=0;i<4;i++)box(cozinha,.75,.7,.4,'#f5f1e6',[-6.6+i*.8,2.3,-2.75],[0,0,0],.03);
for(let i=0;i<4;i++)sph(cozinha,.025,'#c9a24a',[-6.6+i*.8+.25,2.05,-2.53]);
box(cozinha,.8,.06,.6,'#333',[-4.4,.98,-2.5]);for(const dx of [-.18,.18])cyl(cozinha,.12,.02,'#555',[-4.4+dx,1.02,-2.5],16);cyl(cozinha,.18,.18,'#d8382f',[-4.4,1.1,-2.5],18);
cyl(mesaC,.25,.08,'#fff',[.65,.71,-.2],20);sph(mesaC,.07,'#ffd23f',[.6,.78,-.2]);sph(mesaC,.07,'#d8382f',[.72,.78,-.15]);sph(mesaC,.07,'#3fae7a',[.66,.79,-.28]);
pendant(cozinha,-.5,2.9,-.8,'#3fae7a');rug(cozinha,-.5,-.8,3.8,2.4,'#f5d08a','#e86a4a');
{const cl=T(64,64,(x,w,h)=>{x.fillStyle='#fff';x.beginPath();x.arc(32,32,30,0,7);x.fill();x.strokeStyle='#d8382f';x.lineWidth=4;x.stroke();x.strokeStyle='#222';x.lineWidth=3;x.beginPath();x.moveTo(32,32);x.lineTo(32,12);x.moveTo(32,32);x.lineTo(46,36);x.stroke();});const m=new THREE.Mesh(new THREE.CircleGeometry(.3,30),new THREE.MeshStandardMaterial({map:cl.t||cl}));m.position.set(1.4,2.6,-2.94);cozinha.add(m);}
door(cozinha,-3.2,-2.95,'#c8643c');
// ESCRITÓRIO
{const wb=box(escr,2.2,1.1,.06,'#fff',[2.3,1.9,-2.95]);box(escr,2.3,1.2,.04,'#9aa',[2.3,1.9,-2.98]);for(let i=0;i<5;i++)box(escr,.3+i*.15,.04,.01,['#d8382f','#4a90d9','#3fae7a','#222','#4a90d9'][i],[1.8+i*.12,2.25-i*.17,-2.91]);
 cyl(escr,.18,.9,'#e8eef5',[6.2,.45,-2.4],16);cyl(escr,.16,.4,'#7fd0ff',[6.2,1.1,-2.4],16);
 for(const x of [-4,0,4])pendant(escr,x,3.3,-1.2,'#f5f1e6');
 for(const [x,z] of [[-4.2,-1.3],[.8,-1.3]]){cyl(escr,.05,.1,'#fff',[x+.55,.72,z+.15],10);}
 shelf(escr,-6.4,1.3,-2.85,1.4,2);poster(escr,-2.6,2.2,-2.93,.8,.6,'#3fae7a','#fff','META');}
// PRAÇA
{const g=praca;for(const x of [-6,2.5,7])lamp(g,x,1.9);
 const f=new THREE.Group();f.position.set(4,0,-2.5);g.add(f);cyl(f,1,.35,'#bfb7a8',[0,.17,0],28);cyl(f,.85,.05,'#7fd0ff',[0,.33,0],28);cyl(f,.12,.7,'#bfb7a8',[0,.6,0],12);cyl(f,.35,.08,'#bfb7a8',[0,.95,0],20);
 for(const [x,z] of [[-1,-3.2],[0,-3.4],[1.2,-3.1],[-5.5,-3],[6.6,-.8]]){sph(g,.18,['#ff6b8b','#ffd23f','#ffffff','#b48bff','#ff8a3d'][Math.abs(Math.round(x))%5],[x,.15,z]);sph(g,.25,'#4cae5a',[x+.2,.12,z+.1]);}
 for(const [x,z] of [[1,1.6],[1.3,1.9],[.7,2.1]]){const p=new THREE.Group();p.position.set(x,0,z);g.add(p);sph(p,.08,'#9aa0aa',[0,.09,0]);sph(p,.045,'#9aa0aa',[0,.17,.06]);}
 const k=new THREE.Group();k.position.set(-7.4,0,-2.4);g.add(k);box(k,1.4,1.2,1,'#e86a4a',[0,.6,0]);box(k,1.7,.1,1.3,'#fff',[0,1.6,0]);for(const sx of [-1,1])cyl(k,.04,.5,'#ddd',[sx*.75,1.3,.55],6);}
// RUA (dia e noite)
for(const nm of ['rua','ruaN']){const g=scenes[nm].g;const nt=nm==='ruaN';
 cyl(g,.25,.75,nt?'#2e5a3a':'#3fae7a',[-2.4,.38,-2.6],14);cyl(g,.27,.05,nt?'#244a30':'#2e8a5a',[-2.4,.78,-2.6],14);
 const cx=new THREE.Group();cx.position.set(1.4,0,-2.75);g.add(cx);cyl(cx,.04,1,'#444',[0,.5,0],6);box(cx,.35,.25,.25,'#d8382f',[0,1.1,0],[0,0,0],.03);
 for(const [x,z,c] of [[4.4,-2.7,'#d8382f'],[-6.4,-2.6,'#ffd23f'],[7.6,-2.6,'#ff6b8b']]){cyl(g,.2,.35,'#c8643c',[x,.18,z],14);sph(g,.28,nt?'#2e5a3a':'#4cae5a',[x,.55,z]);sph(g,.08,c,[x+.1,.72,z+.15]);}
 const bk=new THREE.Group();bk.position.set(-3.1,0,-2.65);bk.rotation.y=.1;g.add(bk);for(const sx of [-1,1]){const w=new THREE.Mesh(new THREE.TorusGeometry(.26,.035,8,24),M('#222'));w.position.set(sx*.45,.29,0);bk.add(w);}box(bk,.9,.05,.05,'#2a7ad9',[0,.45,0],[0,0,.2]);box(bk,.05,.4,.05,'#2a7ad9',[.1,.5,0],[0,0,.3]);box(bk,.18,.05,.1,'#222',[-.1,.7,0]);
 const pc=new THREE.Group();pc.position.set(7,0,2.4);pc.rotation.y=Math.PI/2;g.add(pc);box(pc,1.6,.5,3.2,'#4a90d9',[0,.45,0],[0,0,0],.15);box(pc,1.4,.5,1.7,'#4a90d9',[0,.9,-.1],[0,0,0],.15);box(pc,1.42,.36,1.5,'#bfe6ff',[0,.95,-.1],[0,0,0],.05);for(const [sx,sz] of [[-1,1],[1,1],[-1,-1],[1,-1]]){const w=cyl(pc,.28,.2,'#222',[sx*.8,.28,sz*1.05],16);w.rotation.z=Math.PI/2;}
 // varal de bandeirinhas
 for(let i=0;i<14;i++){const x=-6.5+i*1,y=3.1-Math.sin(i/13*Math.PI)*.35;const fl=new THREE.Mesh(new THREE.ConeGeometry(.14,.28,3),new THREE.MeshStandardMaterial({color:['#d8382f','#ffd23f','#3fae7a','#4a90d9','#ff6b8b'][i%5]}));fl.rotation.x=Math.PI;fl.position.set(x,y,-2.9);g.add(fl);}
}
// TEATRO
{const g=teatro;for(let i=-5;i<=5;i++){const s=sph(g,.04,'#fff3c0',[i*.8,.72,-.25]);s.material=new THREE.MeshBasicMaterial({color:'#fff3c0'});}
 cyl(g,.02,1.1,'#222',[1.4,1.25,-1.5],6);box(g,.45,.32,.03,'#222',[1.4,1.85,-1.45],[-.4,0,0]);
 box(g,6,.5,.05,'#ffd23f',[0,4.2,-2.6]);}
// APARTAMENTO
{const g=apto;pendant(g,0,3,0,'#ffd23f');rug(g,1,.2,3,2,'#4a90d9','#bfe6ff');poster(g,-1.8,2.2,-2.93,.7,.9,'#ffd23f','#d8382f','ROCK');lamp(g,6,-2.2);door(g,-4.5,-2.95);}
// cobertor do Caio (aparece quando ele está dormindo no quarto)
const cobertor=new THREE.Group();quarto.add(cobertor);
{const c=new THREE.Mesh(new RoundedBoxGeometry(1.36,.4,1.65,4,.12),M('#4a90d9'));c.position.set(0,0,0);cobertor.add(c);
 const d=new THREE.Mesh(new RoundedBoxGeometry(1.38,.41,.22,4,.12),M('#f5f1e6'));d.position.set(0,.005,-.78);cobertor.add(d);
 for(let i=0;i<4;i++){const s=new THREE.Mesh(new THREE.BoxGeometry(1.31,.005,.06),M('#3a78c0'));s.position.set(0,.202,-.5+i*.33);cobertor.add(s);}
 cobertor.position.set(-1.8,.86,-.2);cobertor.visible=false;}
// colher da Dona Lúcia
const colher=new THREE.Group();scene.add(colher);
{cyl(colher,.02,.32,'#b07a4a',[0,.16,0],8);const h=sph(colher,.06,'#b07a4a',[0,.35,0]);h.scale.set(1,1.3,.45);colher.visible=false;}
