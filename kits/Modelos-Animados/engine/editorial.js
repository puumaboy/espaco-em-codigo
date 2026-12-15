// Camada 2D editorial sobre o palco 3D. Todos os estados usam tempo absoluto.
// Nenhuma entrada é calculada por porcentagem do bloco: de/ate vêm da fala.
const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => 1 - Math.pow(1 - clamp(v), 3);
const C = { ink:'#183743', muted:'#62757A', paper:'#FBF4E9', teal:'#388E80', red:'#BC5748', gold:'#D4AB54' };

export function criarEditorial(events = [], W = 1920, H = 1080, ident = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  canvas.id = 'editorial-2d';
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none';
  document.getElementById('camadas').prepend(canvas);
  const ctx = canvas.getContext('2d');
  function rect(x,y,w,h,r=12,fill=C.paper) {
    ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
  }
  function text(value,x,y,size=48,color=C.ink,bold=true,width=670,line=1.13) {
    ctx.font=`${bold ? 800:500} ${size}px "Segoe UI", Arial, sans-serif`;
    ctx.fillStyle=color;ctx.textBaseline='top';
    let row='',yy=y;
    for(const word of String(value).split(' ')) {
      const next=row ? row+' '+word:word;
      if(row && ctx.measureText(next).width>width) {ctx.fillText(row,x,yy);yy+=size*line;row=word;}
      else row=next;
    }
    if(row) ctx.fillText(row,x,yy);
    return yy+size*line;
  }
  function symbol(name,x,y,s,color=C.teal) {
    ctx.save();ctx.translate(x,y);ctx.scale(s/100,s/100);
    ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=7;ctx.lineJoin='round';ctx.lineCap='round';
    ctx.beginPath();
    if(name==='check'){ctx.moveTo(15,50);ctx.lineTo(40,75);ctx.lineTo(85,25);ctx.stroke();}
    else if(name==='cross'){ctx.moveTo(25,25);ctx.lineTo(75,75);ctx.moveTo(75,25);ctx.lineTo(25,75);ctx.stroke();}
    else if(name==='comment'){ctx.roundRect(10,10,80,60,13);ctx.stroke();ctx.beginPath();ctx.moveTo(25,70);ctx.lineTo(20,92);ctx.lineTo(49,70);ctx.stroke();}
    else if(name==='clock'){ctx.arc(50,50,38,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.moveTo(50,22);ctx.lineTo(50,50);ctx.lineTo(72,64);ctx.stroke();}
    else if(name==='shield'){ctx.moveTo(50,8);ctx.lineTo(85,23);ctx.lineTo(80,65);ctx.quadraticCurveTo(70,85,50,94);ctx.quadraticCurveTo(30,85,20,65);ctx.lineTo(15,23);ctx.closePath();ctx.stroke();}
    else if(name==='bell'){ctx.moveTo(20,72);ctx.quadraticCurveTo(30,63,30,42);ctx.quadraticCurveTo(30,18,50,18);ctx.quadraticCurveTo(70,18,70,42);ctx.quadraticCurveTo(70,63,80,72);ctx.closePath();ctx.stroke();ctx.beginPath();ctx.arc(50,80,10,0,Math.PI);ctx.stroke();}
    else if(name==='arrow'){ctx.moveTo(10,50);ctx.lineTo(87,50);ctx.moveTo(66,29);ctx.lineTo(87,50);ctx.lineTo(66,71);ctx.stroke();}
    else if(name==='play'){ctx.moveTo(28,15);ctx.lineTo(82,50);ctx.lineTo(28,85);ctx.closePath();ctx.fill();}
    else if(name==='plus'){ctx.moveTo(50,18);ctx.lineTo(50,82);ctx.moveTo(18,50);ctx.lineTo(82,50);ctx.stroke();}
    else if(name==='cycle'){
      ctx.arc(50,50,34,-.65,Math.PI*1.65);ctx.stroke();ctx.beginPath();ctx.moveTo(77,6);ctx.lineTo(79,31);ctx.lineTo(55,24);ctx.stroke();
    }
    ctx.restore();
  }

  // ---------------- camada 2D do estilo toon (estilo "adesivo": creme + contorno de tinta + sombra deslocada) ----------------
  // Identidade 2D vem do storyboard ("identidade2d": {fundo, tinta, destaque, numero, apoio, fonte}) — cada canal define a SUA.
  // Padrão neutro (cinza/azul) só para teste: nunca publicar com ele.
  const _i = ident || {};
  const DZ = { creme: _i.fundo || '#FFFFFF', tinta: _i.tinta || '#222831', coral: _i.destaque || '#3A86FF', gema: _i.numero || '#FFBE0B', menta: _i.apoio || '#8AC926' };
  const GROSSA = _i.fonte || '"Segoe UI Black", "Arial Black", Arial, sans-serif';
  const pop = (v) => { v = clamp(v); const c = 2.2; return 1 + (c + 1) * Math.pow(v - 1, 3) + c * Math.pow(v - 1, 2); };
  function adesivo(x, y, w, h, r, fill, sombra = 7) {
    ctx.fillStyle = DZ.tinta; ctx.beginPath(); ctx.roundRect(x + sombra, y + sombra, w, h, r); ctx.fill();
    ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = DZ.tinta; ctx.stroke();
  }
  function txt(s, x, y, size, color, align = 'left', contorno = 0) {
    ctx.font = `900 ${size}px ${GROSSA}`; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
    if (contorno) { ctx.lineJoin = 'round'; ctx.lineWidth = contorno; ctx.strokeStyle = DZ.tinta; ctx.strokeText(s, x, y); }
    ctx.fillStyle = color; ctx.fillText(s, x, y); const w = ctx.measureText(s).width; ctx.textAlign = 'left'; return w;
  }
  function ondasIcone(x, y, s, cor) { // ícone de som (3 arcos) — muda por episódio via e.icone
    ctx.save(); ctx.strokeStyle = cor; ctx.lineCap = 'round'; ctx.lineWidth = s * .16;
    for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(x, y, s * .28 * i, -0.75, 0.75); ctx.stroke(); }
    ctx.fillStyle = cor; ctx.beginPath(); ctx.arc(x, y, s * .12, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
  function trevoIcone(x, y, s, cor) { // ícone de sorte (trevo de 4 folhas) — v1 do kit
    ctx.save(); ctx.fillStyle = cor; ctx.strokeStyle = DZ.tinta; ctx.lineWidth = s * .06;
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; const px = x + Math.cos(a) * s * .2, py = y + Math.sin(a) * s * .2;
      ctx.beginPath(); ctx.arc(px, py, s * .2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.lineWidth = s * .09; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + s * .1, y + s * .35, x + s * .3, y + s * .45); ctx.stroke(); ctx.restore();
  }
  function drawDZ(e, t) {
    const k = pop((t - e.de) / (e.entrada ?? .42)), leave = ease((e.ate - t) / (e.saida ?? .25));
    ctx.save(); ctx.globalAlpha = Math.min(1, leave);
    if (e.tipo === 'hud_dz') {
      // selo coral do DIA + cartão creme com rótulo e valor; valor novo pula no lugar do antigo
      const x = 54, y = 40, cx = x + 62, cy = y + 62;
      const ke = e.antes != null ? 1 : k;
      ctx.translate(x, y); ctx.scale(1.18, 1.18); ctx.translate(-x, -y); ctx.translate(cx, cy); ctx.rotate(-0.035); ctx.scale(ke, ke); ctx.translate(-cx, -cy);
      ctx.font = `900 64px ${GROSSA}`; const wv = Math.max(ctx.measureText(String(e.valor)).width, e.antes ? ctx.measureText(String(e.antes)).width : 0);
      ctx.font = `900 22px ${GROSSA}`; const wr = ctx.measureText(String(e.rotulo)).width;
      const w = 100 + Math.max(wv, wr + 44) + 40;
      adesivo(x + 70, y + 14, w, 98, 22, DZ.creme);
      // selo
      ctx.fillStyle = DZ.tinta; ctx.beginPath(); ctx.arc(cx + 6, cy + 6, 62, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = DZ.coral; ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = DZ.tinta; ctx.stroke();
      txt('DIA', cx, cy - 14, 22, DZ.creme, 'center');
      const kn = e.antes != null ? pop((t - e.de) / .5) : 1;
      ctx.save(); ctx.translate(cx, cy + 34); ctx.scale(kn, kn); txt(String(e.dia), 0, 0, 52, DZ.creme, 'center', 0); ctx.restore();
      // rótulo + ícone + valor
      const xr = x + 150;
      if (e.icone === 'trevo') trevoIcone(xr + 12, y + 45, 34, DZ.menta || '#7BDCB5'); else ondasIcone(xr + 12, y + 45, 30, DZ.coral);
      txt(String(e.rotulo), xr + 36, y + 53, 22, DZ.tinta);
      ctx.save(); ctx.beginPath(); ctx.rect(xr - 6, y + 56, w, 56); ctx.clip();
      const kv = e.antes != null ? ease((t - e.de) / .45) : 1;
      if (e.antes != null && kv < 1) txt(String(e.antes), xr, y + 106 - 60 * kv, 56, DZ.tinta);
      txt(String(e.valor), xr, y + 106 + 60 * (1 - kv), 56, DZ.tinta);
      ctx.restore();
    } else if (e.tipo === 'nome_dz') {
      // etiqueta coral inclinada + tira creme com o subtítulo
      const x = 80, y = 828;
      ctx.font = `900 64px ${GROSSA}`; const wn = ctx.measureText(e.texto).width;
      ctx.font = `900 22px ${GROSSA}`; const ws = ctx.measureText(String(e.sub || '')).width;
      const cx = x + 40, cy = y + 60; ctx.translate(cx, cy); ctx.rotate(-0.03); ctx.scale(k, k); ctx.translate(-cx, -cy);
      if (e.sub) adesivo(x + 26, y + 92, ws + 50, 48, 12, DZ.creme, 5);
      adesivo(x, y, wn + 64, 96, 18, DZ.coral);
      txt(e.texto, x + 32, y + 72, 64, DZ.creme, 'left', 0);
      if (e.sub) txt(e.sub, x + 50, y + 126, 22, DZ.tinta);
    } else if (e.tipo === 'titulo_dz') {
      // fundo azul-noite com anéis de som coral; linhas entram com pop; palavra-chave em gema
      ctx.globalAlpha = Math.min(1, leave) * clamp((t - e.de) / .2);
      ctx.fillStyle = 'rgba(20,33,61,.9)'; ctx.fillRect(0, 0, 1920, 1080);
      ctx.save(); ctx.strokeStyle = 'rgba(255,107,53,.22)'; ctx.lineWidth = 10;
      const fase = ((t - e.de) * 0.6) % 1;
      for (let i = 0; i < 5; i++) { const r = 160 + ((i + fase) / 5) * 900; ctx.globalAlpha *= 1; ctx.beginPath(); ctx.arc(1560, 540, r, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore();
      const x = e.x ?? 150, y0 = e.y ?? 380;
      const kk = pop((t - e.de) / .35);
      ctx.save(); ctx.translate(x, y0 - 110); ctx.scale(kk, kk); ctx.font = `900 24px ${GROSSA}`; const wk = ctx.measureText(e.kicker ?? (_i.kicker || 'APRESENTA')).width + 52; adesivo(0, -44, wk, 60, 30, DZ.coral, 5); txt(e.kicker ?? (_i.kicker || 'APRESENTA'), 26, 0, 24, DZ.creme); ctx.restore();
      (e.linhas || []).forEach((ln, i) => {
        const kl = pop((t - e.de - 0.15 * (i + 1)) / .38);
        ctx.save(); ctx.translate(x, y0 + i * 150); ctx.rotate(i === 1 ? -0.025 : 0); ctx.scale(kl, kl);
        let xx = 0;
        for (const parte of ln) { xx += txt(parte.t, xx, 0, 132, parte.destaque ? DZ.gema : DZ.creme, 'left', 16) + 36; }
        ctx.restore();
      });
    } else if (e.tipo === 'numero_dz') {
      const cx = e.x ?? 960, cy = e.y ?? 540; ctx.translate(cx, cy); ctx.scale(k, k);
      if (e.rotulo) { ctx.font = `900 28px ${GROSSA}`; const w = ctx.measureText(e.rotulo).width + 50; adesivo(-w / 2, -190, w, 58, 29, DZ.coral, 5); txt(e.rotulo, 0, -150, 28, DZ.creme, 'center'); }
      txt(String(e.texto), 0, 40, e.size ?? 190, DZ.creme, 'center', 18);
      if (e.sub) { ctx.font = `900 30px ${GROSSA}`; const w = ctx.measureText(e.sub).width + 50; adesivo(-w / 2, 90, w, 60, 14, DZ.creme, 5); txt(e.sub, 0, 131, 30, DZ.tinta, 'center'); }
    } else if (e.tipo === 'canto_dz') {
      const x = e.x ?? 1560, y = e.y ?? 40; ctx.translate(x + 120, y + 40); ctx.scale(k, k); ctx.translate(-(x + 120), -(y + 40));
      ctx.font = `900 34px ${GROSSA}`; const w = ctx.measureText(e.texto).width + 60;
      adesivo(x, y, w, 76, 20, DZ.gema); txt(e.texto, x + 30, y + 52, 34, DZ.tinta);
    }
    ctx.restore();
  }
  // caixa ocupada pelo evento (unidades 1920×1080), usada pelo player para desviar dos rostos
  function caixa(e) {
    const x=e.x??1120,y=e.y??155,w=e.w??665;
    const H={metric:225,name:154,percent:260,quote:e.h??250,icon:100,tag:82,arrow:90}[e.tipo];
    if(H) return {x,y,w,h:H};
    const size=e.size??66;
    ctx.save();ctx.font=`800 ${size}px "Segoe UI", Arial, sans-serif`;
    let row='',n=1,maior=0;
    for(const word of String(e.texto).split(' ')) {
      const next=row ? row+' '+word:word;
      if(row && ctx.measureText(next).width>w) {maior=Math.max(maior,ctx.measureText(row).width);n++;row=word;}
      else row=next;
    }
    maior=Math.max(maior,ctx.measureText(row).width);
    ctx.restore();
    return {x,y,w:Math.min(w,maior),h:n*size*1.13+21+(e.sub?56:0)};
  }
  function draw(e,t,pos) {
    if(t<e.de || t>=e.ate) return;
    if(/_dz$/.test(e.tipo)) return drawDZ(e,t);
    if(pos) e={...e,...pos};
    const enter=ease((t-e.de)/(e.entrada??.38));
    const leave=ease((e.ate-t)/.20);
    if(e.tipo==='transicao'){
      const p=clamp((t-e.de)/(e.ate-e.de));
      ctx.fillStyle=C.paper;ctx.fillRect(1920*ease(p),0,1920,1080);
      ctx.fillStyle=C.teal;ctx.fillRect(1920*ease(p)-16,0,16,1080);
      return;
    }
    const x=e.x??1120,y=e.y??155,w=e.w??665,color=e.cor??C.teal;
    ctx.save();ctx.globalAlpha=leave*(e.alfa??1);
    // A rigid card slides into a clipping mask; typography never morphs.
    ctx.beginPath();ctx.rect(x-20,y-25,w+40,e.h??380);ctx.clip();
    ctx.translate(x+(1-enter)*48,y+(1-enter)*12);
    ctx.globalAlpha*=enter;
    if(e.tipo==='metric'){
      rect(0,0,w,225,15,'rgba(251,244,233,.96)');
      rect(0,0,8,225,3,color);
      if(e.rotulo) text(e.rotulo,30,22,25,C.muted,true,w-60);
      text(e.texto,28,65,e.size??76,color,true,w-50);
      if(e.sub) text(e.sub,31,160,29,C.muted,false,w-60);
    } else if(e.tipo==='name'){
      rect(0,0,w,154,12,'rgba(251,244,233,.96)');
      rect(0,0,8,154,3,color);
      text(e.texto,28,24,e.size??47,C.ink,true,w-52);
      if(e.sub && t>=(e.subDe??e.de)) {
        ctx.save();ctx.globalAlpha*=ease((t-(e.subDe??e.de))/.25);
        text(e.sub,30,92,26,C.muted,false,w-55);ctx.restore();
      }
    } else if(e.tipo==='percent'){
      rect(0,0,w,260,15,'rgba(251,244,233,.97)');
      // rótulo e base vêm do evento; os textos de 05-11 ficam só como padrão para projetos antigos
      text(e.rotulo ?? 'DÍVIDA / PIB',28,22,25,C.muted,true,w-50);
      text(e.texto,28,62,70,color,true,w-50);
      rect(28,155,w-56,34,7,'#CFDAD6');
      rect(28,155,(w-56)*(Math.min(e.valor,100)/100)*ease((t-e.de)/.65),34,7,color);
      text(e.sub ?? 'PIB anual = 100%',28,209,26,C.muted,false,w-50);
    } else if(e.tipo==='quote'){
      rect(0,0,w,e.h??250,14,'rgba(251,244,233,.96)');
      text('“',20,0,100,color,true,80);
      text(e.texto,70,25,e.size??45,C.ink,true,w-100);
      if(e.sub) text(e.sub,72,(e.h??250)-52,24,C.muted,false,w-100);
    } else if(e.tipo==='icon'){
      rect(0,0,w,100,12,'rgba(251,244,233,.95)');
      symbol(e.icone??'check',15,12,70,color);
      text(e.texto,105,26,e.size??37,C.ink,true,w-125);
    } else if(e.tipo==='tag'){
      rect(0,0,w,82,8,'rgba(251,244,233,.96)');
      rect(0,0,7,82,3,color);
      text(e.texto,25,18,e.size??34,C.ink,true,w-45);
    } else if(e.tipo==='arrow'){
      ctx.strokeStyle=color;ctx.lineWidth=6;ctx.lineCap='round';
      const len=w*ease((t-e.de)/.65);ctx.beginPath();ctx.moveTo(0,20);ctx.lineTo(len,20);ctx.stroke();
      if(len>w*.9){ctx.beginPath();ctx.moveTo(w-18,3);ctx.lineTo(w,20);ctx.lineTo(w-18,37);ctx.stroke();}
      if(e.texto)text(e.texto,0,49,e.size??28,C.ink,true,w);
    } else {
      const bottom=text(e.texto,0,0,e.size??66,C.ink,true,w);
      rect(0,bottom+15,Math.min(w,160)*enter,6,3,color);
      if(e.sub) text(e.sub,0,bottom+38,29,C.muted,false,w);
    }
    ctx.restore();
  }
  return {
    eventos: events,
    caixa,
    atualizar(t,posicoes={}){
      ctx.clearRect(0,0,W,H);ctx.save();ctx.scale(W/1920,H/1080);
      for(const e of events) draw(e,t,posicoes[e.id]);
      ctx.restore();
    },
    ativos(t){return events.filter(e=>e.tipo!=='transicao' && t>=e.de && t<e.ate).map(e=>e.id);},
  };
}
