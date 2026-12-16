import json,re,unicodedata,difflib
S=''.join(open(f'/home/claude/long5/p{i}.txt').read().strip()+'\n\n' for i in (1,2,3))
# tokens com offsets
toks=[(m.group(),m.start()) for m in re.finditer(r'\S+',S)]
def norm(w):
    w=unicodedata.normalize('NFD',w.lower());w=''.join(c for c in w if unicodedata.category(c)!='Mn')
    return re.sub(r'[^a-z0-9]','',w)
sn=[norm(t) for t,_ in toks]
A=json.load(open('asr.json'))
an=[];seg_of=[]
for i,s in enumerate(A):
    for w in s['txt'].split():
        n=norm(w)
        if n:an.append(n);seg_of.append(i)
sm=difflib.SequenceMatcher(None,an,sn,autojunk=False)
m={}
for b in sm.get_matching_blocks():
    for k in range(b.size):m[b.a+k]=b.b+k
first={}
for ai,si in sorted(m.items()):
    first.setdefault(seg_of[ai],si)
n=len(A);start=[None]*n
for i in range(n):
    start[i]=first.get(i)
start[0]=0
# preencher None (monotônico)
last=0
for i in range(n):
    if start[i] is None or start[i]<last:
        start[i]=None
    else:last=start[i]
# interpolar
i=0
while i<n:
    if start[i] is None:
        j=i
        while j<n and start[j] is None:j+=1
        lo=start[i-1];hi=start[j] if j<n else len(toks)
        for k in range(i,j):start[k]=lo+(hi-lo)*(k-i+1)//(j-i+1)
        i=j
    else:i+=1
TXT=[];off=[]
for i in range(n):
    a=start[i];b=start[i+1] if i+1<n else len(toks)
    ws=toks[a:b];TXT.append(' '.join(w for w,_ in ws));off.append(toks[a][1] if a<len(toks) else len(S))
bad=[i for i in range(n) if len(TXT[i].split())==0 or abs(len(TXT[i].split())-len(A[i]['txt'].split()))>4]
json.dump({'TXT':TXT,'off':off,'S':S},open('align.json','w'),ensure_ascii=False)
print(n,len(toks),'ruins',bad[:40],len(bad))
for i in (0,1,2,3,100,101,102,250,444,445):print(i,'|',A[i]['txt'],'|',TXT[i])
