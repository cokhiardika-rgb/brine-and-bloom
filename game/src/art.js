// Procedural art for Brine & Bloom: the drowned conservatory, the lantern
// keeper, and every foe. All shapes are drawn in code — no image files.

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackground(ctx, W, H, t, mood = 'deep') {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (mood === 'boss') { g.addColorStop(0, '#1a1033'); g.addColorStop(0.6, '#241243'); g.addColorStop(1, '#120a26'); }
  else if (mood === 'map') { g.addColorStop(0, '#07303a'); g.addColorStop(0.6, '#0a4350'); g.addColorStop(1, '#06222b'); }
  else { g.addColorStop(0, '#083644'); g.addColorStop(0.55, '#0b4a56'); g.addColorStop(1, '#052730'); }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);

  // god rays from the surface
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 5; i++) {
    const x = 120 + i * 260 + Math.sin(t * 0.0003 + i * 2) * 30;
    const grad = ctx.createLinearGradient(x, 0, x + 90, H);
    grad.addColorStop(0, 'rgba(140,240,220,0.10)');
    grad.addColorStop(1, 'rgba(140,240,220,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x, 0); ctx.lineTo(x + 70, 0); ctx.lineTo(x + 190, H); ctx.lineTo(x + 40, H);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // ruined conservatory arches
  ctx.strokeStyle = 'rgba(16,52,60,0.62)';
  ctx.lineWidth = 10;
  for (let i = 0; i < 4; i++) {
    const x = 90 + i * 340;
    ctx.beginPath();
    ctx.arc(x + 110, 330, 118, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 8, 330); ctx.lineTo(x - 8, H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 228, 330); ctx.lineTo(x + 228, H); ctx.stroke();
  }
  // hanging lanterns
  for (let i = 0; i < 6; i++) {
    const x = 110 + i * 215, sway = Math.sin(t * 0.001 + i * 1.7) * 7, y = 58 + (i % 2) * 26;
    ctx.strokeStyle = 'rgba(6,24,30,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + sway, y); ctx.stroke();
    const glow = ctx.createRadialGradient(x + sway, y + 14, 2, x + sway, y + 14, 52);
    glow.addColorStop(0, 'rgba(255,205,110,0.55)');
    glow.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(x + sway, y + 14, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd98a';
    rr(ctx, x + sway - 8, y, 16, 24, 6); ctx.fill();
    ctx.fillStyle = '#8a5a1d';
    ctx.fillRect(x + sway - 10, y - 4, 20, 5);
    ctx.fillRect(x + sway - 10, y + 23, 20, 4);
  }
  // seabed
  const sand = ctx.createLinearGradient(0, H - 92, 0, H);
  sand.addColorStop(0, 'rgba(16,70,72,0)');
  sand.addColorStop(1, '#0a2e33');
  ctx.fillStyle = sand;
  ctx.fillRect(0, H - 92, W, 92);
  // coral + kelp silhouettes
  for (let i = 0; i < 26; i++) {
    const x = (i * 173) % W, base = H - 6 - ((i * 37) % 26), hgt = 34 + ((i * 53) % 66);
    const sway = Math.sin(t * 0.0012 + i) * 5;
    ctx.strokeStyle = i % 3 ? 'rgba(20,110,96,0.75)' : 'rgba(190,90,110,0.6)';
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, base);
    ctx.quadraticCurveTo(x + sway, base - hgt * 0.6, x + sway * 1.6, base - hgt);
    ctx.stroke();
    if (i % 3 === 0) {
      ctx.beginPath();
      ctx.moveTo(x, base - hgt * 0.4);
      ctx.quadraticCurveTo(x - 16, base - hgt * 0.7, x - 22 + sway, base - hgt * 0.85);
      ctx.stroke();
    }
  }
  // rising bubbles
  ctx.fillStyle = 'rgba(190,245,255,0.35)';
  for (let i = 0; i < 34; i++) {
    const bx = (i * 211 + 40) % W;
    const by = H - ((t * 0.03 * (1 + (i % 5) * 0.22) + i * 97) % (H + 30));
    const r = 1.6 + (i % 4);
    ctx.beginPath(); ctx.arc(bx + Math.sin(t * 0.002 + i) * 6, by, r, 0, Math.PI * 2); ctx.fill();
  }
  // vignette
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.62);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(2,12,16,0.5)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

export function drawKeeper(ctx, x, y, s, t, hurt = 0) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 0.0022) * 4 * s);
  ctx.scale(s, s);
  if (hurt > 0) ctx.translate(-hurt * 10, 0);
  // cloak
  const cloak = ctx.createLinearGradient(0, -96, 0, 70);
  cloak.addColorStop(0, '#3fb3a4'); cloak.addColorStop(1, '#1a5f66');
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(0, -98);
  ctx.quadraticCurveTo(46, -78, 40, -6);
  ctx.quadraticCurveTo(52, 44, 34, 74);
  ctx.quadraticCurveTo(16, 58, 2, 76);
  ctx.quadraticCurveTo(-14, 58, -34, 74);
  ctx.quadraticCurveTo(-50, 40, -40, -8);
  ctx.quadraticCurveTo(-46, -78, 0, -98);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.8)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-40, -8); ctx.quadraticCurveTo(0, 16, 40, -6); ctx.stroke();
  // hood + face
  ctx.fillStyle = '#1c6a66';
  ctx.beginPath(); ctx.arc(0, -72, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0d2b33';
  ctx.beginPath(); ctx.arc(4, -70, 25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath(); ctx.arc(12, -74, 3.4, 0, Math.PI * 2); ctx.arc(-4, -74, 3.4, 0, Math.PI * 2); ctx.fill();
  // scarf
  ctx.fillStyle = '#e8a13c';
  rr(ctx, -24, -48, 52, 13, 6); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-24, -40); ctx.lineTo(-44, -6 + Math.sin(t * 0.004) * 4); ctx.lineTo(-28, -34); ctx.fill();
  // arm + lantern
  ctx.strokeStyle = '#1c6a66'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(30, -34); ctx.quadraticCurveTo(58, -22, 66, 2); ctx.stroke();
  const lx = 70, ly = 22 + Math.sin(t * 0.003) * 3;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 86);
  glow.addColorStop(0, 'rgba(255,214,120,0.75)');
  glow.addColorStop(0.35, 'rgba(255,190,90,0.28)');
  glow.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx, ly, 86, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c14';
  rr(ctx, lx - 15, ly - 22, 30, 44, 7); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  rr(ctx, lx - 10, ly - 16, 20, 32, 5); ctx.fill();
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath(); ctx.arc(lx, ly, 6.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2c14'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(lx, ly - 26, 9, Math.PI, 0); ctx.stroke();
  // satchel of seed-cards
  ctx.fillStyle = '#7a4a21';
  rr(ctx, -46, 8, 30, 34, 6); ctx.fill();
  ctx.fillStyle = '#f3e2b8';
  rr(ctx, -42, -2, 12, 18, 2); ctx.fill();
  rr(ctx, -30, -6, 12, 18, 2); ctx.fill();
  ctx.restore();
}

function eyes(ctx, x, y, gap, r, angry = true) {
  ctx.fillStyle = '#fff8e6';
  ctx.beginPath(); ctx.arc(x - gap, y, r, 0, Math.PI * 2); ctx.arc(x + gap, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#17202a';
  ctx.beginPath(); ctx.arc(x - gap - r * 0.25, y, r * 0.48, 0, Math.PI * 2); ctx.arc(x + gap - r * 0.25, y, r * 0.48, 0, Math.PI * 2); ctx.fill();
  if (angry) {
    ctx.strokeStyle = '#17202a'; ctx.lineWidth = r * 0.42; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - gap - r, y - r * 1.35); ctx.lineTo(x - gap + r * 0.7, y - r * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + gap + r, y - r * 1.35); ctx.lineTo(x + gap - r * 0.7, y - r * 0.8); ctx.stroke();
  }
}

export function drawCreature(ctx, kind, x, y, s, t, seed = 0, hurt = 0) {
  ctx.save();
  ctx.translate(x + (hurt > 0 ? hurt * 12 : 0), y + Math.sin(t * 0.002 + seed * 2.1) * 4 * s);
  ctx.scale(s, s);
  const bob = Math.sin(t * 0.003 + seed) * 0.04;
  ctx.rotate(bob * 0.4);
  if (kind === 'crab') {
    ctx.strokeStyle = '#a83e2a'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(side * 34, 26 + i * 8);
      ctx.quadraticCurveTo(side * 66, 34 + i * 12, side * 74, 58 + i * 6); ctx.stroke();
    }
    for (const side of [-1, 1]) { // claws
      ctx.fillStyle = '#d95536';
      ctx.beginPath(); ctx.ellipse(side * 62, -16 + Math.sin(t * 0.004 + side) * 4, 24, 19, side * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0b4a56';
      ctx.beginPath(); ctx.ellipse(side * 76, -24, 13, 8, side * 0.7, 0, Math.PI * 2); ctx.fill();
    }
    const shell = ctx.createLinearGradient(0, -46, 0, 44);
    shell.addColorStop(0, '#e8704a'); shell.addColorStop(1, '#b23c24');
    ctx.fillStyle = shell;
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,25,12,0.55)'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.ellipse(0, 2, 38, 30, 0, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -42); ctx.lineTo(0, 36); ctx.stroke();
    // barnacles + sprout on shell
    ctx.fillStyle = '#e8dcc0';
    for (const [bx, by, br] of [[-30, -26, 7], [26, -32, 6], [38, -12, 5]]) { ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#3fae6a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-8, -42); ctx.quadraticCurveTo(-12, -58, -22, -62); ctx.stroke();
    ctx.fillStyle = '#57c47e';
    ctx.beginPath(); ctx.ellipse(-26, -64, 10, 5.4, -0.6, 0, Math.PI * 2); ctx.fill();
    eyes(ctx, 0, -12, 17, 9);
    ctx.strokeStyle = '#5e1f10'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 16, 13, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  } else if (kind === 'eel') {
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const px = 58 - i * 17, py = 34 + Math.sin(t * 0.004 + i * 0.9 + seed) * 13 - i * 6;
      ctx.fillStyle = i % 2 ? '#2f9e7e' : '#37b58d';
      ctx.beginPath(); ctx.arc(px, py, 25 - i * 2.2, 0, Math.PI * 2); ctx.fill();
    }
    // head
    const hx = -52, hy = -16 + Math.sin(t * 0.004 + seed) * 6;
    ctx.fillStyle = '#3ec79b';
    ctx.beginPath(); ctx.ellipse(hx, hy, 34, 27, -0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c9f5df';
    ctx.beginPath(); ctx.ellipse(hx - 8, hy + 13, 22, 13, -0.1, 0, Math.PI * 2); ctx.fill();
    // teeth
    ctx.fillStyle = '#fff8e6';
    for (let i = 0; i < 5; i++) {
      const tx = hx - 30 + i * 11;
      ctx.beginPath(); ctx.moveTo(tx, hy + 8); ctx.lineTo(tx + 5, hy + 20); ctx.lineTo(tx + 10, hy + 8); ctx.fill();
    }
    eyes(ctx, hx - 2, hy - 12, 14, 8.4);
    // lure lantern
    ctx.strokeStyle = '#2f9e7e'; ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(hx + 8, hy - 24); ctx.quadraticCurveTo(hx + 26, hy - 52, hx + 4, hy - 64); ctx.stroke();
    const glow = ctx.createRadialGradient(hx + 4, hy - 66, 1, hx + 4, hy - 66, 34);
    glow.addColorStop(0, 'rgba(160,255,210,0.9)'); glow.addColorStop(1, 'rgba(160,255,210,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(hx + 4, hy - 66, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b6ffd9'; ctx.beginPath(); ctx.arc(hx + 4, hy - 66, 7.4, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'jelly') {
    // tentacles
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const tx = -36 + i * 15;
      ctx.strokeStyle = i % 2 ? 'rgba(232,140,220,0.85)' : 'rgba(170,120,240,0.85)';
      ctx.lineWidth = 6.4;
      ctx.beginPath(); ctx.moveTo(tx, 16);
      ctx.bezierCurveTo(tx + Math.sin(t * 0.004 + i) * 12, 42, tx - Math.sin(t * 0.004 + i) * 12, 62, tx + Math.sin(t * 0.003 + i * 2) * 9, 84);
      ctx.stroke();
    }
    const dome = ctx.createLinearGradient(0, -58, 0, 26);
    dome.addColorStop(0, 'rgba(255,180,240,0.95)'); dome.addColorStop(1, 'rgba(150,90,230,0.88)');
    ctx.fillStyle = dome;
    ctx.beginPath(); ctx.arc(0, 8, 52, Math.PI, 0); ctx.quadraticCurveTo(30, 30, 0, 22); ctx.quadraticCurveTo(-30, 30, -52, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(-20, -30, 15, 8, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,120,200,0.55)';
    for (const [sx, sy, sr] of [[18, -26, 8], [34, -8, 6], [-36, -12, 6.4]]) { ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill(); }
    eyes(ctx, 0, -14, 16, 9);
    ctx.strokeStyle = '#4a1e66'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 8, 10, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  } else if (kind === 'brute' || kind === 'angler' || kind === 'gardener') {
    const boss = kind === 'gardener';
    const body = ctx.createLinearGradient(0, -70, 0, 80);
    if (boss) { body.addColorStop(0, '#4a7a3a'); body.addColorStop(1, '#1e4028'); }
    else if (kind === 'angler') { body.addColorStop(0, '#3a5a9e'); body.addColorStop(1, '#1c2c52'); }
    else { body.addColorStop(0, '#9e7a4a'); body.addColorStop(1, '#5c4020'); }
    // arms
    ctx.strokeStyle = boss ? '#2c5c34' : kind === 'angler' ? '#2c4478' : '#7a5c30';
    ctx.lineWidth = 21; ctx.lineCap = 'round';
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(side * 42, -6);
      ctx.quadraticCurveTo(side * 82, 14 + Math.sin(t * 0.003 + side) * 7, side * 88, 52); ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath(); ctx.arc(side * 88, 56, 17, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.moveTo(0, -78);
    ctx.quadraticCurveTo(58, -66, 54, 6);
    ctx.quadraticCurveTo(58, 58, 30, 84);
    ctx.quadraticCurveTo(0, 68, -30, 84);
    ctx.quadraticCurveTo(-58, 58, -54, 6);
    ctx.quadraticCurveTo(-58, -66, 0, -78);
    ctx.fill();
    if (boss) {
      // antler branches + crown of blooms
      ctx.strokeStyle = '#3a2c18'; ctx.lineWidth = 7;
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(side * 26, -70);
        ctx.quadraticCurveTo(side * 58, -104, side * 84, -112); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(side * 52, -96); ctx.quadraticCurveTo(side * 62, -120, side * 78, -128); ctx.stroke();
      }
      for (let i = 0; i < 7; i++) {
        const fx = -42 + i * 14, fy = -72 - Math.sin(i * 1.2) * 8;
        ctx.fillStyle = ['#ff8fb0', '#ffd166', '#c39bff'][i % 3];
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * Math.PI * 2 + t * 0.0006;
          ctx.beginPath(); ctx.ellipse(fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5.6, 3.6, a, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(fx, fy, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      // vine beard
      ctx.strokeStyle = '#57a85e'; ctx.lineWidth = 5;
      for (let i = 0; i < 5; i++) {
        const vx = -28 + i * 14;
        ctx.beginPath(); ctx.moveTo(vx, -18);
        ctx.quadraticCurveTo(vx + Math.sin(t * 0.003 + i) * 8, 22, vx + Math.sin(t * 0.002 + i * 2) * 11, 56); ctx.stroke();
      }
    } else if (kind === 'angler') {
      // lure
      ctx.strokeStyle = '#2c4478'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, -76); ctx.quadraticCurveTo(-38, -112, -66, -104); ctx.stroke();
      const glow = ctx.createRadialGradient(-70, -102, 1, -70, -102, 46);
      glow.addColorStop(0, 'rgba(150,220,255,0.95)'); glow.addColorStop(1, 'rgba(150,220,255,0)');
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(-70, -102, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#cfeeff'; ctx.beginPath(); ctx.arc(-70, -102, 9, 0, Math.PI * 2); ctx.fill();
      // fins
      ctx.fillStyle = 'rgba(110,170,240,0.75)';
      for (const side of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(side * 50, -30);
        ctx.quadraticCurveTo(side * 96, -52, side * 92, -6);
        ctx.quadraticCurveTo(side * 66, -8, side * 52, 4); ctx.fill();
      }
    } else {
      // barnacle clusters
      ctx.fillStyle = '#e8dcc0';
      for (const [bx, by, br] of [[-38, -52, 11], [34, -60, 9], [48, -26, 8], [-50, -18, 7], [12, -72, 8]]) {
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#9a8a68'; ctx.beginPath(); ctx.arc(bx, by, br * 0.42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e8dcc0';
      }
    }
    // face
    eyes(ctx, 0, -40, 19, 10.4);
    ctx.fillStyle = '#10161f';
    ctx.beginPath(); ctx.ellipse(0, -8, 27, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff8e6';
    for (let i = 0; i < 6; i++) {
      const tx = -24 + i * 9.6;
      ctx.beginPath(); ctx.moveTo(tx, -20); ctx.lineTo(tx + 4.6, -6); ctx.lineTo(tx + 9, -20); ctx.fill();
      ctx.beginPath(); ctx.moveTo(tx, 4); ctx.lineTo(tx + 4.6, -8); ctx.lineTo(tx + 9, 4); ctx.fill();
    }
    // belly glow / core
    const core = ctx.createRadialGradient(0, 42, 2, 0, 42, 34);
    core.addColorStop(0, boss ? 'rgba(170,255,150,0.9)' : 'rgba(255,210,130,0.85)');
    core.addColorStop(1, 'rgba(255,210,130,0)');
    ctx.fillStyle = core; ctx.beginPath(); ctx.arc(0, 42, 34, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Small glyph icons for cards, relics and map nodes, drawn around (0,0) in a 40px box.
export function drawIcon(ctx, icon, x, y, s, color = '#ffe9b0') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color; ctx.fillStyle = color;
  ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const P = (pts, fill = false) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
    if (fill) { ctx.closePath(); ctx.fill(); } else ctx.stroke();
  };
  switch (icon) {
    case 'thorn': P([[0, 16], [0, -14]]); P([[0, -2], [-11, -12]]); P([[0, 6], [11, -4]]); break;
    case 'kelp': ctx.beginPath(); ctx.moveTo(0, 16); ctx.bezierCurveTo(-12, 4, 12, -4, 0, -16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-9, 16); ctx.bezierCurveTo(-16, 4, -2, -4, -8, -14); ctx.stroke(); break;
    case 'lantern': rr(ctx, -9, -12, 18, 26, 5); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 1, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -16, 6, Math.PI, 0); ctx.stroke(); break;
    case 'wave': case 'current':
      for (const dy of [-8, 2, 12]) { ctx.beginPath(); ctx.moveTo(-16, dy); ctx.quadraticCurveTo(-8, dy - 8, 0, dy); ctx.quadraticCurveTo(8, dy + 8, 16, dy); ctx.stroke(); } break;
    case 'spear': P([[-12, 14], [10, -8]]); P([[4, -14], [15, -15], [14, -4]], true); break;
    case 'dart': P([[-14, 12], [12, -12]]); P([[12, -12], [2, -12], [12, -2]], true); P([[-14, 12], [-6, 14], [-12, 5]], true); break;
    case 'shield': ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(14, -12, 14, -2); ctx.quadraticCurveTo(14, 12, 0, 17);
      ctx.quadraticCurveTo(-14, 12, -14, -2); ctx.quadraticCurveTo(-14, -12, 0, -16); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, 11); ctx.stroke(); break;
    case 'wind': for (const [dy, len] of [[-9, 24], [0, 30], [9, 20]]) { ctx.beginPath(); ctx.moveTo(-len / 2, dy); ctx.lineTo(len / 2 - 6, dy); ctx.quadraticCurveTo(len / 2 + 4, dy, len / 2 - 2, dy - 7); ctx.stroke(); } break;
    case 'fang': P([[-11, -14], [-6, 14], [0, -12]], true); P([[2, -12], [8, 14], [13, -14]], true); break;
    case 'mist': for (const dy of [-8, 1, 10]) { ctx.beginPath(); ctx.moveTo(-15, dy); ctx.quadraticCurveTo(0, dy - 6, 15, dy); ctx.stroke(); } break;
    case 'vine': ctx.beginPath(); ctx.moveTo(-12, 15); ctx.bezierCurveTo(14, 8, -14, -6, 10, -15); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(-4, 2, 7, 3.6, 0.7, 0, Math.PI * 2); ctx.fill(); break;
    case 'crack': P([[2, -16], [-5, -4], [5, 2], [-3, 16]]); P([[-5, -4], [-14, -8]]); P([[5, 2], [14, 0]]); break;
    case 'barnacle': for (const [bx, by, br] of [[-8, 6, 9], [9, 8, 7.4], [0, -8, 8]]) { ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(bx, by, 2.6, 0, Math.PI * 2); ctx.fill(); } break;
    case 'bloom': case 'heart':
      if (icon === 'heart') { ctx.beginPath(); ctx.moveTo(0, 15); ctx.bezierCurveTo(-20, 0, -12, -16, 0, -7); ctx.bezierCurveTo(12, -16, 20, 0, 0, 15); ctx.fill(); }
      else { for (let p = 0; p < 6; p++) { const a = (p / 6) * Math.PI * 2; ctx.beginPath(); ctx.ellipse(Math.cos(a) * 9, Math.sin(a) * 9, 7.4, 4.4, a, 0, Math.PI * 2); ctx.fill(); }
        ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(0, 0, 4.4, 0, Math.PI * 2); ctx.fill(); } break;
    case 'shell': ctx.beginPath(); ctx.arc(0, 4, 15, Math.PI, 0); ctx.lineTo(0, 4); ctx.closePath(); ctx.stroke();
      for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) P([[0, 6], [Math.sin(a) * 15, 6 - Math.cos(a) * 15]]); break;
    case 'anchor': ctx.beginPath(); ctx.arc(0, -11, 5, 0, Math.PI * 2); ctx.stroke(); P([[0, -6], [0, 14]]);
      P([[-10, -1], [10, -1]]); ctx.beginPath(); ctx.arc(0, 2, 13, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
      P([[-13, 6], [-16, -3], [-7, 1]], true); P([[13, 6], [16, -3], [7, 1]], true); break;
    case 'sprout': P([[0, 16], [0, -2]]); ctx.beginPath(); ctx.ellipse(-8, -8, 8.4, 4.4, -0.7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(8, -12, 8.4, 4.4, 0.7, 0, Math.PI * 2); ctx.fill(); break;
    case 'bolt': P([[4, -17], [-8, 3], [0, 3], [-4, 17], [10, -4], [1, -4]], true); break;
    case 'pearl': ctx.beginPath(); ctx.arc(0, 2, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.beginPath(); ctx.arc(-4, -2, 3.4, 0, Math.PI * 2); ctx.fill(); break;
    case 'trident': P([[0, 16], [0, -8]]); P([[-11, -15], [-11, -2], [0, 3], [11, -2], [11, -15]]);
      P([[-11, -15], [-14, -6], [-8, -6]], true); P([[11, -15], [8, -6], [14, -6]], true); P([[0, -16], [-3.4, -7], [3.4, -7]], true); break;
    case 'crown': P([[-15, 12], [-15, -6], [-6, 3], [0, -13], [6, 3], [15, -6], [15, 12]], true); break;
    case 'teeth': for (let i = 0; i < 4; i++) { const tx = -15 + i * 8.4; P([[tx, -10], [tx + 4, 12], [tx + 8, -10]], true); } break;
    case 'sword': P([[-11, 11], [8, -8]]); P([[3, -13], [14, -14], [13, -3]], true); P([[-13, 5], [-5, 13]]); break;
    case 'skull': ctx.beginPath(); ctx.arc(0, -3, 13, 0, Math.PI * 2); ctx.fill(); rr(ctx, -8, 6, 16, 9, 3); ctx.fill();
      ctx.fillStyle = '#17202a'; ctx.beginPath(); ctx.arc(-5.4, -3, 3.6, 0, Math.PI * 2); ctx.arc(5.4, -3, 3.6, 0, Math.PI * 2); ctx.fill(); break;
    case 'camp': P([[0, -15], [-15, 13], [15, 13]], false); P([[0, 0], [-7, 13], [7, 13]]); break;
    case 'chest': rr(ctx, -16, -8, 32, 22, 4); ctx.stroke(); ctx.beginPath(); ctx.arc(0, -8, 16, Math.PI, 0); ctx.stroke();
      rr(ctx, -4, -4, 8, 10, 2); ctx.fill(); break;
    case 'mystery': ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 0, 1); break;
    case 'gold': ctx.beginPath(); ctx.arc(0, 0, 12, 0, Math.PI * 2); ctx.stroke();
      ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('G', 0, 1); break;
    case 'deck': rr(ctx, -13, -16, 24, 32, 3); ctx.stroke(); rr(ctx, -8, -12, 24, 32, 3); ctx.stroke(); break;
    default: ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}
