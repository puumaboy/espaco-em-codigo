import sys, subprocess, numpy as np, re
a = subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True).stdout
x = np.frombuffer(a, np.float32); sr=16000
def f0(seg):
    out=[]
    for i in range(0,len(seg)-1024,400):
        w=seg[i:i+1024]
        if np.sqrt((w**2).mean())<0.02: continue
        w=w-w.mean(); c=np.correlate(w,w,'full')[1023:]
        lo,hi=int(sr/400),int(sr/70); k=lo+np.argmax(c[lo:hi])
        if c[k]>0.3*c[0]: out.append(sr/k)
    return np.median(out) if out else 0
srt=open(sys.argv[2],encoding='utf-8').read()
for b in re.split(r'\n\n+',srt.strip()):
    l=b.split('\n'); t=re.findall(r'(\d+):(\d+):(\d+),(\d+)',l[1])
    s=[int(h)*3600+int(m)*60+int(se)+int(ms)/1000 for h,m,se,ms in t]
    print(f"{s[0]:7.1f} {f0(x[int(s[0]*sr):int(s[1]*sr)]):6.0f} Hz  {' '.join(l[2:])[:60]}")
