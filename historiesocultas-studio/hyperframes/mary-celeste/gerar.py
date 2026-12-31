import json,re,html
D=json.load(open('/home/user/espaco-em-codigo/historiesocultas-studio/out/mary/alinhado.json'))
OFF=3.0; END=D['duration']+OFF+1.2
# chunks de legenda: até 3 palavras, quebra em pontuação
ch=[];cur=[]
for w in D['words']:
    cur.append(w)
    if len(cur)>=3 or len(' '.join(x['w'] for x in cur))>=12 or re.search(r'[.,?!]$',w['w']):
        ch.append(cur);cur=[]
if cur: ch.append(cur)
subs=''
for i,c in enumerate(ch):
    t0=c[0]['t']+OFF; t1=(ch[i+1][0]['t']+OFF) if i+1<len(ch) else END
    # último trecho fica na tela (o vídeo não "fecha")
    txt=html.escape(' '.join(x['w'] for x in c).rstrip('.,').upper())
    subs+=f'<div id="s{i}" class="sub clip" data-start="{t0:.2f}" data-duration="{max(0.3,t1-t0):.2f}" data-track-index="5" data-track-kind="captions">{txt}</div>\n'
subtl='\n'.join(f'tl.fromTo("#s{i}",{{opacity:0,y:18,scale:.94}},{{opacity:1,y:0,scale:1,duration:.14,ease:"power3.out"}},{ch[i][0]["t"]+OFF:.2f});' for i in range(len(ch)))
def T(x): return x+OFF
ship='''<g class="ship">
<path d="M-250 40 L260 40 L220 105 L-205 105 Z" fill="#2a2118" stroke="#d9c89d" stroke-width="3"/>
<rect x="-250" y="30" width="510" height="12" fill="#d9c89d" opacity=".8"/>
<line x1="-110" y1="30" x2="-110" y2="-330" stroke="#3a3225" stroke-width="9"/>
<line x1="70" y1="30" x2="70" y2="-300" stroke="#3a3225" stroke-width="9"/>
<line x1="-250" y1="30" x2="-110" y2="-330" stroke="#0b0d10" stroke-width="2.5"/>
<line x1="260" y1="30" x2="70" y2="-300" stroke="#0b0d10" stroke-width="2.5"/>
<path d="M-100 -300 Q-30 -160 -100 -40 L-205 -48 Q-150 -170 -100 -300Z" fill="#a39874" stroke="#0b0d10" stroke-width="4"/>
<path d="M80 -270 Q150 -150 80 -40 L-10 -45 Q30 -160 80 -270Z" fill="#8f8663" stroke="#0b0d10" stroke-width="4"/>
<path d="M-100 -250 L-60 -230 L-70 -190 Z" fill="#0b0d10" opacity=".7"/>
</g>'''
H=f'''<!doctype html>
<html lang="pt-BR" data-resolution="portrait"><head><meta charset="UTF-8"/><meta name="viewport" content="width=1080, height=1920"/>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<style>
*{{margin:0;padding:0;box-sizing:border-box}}
html,body{{width:1080px;height:1920px;overflow:hidden;background:#05070a}}
#root{{position:relative;width:1080px;height:1920px;overflow:hidden;font-family:"Courier New",monospace}}
.scene{{position:absolute;inset:0;opacity:0}}
.sky{{position:absolute;inset:0;background:linear-gradient(#04060a 0%,#101a24 30%,#3a3a34 47.5%,#0c121a 47.7%,#05070a 100%)}}
.refl{{position:absolute;left:750px;top:925px;width:160px;height:520px;background:linear-gradient(rgba(217,200,157,.38),rgba(217,200,157,0));filter:blur(22px)}}
.moon{{position:absolute;left:700px;top:470px;width:260px;height:260px;border-radius:50%;background:radial-gradient(circle,#efe4c8 0%,#d9c89d 30%,rgba(217,200,157,0) 70%);opacity:.8}}
svg.w{{position:absolute;left:-200px;width:1480px;z-index:1;overflow:visible}}
#shipA,#shipB,#shipC,#shipD{{z-index:3}}
.sub{{position:absolute;left:50px;width:840px;top:1000px;text-align:center;color:#FFD83A;font:900 80px/1.05 Inter,Arial,sans-serif;text-transform:uppercase;-webkit-text-stroke:14px #000;paint-order:stroke fill;text-shadow:0 6px 0 #000}}
.lab{{position:absolute;left:100px;width:760px;top:340px;text-align:center;color:#e9ddc0;font:700 30px "Courier New",monospace;letter-spacing:1px}}
.stamp{{position:absolute;left:480px;top:1180px;color:#c0392b;border:10px solid #c0392b;padding:6px 26px;font:900 78px Inter,Arial,sans-serif;transform:rotate(-8deg);opacity:0}}
.vig{{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,0) 45%,rgba(0,0,0,.75) 100%)}}
.grain{{position:absolute;inset:-40px;opacity:.12;mix-blend-mode:screen}}
#intro{{position:absolute;inset:0;background:#e9dcbc;opacity:1}}
#intro .a{{position:absolute;top:640px;width:100%;text-align:center;font:700 34px "Courier New";letter-spacing:6px;color:#2a1d10}}
#intro .b{{position:absolute;top:760px;width:100%;text-align:center;font:900 150px/1 Georgia,serif;color:#FFD83A;-webkit-text-stroke:10px #000;paint-order:stroke fill}}
#intro .c{{position:absolute;top:1180px;width:100%;text-align:center;font:italic 700 36px Georgia,serif;color:#2a1d10}}
.fig{{position:absolute;top:620px;width:80px;height:260px;opacity:0}}
.note{{position:absolute;left:100px;width:760px;top:880px;text-align:center;color:#cdbf9c;font:700 32px "Courier New";letter-spacing:2px;opacity:0}}
.log{{z-index:6;position:absolute;left:140px;top:150px;width:700px;height:360px;background:#d8c9a2;border:6px solid #3a2a18;transform:rotate(-2deg);opacity:0;box-shadow:0 30px 60px rgba(0,0,0,.6)}}
.log p{{position:absolute;left:40px;top:34px;font:700 36px "Courier New";color:#2a1d10;line-height:1.5}}
.log .n{{position:absolute;right:40px;bottom:20px;font:900 100px Georgia;color:#a82f28}}
</style></head><body>
<div id="root" data-composition-id="main" data-start="0" data-duration="{END:.2f}" data-width="1080" data-height="1920">

<div id="A" class="scene clip" data-start="{T(0):.2f}" data-duration="{17.2+0.8:.2f}" data-track-index="0">
 <div class="sky"></div><div class="moon"></div><div class="refl"></div>
 <svg id="shipA" class="w" style="top:560px" viewBox="-740 -360 1480 560" width="1480" height="560">{ship}</svg>
 <svg id="seaA" data-layout-allow-overflow class="w" style="top:890px" viewBox="0 0 1480 1100" width="1480" height="1100"><path d="M0 40 Q95 0 185 40 T370 40 T555 40 T740 40 T925 40 T1110 40 T1295 40 T1480 40 V1100 H0Z" fill="#0b121a"/><path d="M0 120 Q95 90 185 120 T370 120 T555 120 T740 120 T925 120 T1110 120 T1295 120 T1480 120 V1100 H0Z" fill="#04060a" opacity=".9"/></svg>
 <div class="lab" id="labA">4 DE DEZEMBRO DE 1872 · ATLÂNTICO</div><div class="stamp" id="stampA">À DERIVA</div>
</div>

<div id="B" class="scene clip" data-start="{T(17.2):.2f}" data-duration="{11.48+1.3:.2f}" data-track-index="0">
 <div class="sky" style="background:linear-gradient(#06080c,#16202a 50%,#05070a)"></div>
 <svg class="w" style="top:380px;left:-200px" viewBox="-740 -360 1480 560" width="1480" height="560" id="shipB"><g transform="scale(1.4)">{ship}</g></svg>
 <svg data-layout-allow-overflow class="w" style="top:890px" viewBox="0 0 1480 1100" width="1480" height="1100"><path d="M0 40 Q95 0 185 40 T370 40 T555 40 T740 40 T925 40 T1110 40 T1295 40 T1480 40 V1100 H0Z" fill="#0b121a"/></svg>
 {''.join(f'<svg class="fig" id="f{i}" style="left:{70+i*95}px" viewBox="0 0 80 260"><g fill="none" stroke="#e9ddc0" stroke-width="4" stroke-dasharray="9 8"><circle cx="40" cy="36" r="26"/><path d="M8 250 V120 Q8 82 40 82 Q72 82 72 120 V250"/></g></svg>' for i in range(10))}
 <div class="note" id="noteB">10 PESSOAS. NENHUMA A BORDO.</div>
</div>

<div id="C" class="scene clip" data-start="{T(28.68):.2f}" data-duration="{11.48+0.8:.2f}" data-track-index="0">
 <div class="sky" style="background:linear-gradient(#05070a,#121b24 55%,#05070a)"></div>
 <svg class="w" style="top:560px" viewBox="-740 -360 1480 560" width="1480" height="560" id="shipC">{ship}</svg>
 <svg data-layout-allow-overflow class="w" style="top:890px" viewBox="0 0 1480 1100" width="1480" height="1100"><path d="M0 40 Q95 0 185 40 T370 40 T555 40 T740 40 T925 40 T1110 40 T1295 40 T1480 40 V1100 H0Z" fill="#0b121a"/></svg>
 <svg id="boatC" style="position:absolute;left:560px;top:880px;opacity:0" viewBox="0 0 300 90" width="300" height="90"><path d="M5 10 Q150 100 295 10 Z" fill="none" stroke="#e9ddc0" stroke-width="4" stroke-dasharray="10 8"/></svg>
 <div class="log" id="logC"><p>DIÁRIO DE BORDO<br>ÚLTIMO REGISTRO<br>25 DE NOVEMBRO</p><div class="n"><span id="nC">0</span> DIAS</div></div>
</div>

<div id="D" class="scene clip" data-start="{T(40.16):.2f}" data-duration="{END-T(40.16):.2f}" data-track-index="0">
 <div class="sky"></div><div class="moon"></div><div class="refl"></div>
 <svg id="shipD" data-layout-allow-overflow class="w" style="top:600px" viewBox="-740 -360 1480 560" width="1480" height="560"><g transform="translate(0,-40) scale(.7)">{ship}</g></svg>
 <svg data-layout-allow-overflow class="w" style="top:900px" viewBox="0 0 1480 1100" width="1480" height="1100"><path d="M0 40 Q95 0 185 40 T370 40 T555 40 T740 40 T925 40 T1110 40 T1295 40 T1480 40 V1100 H0Z" fill="#06090d"/></svg>
 <div class="lab" id="labD" style="top:340px;font-size:34px">E O OCEANO NÃO RESPONDE</div>
</div>

<div class="grain" id="grain" data-layout-allow-occlusion><svg width="1160" height="2000"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 .9  0 0 0 .9 0"/></filter><rect width="100%" height="100%" filter="url(#n)"/></svg></div>
<div class="vig" data-layout-allow-occlusion></div>
{subs}
<div id="intro" class="clip" data-start="0" data-duration="3.0" data-track-index="9"><div class="a">ARQUIVO · DOCUMENTÁRIO</div><div class="b">HISTORIES<br>OCULTAS</div><div class="c">histórias reais que quase ninguém conta</div></div>
</div>
<script>
window.__timelines=window.__timelines||{{}};
const tl=gsap.timeline({{paused:true}});
const S=(id,a,b)=>tl.to(id,{{opacity:1,duration:.5}},a).to(id,{{opacity:0,duration:.5}},b);
tl.set("#A",{{opacity:1}},{T(0):.2f}).set("#B",{{opacity:0}},0);
tl.fromTo("#A",{{opacity:0}},{{opacity:1,duration:.6}},{T(0):.2f});
tl.fromTo("#B",{{opacity:0}},{{opacity:1,duration:.5}},{T(17.2):.2f});
tl.fromTo("#C",{{opacity:0}},{{opacity:1,duration:.5}},{T(28.68):.2f});
tl.fromTo("#D",{{opacity:0}},{{opacity:1,duration:.5}},{T(40.16):.2f});
tl.to("#B",{{opacity:0,duration:.4}},{T(28.68)+0.9:.2f}).to("#C",{{opacity:0,duration:.4}},{T(40.16)+0.3:.2f}).to("#A",{{opacity:0,duration:.4}},{T(17.2)+0.3:.2f});
tl.to("#intro",{{opacity:0,duration:.3}},2.7);
tl.fromTo("#grain",{{x:0,y:0}},{{x:-30,y:-24,duration:{END:.2f},ease:"none"}},0);
// A: navio à deriva, câmera lenta
tl.fromTo("#shipA",{{y:0,scale:1.1,rotation:-1.2,transformOrigin:"50% 80%"}},{{y:20,scale:1.4,rotation:1.2,duration:17,ease:"sine.inOut"}},{T(0):.2f});
tl.fromTo("#seaA",{{x:0}},{{x:-185,duration:17,ease:"none"}},{T(0):.2f});

tl.fromTo("#labA",{{opacity:0}},{{opacity:1,duration:.6}},{T(0.6):.2f});
tl.fromTo("#stampA",{{opacity:0,scale:2}},{{opacity:.92,scale:1,duration:.25,ease:"power4.out"}},{T(15.4):.2f});
// B: pessoas ausentes
tl.fromTo("#shipB",{{scale:1.05,x:0}},{{scale:1,x:-30,duration:11.5,ease:"none"}},{T(17.2):.2f});
for(let i=0;i<10;i++)tl.fromTo("#f"+i,{{opacity:0,y:20}},{{opacity:.85,y:0,duration:.35}},{T(23.2):.2f}+i*0.38);
tl.fromTo("#noteB",{{opacity:0}},{{opacity:1,duration:.4}},{T(26.1):.2f});
// C: bote sumiu + diário
tl.fromTo("#shipC",{{scale:1,x:0}},{{scale:1.1,x:-40,duration:11.5,ease:"none"}},{T(28.68):.2f});
tl.fromTo("#boatC",{{opacity:0}},{{opacity:.9,duration:.5}},{T(29.7):.2f});
tl.fromTo("#logC",{{opacity:0,y:60,rotation:-6}},{{opacity:1,y:0,rotation:-2,duration:.5,ease:"power3.out"}},{T(32.2):.2f});
tl.fromTo("#nC",{{textContent:0}},{{textContent:9,duration:1.2,snap:{{textContent:1}},ease:"none"}},{T(34.4):.2f});
// D: oceano, pergunta no ar
tl.fromTo("#shipD",{{scale:1.5,y:0,transformOrigin:"50% 62%"}},{{scale:1,y:0,duration:7.5,ease:"none",transformOrigin:"50% 70%"}},{T(40.16):.2f});
tl.fromTo("#labD",{{opacity:0}},{{opacity:.9,duration:.8}},{T(42):.2f});
{subtl}
window.__timelines["main"]=tl;tl.seek(0);
</script></body></html>'''
open('/tmp/hf/mary/index.html','w',encoding='utf-8').write(H)
open('/tmp/hf/mary/meta.json','w').write(json.dumps({"id":"mary","name":"Mary Celeste"}))
print('ok',END,len(ch))
