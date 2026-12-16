<!doctype html>
<html><head><meta charset="utf-8">
<style>html,body{margin:0;background:#000}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"./node_modules/three/build/three.module.js","three/addons/":"./node_modules/three/examples/jsm/"}}</script>
</head><body>
<canvas id="c" width="1080" height="1920"></canvas>
<script type="module">
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toonMat, addOutlines } from './kit/diaZero.js';
import { makeCharacterDZ, applyFaceState } from './kit/makeCharacterDZ.js';
import { makeToon } from './kit/toon.js';
try {
const W=720,H=1280,FPS=30,SS=1.5, D=THREE.MathUtils.degToRad;
const TLN = await (await fetch('./timeline_all.json')).json();
const BEATS = await (await fetch('./beats.json')).json();
const DUR = TLN[TLN.length-1].t1;
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(W,H);renderer.setPixelRatio(SS);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
const out=document.getElementById('c'); const ctx=out.getContext('2d');
const scene=new THREE.Scene();
scene.add(new THREE.HemisphereLight('#ffffff','#c98a4a',1.3));
const amb=new THREE.AmbientLight('#ffffff',1.5); scene.add(amb);
const sol=new THREE.DirectionalLight('#ffffff',2.0); sol.position.set(3,6,5); sol.castShadow=true; sol.shadow.mapSize.set(4096,4096);
Object.assign(sol.shadow.camera,{left:-6,right:6,top:6,bottom:-6}); scene.add(sol);
const cam=new THREE.PerspectiveCamera(52,W/H,.1,100);

const M=(c)=>toonMat(c);
const box=(g,w,h,d,c,p,r=[0,0,0],rd=.03)=>{const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,2,rd),M(c));m.position.set(...p);m.rotation.set(...r);g.add(m);return m;};
const cyl=(g,r,h,c,p,seg=20)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),M(c));m.position.set(...p);g.add(m);return m;};
const sph=(g,r,c,p,s=[1,1,1])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,24,16),M(c));m.position.set(...p);m.scale.set(...s);g.add(m);return m;};
function canvasTex(w,h,fn){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');fn(x,w,h);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;return {t,cv,x,redraw:(f)=>{f(x,w,h);t.needsUpdate=true;}};}
const FONT='900 {s}px "Liberation Sans","DejaVu Sans",Arial,sans-serif';
const font=(s)=>FONT.replace('{s}',s);
function plane(g,w,h,tex,p,r=[0,0,0]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex,transparent:true}));m.position.set(...p);m.rotation.set(...r);g.add(m);return m;}

/* ---------- cenários ---------- */
const scenes={};
function mk(name,bg,fogN=40,fogF=90){const g=new THREE.Group();g.visible=false;scene.add(g);scenes[name]={g,bg,fogN,fogF};return g;}
function T(w,h,fn,rx=1,ry=1){const o=canvasTex(w,h,fn);o.t.wrapS=o.t.wrapT=THREE.RepeatWrapping;o.t.repeat.set(rx,ry);o.t.anisotropy=4;return o.t;}
const SM=(t,r=.85)=>new THREE.MeshStandardMaterial({map:t,roughness:r});
const rndf=(seed)=>{let s=seed;return()=>(s=(s*16807)%2147483647)/2147483647;};
const texWood=(c1,c2,rx,ry)=>T(256,256,(x,w,h)=>{const r=rndf(7);for(let i=0;i<4;i++){x.fillStyle=r()>.5?c1:c2;x.fillRect(0,i*64,w,64);x.fillStyle='rgba(255,255,255,.05)';x.fillRect(0,i*64+3,w,28);x.fillStyle='rgba(0,0,0,.22)';x.fillRect(0,i*64,w,3);for(let j=0;j<2;j++)x.fillRect(((i*97+j*131)%256),i*64,3,64);}},rx,ry);
const texTile=(c1,c2,rx,ry)=>T(128,128,(x,w,h)=>{for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?c1:c2;x.fillRect(i*64,j*64,64,64);}x.fillStyle='rgba(120,130,140,.5)';x.fillRect(0,0,w,2);x.fillRect(0,64,w,2);x.fillRect(0,0,2,h);x.fillRect(64,0,2,h);},rx,ry);
const texBrick=(rx,ry)=>T(256,256,(x,w,h)=>{const r=rndf(11);x.fillStyle='#3d302e';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const ox=(j%2)*32;x.fillStyle=['#7d4638','#8c5140','#6e3d31','#955a46'][Math.floor(r()*4)];x.fillRect(i*64+ox+2,j*32+2,60,28);}},rx,ry);
const texPave=(rx,ry,nt)=>T(256,256,(x,w,h)=>{x.fillStyle=nt?'#7a7888':'#d4d4d6';x.fillRect(0,0,w,h);const r=rndf(9);for(let i=0;i<500;i++){x.fillStyle=r()>.5?'rgba(255,255,255,.12)':'rgba(0,0,0,.07)';x.fillRect(r()*w,r()*h,3,3);}x.strokeStyle=nt?'#4f4d5c':'#9a9aa0';x.lineWidth=6;x.strokeRect(0,0,w,h);x.beginPath();x.moveTo(w/2,0);x.lineTo(w/2,h);x.stroke();},rx,ry);
const texAsph=(rx,ry)=>T(128,128,(x,w,h)=>{x.fillStyle='#5b5f6b';x.fillRect(0,0,w,h);const r=rndf(5);for(let i=0;i<260;i++){x.fillStyle=r()>.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.09)';x.fillRect(r()*w,r()*h,2,2);}},rx,ry);
const texGrad=(c1,c2,stars=false,moon=false)=>T(256,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,c1);g.addColorStop(1,c2);x.fillStyle=g;x.fillRect(0,0,w,h);if(stars){const r=rndf(3);x.fillStyle='#fff';for(let i=0;i<40;i++){x.globalAlpha=.4+r()*.6;x.fillRect(r()*w,r()*h*.8,2,2);}x.globalAlpha=1;}if(moon){x.fillStyle='#fff6c8';x.beginPath();x.arc(190,60,22,0,7);x.fill();x.fillStyle=c1;x.beginPath();x.arc(200,52,20,0,7);x.fill();}});
const texFacade=(wall,lit)=>T(128,256,(x,w,h)=>{x.fillStyle=wall;x.fillRect(0,0,w,h);const r=rndf(13);for(let j=0;j<6;j++)for(let i=0;i<3;i++){x.fillStyle=r()>.7?lit:'#4a6a8a';x.fillRect(12+i*38,14+j*40,26,26);x.fillStyle='rgba(255,255,255,.25)';x.fillRect(12+i*38,14+j*40,26,6);}});
function room(g,o){
  const f=new THREE.Mesh(new THREE.PlaneGeometry(60,60),SM(o.floor,.6));f.rotation.x=-Math.PI/2;f.receiveShadow=true;g.add(f);
  const bw=new THREE.Mesh(new THREE.PlaneGeometry(40,5.2),M(o.wall));bw.position.set(0,2.6,-3);g.add(bw);
  for(const s of [-1,1]){const w=new THREE.Mesh(new THREE.PlaneGeometry(40,5.2),M(o.wall));w.position.set(s*9,2.6,0);w.rotation.y=-s*Math.PI/2;g.add(w);}
  const fw=new THREE.Mesh(new THREE.PlaneGeometry(40,5.2),M(o.wall));fw.position.set(0,2.6,12);fw.rotation.y=Math.PI;g.add(fw);
  const c=new THREE.Mesh(new THREE.PlaneGeometry(60,60),M(o.ceil||'#f4f1ea'));c.position.y=5.2;c.rotation.x=Math.PI/2;g.add(c);
  if(o.wain){box(g,40,1.0,.08,o.wain,[0,.5,-2.96],[0,0,0],.01);for(const s of [-1,1]){box(g,.08,1.0,40,o.wain,[s*8.96,.5,0],[0,0,0],.01);}}
  box(g,40,.14,.1,o.base||'#fff',[0,.07,-2.94],[0,0,0],.01);box(g,40,.16,.12,o.base||'#fff',[0,5.1,-2.94],[0,0,0],.01);
  for(const lx of (o.lights||[-6,-2,2,6])){const l=new THREE.Mesh(new THREE.BoxGeometry(1.8,.05,.3),new THREE.MeshBasicMaterial({color:'#fffbe8'}));l.position.set(lx,5.15,-1);g.add(l);const l2=l.clone();l2.position.z=2.5;g.add(l2);}
}
function windowDeco(g,x,y,z,w,h,night,curt){
  box(g,w+.25,h+.25,.1,'#5a3a22',[x,y,z+.03],[0,0,0],.02);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:night?texGrad('#0b1538','#26398a',true,true):texGrad('#8fd2ff','#eaf7ff')}));p.position.set(x,y,z+.09);g.add(p);
  box(g,.06,h,.06,'#5a3a22',[x,y,z+.11],[0,0,0],.005);box(g,w,.06,.06,'#5a3a22',[x,y,z+.11],[0,0,0],.005);
  box(g,w+.4,.08,.3,'#e8dcc8',[x,y-h/2-.12,z+.2],[0,0,0],.02);
  if(curt){for(const s of [-1,1])box(g,.5,h+.4,.14,curt,[x+s*(w/2+.1),y+.05,z+.18],[0,0,0],.05);}
  return p;
}
function plant(g,x,z,s=1){cyl(g,.22*s,.4*s,'#c8643c',[x,.2*s,z],16);for(const [dx,dy,r] of [[0,.7,.34],[.2,.55,.24],[-.2,.55,.24]])sph(g,r*s,'#3f9e52',[x+dx*s,dy*s+.2*s,z]);}
function lamp(g,x,z){cyl(g,.03,1.5,'#444',[x,.75,z],8);cyl(g,.14,.04,'#444',[x,.02,z],12);const sh=new THREE.Mesh(new THREE.CylinderGeometry(.18,.28,.32,18,1,true),new THREE.MeshBasicMaterial({color:'#fff2c0',side:THREE.DoubleSide}));sh.position.set(x,1.62,z);g.add(sh);}
function frameImg(g,x,y,z,w,h,c1,c2){const t=T(64,64,(cx,ww,hh)=>{const gr=cx.createLinearGradient(0,0,ww,hh);gr.addColorStop(0,c1);gr.addColorStop(1,c2);cx.fillStyle=gr;cx.fillRect(0,0,ww,hh);cx.fillStyle='rgba(255,255,255,.5)';cx.beginPath();cx.arc(44,20,8,0,7);cx.fill();});box(g,w+.12,h+.12,.06,'#5a3a22',[x,y,z+.04],[0,0,0],.01);const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}));p.position.set(x,y,z+.08);g.add(p);}
function crate(g,x,y,z,s,c){box(g,s,s,s,c,[x,y+s/2,z],[0,.3,0],.03);}