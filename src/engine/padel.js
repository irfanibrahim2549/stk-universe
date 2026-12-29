// Behind-the-Player 3D-Perspective Padel Tennis Engine (Virtua Tennis / Mario Tennis POV!)

const POINTS_LABEL = ['0', '15', '30', '40'];

export class PadelEngine {
  constructor(sound, onFinish) {
    this.sound = sound;
    this.onFinish = onFinish;
    this.active = false;
    this.keys = new Set();
    this.time = 0;
    this.shake = 0;
    this.bannerText = '';
    this.bannerTimer = 0;
    this.result = null; // 'win' | 'lose'
    this.rally = 0;
    this.servePause = 0;
    this.opponentName = 'Rafi — Coach Padel STK';
    this.reward = 25000;

    this.p1Points = 0;
    this.aiPoints = 0;

    // Court logical coordinates:
    // x: -1.0 (left glass wall) .. +1.0 (right glass wall)
    // y:  0.0 (near back glass wall) .. 1.0 (net = 0.5, far back glass wall = 1.0)
    // z:  height above court floor
    this.p1 = null;
    this.ai = null;
    this.ball = null;
    this.particles = [];
  }

  start(mode = 'rafi') {
    this.active = true;
    this.time = 0;
    this.shake = 0;
    this.result = null;
    this.rally = 0;
    this.p1Points = 0;
    this.aiPoints = 0;
    this.particles = [];
    this.keys.clear();

    const isPro = mode === 'vina';
    this.opponentName = isPro ? 'Vina — Juara Padel SBY' : 'Rafi — Coach Padel STK';
    this.reward = isPro ? 35000 : 25000;

    this.p1 = {
      x: 0.0,
      y: 0.14,
      swingTimer: 0,
      swingType: 'hit', // hit | lob | smash
      swingSide: 1,
    };

    this.ai = {
      x: 0.0,
      y: 0.86,
      speed: isPro ? 1.15 : 0.78,
      swingTimer: 0,
      swingSide: 1,
      errorChance: isPro ? 0.08 : 0.22,
    };

    this.resetPoint('player', 'SERVE! [J / Spasi] Pukul');
    if (this.sound) this.sound.playKentongan();
  }

  resetPoint(server = 'player', msg = '') {
    this.rally = 0;
    this.servePause = 0.55;
    this.p1.x = 0.0;
    this.p1.y = 0.14;
    this.ai.x = 0.0;
    this.ai.y = 0.86;

    this.ball = {
      x: server === 'player' ? this.p1.x : this.ai.x,
      y: server === 'player' ? 0.22 : 0.78,
      z: 0.32,
      vx: 0,
      vy: 0,
      vz: 0,
      inPlay: false,
      lastHitter: server,
      bouncesOnSide: 0,
      sideOfBounce: server === 'player' ? 'player' : 'ai',
      serving: server,
      trail: [],
    };

    if (msg) {
      this.bannerText = msg;
      this.bannerTimer = 1.6;
    }
  }

  setVirtualInput(action, pressed) {
    if (!this.active) return;
    if (pressed) {
      this.keys.add(action);
      if (action === 'hit' || action === 'lob' || action === 'smash') {
        this.attemptPlayerHit(action);
      }
    } else {
      this.keys.delete(action);
    }
  }

  handleKeyDown(e) {
    if (!this.active) return;
    const k = e.key.toLowerCase();
    if (['a', 'd', 'w', 's', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'j', 'k', 'l', 'z', 'x', 'c', ' '].includes(k)) {
      e.preventDefault();
    }
    if (k === 'a' || k === 'arrowleft') this.keys.add('left');
    if (k === 'd' || k === 'arrowright') this.keys.add('right');
    if (k === 'w' || k === 'arrowup') this.keys.add('up');
    if (k === 's' || k === 'arrowdown') this.keys.add('down');
    if (k === 'j' || k === 'z' || k === ' ') this.attemptPlayerHit('hit');
    if (k === 'k' || k === 'x') this.attemptPlayerHit('lob');
    if (k === 'l' || k === 'c') this.attemptPlayerHit('smash');
  }

  handleKeyUp(e) {
    if (!this.active) return;
    const k = e.key.toLowerCase();
    if (k === 'a' || k === 'arrowleft') this.keys.delete('left');
    if (k === 'd' || k === 'arrowright') this.keys.delete('right');
    if (k === 'w' || k === 'arrowup') this.keys.delete('up');
    if (k === 's' || k === 'arrowdown') this.keys.delete('down');
  }

  attemptPlayerHit(type = 'hit') {
    if (this.result || !this.ball) return;
    this.p1.swingTimer = 0.28;
    this.p1.swingType = type;

    const aimDir = (this.keys.has('right') ? 1 : 0) - (this.keys.has('left') ? 1 : 0);
    this.p1.swingSide = aimDir !== 0 ? aimDir : this.ball.x >= this.p1.x ? 1 : -1;

    // Player serve!
    if (!this.ball.inPlay && this.ball.serving === 'player') {
      this.ball.inPlay = true;
      this.ball.lastHitter = 'player';
      this.ball.bouncesOnSide = 0;
      this.ball.x = this.p1.x;
      this.ball.y = this.p1.y + 0.05;
      this.ball.z = 0.28;
      this.ball.vx = aimDir * 0.45 + (Math.random() - 0.5) * 0.18;
      this.ball.vy = type === 'smash' ? 0.96 : 0.82;
      this.ball.vz = type === 'lob' ? 0.88 : 0.56;
      this.rally += 1;
      if (this.sound) this.sound.playChessClick();
      this.spawnHitBurst(this.ball.x, this.ball.y, this.ball.z, '#facc15', 8);
      return;
    }

    // Return rally ball if within generous, fun hitting window!
    if (!this.ball.inPlay || this.ball.lastHitter === 'player') return;
    const dx = Math.abs(this.ball.x - this.p1.x);
    const dy = Math.abs(this.ball.y - this.p1.y);
    if (dx < 0.36 && dy < 0.24 && this.ball.z < 0.68) {
      this.ball.lastHitter = 'player';
      this.ball.bouncesOnSide = 0;
      this.rally += 1;

      const targetX = aimDir !== 0 ? aimDir * 0.7 + (Math.random() - 0.5) * 0.14 : -this.ai.x * 0.55 + (Math.random() - 0.5) * 0.4;
      if (type === 'smash') {
        this.ball.vx = (targetX - this.ball.x) * 1.4;
        this.ball.vy = 1.08;
        this.ball.vz = 0.34;
        this.shake = 10;
        this.bannerText = 'SMASH PADEL!!';
        this.bannerTimer = 0.7;
        if (this.sound) this.sound.playComplete();
        this.spawnHitBurst(this.ball.x, this.ball.y, this.ball.z, '#38bdf8', 14);
      } else if (type === 'lob') {
        this.ball.vx = (targetX - this.ball.x) * 0.75;
        this.ball.vy = 0.66;
        this.ball.vz = 1.02;
        this.bannerText = 'LOB!';
        this.bannerTimer = 0.55;
        if (this.sound) this.sound.playClick();
        this.spawnHitBurst(this.ball.x, this.ball.y, this.ball.z, '#fde047', 7);
      } else {
        this.ball.vx = (targetX - this.ball.x) * 1.0;
        this.ball.vy = 0.84;
        this.ball.vz = 0.62;
        this.shake = 4;
        if (this.sound) this.sound.playKentongan();
        this.spawnHitBurst(this.ball.x, this.ball.y, this.ball.z, '#facc15', 8);
      }
    }
  }

  spawnHitBurst(x, y, z, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      this.particles.push({
        x, y, z,
        vx: Math.cos(ang) * (0.25 + Math.random() * 0.35),
        vy: (Math.random() - 0.5) * 0.12,
        vz: Math.sin(ang) * (0.25 + Math.random() * 0.35),
        color,
        life: 0.35 + Math.random() * 0.15,
        maxLife: 0.5,
      });
    }
  }

  awardPoint(winner, reason = '') {
    if (this.result) return;
    if (winner === 'player') {
      this.p1Points += 1;
      this.bannerText = reason || 'POIN UNTUK KAMU! 🎾';
      if (this.sound) this.sound.playCoin();
    } else {
      this.aiPoints += 1;
      this.bannerText = reason || `POIN ${this.opponentName.split(' ')[0].toUpperCase()}!`;
      if (this.sound) this.sound.playClick();
    }
    this.bannerTimer = 1.4;

    if (this.p1Points >= 4) {
      this.result = 'win';
      this.bannerText = 'GAME! KAMU MENANG! 🏆';
      this.bannerTimer = 99;
      if (this.sound) this.sound.playComplete();
      if (this.onFinish) this.onFinish('win', this.opponentName, this.reward);
      return;
    }
    if (this.aiPoints >= 4) {
      this.result = 'lose';
      this.bannerText = 'GAME! COBA LAGI!';
      this.bannerTimer = 99;
      if (this.onFinish) this.onFinish('lose', this.opponentName, 0);
      return;
    }

    this.resetPoint(winner, this.bannerText);
  }

  getScoreLabel(pts) {
    return POINTS_LABEL[Math.min(pts, 3)] || '40';
  }

  update(dt) {
    if (!this.active) return;
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    if (this.p1.swingTimer > 0) this.p1.swingTimer -= dt;
    if (this.ai.swingTimer > 0) this.ai.swingTimer -= dt;

    // Player movement on near court
    if (!this.result) {
      const mx = (this.keys.has('right') ? 1 : 0) - (this.keys.has('left') ? 1 : 0);
      const my = (this.keys.has('up') ? 1 : 0) - (this.keys.has('down') ? 1 : 0);
      this.p1.x = Math.max(-0.88, Math.min(0.88, this.p1.x + mx * 1.45 * dt));
      this.p1.y = Math.max(0.06, Math.min(0.42, this.p1.y + my * 0.72 * dt));
    }

    // Serve pause & AI auto-serve
    if (!this.ball.inPlay) {
      if (this.ball.serving === 'player') {
        this.ball.x = this.p1.x;
        this.ball.y = this.p1.y + 0.06;
        this.ball.z = 0.28 + Math.sin(this.time * 6) * 0.04;
      } else {
        this.servePause -= dt;
        if (this.servePause <= 0 && !this.result) {
          this.ball.inPlay = true;
          this.ball.lastHitter = 'ai';
          this.ball.bouncesOnSide = 0;
          this.ball.sideOfBounce = 'ai';
          this.ball.vx = (Math.random() - 0.5) * 0.6;
          this.ball.vy = -0.8;
          this.ball.vz = 0.52;
          if (this.sound) this.sound.playChessClick();
        }
      }
      this.updateParticles(dt);
      return;
    }

    // Ball motion & snappy arcade gravity
    const b = this.ball;
    b.trail.push({ x: b.x, y: b.y, z: b.z });
    if (b.trail.length > 9) b.trail.shift();

    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.vz -= 2.45 * dt;
    b.z += b.vz * dt;

    // === PADEL GLASS SIDE WALL BOUNCES! ===
    if (b.x < -0.96) {
      b.x = -0.96;
      b.vx = Math.abs(b.vx) * 0.88;
      if (this.sound) this.sound.playClick();
      this.spawnHitBurst(b.x, b.y, b.z, '#bae6fd', 5);
    } else if (b.x > 0.96) {
      b.x = 0.96;
      b.vx = -Math.abs(b.vx) * 0.88;
      if (this.sound) this.sound.playClick();
      this.spawnHitBurst(b.x, b.y, b.z, '#bae6fd', 5);
    }

    // === PADEL GLASS BACK WALL SCORING (Real Padel/Tennis Rules!) ===
    if (b.y > 0.98) {
      if (b.lastHitter === 'player') {
        if (b.bouncesOnSide >= 1) {
          this.awardPoint('player', 'WINNER! POIN UNTUK KAMU');
        } else {
          this.awardPoint('ai', 'OUT! BOLA LEWAT BELAKANG');
        }
        return;
      }
      b.y = 0.98;
      b.vy = -Math.abs(b.vy) * 0.7;
      if (this.sound) this.sound.playClick();
      this.spawnHitBurst(b.x, b.y, b.z, '#bae6fd', 6);
    } else if (b.y < 0.02) {
      if (b.lastHitter === 'ai') {
        if (b.bouncesOnSide >= 1) {
          this.awardPoint('ai', 'POIN LAWAN! BOLA TAK TERKEJAR');
        } else {
          this.awardPoint('player', 'OUT! BOLA LAWAN LEBAR');
        }
        return;
      }
      this.awardPoint('ai', 'FAULT! POIN LAWAN');
      return;
    }

    // Floor bounce
    if (b.z <= 0) {
      b.z = 0;
      b.vz = Math.abs(b.vz) * 0.68;
      if (this.sound) this.sound.playFootstep('paving');
      const currentSide = b.y < 0.5 ? 'player' : 'ai';

      if (b.lastHitter === 'player' && currentSide === 'player') {
        this.awardPoint('ai', 'OUT / JATUH SENDIRI!');
        return;
      }
      if (b.lastHitter === 'ai' && currentSide === 'ai') {
        this.awardPoint('player', 'POINT! LAWAN GAGAL');
        return;
      }

      if (b.lastHitter === 'ai' && currentSide === 'player') {
        // Track valid bounce in player's court so back-wall miss cleanly awards point to AI!
        if (b.sideOfBounce === 'player') {
          b.bouncesOnSide += 1;
        } else {
          b.sideOfBounce = 'player';
          b.bouncesOnSide = 1;
        }
        if (b.bouncesOnSide >= 2) {
          this.awardPoint('ai', 'POIN LAWAN! 2x PANTUL');
          return;
        }
      } else if (b.lastHitter === 'player' && currentSide === 'ai') {
        if (b.sideOfBounce === 'ai') {
          b.bouncesOnSide += 1;
        } else {
          b.sideOfBounce = 'ai';
          b.bouncesOnSide = 1;
        }
        if (b.bouncesOnSide >= 2) {
          this.awardPoint('player', 'POIN KAMU! 2x PANTUL');
          return;
        }
      } else {
        if (b.sideOfBounce === currentSide) {
          b.bouncesOnSide += 1;
        } else {
          b.sideOfBounce = currentSide;
          b.bouncesOnSide = 1;
        }
        if (b.bouncesOnSide >= 2) {
          this.awardPoint(currentSide === 'ai' ? 'player' : 'ai');
          return;
        }
      }
    }

    // AI tracking & return!
    const targetAiX = b.lastHitter === 'player' ? b.x : 0.0;
    const dxAi = targetAiX - this.ai.x;
    this.ai.x += Math.sign(dxAi) * Math.min(Math.abs(dxAi), this.ai.speed * dt);
    this.ai.x = Math.max(-0.85, Math.min(0.85, this.ai.x));

    if (b.lastHitter === 'player' && b.y > 0.72 && Math.abs(b.x - this.ai.x) < 0.25 && b.z < 0.62) {
      // Chance for AI to miss slightly on fast smashes!
      if (Math.random() < this.ai.errorChance * (b.vy > 1.05 ? 1.8 : 0.6)) {
        this.awardPoint('player', 'WINNER!! POIN UNTUK KAMU!');
        return;
      }
      this.ai.swingTimer = 0.28;
      this.ai.swingSide = b.x >= this.ai.x ? 1 : -1;
      b.lastHitter = 'ai';
      b.bouncesOnSide = 0;
      b.sideOfBounce = 'ai';
      const aimX = (Math.random() - 0.5) * 1.3;
      b.vx = (aimX - b.x) * 0.85;
      b.vy = -(0.72 + Math.random() * 0.16);
      b.vz = 0.58 + Math.random() * 0.12;
      this.rally += 1;
      if (this.sound) this.sound.playKentongan();
      this.spawnHitBurst(b.x, b.y, b.z, '#f87171', 7);
    }

    this.updateParticles(dt);
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.z += pt.vz * dt;
    }
  }

  // Project logical court (x in -1..1, y in 0..1, z >= 0) to 2D perspective screen coords
  project(x, y, z = 0) {
    // Perspective depth factor: near (y=0) is wide, far (y=1) narrows sharply!
    const t = Math.max(0, Math.min(1.05, y));
    const scale = 1.0 - t * 0.52;
    const screenY = 505 - t * 310 - z * 240 * scale;
    const screenX = 500 + x * 410 * scale;
    return { x: screenX, y: screenY, scale };
  }

  render(ctx, width, height) {
    if (!this.active) return;

    const fit = Math.min(width / 1000, height / 580);
    const ox = (width - 1000 * fit) * 0.5;
    const oy = (height - 580 * fit) * 0.5;
    const sx = (Math.random() - 0.5) * this.shake;
    const sy = (Math.random() - 0.5) * this.shake;

    ctx.save();
    // Ambient sky backdrop filling viewport
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#0c192c');
    sky.addColorStop(0.45, '#1e3a5f');
    sky.addColorStop(1, '#0f172a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    ctx.translate(ox + sx, oy + sy);
    ctx.scale(fit, fit);

    // 1. Stadium floodlights glow at top
    for (const lx of [160, 500, 840]) {
      const g = ctx.createRadialGradient(lx, 75, 4, lx, 75, 130);
      g.addColorStop(0, 'rgba(254, 249, 195, 0.5)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx, 75, 130, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Blue Synthetic Padel Court Floor (perspective trapezoid!)
    const cBL = this.project(-1, 0, 0);
    const cBR = this.project(1, 0, 0);
    const cFR = this.project(1, 1, 0);
    const cFL = this.project(-1, 1, 0);

    ctx.beginPath();
    ctx.moveTo(cBL.x, cBL.y);
    ctx.lineTo(cBR.x, cBR.y);
    ctx.lineTo(cFR.x, cFR.y);
    ctx.lineTo(cFL.x, cFL.y);
    ctx.closePath();
    ctx.fillStyle = '#0284c7';
    ctx.fill();

    // Inner darker playing tone for visual depth
    const iFL = this.project(-0.96, 0.96, 0);
    const iFR = this.project(0.96, 0.96, 0);
    const iBR = this.project(0.96, 0.04, 0);
    const iBL = this.project(-0.96, 0.04, 0);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(iBL.x, iBL.y);
    ctx.lineTo(iBR.x, iBR.y);
    ctx.lineTo(iFR.x, iFR.y);
    ctx.lineTo(iFL.x, iFL.y);
    ctx.closePath();
    ctx.stroke();

    // Center & service lines
    const midN = this.project(0, 0.2, 0);
    const midF = this.project(0, 0.8, 0);
    const sNL = this.project(-0.96, 0.2, 0);
    const sNR = this.project(0.96, 0.2, 0);
    const sFL = this.project(-0.96, 0.8, 0);
    const sFR = this.project(0.96, 0.8, 0);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(midN.x, midN.y); ctx.lineTo(midF.x, midF.y);
    ctx.moveTo(sNL.x, sNL.y); ctx.lineTo(sNR.x, sNR.y);
    ctx.moveTo(sFL.x, sFL.y); ctx.lineTo(sFR.x, sFR.y);
    ctx.stroke();

    // 3. Iconic Transparent Glass Padel Walls (Far & Side!)
    const wtFL = this.project(-1, 1, 0.72);
    const wtFR = this.project(1, 1, 0.72);
    const wtBL = this.project(-1, 0, 0.55);
    const wtBR = this.project(1, 0, 0.55);

    ctx.fillStyle = 'rgba(186, 230, 253, 0.16)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = 2.5;
    // Far back glass wall
    ctx.beginPath();
    ctx.moveTo(cFL.x, cFL.y); ctx.lineTo(cFR.x, cFR.y);
    ctx.lineTo(wtFR.x, wtFR.y); ctx.lineTo(wtFL.x, wtFL.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Left glass wall
    ctx.beginPath();
    ctx.moveTo(cBL.x, cBL.y); ctx.lineTo(cFL.x, cFL.y);
    ctx.lineTo(wtFL.x, wtFL.y); ctx.lineTo(wtBL.x, wtBL.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Right glass wall
    ctx.beginPath();
    ctx.moveTo(cBR.x, cBR.y); ctx.lineTo(cFR.x, cFR.y);
    ctx.lineTo(wtFR.x, wtFR.y); ctx.lineTo(wtBR.x, wtBR.y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Draw Opponent (Far Court — facing player!)
    this.drawPadelPlayer(ctx, this.ai, false);

    // 5. Draw Center Stretched Padel Net (y = 0.5)
    const netL0 = this.project(-1.02, 0.5, 0);
    const netR0 = this.project(1.02, 0.5, 0);
    const netL1 = this.project(-1.02, 0.5, 0.24);
    const netR1 = this.project(1.02, 0.5, 0.24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.beginPath();
    ctx.moveTo(netL0.x, netL0.y); ctx.lineTo(netR0.x, netR0.y);
    ctx.lineTo(netR1.x, netR1.y); ctx.lineTo(netL1.x, netL1.y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(netL1.x, netL1.y);
    ctx.lineTo(netR1.x, netR1.y);
    ctx.stroke();

    // 6. Draw Ball Trail, Shadow & Neon Yellow Padel Ball
    const b = this.ball;
    if (b) {
      b.trail.forEach((tr, idx) => {
        const tp = this.project(tr.x, tr.y, tr.z);
        ctx.fillStyle = `rgba(217, 249, 157, ${(idx / b.trail.length) * 0.45})`;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, Math.max(2, 9 * tp.scale * (idx / b.trail.length)), 0, Math.PI * 2);
        ctx.fill();
      });

      const sh = this.project(b.x, b.y, 0);
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(sh.x, sh.y, 9 * sh.scale, 4 * sh.scale, 0, 0, Math.PI * 2);
      ctx.fill();

      const bp = this.project(b.x, b.y, b.z);
      const r = Math.max(5, 11 * bp.scale);
      ctx.fillStyle = '#bef264';
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // 7. Draw Player (Near Court — iconic behind-the-player POV holding Padel racket!)
    this.drawPadelPlayer(ctx, this.p1, true);

    // 8. Hit Sparks / Glass Bounce Particles
    for (const pt of this.particles) {
      const pp = this.project(pt.x, pt.y, pt.z);
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pp.x, pp.y, 5 * pp.scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 9. Rally badge
    if (this.rally >= 2) {
      ctx.fillStyle = '#fde047';
      ctx.font = '800 20px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`RALLY ${this.rally}x`, 48, 128);
    }

    // 10. Action Banner
    if (this.bannerTimer > 0 && this.bannerText) {
      ctx.font = '900 34px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.fillText(this.bannerText, 503, 185);
      ctx.fillStyle = '#facc15';
      ctx.fillText(this.bannerText, 500, 182);
    }

    ctx.restore();
  }

  drawPadelPlayer(ctx, p, isNearPlayer) {
    const pos = this.project(p.x, p.y, 0);
    const sc = isNearPlayer ? pos.scale * 1.15 : pos.scale * 1.05;

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.scale(sc, sc);

    // Contact shadow
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-13, -38, 10, 38);
    ctx.fillRect(3, -38, 10, 38);

    // Athletic jersey torso
    ctx.fillStyle = isNearPlayer ? '#f97316' : '#dc2626';
    ctx.fillRect(-18, -76, 36, 40);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-18, -50, 36, 5);

    // Head (rear view for player, front view for opponent)
    ctx.fillStyle = '#e0b08a';
    ctx.beginPath();
    ctx.arc(0, -90, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#18181b';
    if (isNearPlayer) {
      ctx.beginPath();
      ctx.arc(0, -92, 14.5, 0, Math.PI * 2);
      ctx.fill();
      // White sweatband!
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-14, -95, 28, 4.5);
    } else {
      ctx.beginPath();
      ctx.arc(0, -94, 14.2, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-5, -90, 3, 3);
      ctx.fillRect(2, -90, 3, 3);
    }

    // Swinging Padel Racket!
    const swingAng = p.swingTimer > 0 ? Math.sin(p.swingTimer * 18) * 1.15 : 0;
    ctx.save();
    ctx.translate(p.swingSide * 18, -62);
    ctx.rotate(p.swingSide * (0.35 + swingAng));
    // Arm + handle
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-3, -24, 6, 26);
    // Solid perforated Padel racket head (different from stringed tennis racket!)
    ctx.fillStyle = isNearPlayer ? '#facc15' : '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(0, -34, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }
}
