const Boss = (() => {
  'use strict';
  const TAU = Math.PI * 2;
  const INFO = {
    pirarucu: ['Pirarucu Revoltado', 'O guardião escarlate da feira', 10, '#ed8050'],
    jacare: ['Jacarezão da Compensa', 'Sorriso de ouro, pavio curto', 12, '#97bb56'],
    baiacu: ['Baiacuzilla', 'Um pequeno problema inflável', 12, '#eac85f'],
    boiunawser: ['Boiunawser', 'A fúria das águas negras', 18, '#55dca0']
  };
  const clamp = (n, a, z) => Math.max(a, Math.min(z, n));
  const lerp = (a, z, n) => a + (z - a) * n;
  function create(type) {
    if (!INFO[type]) type = 'pirarucu';
    const a = INFO[type];
    return { type, title: a[0], subtitle: a[1], hp: a[2], max: a[2], phase: 1,
      water: false, dead: false, x: 1010, y: 470, r: 110, facing: -1,
      age: 0, timer: 0, duration: 2.2, mode: 'intro', cycle: 0, vulnerable: false,
      tell: 0, attackName: 'O rio está se agitando…', hint: 'Observe o aviso e prepare o salto!',
      hitCD: 0, hurtCD: 0, flash: 0, shake: 0, projectiles: [], marks: [],
      startX: 1010, startY: 470, targetX: 640, side: 1, emitted: false,
      fins: 0, trail: [], quip: false, color: a[3], oxPulse: 0, winAge: 0 };
  }
  function mode(b, name, duration, attackName, hint) {
    b.mode = name; b.timer = 0; b.duration = duration; b.emitted = false;
    b.startX = b.x; b.startY = b.y; b.vulnerable = name === 'rest';
    b.attackName = attackName; b.hint = hint; b.tell = 0;
    if (name === 'rest') { b.windowHits = 0; b.hint = 'Aproxime e segure X! ' + hint; }
  }
  function add(b, x, y, vx, vy, r, kind, life, gravity) {
    b.projectiles.push({ x, y, vx, vy, r, kind, life: life || 5, age: 0, gravity: gravity || 0 });
  }
  function next(b, p) {
    const harder = b.phase > 1;
    if (b.mode === 'intro' || b.mode === 'rest' || b.mode === 'change' || b.mode === 'recoil') {
      b.cycle++; b.targetX = clamp(p.x, 170, 1110); b.targetY = p.y - 45;
      if (b.type === 'pirarucu') {
        b.side = b.cycle % 2 ? 1 : -1;
        mode(b, 'fishTell', 1.4, 'SALTO DA MARÉ', harder ? 'Saia da sombra e pule: a maré vai voltar depois do impacto!' : 'Saia da sombra dourada e salte a onda do impacto!');
      } else if (b.type === 'jacare') {
        b.side = b.x > 640 ? 1 : -1;
        mode(b, b.cycle % 2 ? 'crocTell' : 'stompTell', 1.35,
          b.cycle % 2 ? 'BOTE DOURADO' : 'PISADA DA COMPENSA',
          b.cycle % 2 ? 'Salte sobre o focinho quando ele avançar!' : 'Salte a onda baixa; depois ataque o sorriso!');
      } else if (b.type === 'baiacu') {
        b.gap = [-Math.PI / 2, Math.PI, Math.PI / 2][(b.cycle - 1) % 3];
        mode(b, 'inflate', 2.1, 'CORREDOR DAS BOLHAS', 'Siga a faixa azul: ela ficará livre de espinhos!');
      } else if (b.phase === 1) {
        mode(b, 'tailTell', 1.45, 'CAUDA DAS PROFUNDEZAS', 'A cauda vai varrer o chão. Pule a onda verde!');
      } else if (b.phase === 2) {
        mode(b, 'diveTell', 1.35, 'MERGULHO NO RIO NEGRO', 'Bolhas mostram onde a serpente vai emergir.');
      } else {
        mode(b, 'fireTell', 1.4, 'FOGO DO RIO NEGRO', 'Desvie das brasas; os bois vão abrir a armadura!');
      }
      return;
    }
    const n = b.mode;
    if (n === 'fishTell') mode(b, 'fishLeap', 1.25, 'MERGULHO!', 'Fique fora do círculo e prepare o contra-ataque.');
    else if (n === 'fishLeap') {
      add(b, b.x - 75, 561, -260, 0, 17, 'wave', 4);
      add(b, b.x + 75, 561, 260, 0, 17, 'wave', 4);
      mode(b, 'rest', 4.5, 'CANSOU! ATAQUE AS ESCAMAS', 'Salte a espuma e mire a barriga iluminada.');
    } else if (n === 'crocTell') mode(b, 'crocDash', harder ? 1.15 : 1.4, 'BOTE!', 'Pule o focinho; ele fica tonto ao parar.');
    else if (n === 'crocDash') {
      // The stopping stomp chases players who followed the charge along the floor.
      add(b, b.x - 115, 558, -255, 0, 18, 'goldwave', 4);
      add(b, b.x + 115, 558, 255, 0, 18, 'goldwave', 4);
      mode(b, 'rest', 4.5, 'FREADA DOURADA!', 'Pule a onda da freada e ataque o focinho rosa.');
    }
    else if (n === 'stompTell') {
      add(b, b.x - 100, 558, -310, 0, 20, 'goldwave', 4);
      add(b, b.x + 100, 558, 310, 0, 20, 'goldwave', 4);
      mode(b, 'rest', 4.5, 'DENTE MOLE!', 'Pule a onda e acerte o focinho iluminado.');
    } else if (n === 'inflate') {
      const count = harder ? 10 : 8;
      for (let i = 0; i < count; i++) {
        const a = -Math.PI + i * TAU / count + (b.cycle % 2 ? .14 : -.14);
        if (Math.abs(Math.atan2(Math.sin(a - b.gap), Math.cos(a - b.gap))) < .58) continue;
        add(b, b.x + Math.cos(a) * 130, b.y + Math.sin(a) * 130,
          Math.cos(a) * (harder ? 205 : 180), Math.sin(a) * 180, 13, 'spike', 4.3, 22);
      }
      const aim = Math.atan2(b.targetY - b.y, b.targetX - b.x);
      if (Math.abs(Math.atan2(Math.sin(aim - b.gap), Math.cos(aim - b.gap))) > .68)
        add(b, b.x + Math.cos(aim) * 135, b.y + Math.sin(aim) * 135, Math.cos(aim) * 225, Math.sin(aim) * 225, 13, 'spike', 4.5);
      mode(b, 'burst', 1, 'ESPIRRO DE ESPINHOS!', 'Espere os espinhos passarem e se aproxime.');
    } else if (n === 'burst') mode(b, 'rest', 4.8, 'MURCHOU! BARRIGA EXPOSTA', 'A barriga azul perdeu os espinhos.');
    else if (n === 'tailTell') {
      add(b, 1090, 552, -325, 0, 25, 'serpentwave', 4);
      if (harder) add(b, 1200, 552, -280, 0, 25, 'serpentwave', 4.7);
      mode(b, 'tailSweep', 1.5, 'ONDA DA CAUDA!', 'Pule por cima da onda; a testa vai se abrir.');
    } else if (n === 'tailSweep') mode(b, 'rest', 4.8, 'ESCAMA RACHADA!', 'Acerte a placa esmeralda na testa.');
    else if (n === 'diveTell') mode(b, 'submerged', 1.45, 'SOB AS ÁGUAS', 'Saia da coluna de bolhas!');
    else if (n === 'submerged') mode(b, 'emerge', 1.15, 'EMERGIU!', 'Desvie da cabeça e ataque quando ela baixar.');
    else if (n === 'emerge') mode(b, 'rest', 4.8, 'O RIO REVELOU A TESTA', 'Nade até a placa brilhante.');
    else if (n === 'fireTell') {
      const tx = b.targetX, ty = 510, dx = tx - b.x, dy = ty - (b.y - 35);
      const len = Math.max(1, Math.hypot(dx, dy));
      for (let i = -1; i <= 1; i++) {
        const a = Math.atan2(dy, dx) + i * .24;
        add(b, b.x - 70, b.y - 35, Math.cos(a) * 270, Math.sin(a) * 270, 19, 'fire', 4.4, 12);
      }
      add(b, b.targetX, 95, 0, 265, 18, 'fire', 2.6, 35);
      mode(b, 'fire', 1.6, 'BRASAS DO ABISMO!', 'Salte ou passe entre as brasas.');
    } else if (n === 'fire') {
      b.oxPulse = 1;
      mode(b, 'rest', 4.7, 'CAPRICHOSO + GARANTIDO!', 'Os bois quebraram a couraça. Ataque a testa!');
    }
  }
  function circleHits(x, y, r, p) {
    const cx = clamp(x, p.x - 21, p.x + 21), cy = clamp(y, p.y - 85, p.y - 6);
    return (x - cx) ** 2 + (y - cy) ** 2 < r * r;
  }
  function step(b, dt, t, p, atk) {
    const ev = [];
    dt = Math.max(0, Math.min(dt, .15));
    b.age += dt; b.flash = Math.max(0, b.flash - dt); b.shake = Math.max(0, b.shake - dt * 3);
    b.hitCD = Math.max(0, b.hitCD - dt); b.hurtCD = Math.max(0, b.hurtCD - dt);
    b.oxPulse = Math.max(0, b.oxPulse - dt * .35);
    if (b.dead) { b.winAge += dt; return ev; }
    b.timer += dt;
    // Durations are relative: crossing an exact frame is never required.
    if (b.timer >= b.duration) next(b, p);
    if (b.type === 'pirarucu' && b.phase > 1 && b.mode === 'rest' && b.timer > .95 && !b.emitted) {
      b.emitted = true;
      add(b, clamp(b.x + b.side * 290, 50, 1230), 558, -b.side * 235, 0, 18, 'wave', 4);
    }
    let q = clamp(b.timer / b.duration, 0, 1);
    b.tell = /Tell|inflate/.test(b.mode) ? q : 0;
    b.facing = p.x < b.x ? -1 : 1;
    if (b.type === 'pirarucu') {
      b.r = 91;
      if (b.mode === 'fishTell') {
        b.x = lerp(b.startX, b.side > 0 ? 1060 : 220, Math.min(1, q * 3));
        b.y = 472 + Math.sin(b.age * 8) * 4;
      } else if (b.mode === 'fishLeap') {
        b.x = lerp(b.startX, b.targetX, q); b.y = 465 - Math.sin(q * Math.PI) * 300;
      } else { b.y = lerp(b.y, 494, Math.min(1, dt * 7)); }
    } else if (b.type === 'jacare') {
      b.r = 122; b.y = 490;
      if (b.mode === 'crocTell') b.x = b.startX + Math.sin(b.age * 28) * q * 4;
      if (b.mode === 'crocDash') b.x = lerp(b.startX, b.side > 0 ? 230 : 1050, q * q * (3 - 2 * q));
      if (b.mode === 'stompTell') b.y -= Math.sin(q * Math.PI) * 48;
    } else if (b.type === 'baiacu') {
      b.r = b.mode === 'rest' ? 85 : 135;
      b.x = lerp(b.x, b.mode === 'rest' ? (b.cycle % 2 ? 900 : 380) : 680, dt * 1.7);
      b.y = lerp(b.y, b.mode === 'rest' ? 492 : 330, dt * 2.6);
    } else {
      b.r = 111;
      if (b.mode === 'submerged') {
        b.x = lerp(b.startX, b.targetX, q); b.y = lerp(b.startY, 780, Math.min(1, q * 3));
      } else if (b.mode === 'emerge') {
        b.x = b.targetX; b.y = 680 - Math.sin(q * Math.PI) * 370;
      } else {
        b.x = lerp(b.x, b.mode === 'rest' ? 880 : 1015, dt * 2);
        b.y = lerp(b.y, b.mode === 'rest' ? 464 : 373, dt * 2.8);
        b.y += Math.sin(b.age * 2) * dt * 9;
      }
    }
    let danger = false;
    for (const a of b.projectiles) {
      a.age += dt; a.life -= dt; a.vy += a.gravity * dt; a.x += a.vx * dt; a.y += a.vy * dt;
      if (a.age > .13 && circleHits(a.x, a.y, a.r * .8, p)) danger = true;
    }
    b.projectiles = b.projectiles.filter(a => a.life > 0 && a.x > -140 && a.x < 1420 && a.y < 820 && a.y > -200);
    const bodyActive = ['fishLeap', 'crocDash', 'burst', 'emerge'].includes(b.mode);
    if (bodyActive && circleHits(b.x, b.y, b.r * .74, p)) danger = true;
    if (danger && !p.safe && !b.hurtCD) { ev.push('hurt'); b.hurtCD = 1.15; }
    if (atk && b.vulnerable && b.hitCD <= 0) {
      b.hp--; b.windowHits++; b.hitCD = 1.05; b.flash = .23; b.shake = 1; ev.push('hit', 'bounce');
      if (b.hp <= 0) {
        b.hp = 0; b.dead = true; b.vulnerable = false; b.projectiles.length = 0;
        b.attackName = 'O RIO VOLTOU A SORRIR!'; b.hint = 'Vitória!'; ev.push('win');
      } else {
        const phase = b.hp <= Math.ceil(b.max / 3) ? 3 : b.hp <= Math.ceil(b.max * 2 / 3) ? 2 : 1;
        if (phase > b.phase) {
          b.phase = phase; b.projectiles.length = 0;
          b.water = b.type === 'boiunawser' && phase === 2;
          mode(b, 'change', 1.8, phase === 3 ? 'ÚLTIMA INVESTIDA!' : 'AS ÁGUAS MUDARAM…',
            b.type === 'boiunawser' && phase === 2 ? 'A serpente mergulhou. Siga as bolhas e guarde o fôlego!' : 'Recupere sua posição e observe o próximo aviso.');
          ev.push('phase');
        } else if (b.windowHits >= 2) {
          mode(b, 'recoil', 1.25, 'RECUOU! PREPARE A ESQUIVA', 'Dois acertos! Observe o próximo aviso e mude de posição.');
        }
      }
    }
    if (!b.quip && b.age > 5) { b.quip = true; ev.push('quip'); }
    return ev;
  }
  function ellipse(c, x, y, rx, ry, fill, stroke, lw) {
    c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, TAU);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.stroke(); }
  }
  function poly(c, points, fill, stroke, lw) {
    c.beginPath(); points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 3; c.stroke(); }
  }
  function line(c, points, color, width) {
    c.beginPath(); points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.strokeStyle = color; c.lineWidth = width; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  }
  function eye(c, x, y, angry, color) {
    ellipse(c, x, y, 14, 17, '#fff5da', '#302d24', 3);
    ellipse(c, x - 3, y + 2, 6, 9, '#1c2828'); ellipse(c, x - 5, y - 2, 2, 3, '#fff');
    if (angry) line(c, [[x - 18, y - 19], [x + 14, y - 11]], color || '#43241d', 8);
  }
  function fish(c, b, t) {
    c.save(); c.translate(b.x, b.y); c.scale(b.facing, 1);
    c.rotate(b.mode === 'fishLeap' ? Math.sin(b.timer / b.duration * Math.PI * 2) * .42 : Math.sin(t * 3) * .035);
    const tail = Math.sin(t * (b.mode === 'rest' ? 4 : 11)) * 13;
    poly(c, [[-93, -18], [-168, -66 + tail], [-151, 4 + tail], [-171, 65 + tail], [-90, 29]], '#ad3b38', '#582728', 5);
    poly(c, [[-75, -54], [-30, -102], [38, -69], [94, -36]], '#cd5446', '#662c32', 4);
    poly(c, [[-58, 43], [-25, 86], [36, 58], [75, 33]], '#d85e45', '#662c32', 4);
    const g = c.createLinearGradient(0, -65, 0, 70); g.addColorStop(0, '#664941'); g.addColorStop(.38, '#c76d4a'); g.addColorStop(.8, '#f3a45a'); g.addColorStop(1, '#ffd084');
    ellipse(c, 0, 0, 126, 65, g, '#542d2c', 5);
    c.save(); c.beginPath(); c.ellipse(0, 0, 122, 61, 0, 0, TAU); c.clip();
    for (let row = 0; row < 5; row++) for (let col = 0; col < 10; col++) {
      const x = -100 + col * 23 + (row % 2) * 11, y = -47 + row * 24;
      c.beginPath(); c.arc(x, y, 13, -.8, .8); c.strokeStyle = row > 2 ? '#b84b40' : '#78513f'; c.lineWidth = 2.5; c.stroke();
    } c.restore();
    line(c, [[56, -41], [40, -18], [46, 19], [65, 42]], '#77382d', 5);
    poly(c, [[-4, 12], [30, 49], [-30, 42]], '#ca5243', '#77382d', 3);
    eye(c, 83, -23, true);
    ellipse(c, 118, 13, 17, b.vulnerable ? 15 : 7, b.vulnerable ? '#7f2f4c' : '#e6ac69', '#58302a', 4);
    if (b.vulnerable) { ellipse(c, 55, 36, 37, 16, '#fff2a0'); line(c, [[34, 36], [76, 36]], '#fffad8', 3); }
    c.restore();
  }
  function crocodile(c, b, t) {
    c.save(); c.translate(b.x, b.y); c.scale(b.facing, 1);
    const pant = Math.sin(t * 7) * (b.vulnerable ? 4 : 1);
    line(c, [[-60, 13], [-130, -5], [-191, 17 + Math.sin(t * 5) * 12]], '#233f35', 44);
    line(c, [[-60, 13], [-130, -5], [-191, 17 + Math.sin(t * 5) * 12]], '#5e8751', 31);
    ellipse(c, -20, 17, 107, 68, '#618c50', '#233e32', 5);
    ellipse(c, -9, 35, 76, 47, '#b9bb73', '#4c6640', 3);
    for (let i = 0; i < 6; i++) poly(c, [[-105 + i * 29, -26], [-94 + i * 29, -63 - Math.sin(i) * 7], [-76 + i * 29, -29]], '#365d42', '#244334', 3);
    for (const x of [-67, 50]) { ellipse(c, x, 65, 33, 18, '#547b47', '#263e30', 4); for (let i = 0; i < 3; i++) line(c, [[x - 15 + i * 12, 65], [x - 15 + i * 12, 74]], '#d9d7a1', 3); }
    ellipse(c, 65, -22, 53, 49, '#6e9957', '#233e32', 5);
    const open = b.vulnerable ? 25 + pant : b.mode === 'crocDash' ? 31 : 6;
    ellipse(c, 121, 21 + open * .45, 75, 24 + open, '#473d37', '#263e30', 4);
    ellipse(c, 130, 28 + open * .5, 49, open * .65 + 4, '#ed8c97');
    ellipse(c, 122, 5 - open * .22, 81, 26, '#79a55e', '#263e30', 5);
    ellipse(c, 124, 43 + open, 76, 16, '#b5c57d', '#263e30', 4);
    for (let i = 0; i < 6; i++) {
      const x = 65 + i * 24;
      poly(c, [[x, 23 - open * .16], [x + 6, 39 - open * .16], [x + 14, 22 - open * .16]], i % 2 ? '#ffdb59' : '#fff0a6', '#a78c32', 1.5);
    }
    ellipse(c, 180, -1 - open * .22, 6, 4, '#254d35');
    // Compensa's unmistakable sunglasses, chain and gold smile.
    c.fillStyle = '#172d34'; c.strokeStyle = '#e6bd49'; c.lineWidth = 4;
    c.beginPath(); c.roundRect(37, -42, 41, 26, 8); c.roundRect(86, -42, 39, 26, 8); c.fill(); c.stroke();
    line(c, [[77, -34], [87, -34]], '#e7c354', 5); line(c, [[43, -37], [64, -37]], '#6393a0', 3);
    c.beginPath(); c.arc(30, 8, 48, .38, 2.2); c.strokeStyle = '#f4ca50'; c.lineWidth = 8; c.stroke();
    ellipse(c, 20, 59, 13, 15, '#f5ce54', '#9c742b', 3);
    if (b.vulnerable) { c.shadowColor = '#ffde8a'; c.shadowBlur = 20; ellipse(c, 137, 41, 18, 8, '#ffbdc6'); }
    c.restore();
  }
  function puffer(c, b, t) {
    c.save(); c.translate(b.x, b.y);
    const inf = b.mode === 'inflate' ? lerp(.72, 1.34, b.tell) : b.mode === 'burst' ? 1.28 : b.vulnerable ? .72 : .85;
    c.rotate(Math.sin(t * 2) * .06); c.scale(inf, inf);
    const flap = Math.sin(t * 14) * 14;
    poly(c, [[-98, -10], [-154, -50 + flap], [-145, 38 - flap], [-94, 20]], '#ecb452', '#815f39', 4);
    poly(c, [[90, 12], [140, -20 + flap], [133, 42 - flap]], '#e6aa40', '#815f39', 4);
    if (!b.vulnerable) for (let i = 0; i < 18; i++) {
      const a = i * TAU / 18, r = 112;
      poly(c, [[Math.cos(a - .07) * r, Math.sin(a - .07) * r], [Math.cos(a) * (b.mode === 'inflate' ? 130 + b.tell * 18 : 140), Math.sin(a) * (b.mode === 'inflate' ? 130 + b.tell * 18 : 140)], [Math.cos(a + .07) * r, Math.sin(a + .07) * r]], '#f7df92', '#977741', 3);
    }
    const g = c.createRadialGradient(-30, -45, 6, 0, 0, 123); g.addColorStop(0, '#fff3ab'); g.addColorStop(.6, '#edcc61'); g.addColorStop(1, '#bd8a43');
    ellipse(c, 0, 0, 117, 115, g, '#725b38', 5);
    ellipse(c, 2, 43, 85, 58, b.vulnerable ? '#b4efed' : '#fff0b8');
    for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 45 + (i % 3) * 22; ellipse(c, Math.cos(a) * r, Math.sin(a) * r - 23, 5 + i % 3, 7, '#b99c4e'); }
    eye(c, -40, -27, true, '#715936'); eye(c, 39, -27, true, '#715936');
    ellipse(c, 0, 15, b.vulnerable ? 19 : 12, b.vulnerable ? 13 : 20, '#7b5e44', '#624d36', 3);
    ellipse(c, -53, 9, 19, 10, '#e98d63'); ellipse(c, 52, 9, 19, 10, '#e98d63');
    if (b.vulnerable) { line(c, [[-23, 62], [-9, 49], [5, 62], [22, 47]], '#e7ffff', 6); }
    c.restore();
  }
  function serpent(c, b, t) {
    c.save();
    const sub = b.mode === 'submerged';
    // A continuous, huge black-emerald body rises from the river behind the head.
    const pts = [[1310, 640], [1200, 555], [1110, 450], [1170, 319], [1070, 236], [963, 288], [b.x, b.y]];
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    c.bezierCurveTo(1090, 617, 1315, 303, 1110, 252);
    c.bezierCurveTo(950, 189, 1030, 383, b.x, b.y);
    c.lineCap = 'round'; c.strokeStyle = '#102827'; c.lineWidth = 150; c.stroke();
    c.strokeStyle = '#1c5143'; c.lineWidth = 132; c.stroke();
    c.strokeStyle = '#296750'; c.lineWidth = 18; c.setLineDash([13, 20]); c.stroke(); c.setLineDash([]);
    const segs = [[1190, 541, .55], [1180, 404, -.3], [1137, 291, -.6], [1027, 277, .2]];
    for (let i = 0; i < segs.length; i++) {
      c.save(); c.translate(segs[i][0], segs[i][1]); c.rotate(segs[i][2] + Math.sin(t * 1.8 + i) * .05);
      poly(c, [[-57, -44], [-19, -65], [44, -51], [64, 17], [24, 55], [-45, 39]], '#1a3a34', '#0a2120', 5);
      line(c, [[-38, -25], [-9, -7], [-21, 15], [9, 35]], b.phase === 3 ? '#ffb15b' : '#d59a47', b.phase === 3 ? 5 : 3);
      line(c, [[-8, -7], [19, -26], [42, -17]], b.phase === 3 ? '#ee6a38' : '#886b3c', 3);
      c.restore();
    }
    if (sub) c.globalAlpha = .3;
    c.translate(b.x, b.y); c.rotate(Math.sin(t * 2) * .035);
    // The horns are weathered wood, with branching roots rather than a familiar shell silhouette.
    for (const s of [-1, 1]) {
      line(c, [[s * 63, -57], [s * 88, -104], [s * 76, -148], [s * 102, -170]], '#362c27', 23);
      line(c, [[s * 63, -57], [s * 88, -104], [s * 76, -148], [s * 102, -170]], '#8b7350', 14);
      line(c, [[s * 85, -113], [s * 119, -135], [s * 126, -157]], '#6c573f', 10);
      line(c, [[s * 77, -141], [s * 62, -162]], '#b69c67', 4);
    }
    ellipse(c, 0, 4, 119, 96, '#153e35', '#0b2525', 6);
    poly(c, [[-98, -39], [-67, -95], [0, -118], [70, -88], [104, -29], [58, -5], [0, -31], [-59, -8]], '#244b3c', '#102c29', 5);
    line(c, [[0, -111], [-13, -76], [8, -53], [0, -31]], b.vulnerable ? '#c1ffad' : b.phase === 3 ? '#ffab59' : '#d7b565', b.vulnerable ? 10 : 5);
    line(c, [[-12, -76], [-44, -68], [-57, -46]], '#ec9b47', 4);
    line(c, [[6, -54], [39, -71], [65, -60]], '#ec9b47', 4);
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * 58, -18); c.rotate(s * -.23);
      ellipse(c, 0, 0, 24, 15, '#f9d66d', '#092b29', 4); ellipse(c, s * -2, 0, 4, 12, '#1b3027');
      line(c, [[-28, -14], [24, -20]], '#0c2d2b', 10); c.restore();
    }
    const mouth = b.mode === 'fireTell' ? 26 + b.tell * 17 : b.mode === 'fire' ? 49 : b.vulnerable ? 25 : 12;
    ellipse(c, 0, 53, 76, mouth, '#351f25', '#092724', 5);
    ellipse(c, 0, 54 + mouth * .3, 45, mouth * .35, '#a74c51');
    for (const s of [-1, 1]) poly(c, [[s * 48 - 9, 35], [s * 48, 74], [s * 48 + 10, 35]], '#f9e6b9', '#5b6951', 2);
    if (b.mode === 'fireTell' || b.mode === 'fire') {
      c.shadowColor = '#ff9b41'; c.shadowBlur = 25; ellipse(c, 0, 55, 35, mouth * .55, '#ffb048'); c.shadowBlur = 0;
    }
    if (b.vulnerable) { c.shadowColor = '#c6ff8e'; c.shadowBlur = 24; ellipse(c, 0, -63, 18, 25, '#bdffc1'); c.shadowBlur = 0; }
    c.restore();
    if (b.phase === 3) {
      const rush = b.vulnerable ? Math.sin(clamp(b.timer / 1.1, 0, 1) * Math.PI / 2) : 0;
      const oxY = 555 + Math.sin(t * 5) * 3;
      if (typeof Spr !== 'undefined' && Spr.ox) {
        Spr.ox(c, lerp(100, 520, rush), oxY, 125, 0, t);
        Spr.ox(c, lerp(265, 680, rush), oxY, 125, 1, t);
      }
      if (b.vulnerable && b.timer < 1.4) {
        c.save(); c.globalAlpha = 1 - b.timer / 1.4;
        line(c, [[520, 492], [650, 441], [b.x, b.y - 62]], '#7ccaff', 13);
        line(c, [[680, 492], [760, 452], [b.x, b.y - 62]], '#ffb6b3', 11); c.restore();
      }
    }
  }
  function projectile(c, a, t) {
    c.save(); c.translate(a.x, a.y);
    if (a.kind.includes('wave')) {
      const color = a.kind === 'goldwave' ? '#ffcf58' : a.kind === 'serpentwave' ? '#65e6ae' : '#77d8e8';
      c.shadowColor = color; c.shadowBlur = 12;
      ellipse(c, 0, 6, a.r * 1.35, a.r * .65, color, '#edf9cf', 3);
      line(c, [[-a.r, 1], [-a.r * .3, -a.r], [a.r * .6, -a.r * .7], [a.r, 0]], color, 8);
    } else if (a.kind === 'spike') {
      c.rotate(Math.atan2(a.vy, a.vx)); poly(c, [[-16, -9], [22, 0], [-16, 9], [-9, 0]], '#ffe5a3', '#785d39', 3);
      line(c, [[-28, 0], [-18, 0]], '#f9edb0', 3);
    } else {
      c.rotate(Math.atan2(a.vy, a.vx));
      poly(c, [[-43, -9], [-22, -15], [-32, -23], [8, -15], [20, 0], [8, 16], [-35, 21], [-24, 7]], '#ec6f37');
      ellipse(c, 0, 0, 20, 17, '#ffb84f', '#ffe3a1', 3); ellipse(c, 5, 0, 10, 10, '#fff0b3');
    }
    c.restore();
  }
  function warnings(c, b, t) {
    c.save();
    if (b.mode === 'fishTell' || b.mode === 'diveTell' || b.mode === 'submerged') {
      const y = b.type === 'boiunawser' ? 577 : 579;
      c.globalAlpha = .45 + Math.sin(t * 12) * .15;
      ellipse(c, b.targetX, y, 105 + Math.sin(t * 9) * 7, 18, '#ffbd60', '#fff4bd', 3);
      c.globalAlpha = 1;
      if (b.type === 'boiunawser') for (let i = 0; i < 7; i++) {
        const f = (t * .7 + i * .15) % 1;
        ellipse(c, b.targetX + Math.sin(i * 3.1) * 69, 574 - f * 126, 5 + i % 3, 7 + i % 3, '#9fead5', '#e2fff0', 2);
      }
      c.fillStyle = '#fff4bd'; c.font = 'bold 25px sans-serif'; c.textAlign = 'center'; c.fillText('!', b.targetX, 535);
    }
    if (b.mode === 'crocTell' || b.mode === 'tailTell' || b.mode === 'stompTell') {
      c.globalAlpha = .12 + b.tell * .1; c.fillStyle = '#ffe18b'; c.fillRect(110, 551, 1060, 33);
      c.globalAlpha = .65; c.setLineDash([15, 13]); line(c, [[130, 553], [1150, 553]], '#ffdb82', 3); c.setLineDash([]);
      for (let x = 170; x < 1140; x += 130) poly(c, [[x - 12, 540], [x, 525], [x + 12, 540]], '#ffdd8c');
    }
    if (b.mode === 'inflate') {
      c.save(); c.globalAlpha = .3;
      line(c, [[b.x, b.y], [b.x + Math.cos(b.gap) * 370, b.y + Math.sin(b.gap) * 370]], '#79e8f2', 88);
      c.globalAlpha = .9; c.setLineDash([8, 17]);
      line(c, [[b.x + Math.cos(b.gap) * 145, b.y + Math.sin(b.gap) * 145], [b.x + Math.cos(b.gap) * 360, b.y + Math.sin(b.gap) * 360]], '#d5ffff', 9); c.restore();
      c.save(); c.globalAlpha = .6; c.setLineDash([6, 13]);
      line(c, [[b.x, b.y], [b.targetX, b.targetY]], '#ffd692', 2); c.restore();
      c.globalAlpha = .12 + b.tell * .12; ellipse(c, b.x, b.y, 160 + b.tell * 30, 160 + b.tell * 30, '#ffd485');
      c.globalAlpha = .65;
      for (let i = 0; i < (b.phase > 1 ? 10 : 8); i++) {
        const a = -Math.PI + i * TAU / (b.phase > 1 ? 10 : 8) + (b.cycle % 2 ? .14 : -.14);
        if (Math.abs(Math.atan2(Math.sin(a - b.gap), Math.cos(a - b.gap))) < .58) continue;
        line(c, [[b.x + Math.cos(a) * 158, b.y + Math.sin(a) * 158], [b.x + Math.cos(a) * 225, b.y + Math.sin(a) * 225]], '#ffecb9', 3);
      }
    }
    if (b.mode === 'fireTell') {
      c.globalAlpha = .25 + b.tell * .2; c.setLineDash([12, 14]);
      line(c, [[b.x - 50, b.y - 35], [b.targetX, 510]], '#ffbd66', 5); c.setLineDash([]);
      ellipse(c, b.targetX, 510, 38, 38, null, '#ffcf8b', 3);
      c.globalAlpha = .2; c.fillStyle = '#ffb46b'; c.fillRect(b.targetX - 24, 100, 48, 480);
      c.globalAlpha = .85; c.fillStyle = '#ffe0a4'; c.font = 'bold 30px sans-serif'; c.textAlign = 'center'; c.fillText('!', b.targetX, 165);
    }
    if (b.type === 'pirarucu' && b.phase > 1 && b.mode === 'rest' && !b.emitted) {
      c.globalAlpha = .5; ellipse(c, clamp(b.x + b.side * 290, 50, 1230), 575, 42, 12, '#b3f4ff', '#efffff', 2);
    }
    c.restore();
  }
  function draw(c, b, t) {
    c.save(); warnings(c, b, t);
    // Ground shadows and suspended river spray give every attack a physical anchor.
    const dying = b.dead ? clamp(b.winAge / 1.7, 0, 1) : 0;
    c.globalAlpha = (1 - dying) * .22;
    ellipse(c, clamp(b.x, 80, 1190), 582, b.type === 'boiunawser' ? 170 : 120, 17, '#092e35');
    c.globalAlpha = 1 - dying * .75;
    if (b.dead) { c.translate(0, Math.sin(b.winAge * 8) * 8 + dying * 70); c.rotate(0); }
    if (b.flash > 0) { c.shadowColor = '#fff6b4'; c.shadowBlur = 25; }
    if (b.type === 'pirarucu') fish(c, b, t);
    else if (b.type === 'jacare') crocodile(c, b, t);
    else if (b.type === 'baiacu') puffer(c, b, t);
    else serpent(c, b, t);
    c.shadowBlur = 0; c.globalAlpha = 1;
    for (const a of b.projectiles) projectile(c, a, t);
    if (b.vulnerable && !b.dead) {
      const y = b.y - (b.type === 'boiunawser' ? 136 : b.type === 'baiacu' ? 118 : 110);
      c.save(); c.translate(b.x, y + Math.sin(t * 7) * 5);
      c.shadowColor = '#e2ffad'; c.shadowBlur = 12;
      poly(c, [[-12, -8], [12, -8], [12, 1], [22, 1], [0, 22], [-22, 1], [-12, 1]], '#efffc2', '#417863', 3);
      c.restore();
    }
    if (b.dead) {
      for (let i = 0; i < 18; i++) {
        const a = i * 2.399, r = 30 + b.winAge * (60 + i % 5 * 12);
        const x = b.x + Math.cos(a) * r, y = b.y + Math.sin(a) * r - b.winAge * 50;
        c.save(); c.globalAlpha = clamp(1 - b.winAge / 3, 0, 1); c.translate(x, y); c.rotate(t * 2 + i);
        poly(c, [[0, -8], [3, -3], [9, 0], [3, 3], [0, 8], [-3, 3], [-9, 0], [-3, -3]], ['#fff1a0', '#72e6c1', '#ffbc7e'][i % 3]); c.restore();
      }
    }
    c.restore();
  }
  return { create, step, draw };
})();
