import json
B=json.load(open('beats.gen.json'));C=json.load(open('cfg14.json'));n=len(B)
NI,MI,DAY=C['NIGHT'],C['MID'],C['DAY']
ph=C['PH'];ns=C['NS']
for i in range(n):
    b=B[i]
    b['clk']=C['CLK'][i]
    if NI<=i<DAY:b['night']=True
    else:b.pop('night',None)
    w=C['W'][i]
    if w is not None:
        b['weight']=w
        b['weight0']=C['W'][i-1] if i>0 and C['W'][i-1] is not None else 0
        ca=b.get('a',{}).get('caio')
        if ca and w>=.1 and ca[3] in('idle','talk','think','walk'):ca[3]='burden'
    if C['TG'][i]:b['tag']=C['TG'][i]
    if C['SIGN'][i]=='l' and b.get('s')=='loja':b['sign']='l'
    if ph[0]<=i<ph[1]:
        b['phone']='caio'
for i in range(ns[0],ns[1]):
    B[i].update(s='casaN',a={},f=[0,3.6,0],cam0=0,camPos=[0,3.4,18.5],dolly=2,litT=[0,99,99,99,99,99],cap='NOITE' if i==ns[0] else None)
    B[i].pop('cap',None);B[i]['noex']=True;B[i].pop('night',None) if False else None
# a rua à noite com carro
for i in range(n):
    b=B[i]
    if b.get('s')=='rua' and NI<=i<DAY and C['W'][i] and C['W'][i]>.7:b['car']=True
# frame inicial/final já forçados pelo gen
json.dump(B,open('beats.json','w'),ensure_ascii=False)
print('ok',sum(1 for b in B if b.get('tag')),'tags',sum(1 for b in B if 'weight' in b),'peso')
