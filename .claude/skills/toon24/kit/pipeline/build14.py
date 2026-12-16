import json,bisect
D=json.load(open('align.json'));TXT=D['TXT'];off=D['off'];S=D['S'];n=len(TXT)
def seg_at(ch):  # índice do trecho que contém o caractere
    return max(0,bisect.bisect_right(off,ch)-1)
def find_seq(items):
    out=[];ptr=0
    for it in items:
        k=it[0];p=S.find(k,ptr)
        if p<0:raise SystemExit('não achou: '+k)
        out.append((seg_at(p),)+tuple(it[1:]));ptr=p+1
    return out
# cenas: (marcador, cena, pose, guest, gpose)
SC=find_seq([
("Eram oito da manhã",'A','talk','mae','idle'),("Ele voltou para o apartamento",'A','think',None,None),("Então o celular vibrou",'A','phone',None,None),
("Foi até a sala",'A','think',None,None),("Ele virou devagar",'A','think',None,None),("Antes de continuar, é preciso",'A','idle',None,None),("Ali, naquela manhã",'A','think',None,None),
("Foi então que sentiu o primeiro peso",'A','think',None,None),("Eram oito e vinte da manhã",'A','think',None,None),("Tiago pegou a carteira",'A','talk',None,None),
("Ele olhou aquilo e entendeu",'A','think',None,None),("O que ele não sabia era que a lista",'A','think',None,None),
("Tiago saiu de casa às nove",'R','walk',None,None),("A primeira parada foi uma loja",'L','walk',None,None),("Funcionava.",'L','happy',None,None),("Na livraria, dois exemplares",'L','walk',None,None),
("Mas foi no décimo primeiro risco",'A','walk','mae','idle'),("Foi quando ele percebeu uma segunda linha",'A','think',None,None),
("O seu Ney disse que a escada",'R','talk','alvaro','idle'),("O Dudu riu e disse",'R','talk','tato','idle'),("A tia, no telefone",'R','idle',None,None),
("Às duas da tarde",'R','think',None,None),("Sentou num banco da praça",'P','think',None,None),("Foi então que uma menina",'P','talk','ex9','idle'),
("Tiago ficou olhando para ela",'P','think',None,None),("Foi aí que a história virou",'P','think',None,None),("Ele rasgou a lista",'P','angry',None,None),
("Voltou para a porta da dona Nena",'A','talk','mae','idle'),("Ele ficou duas horas",'K','happy','mae','talk'),
("Foi o começo de uma tarde diferente",'R','happy','alvaro','happy'),("Devolveu a caixa de som",'R','play','tato','happy'),("Devolveu o livro do Gui",'P','happy','tato','idle'),
("Devolveu o carregador da Bia",'L','happy','rita','idle'),("Cada visita pagava",'R','walk',None,None),
("Às oito da noite",'A','think',None,None),("Uma etiqueta escura, quase preta",'A','think',None,None),
("A furadeira era do seu Walter",'A','idle','alvaro','idle'),("Cinco anos antes",'A','talk','alvaro','talk'),("Visitou o pai três vezes",'R','walk',None,None),
("Nesta noite, com a etiqueta preta",'A','think',None,None),("Ele fez a conta, jogou",'R','walk',None,None),("A estrada estava escura",'R','walk',None,None),
("Às onze e vinte, chegou",'N','walk',None,None),("O pai abriu de pijama",'A','idle','alvaro','idle'),("O seu Walter olhou as duas furadeiras",'A','talk','alvaro','talk'),
("Tiago sentiu o chão sumir",'A','cry','alvaro','idle'),("O seu Walter ficou em silêncio",'A','think','alvaro','talk'),("Abriu a caixa.",'A','think','alvaro','idle'),
("Você me deu isso de presente",'A','cry','alvaro','talk'),("A etiqueta preta, que estava na furadeira, soltou",'A','idle','alvaro','idle'),
("Eles foram até a mesa da cozinha",'K','happy','alvaro','happy'),("O Tiago riu e chorou",'K','cry','alvaro','happy'),("À meia-noite, o relógio da cozinha bateu",'K','happy','alvaro','idle'),
("No dia seguinte, o Tiago bateu",'A','talk','mae','idle'),("E o Tiago percebeu o que o dia inteiro",'A','think',None,None),("E você? O que você já pegou",'A','think',None,None)])
def step(lst,i):
    cur=None
    for it in lst:
        if it[0]<=i:cur=it
        else:break
    return cur
KD=find_seq([
("devolvido em dobro.",'f','TUDO EM DOBRO'),("Eram oito da manhã",'s','8H'),("Devolver em dobro. Prazo",'f','DEVOLVER EM DOBRO'),("Para sempre",'s','!PARA SEMPRE'),
("Aquele carregador era da Bia",'s','8 MESES'),("Dezessete etiquetas",'s','17 ETIQUETAS'),("nunca devolve nada",'b','NUNCA DEVOLVE'),("primeiro peso nas costas",'s','!PESO NAS COSTAS'),
("Peso invisível",'b','PESO INVISÍVEL'),("Quinze horas e quarenta minutos",'s','15H40'),("Dois carregadores",'b','O DOBRO'),("Tiago saiu de casa às nove",'s','9H'),
("Oitenta e nove reais",'s','R$ 89'),("Funcionava.",'g','FUNCIONAVA'),("Ao meio-dia",'s','12H'),("Eu não quero, filho",'b','NÃO QUERO'),("O dobro precisa ser aceito",'f','PRECISA SER ACEITO'),
("Às duas da tarde",'s','14H'),("Você tá vendendo",'b','VENDENDO?'),("Você devolve o pedaço",'f','DEVOLVE O PEDAÇO'),("Você também recebeu",'f','TEMPO E CONFIANÇA'),
("Foi aí que a história virou",'f','A HISTÓRIA VIROU'),("um segundo andar",'b','SEGUNDO ANDAR'),("Ele rasgou a lista",'s','!RASGOU A LISTA'),("Posso ficar um pouco",'b','POSSO FICAR?'),
("Menos uma",'g','MENOS UMA'),("Às oito da noite",'s','20H'),("Dívida de cinco anos",'f','DÍVIDA DE 5 ANOS'),("A furadeira do pai dele",'b','A FURADEIRA DO PAI'),
("três vezes em cinco anos",'s','3 VISITAS'),("Eram nove horas",'s','21H'),("Às onze e vinte, chegou",'s','23H20'),("Eu vim devolver sua furadeira",'b','EM DOBRO'),
("Eu nem lembrava dessa furadeira",'f','ELE NEM LEMBRAVA'),("Você me deve outra coisa",'b','OUTRA DÍVIDA'),("Meu pai é o herói",'f','MEU PAI É O HERÓI'),("vinte e cinco anos",'s','25 ANOS'),
("dividiu-se em duas",'f','DUAS DÍVIDAS'),("Meu filho também é",'f','MEU FILHO TAMBÉM É'),("À meia-noite, o relógio",'s','00H'),("dobro de guarda-chuvas",'b','2 GUARDA-CHUVAS'),
("Quero uma visita",'f','QUERO UMA VISITA'),("A conta entre as pessoas nunca fecha",'f','A CONTA NUNCA FECHA')])
KDm={}
for i,k,t in KD:KDm.setdefault(i,(k,t))
SEG=[]
for i in range(n):
    sc,po,g,gp=step(SC,i)[1:] if step(SC,i) else ('A','idle',None,None)
    scode='R' if sc=='N' else sc
    k,t=KDm.get(i,('b',''))
    if po in('think','idle','walk','happy') and '"' in TXT[i] and sc!='N' and po!='walk':po='talk'
    if g and gp=='idle' and ('"' in TXT[i] or TXT[i].endswith('?')) and i%2==1:gp='talk'
    if not t:
        w=TXT[i].replace('"','').strip().rstrip('.,;:!?').strip()
        if 1<=len(w.split())<=3 and len(w)>=6 and i not in (0,n-1,n-2) and ':' not in w:k,t='b',w.upper()
    SEG.append(':'.join([scode,po,k,t]+([g,gp] if g else [])))
ni=find_seq([("Às oito da noite",)])[0][0];mi=find_seq([("À meia-noite, o relógio da cozinha",)])[0][0]
open('defs_d14.py','w').write('TXT='+json.dumps(TXT,ensure_ascii=False)+'\nSEG='+json.dumps(SEG,ensure_ascii=False)+f'\nNIGHT={ni};MID={mi};CLOSE="O QUE VOCÊ NUNCA DEVOLVEU?"\n')
# configs extras
def kf(lst,default=None):
    arr=[default]*n
    for i in range(n):
        s=step(lst,i);arr[i]=s[1] if s else default
    return arr
W=kf(find_seq([("Foi então que sentiu o primeiro peso",.15),("Eram oito e vinte da manhã",.35),("Funcionava.",.28),("Mas foi no décimo primeiro risco",.45),("Eu não quero, filho",.55),("Às duas da tarde",.72),
 ("Quando saiu, a etiqueta dourada do açúcar",.55),("devolveu a escada",.45),("Devolveu a caixa de som",.36),("Devolveu o livro do Gui",.30),("Devolveu o carregador da Bia",.25),
 ("Nesta noite, com a etiqueta preta",.62),("A estrada estava escura",.80),("Às onze e vinte, chegou",.85),("A etiqueta preta, que estava na furadeira, soltou",.5),("Eles foram até a mesa da cozinha",.2),("À meia-noite, o relógio da cozinha bateu",0.0),("No dia seguinte, o Tiago bateu",None)]),None)
TG=kf(find_seq([("Ele voltou para o apartamento",{'t':'DEVOLVER EM DOBRO','s':'PRAZO: MEIA-NOITE'}),("Então o celular vibrou",None),("Foi até a sala",{'t':'DEVOLVER EM DOBRO','s':'CARREGADOR DA BIA'}),
 ("Ele virou devagar",{'t':'DEVOLVER EM DOBRO','s':'17 ETIQUETAS NA CASA'}),("Antes de continuar, é preciso",None),("Tiago tocou a campainha da dona Nena",{'t':'DEVOLVER EM DOBRO','s':'O AÇÚCAR DA DONA NENA'}),
 ("Foi quando ele percebeu uma segunda linha",{'t':'O DOBRO PRECISA SER ACEITO','s':'NÃO ADIANTA SÓ COMPRAR'}),("O seu Ney disse que a escada",None),
 ("Nessa hora, uma terceira linha",{'t':'VOCÊ TAMBÉM RECEBEU','s':'TEMPO · PACIÊNCIA · CONFIANÇA'}),("Foi aí que a história virou",None),
 ("Uma etiqueta escura, quase preta",{'t':'DÍVIDA DE CINCO ANOS','s':'A FURADEIRA DO PAI','c':'dark'}),("A furadeira era do seu Walter",None),
 ("Nesta noite, com a etiqueta preta",{'t':'DÍVIDA DE CINCO ANOS','s':'A FURADEIRA DO PAI','c':'dark'}),("A estrada estava escura",None),
 ("A etiqueta preta, que estava na furadeira, soltou",{'c':'split'}),("Os dois olharam espantados",{'c':'split'}),("Tiago devia visita",None)]),None)
CK=[(480,'Eram oito da manhã'),(500,'Eram oito e vinte da manhã'),(540,'Tiago saiu de casa às nove'),(720,'Ao meio-dia'),(840,'Às duas da tarde'),(900,'Ele ficou duas horas'),(1200,'Às oito da noite'),(1260,'Eram nove horas. Três horas'),(1400,'Às onze e vinte, chegou'),(1439,'À meia-noite, o relógio da cozinha'),(1439,'Mas as coisas dobradas'),(480,'No dia seguinte, o Tiago bateu')]
ck=find_seq([(k,v) for v,k in CK])
def clk(i):
    pts=[(0,480)]+[(a,b) for a,b in ck]
    for (a,x),(b,y) in zip(pts,pts[1:]):
        if a<=i<b:return int(x+(y-x)*(i-a)/max(1,b-a))
    return pts[-1][1]
CLK=[clk(i) for i in range(n)]
PH=find_seq([("Então o celular vibrou",1),("Foi até a sala",0)])
SIGN=['m']*n
for i in range(n):
    if step(find_seq([("Na livraria, dois exemplares",'l'),("Mas foi no décimo primeiro risco",'m')]),i) and step(find_seq([("Na livraria, dois exemplares",'l'),("Mas foi no décimo primeiro risco",'m')]),i)[1]=='l':SIGN[i]='l'
NS=find_seq([("Às onze e vinte, chegou",1),("O pai abriu de pijama",0)])
json.dump({'W':W,'TG':TG,'CLK':CLK,'PH':[p[0] for p in PH],'SIGN':SIGN,'NS':[p[0] for p in NS],'NIGHT':ni,'MID':mi,'DAY':find_seq([("No dia seguinte, o Tiago bateu",1)])[0][0]},open('cfg14.json','w'),ensure_ascii=False)
print(n,'ok night',ni,'mid',mi,'segs',len(SEG));print(SEG[:6]);print(sum(1 for s in SEG if s.split(':')[3]),'com texto')
