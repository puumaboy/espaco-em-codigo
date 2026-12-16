// Selo "DEIXE O LIKE!" (polegar + texto), canto superior direito. Só nos vídeos longos.
export function drawLike(ctx, D, a, dt) {
  const { W } = D, u = Math.min(W, D.H) / 1080, s = 0.7 + 0.3 * a + 0.03 * Math.sin(dt * 8);
  ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.translate(W - 250 * u, 150 * u); ctx.scale(s, s);
  ctx.fillStyle = "#c8352f"; ctx.strokeStyle = "#000"; ctx.lineWidth = 6 * u; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.roundRect(-190 * u, -70 * u, 380 * u, 140 * u, 30 * u); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.save(); ctx.translate(-120 * u, 0); ctx.scale(u, u); ctx.lineWidth = 6;
  ctx.beginPath(); ctx.roundRect(-34, -4, 22, 46, 5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 42); ctx.lineTo(-6, 0); ctx.lineTo(14, -34); ctx.quadraticCurveTo(34, -36, 26, -6); ctx.lineTo(44, -6); ctx.quadraticCurveTo(54, -4, 50, 8); ctx.lineTo(44, 36); ctx.quadraticCurveTo(40, 44, 30, 42); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = "#FFD83A"; ctx.font = `900 ${40 * u}px Inter`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineWidth = 8 * u;
  for (const [tx, y] of [["DEIXE O", -18], ["LIKE!", 24]]) { ctx.strokeText(tx, 50 * u, y * u); ctx.fillText(tx, 50 * u, y * u); }
  ctx.restore();
}
