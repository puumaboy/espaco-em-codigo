import sherpa_onnx,numpy as np,subprocess,json,sys
src,dst=sys.argv[1],sys.argv[2]
d='/home/claude/asr/sherpa-onnx-whisper-small/'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=d+'small-encoder.int8.onnx',decoder=d+'small-decoder.int8.onnx',tokens=d+'small-tokens.txt',language='pt',task='transcribe',num_threads=1)
raw=subprocess.run(['ffmpeg','-loglevel','error','-i',src,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
a=np.frombuffer(raw,np.int16).astype(np.float32)/32768
log=subprocess.run(['ffmpeg','-i',src,'-af','silencedetect=noise=-35dB:d=0.15','-f','null','-'],capture_output=True,text=True).stderr
import re
ev=re.findall(r'silence_(start|end): ([0-9.]+)',log)
segs=[];cur=0.0
for k,v in ev:
    v=float(v)
    if k=='start':
        if v-cur>.1:segs.append([cur,v])
    else:cur=v
dur=len(a)/16000
if dur-cur>.1:segs.append([cur,dur])
out=[]
for s0,s1 in segs:
    st=rec.create_stream();st.accept_waveform(16000,a[int(max(0,s0-.05)*16000):int((s1+.1)*16000)]);rec.decode_stream(st)
    out.append({'t0':round(s0,3),'t1':round(s1,3),'txt':st.result.text.strip()})
json.dump(out,open(dst,'w'),ensure_ascii=False);print(dst,len(out),out[-1])
