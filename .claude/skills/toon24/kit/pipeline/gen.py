import json,subprocess,sys,os,shutil
# usage: gen.py N
N=sys.argv[1];d=f'v{N}'
for f in ['part_head.js','part_scenes.js','part_decor.js','part_actors.js','part_animals.js','part_props.js','part_pose.js','part_frame.js','r.py','sheet.py']:
    if not os.path.exists(f'{d}/{f}'):shutil.copy(f'../short44/{f}',f'{d}/{f}')
if not os.path.exists(f'{d}/kit'):shutil.copytree('../short44/kit',f'{d}/kit')
if not os.path.exists(f'{d}/node_modules'):os.symlink('../../estilo23/node_modules',f'{d}/node_modules')
exec(open(f'defs/d{N}.py').read())  # defines TXT, SEG(list of strings), NIGHT(index), MID(index of meia-noite)
DUR=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f'{d}/nar.mp3']))
asr=json.load(open(f'{d}/asr.json'))
assert len(TXT)==len(asr)==len(SEG),(len(TXT),len(asr),len(SEG))
SC=dict(A='apto',R='rua',E='escr',K='cozinha',Q='quarto',L='loja',P='praca')
ZY={'A':.5,'R':.3,'E':.3,'K':.5,'Q':.5,'L':.3,'P':.5}
GR='#4cd37b';RD='#ff5a4a';YL='#ffd23f'
CAMS=[(6,1.2),(0,1.0),(1,1.1),(0,1.0)]
B={}
n=len(SEG)
for i,sg in enumerate(SEG):
    p=sg.split(':');sc,pose,kind,text=p[:4];guest=p[4] if len(p)>4 else None;gpose=p[5] if len(p)>5 else 'idle'
    night=i>=NIGHT
    clk=480+int(i*(1260-480)/max(1,NIGHT)) if not night else 1260+int((i-NIGHT)*(179)/max(1,MID-NIGHT))
    if i>=MID:clk=1439+(i>MID)
    clk=min(1440,clk)
    b=dict(s=SC[sc],noex=True,clk=clk)
    if night:b['night']=True
    z=ZY[sc]
    if guest:
        b['a']={'caio':[-.4,z,0,pose],guest:[.4,z,0,gpose]}
        b['f']=[0,1.0,z];b['cam0']=0;b['zoom']=.85
    else:
        b['a']={'caio':[0,.5 if sc in 'AKQP' else .3,0,pose]}
        c0,zm=CAMS[i%4];b['f']=[0,1.0,z];b['cam0']=c0;b['zoom']=zm
    if kind=='b':b['bigcap']=text
    elif kind=='c':b['cap']=text
    elif kind=='f':b['flash']=True;b['bigcap']=text
    elif kind=='s':b.update(stamp=text,stampSz=60,stampAt=.2,stampCol=(RD if text.startswith('!') else YL),stampY=.3);b['stamp']=text.lstrip('!')
    elif kind=='g':b.update(stamp=text,stampSz=60,stampAt=.2,stampCol=GR,stampY=.3)
    elif kind=='t':b['think']=text;b['thinkAt']=.4
    if pose=='talk':b['talk']='caio';b['talkAll']=True
    if guest and gpose=='talk':b['talk']=guest;b['talkAll']=True
    B[i]=b
# first and last two: face loop
B[0].update(f=[0,1.05,.5],cam0=6,zoom=1.0,a={'caio':[0,.5,0,'idle']},s='apto',clk=480);B[0].pop('night',None)
for k in (n-2,n-1):
    B[k]=dict(s='apto',noex=True,clk=480,a={'caio':[0,.5,0,'idle']},f=[0,1.05,.5],cam0=6,zoom=1.0)
B[n-2]['think']=CLOSE;B[n-2]['thinkAt']=.5
TL=[];BE=[]
for i,x in enumerate(asr):
    TL.append({'type':'n','i':i,'t0':x['t0'],'t1':x['t1'],'txt':TXT[i]})
    b=dict(B[i]);b['l']=i;BE.append(b)
TL[-1]['t1']=DUR
w=lambda fn,o:json.dump(o,open(f'{d}/{fn}','w'),ensure_ascii=False)
w('timeline_all.json',TL);w('beats.json',BE);w('asr_final.json',[{'t0':x['t0'],'t1':x['t1'],'txt':x['txt']} for x in TL])
open(f'{d}/index.html','w').write(''.join(open(f'{d}/{p}').read() for p in ['part_head.js','part_scenes.js','part_decor.js','part_actors.js','part_animals.js','part_props.js','part_pose.js','part_frame.js']))
print(N,len(BE),DUR,int(DUR*30))
