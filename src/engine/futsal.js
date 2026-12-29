// Real-Time 5v5 Arcade Futsal Engine — Arena Futsal STK

const PITCH_W = 1000;
const PITCH_H = 580;
const FIELD_L = 80;
const FIELD_R = 920;
const FIELD_T = 72;
const FIELD_B = 508;
const GOAL_T = 228;
const GOAL_B = 352;
const MID_X = (FIELD_L + FIELD_R) * 0.5;
const MID_Y = (FIELD_T + FIELD_B) * 0.5;

export class FutsalEngine {
  constructor(sound, onFinish) {
    this.sound = sound;
    this.onFinish = onFinish;
    this.active = false;
    this.keys = new Set();
    this.time = 0;
    this.matchClock = 60;
    this.scoreA = 0; // Tim STK (Kamu)
    this.scoreB = 0; // Tim Lawan
    this.goalPause = 0;
    this.bannerText = '';
    this.bannerTimer = 0;
    this.shake = 0;
    this.result = null; // 'win' | 'draw' | 'lose'
    this.players = [];
    this.ball = null;
    this.particles = [];
    this.controlled = null;
  }

  start() {
    this.active = true;
    this.time = 0;
    this.matchClock = 60;
    this.scoreA = 0;
    this.scoreB = 0;
    this.goalPause = 0;
    this.result = null;
    this.shake = 0;
    this.particles = [];
    this.keys.clear();

    this.setupFormation();
    this.bannerText = 'KICK-OFF! 5 vs 5';
    this.bannerTimer = 1.6;
    if (this.sound) this.sound.playKentongan();
  }

  setupFormation() {
    // 5v5 Formation: 1 GK + 1 DEF + 2 WING + 1 FWD per team
    this.players = [
      // === TIM STK (Team A — attacks RIGHT ->) ===
      this.makePlayer('a_gk', 'A', 'gk', 115, MID_Y, '#facc15', '#18181b', 'GK'),
      this.makePlayer('a_def', 'A', 'def', 235, MID_Y, '#f97316', '#facc15', 'STK'),
      this.makePlayer('a_top', 'A', 'wing', 350, 175, '#f97316', '#facc15', 'STK'),
      this.makePlayer('a_bot', 'A', 'wing', 350, 405, '#f97316', '#facc15', 'STK'),
      this.makePlayer('a_fwd', 'A', 'fwd', 442, MID_Y, '#f97316', '#facc15', 'KAMU', true),

      // === TIM LAWAN (Team B — attacks LEFT <-) ===
      this.makePlayer('b_gk', 'B', 'gk', 885, MID_Y, '#22c55e', '#0f172a', 'GK'),
      this.makePlayer('b_def', 'B', 'def', 765, MID_Y, '#2563eb', '#f8fafc', 'OPP'),
      this.makePlayer('b_top', 'B', 'wing', 650, 175, '#2563eb', '#f8fafc', 'OPP'),
      this.makePlayer('b_bot', 'B', 'wing', 650, 405, '#2563eb', '#f8fafc', 'OPP'),
      this.makePlayer('b_fwd', 'B', 'fwd', 558, MID_Y, '#2563eb', '#f8fafc', 'OPP'),
    ];

    this.controlled = this.players[4];
    this.ball = {
      x: MID_X,
      y: MID_Y,
      vx: 0,
      vy: 0,
      owner: null,
      kickCooldown: 0,
      trail: [],
    };
  }

  makePlayer(id, team, role, x, y, shirt, trim, label, isHuman = false) {
    return {
      id, team, role, x, y,
      homeX: x, homeY: y,
      vx: 0, vy: 0,
      fx: team === 'A' ? 1 : -1,
      fy: 0,
      shirt, trim, label,
      isHuman,
      kickTimer: 0,
      thinkTimer: Math.random() * 0.3,
    };
  }

  setVirtualInput(action, pressed) {
    if (!this.active) return;
    if (pressed) {
      this.keys.add(action);
      if (action === 'shoot') this.playerShoot();
      if (action === 'pass') this.playerPass();
    } else {
      this.keys.delete(action);
    }
  }

  handleKeyDown(e) {
    if (!this.active) return;
    const k = e.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'j', 'k', 'l', 'z', 'x', 'c', ' '].includes(k)) {
      e.preventDefault();
    }
    if (k === 'w' || k === 'arrowup') this.keys.add('up');
    if (k === 's' || k === 'arrowdown') this.keys.add('down');
    if (k === 'a' || k === 'arrowleft') this.keys.add('left');
    if (k === 'd' || k === 'arrowright') this.keys.add('right');
    if (k === 'l' || k === 'c') this.keys.add('sprint');
    if (k === 'j' || k === 'z' || k === ' ') this.playerShoot();
    if (k === 'k' || k === 'x') this.playerPass();
  }

  handleKeyUp(e) {
    if (!this.active) return;
    const k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') this.keys.delete('up');
    if (k === 's' || k === 'arrowdown') this.keys.delete('down');
    if (k === 'a' || k === 'arrowleft') this.keys.delete('left');
    if (k === 'd' || k === 'arrowright') this.keys.delete('right');
    if (k === 'l' || k === 'c') this.keys.delete('sprint');
  }

  playerShoot() {
    if (this.result || this.goalPause > 0) return;
    const p = this.controlled;
    if (!p) return;
    const d = Math.hypot(this.ball.x - p.x, this.ball.y - p.y);
    if (this.ball.owner === p || d < 36) {
      this.kickBall(p, p.fx, p.fy, 640);
      this.shake = 5;
      if (this.sound) this.sound.playKentongan();
      this.spawnBurst(this.ball.x, this.ball.y, '#facc15', 8);
    } else {
      // Quick tackle lunge!
      p.x += p.fx * 18;
      p.y += p.fy * 18;
      this.trySteal(p);
    }
  }

  playerPass() {
    if (this.result || this.goalPause > 0) return;
    const p = this.controlled;
    if (!p) return;
    const d = Math.hypot(this.ball.x - p.x, this.ball.y - p.y);
    if (this.ball.owner === p || d < 38) {
      // Find best teammate in Team A
      const mates = this.players.filter((m) => m.team === 'A' && m !== p);
      let best = mates[0];
      let bestScore = -9999;
      for (const m of mates) {
        const dx = m.x - p.x;
        const dy = m.y - p.y;
        const dist = Math.hypot(dx, dy) || 1;
        const dot = (dx / dist) * p.fx + (dy / dist) * p.fy;
        const sc = dot * 200 - dist * 0.25 + (m.role !== 'gk' ? 60 : -120);
        if (sc > bestScore) {
          bestScore = sc;
          best = m;
        }
      }
      if (best) {
        const dx = best.x - this.ball.x;
        const dy = best.y - this.ball.y;
        const len = Math.hypot(dx, dy) || 1;
        this.kickBall(p, dx / len, dy / len, 460);
        if (this.sound) this.sound.playChessClick();
      }
    }
  }

  kickBall(player, dx, dy, speed) {
    const len = Math.hypot(dx, dy) || 1;
    this.ball.owner = null;
    this.ball.kickCooldown = 0.22;
    this.ball.vx = (dx / len) * speed;
    this.ball.vy = (dy / len) * speed;
    player.kickTimer = 0.22;
  }

  trySteal(player) {
    const d = Math.hypot(this.ball.x - player.x, this.ball.y - player.y);
    if (d < 34 && this.ball.kickCooldown <= 0) {
      this.ball.owner = player;
      this.ball.kickCooldown = 0.25;
      if (this.sound) this.sound.playClick();
    }
  }

  spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 140;
      this.particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 3,
        color,
        life: 0.4,
        maxLife: 0.4,
      });
    }
  }

  scoreGoal(scoringTeam) {
    if (scoringTeam === 'A') {
      this.scoreA += 1;
      this.bannerText = 'GOOOOL!! TIM STK! ⚽';
    } else {
      this.scoreB += 1;
      this.bannerText = 'GOL! TIM LAWAN!';
    }
    this.bannerTimer = 1.6;
    this.goalPause = 1.5;
    this.shake = 14;
    if (this.sound) this.sound.playComplete();
    this.spawnBurst(this.ball.x, this.ball.y, scoringTeam === 'A' ? '#facc15' : '#60a5fa', 22);
  }

  update(dt) {
    if (!this.active) return;
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 32);
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    if (this.ball.kickCooldown > 0) this.ball.kickCooldown -= dt;

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }

    if (this.result) return;

    if (this.goalPause > 0) {
      this.goalPause -= dt;
      if (this.goalPause <= 0) {
        this.setupFormation();
      }
      return;
    }

    // Match clock
    this.matchClock = Math.max(0, this.matchClock - dt);
    if (this.matchClock <= 0) {
      if (this.scoreA > this.scoreB) {
        this.result = 'win';
        this.bannerText = `FULL TIME! STK MENANG ${this.scoreA}–${this.scoreB}! 🏆`;
      } else if (this.scoreA === this.scoreB) {
        this.result = 'draw';
        this.bannerText = `FULL TIME! SERI ${this.scoreA}–${this.scoreB}!`;
      } else {
        this.result = 'lose';
        this.bannerText = `FULL TIME! ${this.scoreA}–${this.scoreB}`;
      }
      this.bannerTimer = 99;
      if (this.sound) this.sound.playComplete();
      if (this.onFinish) this.onFinish(this.result, this.scoreA, this.scoreB);
      return;
    }

    // Human player movement
    const hu = this.controlled;
    let mx = (this.keys.has('right') ? 1 : 0) - (this.keys.has('left') ? 1 : 0);
    let my = (this.keys.has('down') ? 1 : 0) - (this.keys.has('up') ? 1 : 0);
    const mag = Math.hypot(mx, my);
    if (mag > 0) {
      const spd = this.keys.has('sprint') ? 275 : 215;
      hu.fx = mx / mag;
      hu.fy = my / mag;
      hu.x += hu.fx * spd * dt;
      hu.y += hu.fy * spd * dt;
    }
    hu.x = Math.max(FIELD_L + 14, Math.min(FIELD_R - 14, hu.x));
    hu.y = Math.max(FIELD_T + 14, Math.min(FIELD_B - 14, hu.y));
    if (hu.kickTimer > 0) hu.kickTimer -= dt;

    // AI teammates & opponents
    for (const p of this.players) {
      if (p.isHuman) continue;
      if (p.kickTimer > 0) p.kickTimer -= dt;
      this.stepAI(p, dt);
      p.x = Math.max(FIELD_L + 14, Math.min(FIELD_R - 14, p.x));
      p.y = Math.max(FIELD_T + 14, Math.min(FIELD_B - 14, p.y));
    }

    // Ball ownership & dribbling
    const b = this.ball;
    if (b.owner) {
      b.x = b.owner.x + b.owner.fx * 18;
      b.y = b.owner.y + b.owner.fy * 18;
      b.vx = 0;
      b.vy = 0;
    } else {
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 8) b.trail.shift();

      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= Math.pow(0.24, dt);
      b.vy *= Math.pow(0.24, dt);

      // Top/Bottom sideline wall bounces
      if (b.y < FIELD_T + 8) { b.y = FIELD_T + 8; b.vy = Math.abs(b.vy) * 0.78; }
      if (b.y > FIELD_B - 8) { b.y = FIELD_B - 8; b.vy = -Math.abs(b.vy) * 0.78; }

      // Goals check!
      const inGoalMouth = b.y > GOAL_T && b.y < GOAL_B;
      if (b.x < FIELD_L + 8) {
        if (inGoalMouth) {
          this.scoreGoal('B');
          return;
        }
        b.x = FIELD_L + 8;
        b.vx = Math.abs(b.vx) * 0.78;
      } else if (b.x > FIELD_R - 8) {
        if (inGoalMouth) {
          this.scoreGoal('A');
          return;
        }
        b.x = FIELD_R - 8;
        b.vx = -Math.abs(b.vx) * 0.78;
      }
    }

    // Ball pickup & stealing
    if (b.kickCooldown <= 0) {
      for (const p of this.players) {
        const d = Math.hypot(b.x - p.x, b.y - p.y);
        if (d < 22) {
          if (b.owner && b.owner.team === p.team) continue;
          b.owner = p;
          b.kickCooldown = 0.22;
          break;
        }
      }
    }
  }

  stepAI(p, dt) {
    const b = this.ball;
    const attackDir = p.team === 'A' ? 1 : -1;
    const oppGoalX = p.team === 'A' ? FIELD_R : FIELD_L;

    // Goalkeeper guards goal mouth!
    if (p.role === 'gk') {
      const targetX = p.team === 'A' ? FIELD_L + 28 : FIELD_R - 28;
      const targetY = Math.max(GOAL_T + 14, Math.min(GOAL_B - 14, b.y));
      this.moveToward(p, targetX, targetY, 155, dt);
      if (b.owner === p) {
        // Clear/pass forward to teammate or downfield
        this.kickBall(p, attackDir, (Math.random() - 0.5) * 0.6, 480);
      }
      return;
    }

    // AI HAS the ball!
    if (b.owner === p) {
      const distToGoal = Math.abs(oppGoalX - p.x);
      p.thinkTimer -= dt;
      if (distToGoal < 230) {
        // Shoot at opponent goal!
        const dy = MID_Y + (Math.random() - 0.5) * 70 - p.y;
        this.kickBall(p, oppGoalX - p.x, dy, 540);
        if (this.sound) this.sound.playKentongan();
        return;
      }
      // Teammates occasionally pass to the human player if open!
      if (p.team === 'A' && p.thinkTimer <= 0) {
        p.thinkTimer = 1.0 + Math.random() * 1.2;
        if (Math.random() < 0.45 && this.controlled.x > p.x - 40) {
          this.kickBall(p, this.controlled.x - p.x, this.controlled.y - p.y, 420);
          return;
        }
      }
      this.moveToward(p, oppGoalX, MID_Y, 165, dt);
      return;
    }

    // AI does NOT have the ball: closest non-GK teammate chases ball, others hold tactical shape
    const teamField = this.players.filter((m) => m.team === p.team && m.role !== 'gk' && !m.isHuman);
    const closest = teamField.reduce((best, cur) => {
      const db = Math.hypot(b.x - best.x, b.y - best.y);
      const dc = Math.hypot(b.x - cur.x, b.y - cur.y);
      return dc < db ? cur : best;
    }, teamField[0]);

    if (p === closest) {
      this.moveToward(p, b.x, b.y, p.team === 'B' ? 158 : 170, dt);
    } else {
      // Tactical spacing relative to ball x
      const shift = (b.x - MID_X) * 0.35;
      this.moveToward(p, p.homeX + shift, p.homeY + (b.y - MID_Y) * 0.25, 138, dt);
    }
  }

  moveToward(p, tx, ty, speed, dt) {
    const dx = tx - p.x;
    const dy = ty - p.y;
    const d = Math.hypot(dx, dy);
    if (d > 4) {
      p.fx = dx / d;
      p.fy = dy / d;
      p.x += p.fx * speed * dt;
      p.y += p.fy * speed * dt;
    }
  }

  render(ctx, width, height) {
    if (!this.active) return;
    const fit = Math.min(width / PITCH_W, height / PITCH_H);
    const ox = (width - PITCH_W * fit) * 0.5;
    const oy = (height - PITCH_H * fit) * 0.5;
    const sx = (Math.random() - 0.5) * this.shake;
    const sy = (Math.random() - 0.5) * this.shake;

    ctx.save();
    ctx.fillStyle = '#091410';
    ctx.fillRect(0, 0, width, height);
    ctx.translate(ox + sx, oy + sy);
    ctx.scale(fit, fit);

    // 1. Striped synthetic green futsal turf
    const stripes = 10;
    const sw = (FIELD_R - FIELD_L) / stripes;
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#15803d' : '#16a34a';
      ctx.fillRect(FIELD_L + i * sw, FIELD_T, sw + 1, FIELD_B - FIELD_T);
    }

    // Crisp pitch lines
    ctx.strokeStyle = 'rgba(255,255,255,0.88)';
    ctx.lineWidth = 3;
    ctx.strokeRect(FIELD_L, FIELD_T, FIELD_R - FIELD_L, FIELD_B - FIELD_T);
    ctx.beginPath();
    ctx.moveTo(MID_X, FIELD_T);
    ctx.lineTo(MID_X, FIELD_B);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(MID_X, MID_Y, 62, 0, Math.PI * 2);
    ctx.stroke();

    // Penalty D-boxes
    ctx.beginPath();
    ctx.arc(FIELD_L, MID_Y, 102, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(FIELD_R, MID_Y, 102, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();

    // Goals (left & right nets)
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.fillRect(FIELD_L - 26, GOAL_T, 26, GOAL_B - GOAL_T);
    ctx.strokeRect(FIELD_L - 26, GOAL_T, 26, GOAL_B - GOAL_T);
    ctx.fillRect(FIELD_R, GOAL_T, 26, GOAL_B - GOAL_T);
    ctx.strokeRect(FIELD_R, GOAL_T, 26, GOAL_B - GOAL_T);

    // 2. Ball trail & ball
    const b = this.ball;
    b.trail.forEach((tr, i) => {
      ctx.fillStyle = `rgba(255,255,255,${(i / b.trail.length) * 0.35})`;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, 4 + (i / b.trail.length) * 4, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(b.x, b.y + 4, 8, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 3. All 10 Futsal Players (5v5!)
    for (const p of this.players) {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (p.isHuman) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 21, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(0, 10, 13, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.shirt;
      ctx.strokeStyle = p.trim;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 8px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.label, 0, 0.5);
      ctx.restore();
    }

    // 4. Particles
    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 5. Center Goal / Full-Time Banner
    if (this.bannerTimer > 0 && this.bannerText) {
      ctx.font = '900 38px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.fillText(this.bannerText, MID_X + 3, MID_Y + 3);
      ctx.fillStyle = '#facc15';
      ctx.fillText(this.bannerText, MID_X, MID_Y);
    }

    ctx.restore();
  }
}
