import json
P=json.load(open('/home/user/shorts/ep06/work_user/phrases.json'))
ph=P['phrases'];DUR=P['duration']
# cena:pose_armando:pose_lucio:tipo:texto  (lucio '-' = ausente)
SEG=[
 ('f','idle','-','b','24 HORAS'),
 ('f','idle','-','b','SENTIA TUDO'),
 ('f','talk','-','b','SEU ARMANDO'),
 ('f','think','-','b','CHEFE'),
 ('f','angry','-','b','SÓ SABIA GRITAR'),
 ('f','angry','idle','b','GRITOU'),
 ('f','angry','cry','b','DERRUBOU'),
 ('f','think','cry','s','!APERTOU'),
 ('f','cry','cry','b','MEDO DO LÚCIO'),
 ('f','angry','cry','f','DE NOVO'),
 ('f','cry','idle','b','DOBROU'),
 ('f','cry','-','b','30 OPERÁRIOS'),
 ('f','cry','-','s','!30 MEDOS'),
 ('f','cry','-','b','UM PEITO SÓ'),
 ('f','cry','-','f','CAIU SENTADO'),
 ('f','think','-','b','QUENTE'),
 ('f','happy','-','g','ALÍVIO'),
 ('f','happy','-','b','PAROU DE GRITAR'),
 ('f','talk','idle','b','ARMANDO DISSE'),
 ('f','talk','happy','b','DESCULPA'),
 ('f','happy','happy','b','1ª VEZ'),
 ('f','idle','-','b','MESMO SORRISO'),
]
assert len(ph)==len(SEG),(len(ph),len(SEG))
GR='#4cd37b';RD='#ff5a4a';YL='#ffd23f'
WORK=['ex1','ex2','ex4','ex6','ex7','ex3']
WPOS=[(-1.5,-.4),(1.5,-.4),(-2.5,-1.0),(2.5,-1.0),(-.6,-1.5),(.6,-1.5)]
TL=[];BE=[];n=len(SEG)
for i,(sc,pa,pl,kind,text) in enumerate(SEG):
    x=ph[i];t1=ph[i+1]['s'] if i+1<n else DUR
    clk=min(1439,int(420+ (x['s']/DUR)*1020))  # 07:00 -> ~24h
    a={'armando':[0,.5,0,pa]}
    if pl!='-':a={'armando':[-.55,.5,25,pa],'lucio':[.55,.5,-25,pl]}
    # operários aparecem de 'trinta operários' em diante
    if 10<=i<=14:
        a={'armando':[0,.7,0,pa]}
        for k,w in enumerate(WORK[:min(6,2+(i-10)*2)]):a[w]=[WPOS[k][0],WPOS[k][1],0,'idle']
    b=dict(s='fabrica',noex=True,clk=clk,a=a,f=[0,1.0,.5],cam0=(6 if i in (0,7,8,14,16,21) else [0,1,2,0][i%4]),zoom=(1.2 if i in (0,7,8,14,16,21) else 1.0))
    if 5<=i<=14:b['night']=False
    if kind=='b':b['bigcap']=text
    elif kind=='f':b['flash']=True;b['bigcap']=text
    elif kind=='s':b.update(stamp=text.lstrip('!'),stampSz=60,stampAt=.2,stampCol=(RD if text.startswith('!') else YL),stampY=.3)
    elif kind=='g':b.update(stamp=text,stampSz=60,stampAt=.2,stampCol=GR,stampY=.3)
    if pa=='talk':b['talk']='armando';b['talkAll']=True
    if pl=='talk':b['talk']='lucio';b['talkAll']=True
    b['l']=i
    if i==0:b.update(cam0=6,zoom=1.0,a={'armando':[0,.5,0,'idle']},f=[0,1.05,.5])
    if i==n-1:b.update(cam0=6,zoom=1.0,a={'armando':[0,.5,0,'idle']},f=[0,1.05,.5],clk=420)
    TL.append({'type':'n','i':i,'t0':x['s'],'t1':t1,'txt':x['text']});BE.append(b)
TL[-1]['t1']=DUR
w=lambda fn,o:json.dump(o,open(fn,'w'),ensure_ascii=False)
w('timeline_all.json',TL);w('beats.json',BE);w('asr_final.json',[{'t0':x['t0'],'t1':x['t1'],'txt':x['txt']} for x in TL])
open('index.html','w').write(''.join(open(p).read() for p in ['part_head.js','part_scenes.js','part_decor.js','part_actors.js','part_animals.js','part_props.js','part_pose.js','part_frame.js']))
print(n,DUR,int(DUR*30))
