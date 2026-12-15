import * as THREE from 'three';
import {mesh,rbox,sphere,mat} from './helpers.js';
export function avatarHair(head,color='#101114'){
  // Swept, tapered locks, with the forehead and eyes kept clear.
  function lock(points,r){
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
    const frames=curve.computeFrenetFrames(9,false),pos=[],idx=[];
    for(let i=0;i<=9;i++){
      const t=i/9,c=curve.getPoint(t),rr=r*Math.pow(1-t,.65)+.001;
      for(let j=0;j<7;j++){const a=j/7*Math.PI*2;
        const v=c.clone().addScaledVector(frames.normals[i],Math.cos(a)*rr).addScaledVector(frames.binormals[i],Math.sin(a)*rr*.55);pos.push(v.x,v.y,v.z);
        if(i<9){let k=i*7+j,n=i*7+(j+1)%7;idx.push(k,n,k+7,n,n+7,k+7);}
      }
    }
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
    const m=new THREE.Mesh(geo,mat(color));head.add(m);
  }
  mesh(sphere(1,18,12),color,{pos:[0,.345,-.035],scale:[.246,.155,.212],parent:head});
  // Back hair and sideburns sit behind the face.
  mesh(sphere(1,14,10),color,{pos:[0,.245,-.13],scale:[.221,.19,.12],parent:head});
  const crest=[[-.19,.38,.05,-.25,.46,-.01],[-.13,.41,.06,-.18,.51,-.01],[-.07,.43,.06,.02,.52,-.02],[0,.42,.02,.14,.53,-.04],[.10,.40,-.02,.24,.49,-.09],[.17,.38,-.06,.28,.43,-.14]];
  for(const a of crest) lock([a.slice(0,3),[(a[0]+a[3])/2,.46,(a[2]+a[5])/2],a.slice(3)],.095);
  const bangs=[[-.19,.385,.13,-.235,.30,.115],[-.12,.412,.19,-.165,.333,.21],[-.035,.43,.195,-.08,.352,.231],[.035,.43,.195,.12,.342,.215],[.14,.40,.14,.22,.326,.15]];
  for(const a of bangs)lock([a.slice(0,3),[(a[0]+a[3])*.5,.38,(a[2]+a[5])*.5],a.slice(3)],.058);
  for(const s of [-1,1]){
    lock([[s*.18,.36,-.015],[s*.27,.36,-.035],[s*.30,.39,-.075]],.062);
    lock([[s*.20,.295,-.03],[s*.25,.27,-.03],[s*.27,.22,-.055]],.045);
  }
}
export function avatarPolo(joints,color){
  for(const s of [-1,1]) mesh(rbox(.105,.11,.028,.015),'#26374e',{pos:[s*.055,.277,.14],rot:[.15,0,s*.35],parent:joints.chest});
  mesh(rbox(.028,.13,.014,.004),'#27364b',{pos:[0,.21,.145],parent:joints.chest});
  for(const y of [.23,.18]) mesh(sphere(.007,8,6),'#c3ced9',{pos:[0,y,.157],parent:joints.chest});
  for(const s of ['L','R']) mesh(rbox(.143,.025,.25,.009),'#42444a',{pos:[0,-.092,.048],parent:joints['foot'+s]});
}
