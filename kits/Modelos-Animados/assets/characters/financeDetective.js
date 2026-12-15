import * as THREE from 'three';
import {mesh,rbox,sphere,mat} from './helpers.js';
import {headSurface} from './skeleton.js';
export function detectiveHair(head,color='#b98b49'){
 const dark='#755330',light='#d6aa65';
 mesh(sphere(1,22,16),dark,{pos:[0,.32,-.075],scale:[.226,.119,.177],parent:head});
 mesh(sphere(1,20,12),color,{pos:[-.018,.377,-.035],scale:[.234,.094,.18],parent:head});
 function lock(points,r,c){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
  const frames=curve.computeFrenetFrames(12,false),ps=[],ids=[];
  for(let i=0;i<=12;i++){const t=i/12,v=curve.getPoint(t),rr=r*Math.pow(1-t,.65)+.001;
   for(let j=0;j<8;j++){const a=j/8*Math.PI*2,q=v.clone().addScaledVector(frames.normals[i],Math.cos(a)*rr).addScaledVector(frames.binormals[i],Math.sin(a)*rr*.42);ps.push(q.x,q.y,q.z);if(i<12){const k=i*8+j,n=i*8+(j+1)%8;ids.push(k,n,k+8,n,n+8,k+8);}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setIndex(ids);g.computeVertexNormals();head.add(new THREE.Mesh(g,mat(c)));
 }
 for(let i=0;i<6;i++){let x=.18-i*.064;
  lock([[x,.355,.105],[x-.075,.44,.15],[x-.12,.478,.045],[x-.15,.412,-.10]],.094,i%3?color:light);}
 for(const s of [-1,1]){
  mesh(sphere(1,14,10),dark,{pos:[s*.205,.267,-.047],scale:[.034,.10,.10],parent:head});
  lock([[s*.196,.33,.06],[s*.222,.36,-.04],[s*.205,.30,-.145]],.039,color);
 }
}
export function detectiveCoat(j,c){
 const coat=c.top.color,edge='#454746',shirt='#405970';
 mesh(rbox(.18,.31,.028,.012),shirt,{pos:[0,.155,.136],parent:j.chest});
 for(let i=0;i<4;i++)mesh(sphere(.006,8,6),'#1d242b',{pos:[0,.04+i*.065,.156],parent:j.chest});
 for(const s of [-1,1]){
  mesh(rbox(.115,.215,.035,.009),edge,{pos:[s*.095,.18,.15],rot:[0,0,-s*.32],parent:j.chest});
  mesh(rbox(.13,.12,.03,.008),coat,{pos:[s*.09,.29,.151],rot:[0,0,s*.48],parent:j.chest});
  mesh(rbox(.228,.40,.13,.045),coat,{pos:[s*.112,-.10,.103],rot:[0,0,s*.04],parent:j.hips});
  mesh(rbox(.46,.40,.075,.04),coat,{pos:[0,-.10,-.125],parent:j.hips});
  mesh(rbox(.04,.09,.021,.005),'#191d20',{pos:[s*.16,-.09,.179],rot:[0,0,-s*.27],parent:j.hips});
 }
 for(const y of [.11,-.01])mesh(sphere(.012,10,8),'#15191c',{pos:[.065,y,.178],parent:j.hips});
}
export function detectiveBeard(head){
 const pos=[],ids=[],colors=[],nx=36,ny=14;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const theta=-1.38+2.76*i/nx,top=.118+.065*Math.pow(Math.abs(theta)/1.38,1.5);
  const hi=Math.asin((top-.225)/.225),lo=-1.42,phi=lo+(hi-lo)*j/ny;
  const x=.236*Math.sin(theta)*Math.cos(phi),y=.225+.226*Math.sin(phi),z=.216*Math.cos(theta)*Math.cos(phi);
  pos.push(x,y,z);
  const c=new THREE.Color('#896c47').lerp(new THREE.Color('#c69970'),Math.pow(j/ny,5)*.65);
  colors.push(c.r,c.g,c.b);
  if(i<nx&&j<ny){
   const q=j*(nx+1)+i;
   if(!(Math.abs(x)<.073&&y>.060&&y<.119))ids.push(q,q+1,q+nx+1,q+1,q+nx+2,q+nx+1);
  }
 }
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));g.setIndex(ids);g.computeVertexNormals();
 head.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide})));
 for(const sx of [-1,1]){
  const m=mesh(rbox(.055,.016,.012,.007),'#8d6a43',{pos:[sx*.035,.135,.195],rot:[0,0,sx*.12],parent:head});
 }
}
