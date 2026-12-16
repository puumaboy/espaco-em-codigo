/* ---------- animação ---------- */
const sm=(a,b,t)=>{const n=Math.min(1,Math.max(0,(t-a)/(b-a)));return n*n*(3-2*n);};
function pose0(A,mode,t,u,speaking){ // t tempo absoluto, u 0..1 na linha
  const P=A.parts,r=A.root,s=Math.sin;
  P.armL.rotation.set(0,0,D(10));P.armR.rotation.set(0,0,D(-10));P.legL.rotation.set(0,0,0);P.legR.rotation.set(0,0,0);P.head.rotation.set(0,0,0);P.tronco.rotation.set(0,0,0);r.rotation.z=0;r.rotation.x=0;
  
  A.root.userData.yoff=0;
  switch(mode){
   case 'awake':case 'sleep':r.rotation.x=-1.52;A.root.userData.yoff=.72;if(A.J){A.J.footL.rotation.x=D(70);A.J.footR.rotation.x=D(70);}P.armL.rotation.set(0,0,D(6));P.armR.rotation.set(0,0,D(-6));break;
   case 'phone':P.armR.rotation.set(D(-125),0,D(-25));P.head.rotation.set(0,D(8),D(4));break;
   case 'clap':{const c=Math.abs(s(t*9));P.armL.rotation.set(D(-80),0,D(40-c*35));P.armR.rotation.set(D(-80),0,D(-40+c*35));break;}
   case 'hug':P.armL.rotation.set(D(-75),0,D(18));P.armR.rotation.set(D(-75),0,D(-18));break;
   case 'play':P.armL.rotation.set(D(-105),0,D(20));P.armR.rotation.set(D(-70+s(t*6)*14),0,D(-30));P.head.rotation.set(0,0,D(8));break;
   case 'sell':P.armR.rotation.z=D(-55+s(t*2.2)*12);P.armL.rotation.z=D(55-s(t*2.2+1)*12);P.head.rotation.y=D(s(t*1.3)*10);P.tronco.rotation.y=D(6);break;
   case 'talk':P.armR.rotation.set(D(-30+s(t*3)*15),0,D(-25));P.armL.rotation.z=D(15);P.head.rotation.set(D(s(t*2)*3),D(s(t*1.1)*8),0);break;
   case 'angry':P.armR.rotation.set(0,0,D(-70+s(t*9)*12));P.armL.rotation.set(0,0,D(70-s(t*9+1)*12));P.head.rotation.z=D(s(t*9)*4);A.root.userData.yoff=Math.abs(s(t*9))*.03;break;
   case 'happy':P.armR.rotation.z=D(-150+s(t*6)*10);P.armL.rotation.z=D(150-s(t*6)*10);A.root.userData.yoff=Math.abs(s(t*6))*.1;break;
   case 'carry':P.armR.rotation.set(D(-80),0,D(-15));P.armL.rotation.set(D(-80),0,D(15));break;
   case 'knock':P.armR.rotation.set(D(-80+s(t*14)*10),0,D(-10));P.head.rotation.x=D(10);break;
   case 'cry':P.armR.rotation.set(D(-150),0,D(-20));P.armL.rotation.set(D(-150),0,D(20));P.head.rotation.x=D(18);A.root.userData.yoff=s(t*10)*.01;break;
   case 'faint':{const k=sm(.2,.8,u);r.rotation.z=D(90)*k;A.root.userData.yoff=-.14*k;P.armL.rotation.z=D(10+60*k);break;}
   case 'think':P.armR.rotation.set(D(-110),0,D(-20));P.head.rotation.set(D(12),D(-10),0);break;
   case 'sit':P.legL.rotation.x=D(-90);P.legR.rotation.x=D(-90);A.root.userData.yoff=-.2;break;
   case 'walk':{const w=s(t*8);P.legL.rotation.x=D(w*30);P.legR.rotation.x=D(-w*30);P.armL.rotation.x=D(-w*25);P.armR.rotation.x=D(w*25);A.root.userData.yoff=Math.abs(s(t*8))*.04;break;}
   case 'wash':{const w=s(t*11);P.armL.rotation.set(D(-72+w*5),0,D(12+w*6));P.armR.rotation.set(D(-72-w*5),0,D(-12-w*6));P.head.rotation.set(D(16),D(-6),0);A.root.userData.yoff=s(t*3)*.008;break;}
   case 'burden':{const w=(typeof WGT!=='undefined'?WGT:.3);P.tronco.rotation.x=D(5+17*w);P.head.rotation.x=D(6+10*w);P.armL.rotation.set(D(14*w),0,D(6));P.armR.rotation.set(D(14*w),0,D(-6));P.legL.rotation.x=D(-6*w);P.legR.rotation.x=D(-6*w);A.root.userData.yoff=-.03*w+s(t*2)*.008;break;}
   case 'point':P.armR.rotation.set(D(-85),0,D(-8));P.head.rotation.y=D(10);break;
   case 'wave':P.armR.rotation.z=D(-140+s(t*8)*15);break;
   default:A.root.userData.yoff=s(t*2)*.012;P.head.rotation.y=D(s(t*.9)*5);
  }
  const mo=speaking?.25+Math.abs(s(t*13))*.7:0;const ang=(mode==='angry');const sad=(mode==='cry');
  applyFaceState(A.ch,A.grin&&!speaking?{grin:1,browRaise:.3}:{grin:0,mouthOpen:mo,smile:sad?-.8:(ang?-.6:.5),browTilt:ang?-1:(sad?1:0),browRaise:sad?.6:0,eyeOpen:(mode==='faint'||mode==='sleep')?.1:(mode==='awake'?1.3:1)});
  if(speaking&&A.grin)applyFaceState(A.ch,{grin:0,mouthOpen:Math.max(.3,mo),smile:.6,browRaise:.3});
}

function pose(A,mode,t,u,speaking){
  const J=A.J;for(const sd of ['L','R']){J['shin'+sd].rotation.set(0,0,0);J['foot'+sd].rotation.set(0,0,0);J['forearm'+sd].rotation.set(0,0,0);}
  const ear=mode==='phone'||mode==='sit_phone';
  const sit=mode==='sit'||mode.startsWith('sit_');
  if(!sit){pose0(A,mode,t,u,speaking);if(ear)earPose(A);return;}
  pose0(A,mode==='sit'?'idle':mode.slice(4),t,u,speaking);
  const seat=A.seatH!=null?A.seatH:.23,hipH=seat+(A.thighR||.07),L1=A.L1,L2=A.L2;
  const drop=hipH-A.ank;let a=0,b=0;
  if(drop<L2){b=Math.acos(Math.max(0,drop/L2));}else{b=-.18;}
  for(const sd of ['L','R']){J['leg'+sd].rotation.set(-(Math.PI/2-a),0,D(sd==='L'?3:-3));J['shin'+sd].rotation.set(Math.PI/2-a-b,0,0);if(J['foot'+sd])J['foot'+sd].rotation.set(b,0,0);}
  A.root.userData.yoff=hipH-A.hip0;
  if(ear)earPose(A);
}
function earPose(A){const J=A.J;J.armR.rotation.set(D(-118),D(0),D(-22));J.forearmR.rotation.set(D(-88),0,0);J.head.rotation.z=D(-8);A.phone.rotation.set(D(90),D(0),D(0));A.phone.position.set(.02,-.05,.03);}
