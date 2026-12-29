// Tekken / Naruto-style 2.5D Side-View Fighting Arena Engine — Markas PSHT

export class FightEngine {
  constructor(sound, onFinish) {
    this.sound = sound;
    this.onFinish = onFinish;
    this.active = false;
    this.keys = new Set();
    this.particles = [];
    this.projectiles = [];
    this.time = 0;
    this.timer = 99;
    this.shake = 0;
    this.hitstop = 0;
    this.flashAlpha = 0;
    this.bannerText = '';
    this.bannerTimer = 0;
    this.result = null; // 'win' | 'lose' | 'draw'
    this.combo = 0;
    this.comboTimer = 0;
    this.opponentName = 'Mas Joko (Pendekar PSHT)';

    this.opponentSpecialName = 'SERANGAN TERATE!';
    this.opponentReward = 20000;
    this.opponentIsNpc = false;

    this.p1 = null;
    this.ai = null;
  }

  start(opponent = 'joko') {
    this.active = true;
    this.time = 0;
    this.timer = 99;
    this.shake = 0;
    this.hitstop = 0;
    this.flashAlpha = 0;
    this.result = null;
    this.combo = 0;
    this.comboTimer = 0;
    this.particles = [];
    this.projectiles = [];
    this.keys.clear();

    let cfg;
    if (typeof opponent === 'object' && opponent !== null) {
      cfg = opponent;
      this.opponentIsNpc = true;
    } else if (opponent === 'bagus') {
      cfg = {
        name: 'Mas Bagus',
        title: 'Mas Bagus — Sabuk Mori',
        maxHp: 120,
        giColor: '#09090b',
        beltColor: '#f8fafc',
        accentColor: '#ef4444',
        skin: '#d4a078',
        hair: '#0f172a',
        difficulty: 0.8,
        specialName: 'SERANGAN TERATE!',
        reward: 30000,
      };
      this.opponentIsNpc = false;
    } else {
      cfg = {
        name: 'Mas Joko',
        title: 'Mas Joko — Pendekar PSHT',
        maxHp: 100,
        giColor: '#09090b',
        beltColor: '#f8fafc',
        accentColor: '#38bdf8',
        skin: '#c68d65',
        hair: '#171717',
        difficulty: 0.52,
        specialName: 'SERANGAN TERATE!',
        reward: 20000,
      };
      this.opponentIsNpc = false;
    }

    this.opponentName = cfg.title || cfg.name;
    this.opponentSpecialName = cfg.specialName || 'JURUS ANDALAN!';
    this.opponentReward = cfg.reward || 15000;

    this.p1 = this.createFighter({
      name: 'Kamu',
      x: 280,
      facing: 1,
      isPlayer: true,
      maxHp: 100,
      giColor: '#18181b',
      beltColor: '#f8fafc',
      accentColor: '#facc15',
      skin: '#e0b08a',
      hair: '#18181b',
    });

    this.ai = this.createFighter({
      name: cfg.name,
      x: 720,
      facing: -1,
      isPlayer: false,
      maxHp: cfg.maxHp || 95,
      giColor: cfg.giColor || '#09090b',
      beltColor: cfg.beltColor || '#f8fafc',
      accentColor: cfg.accentColor || '#38bdf8',
      skin: cfg.skin || '#e0b08a',
      hair: cfg.hair || '#1c1917',
      difficulty: cfg.difficulty || 0.55,
    });

    this.bannerText = 'MULAI!';
    this.bannerTimer = 1.4;
    if (this.sound) this.sound.playKentongan();
  }

  createFighter(opts) {
    return {
      ...opts,
      y: 0, // 0 = ground, >0 = airborne
      vx: 0,
      vy: 0,
      hp: opts.maxHp,
      sp: 45, // Tenaga Dalam / Chakra (0..100)
      state: 'idle', // idle | walk | jump | block | punch | kick | special | hit | ko
      stateTimer: 0,
      hitDealt: false,
      punchStep: 0,
      aiThinkTimer: 0.4,
      aiAction: 'idle',
      hurtFlash: 0,
    };
  }

  setVirtualInput(action, pressed) {
    if (!this.active) return;
    if (pressed) {
      this.keys.add(action);
      if (action === 'punch' || action === 'kick' || action === 'special' || action === 'jump') {
        this.triggerMove(this.p1, action);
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
    if (k === 's' || k === 'arrowdown') this.keys.add('block');
    if (k === 'w' || k === 'arrowup') {
      this.keys.add('jump');
      this.triggerMove(this.p1, 'jump');
    }
    if (k === 'j' || k === 'z') this.triggerMove(this.p1, 'punch');
    if (k === 'k' || k === 'x') this.triggerMove(this.p1, 'kick');
    if (k === 'l' || k === 'c' || k === ' ') this.triggerMove(this.p1, 'special');
  }

  handleKeyUp(e) {
    if (!this.active) return;
    const k = e.key.toLowerCase();
    if (k === 'a' || k === 'arrowleft') this.keys.delete('left');
    if (k === 'd' || k === 'arrowright') this.keys.delete('right');
    if (k === 's' || k === 'arrowdown') this.keys.delete('block');
    if (k === 'w' || k === 'arrowup') this.keys.delete('jump');
  }

  triggerMove(f, move) {
    if (!f || this.result) return;
    if (f.state === 'hit' || f.state === 'ko' || f.state === 'special') return;

    if (move === 'jump') {
      if (f.y === 0 && f.state !== 'punch' && f.state !== 'kick') {
        f.vy = 560;
        f.state = 'jump';
        f.stateTimer = 0.5;
        if (this.sound) this.sound.playClick();
      }
      return;
    }

    if (move === 'punch') {
      if (f.state === 'punch' && f.stateTimer > 0.14) return;
      f.state = 'punch';
      f.stateTimer = 0.28;
      f.hitDealt = false;
      f.punchStep = (f.punchStep + 1) % 3;
      f.vx = f.facing * 110;
      if (this.sound) this.sound.playWrench();
      return;
    }

    if (move === 'kick') {
      if (f.state === 'kick' || f.state === 'punch') return;
      f.state = 'kick';
      f.stateTimer = 0.42;
      f.hitDealt = false;
      f.vx = f.facing * 165;
      if (this.sound) this.sound.playKentongan();
      return;
    }

    if (move === 'special') {
      if (f.sp < 40) return;
      f.sp = Math.max(0, f.sp - 40);
      f.state = 'special';
      f.stateTimer = 0.68;
      f.hitDealt = false;
      f.vx = 0;
      this.flashAlpha = 0.45;
      this.shake = 12;
      if (this.sound) this.sound.playComplete();

      // Spawn glowing Golden Lotus Energy Wave ("Jurus Terate Emas")!
      this.projectiles.push({
        owner: f,
        x: f.x + f.facing * 42,
        y: f.y + 72,
        vx: f.facing * 640,
        radius: 34,
        damage: 24,
        color: f.isPlayer ? '#facc15' : '#38bdf8',
        life: 1.5,
      });

      this.bannerText = f.isPlayer ? 'JURUS TERATE EMAS!' : this.opponentSpecialName;
      this.bannerTimer = 0.95;

      // Burst aura particles
      for (let i = 0; i < 18; i++) {
        const ang = (Math.PI * 2 * i) / 18;
        this.particles.push({
          x: f.x,
          y: f.y + 68,
          vx: Math.cos(ang) * (120 + Math.random() * 140),
          vy: Math.sin(ang) * (120 + Math.random() * 140),
          size: 4 + Math.random() * 5,
          color: f.isPlayer ? '#fde047' : '#7dd3fc',
          life: 0.55,
          maxLife: 0.55,
        });
      }
    }
  }

  update(dt) {
    if (!this.active) return;
    this.time += dt;

    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 1.8);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 32);
    if (this.bannerTimer > 0) this.bannerTimer -= dt;
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }

    if (this.hitstop > 0) {
      this.hitstop -= dt;
      return;
    }

    // Round timer
    if (!this.result) {
      this.timer = Math.max(0, this.timer - dt * 0.85);
      if (this.timer <= 0) {
        this.finishMatch(this.p1.hp >= this.ai.hp ? 'win' : 'lose');
      }
    }

    // Always face each other when not locked in attack
    if (!this.result) {
      if (this.p1.state === 'idle' || this.p1.state === 'walk' || this.p1.state === 'block') {
        this.p1.facing = this.ai.x >= this.p1.x ? 1 : -1;
      }
      if (this.ai.state === 'idle' || this.ai.state === 'walk' || this.ai.state === 'block') {
        this.ai.facing = this.p1.x >= this.ai.x ? 1 : -1;
      }
    }

    // Passive slight SP regen
    if (!this.result) {
      this.p1.sp = Math.min(100, this.p1.sp + dt * 5.2);
      this.ai.sp = Math.min(100, this.ai.sp + dt * 3.8);
    }

    // Player movement
    if (!this.result && ['idle', 'walk', 'block', 'jump'].includes(this.p1.state)) {
      const left = this.keys.has('left');
      const right = this.keys.has('right');
      const block = this.keys.has('block');

      if (block && this.p1.y === 0) {
        this.p1.state = 'block';
        this.p1.vx = 0;
      } else {
        const move = (right ? 1 : 0) - (left ? 1 : 0);
        this.p1.vx = move * 285;
        if (this.p1.y === 0) {
          this.p1.state = move !== 0 ? 'walk' : 'idle';
        }
      }
    }

    // AI brain
    this.updateAI(dt);

    // Step physics for both fighters
    [this.p1, this.ai].forEach((f) => this.stepFighter(f, dt));

    // Melee hit checks
    if (!this.result) {
      this.checkMeleeHit(this.p1, this.ai);
      this.checkMeleeHit(this.ai, this.p1);
    }

    // Update projectiles (Jurus Terate Emas!)
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.life -= dt;
      pr.x += pr.vx * dt;

      // Trail sparkles
      if (Math.random() < 0.7) {
        this.particles.push({
          x: pr.x,
          y: pr.y + (Math.random() - 0.5) * 26,
          vx: -pr.vx * 0.12,
          vy: (Math.random() - 0.5) * 60,
          size: 3 + Math.random() * 4,
          color: pr.color,
          life: 0.35,
          maxLife: 0.35,
        });
      }

      const target = pr.owner === this.p1 ? this.ai : this.p1;
      if (!this.result && Math.abs(pr.x - target.x) < 42 && Math.abs(pr.y - (target.y + 62)) < 68) {
        this.applyDamage(pr.owner, target, pr.damage, 300, true);
        this.projectiles.splice(i, 1);
        continue;
      }

      if (pr.life <= 0 || pr.x < -80 || pr.x > 1080) {
        this.projectiles.splice(i, 1);
      }
    }

    // Update hit particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
  }

  updateAI(dt) {
    const f = this.ai;
    if (this.result || f.state === 'hit' || f.state === 'ko' || f.state === 'punch' || f.state === 'kick' || f.state === 'special') {
      return;
    }

    const d = Math.abs(this.p1.x - f.x);
    f.aiThinkTimer -= dt;

    if (f.aiThinkTimer <= 0) {
      f.aiThinkTimer = 0.25 + Math.random() * 0.4;
      const r = Math.random();
      if (d > 260 && f.sp >= 40 && r < 0.22 * f.difficulty) {
        this.triggerMove(f, 'special');
        return;
      }
      if (d < 115) {
        if (this.p1.state === 'punch' || this.p1.state === 'kick') {
          if (r < 0.42 * f.difficulty) {
            f.aiAction = 'block';
          } else {
            f.aiAction = 'retreat';
          }
        } else if (r < 0.45) {
          this.triggerMove(f, 'punch');
          return;
        } else if (r < 0.78) {
          this.triggerMove(f, 'kick');
          return;
        } else {
          f.aiAction = 'retreat';
        }
      } else if (d < 230) {
        f.aiAction = r < 0.78 ? 'approach' : 'idle';
      } else {
        f.aiAction = 'approach';
      }
    }

    if (f.aiAction === 'approach') {
      f.vx = f.facing * 205;
      if (f.y === 0) f.state = 'walk';
    } else if (f.aiAction === 'retreat') {
      f.vx = -f.facing * 165;
      if (f.y === 0) f.state = 'walk';
    } else if (f.aiAction === 'block') {
      f.vx = 0;
      if (f.y === 0) f.state = 'block';
    } else {
      f.vx = 0;
      if (f.y === 0) f.state = 'idle';
    }
  }

  stepFighter(f, dt) {
    if (f.hurtFlash > 0) f.hurtFlash = Math.max(0, f.hurtFlash - dt * 5);

    if (f.stateTimer > 0) {
      f.stateTimer -= dt;
      if (f.stateTimer <= 0 && !['idle', 'walk', 'block', 'ko'].includes(f.state)) {
        f.state = f.y > 0 ? 'jump' : 'idle';
      }
    }

    // Horizontal motion + friction during attack/hit
    f.x += f.vx * dt;
    if (f.state === 'hit' || f.state === 'punch' || f.state === 'kick' || f.state === 'special') {
      f.vx *= Math.pow(0.08, dt);
    }

    // Vertical gravity
    if (f.y > 0 || f.vy > 0) {
      f.vy -= 1480 * dt;
      f.y += f.vy * dt;
      if (f.y <= 0) {
        f.y = 0;
        f.vy = 0;
        if (f.state === 'jump') f.state = 'idle';
      }
    }

    // Arena walls (logical width 1000)
    f.x = Math.max(95, Math.min(905, f.x));
  }

  checkMeleeHit(attacker, defender) {
    if (attacker.hitDealt) return;
    if (attacker.state !== 'punch' && attacker.state !== 'kick') return;

    const range = attacker.state === 'kick' ? 115 : 92;
    const distX = Math.abs(attacker.x - defender.x);
    const inFront = (defender.x - attacker.x) * attacker.facing > -12;
    if (distX <= range && inFront && Math.abs(attacker.y - defender.y) < 62) {
      attacker.hitDealt = true;
      const dmg = attacker.state === 'kick' ? 13 : 8;
      const knock = attacker.state === 'kick' ? 230 : 120;
      this.applyDamage(attacker, defender, dmg, knock, false);
    }
  }

  applyDamage(attacker, defender, rawDamage, knockback, isSpecial) {
    const blocked = defender.state === 'block';
    const dmg = blocked ? Math.ceil(rawDamage * 0.2) : rawDamage;

    defender.hp = Math.max(0, defender.hp - dmg);
    defender.hurtFlash = blocked ? 0.35 : 1.0;
    attacker.sp = Math.min(100, attacker.sp + (isSpecial ? 0 : 14));
    defender.sp = Math.min(100, defender.sp + 9);

    if (blocked) {
      defender.vx = attacker.facing * knockback * 0.35;
      if (this.sound) this.sound.playChessClick();
      this.spawnSparks(defender.x, defender.y + 68, '#93c5fd', 6);
    } else {
      defender.state = 'hit';
      defender.stateTimer = isSpecial ? 0.48 : 0.26;
      defender.vx = attacker.facing * knockback;
      if (isSpecial) defender.vy = 220;
      this.hitstop = isSpecial ? 0.08 : 0.04;
      this.shake = isSpecial ? 14 : 6;
      if (this.sound) this.sound.playEat();
      this.spawnSparks(defender.x, defender.y + 68, isSpecial ? '#fde047' : '#fb923c', isSpecial ? 16 : 9);

      if (attacker.isPlayer) {
        this.combo += 1;
        this.comboTimer = 2.0;
      }
    }

    if (defender.hp <= 0) {
      defender.state = 'ko';
      this.finishMatch(defender === this.ai ? 'win' : 'lose');
    }
  }

  spawnSparks(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 90 + Math.random() * 210;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 4,
        color,
        life: 0.35 + Math.random() * 0.2,
        maxLife: 0.55,
      });
    }
  }

  finishMatch(result) {
    if (this.result) return;
    this.result = result;
    this.bannerText = result === 'win' ? 'K.O. — KAMU MENANG!' : 'K.O. — COBA LAGI!';
    this.bannerTimer = 99;
    this.shake = 16;
    if (this.sound) this.sound.playComplete();
    if (this.onFinish) this.onFinish(result, this.opponentName);
  }

  render(ctx, width, height) {
    if (!this.active) return;

    // Fit logical 1000x560 arena smoothly across any viewport
    const scale = Math.min(width / 1000, height / 560);
    const ox = (width - 1000 * scale) * 0.5;
    const oy = (height - 560 * scale) * 0.5;
    const sx = (Math.random() - 0.5) * this.shake;
    const sy = (Math.random() - 0.5) * this.shake;

    ctx.save();
    // Deep dramatic backdrop filling outer edges
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(0.55, '#451a03');
    bgGrad.addColorStop(1, '#18181b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    ctx.translate(ox + sx, oy + sy);
    ctx.scale(scale, scale);

    // 1. Arena Sunset Sky & Golden Horizon
    const sky = ctx.createLinearGradient(0, 0, 0, 420);
    sky.addColorStop(0, '#1e1b4b');
    sky.addColorStop(0.45, '#7c2d12');
    sky.addColorStop(0.85, '#ea580c');
    sky.addColorStop(1, '#fde047');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1000, 420);

    // Huge golden glowing sun behind Padepokan PSHT
    const sunG = ctx.createRadialGradient(500, 290, 20, 500, 290, 220);
    sunG.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
    sunG.addColorStop(0.35, 'rgba(251, 191, 36, 0.45)');
    sunG.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(500, 290, 220, 0, Math.PI * 2);
    ctx.fill();

    // 2. Padepokan PSHT Warm Wooden Wall in Background (contrasts crisply with black sakral fighters!)
    ctx.fillStyle = '#2c221c';
    ctx.fillRect(190, 250, 620, 170);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(190, 250, 620, 170);
    // Iconic tiered Javanese Joglo roof
    ctx.beginPath();
    ctx.moveTo(140, 255);
    ctx.lineTo(360, 180);
    ctx.lineTo(640, 180);
    ctx.lineTo(860, 255);
    ctx.closePath();
    ctx.fillStyle = '#09090b';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(310, 184);
    ctx.lineTo(500, 120);
    ctx.lineTo(690, 184);
    ctx.closePath();
    ctx.fillStyle = '#18181b';
    ctx.fill();

    // Banner "PADEPOKAN PSHT"
    ctx.fillStyle = '#09090b';
    ctx.fillRect(360, 272, 280, 42);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(360, 272, 280, 42);
    ctx.fillStyle = '#facc15';
    ctx.font = '800 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PADEPOKAN PSHT', 500, 299);

    // Glowing red-gold lanterns hanging across arena
    for (let i = 0; i < 6; i++) {
      const lx = 110 + i * 156;
      const ly = 110 + Math.sin(this.time * 2 + i) * 3;
      const lg = ctx.createRadialGradient(lx, ly, 4, lx, ly, 36);
      lg.addColorStop(0, 'rgba(254, 240, 138, 0.85)');
      lg.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lx, ly, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 10, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cheering silhouettes of spectators
    ctx.fillStyle = '#0a0a0c';
    for (let i = 0; i < 16; i++) {
      const cx = 40 + i * 62;
      const bounce = Math.abs(Math.sin(this.time * 4 + i * 1.1)) * 5;
      ctx.beginPath();
      ctx.arc(cx, 385 - bounce, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx - 16, 396 - bounce, 32, 34);
    }

    // 3. Fighting Ground Floor (Perspective dojo mat)
    const groundY = 425;
    const floorG = ctx.createLinearGradient(0, groundY, 0, 560);
    floorG.addColorStop(0, '#3f3f46');
    floorG.addColorStop(0.5, '#27272a');
    floorG.addColorStop(1, '#18181b');
    ctx.fillStyle = floorG;
    ctx.fillRect(0, groundY, 1000, 135);

    // Gold trim & center lotus emblem line
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, groundY, 1000, 4);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(500, groundY + 42, 120, 22, 0, 0, Math.PI * 2);
    ctx.stroke();

    // 4. Draw both Fighters!
    this.drawFighter(ctx, this.ai, groundY + 34);
    this.drawFighter(ctx, this.p1, groundY + 34);

    // 5. Draw Special Energy Wave Projectiles ("Jurus Terate Emas")
    for (const pr of this.projectiles) {
      const py = groundY + 34 - pr.y;
      const g = ctx.createRadialGradient(pr.x, py, 6, pr.x, py, pr.radius * 1.8);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, pr.color);
      g.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pr.x, py, pr.radius * 1.8, 0, Math.PI * 2);
      ctx.fill();

      // Inner spinning lotus ring
      ctx.save();
      ctx.translate(pr.x, py);
      ctx.rotate(this.time * 12);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.strokeRect(-14, -14, 28, 28);
      ctx.restore();
    }

    // 6. Particles
    for (const pt of this.particles) {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(pt.x, groundY + 34 - pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 7. Combo Counter
    if (this.combo >= 2) {
      ctx.fillStyle = '#fde047';
      ctx.font = '900 32px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${this.combo} HIT!`, 68, 175);
    }

    // 8. Dramatic Center Banner (MULAI! / JURUS TERATE EMAS! / K.O.!)
    if (this.bannerTimer > 0 && this.bannerText) {
      ctx.save();
      ctx.font = '900 44px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(0,0,0,0.65)';
      ctx.fillText(this.bannerText, 504, 224);
      ctx.fillStyle = '#facc15';
      ctx.fillText(this.bannerText, 500, 220);
      ctx.restore();
    }

    // Screen flash on Special Move
    if (this.flashAlpha > 0) {
      ctx.fillStyle = `rgba(254, 240, 138, ${this.flashAlpha})`;
      ctx.fillRect(0, 0, 1000, 560);
    }

    ctx.restore();
  }

  drawFighter(ctx, f, floorY) {
    const x = f.x;
    const y = floorY - f.y;
    const dir = f.facing;
    const breath = Math.sin(this.time * 4.5 + (f.isPlayer ? 0 : 1.5)) * 2.5;

    ctx.save();
    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    const shScale = Math.max(0.45, 1 - f.y / 280);
    ctx.beginPath();
    ctx.ellipse(x, floorY + 4, 34 * shScale, 9 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(x, y);
    ctx.scale(dir, 1);

    // Subtle hit flash tint
    const bodyCol = f.hurtFlash > 0.25 ? '#fef08a' : f.giColor;

    // Legs
    ctx.fillStyle = bodyCol;
    if (f.state === 'kick') {
      // Standing leg
      ctx.fillRect(-16, -54, 16, 54);
      // High spinning kick leg!
      ctx.save();
      ctx.translate(4, -50);
      ctx.rotate(-0.42);
      ctx.fillRect(0, -10, 62, 16);
      ctx.fillStyle = '#e0b08a';
      ctx.fillRect(58, -9, 12, 14);
      ctx.restore();
    } else if (f.state === 'ko') {
      ctx.rotate(-1.35);
      ctx.fillRect(-18, -50, 14, 48);
      ctx.fillRect(4, -50, 14, 48);
    } else {
      const stride = f.state === 'walk' ? Math.sin(this.time * 14) * 14 : 0;
      ctx.fillRect(-20 - stride * 0.5, -54, 15, 54);
      ctx.fillRect(4 + stride * 0.5, -54, 15, 54);
    }

    // Black Sakral Torso with crisp subtle rim outline so fighters pop cleanly!
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-22, -112 - breath, 44, 62);
    ctx.strokeStyle = f.isPlayer ? 'rgba(250, 204, 21, 0.7)' : 'rgba(248, 250, 252, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(-22, -112 - breath, 44, 62);

    // White Mori Belt (PSHT Signature!)
    ctx.fillStyle = f.beltColor;
    ctx.fillRect(-23, -64 - breath, 46, 11);
    ctx.fillRect(4, -56 - breath, 9, 26);

    // Gold/Accent collar trim
    ctx.fillStyle = f.accentColor;
    ctx.fillRect(-10, -112 - breath, 20, 6);

    // Arms & Attacks
    ctx.fillStyle = bodyCol;
    if (f.state === 'punch') {
      ctx.fillRect(10, -102 - breath, 56, 15);
      ctx.fillStyle = '#e0b08a';
      ctx.beginPath();
      ctx.arc(70, -94 - breath, 10, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.state === 'special') {
      ctx.fillRect(8, -104 - breath, 48, 16);
      ctx.fillStyle = f.isPlayer ? '#fde047' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(60, -96 - breath, 16, 0, Math.PI * 2);
      ctx.fill();
    } else if (f.state === 'block') {
      // Crossed guard + glowing shield arc
      ctx.fillRect(8, -116 - breath, 16, 42);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(16, -86 - breath, 42, -1.0, 1.0);
      ctx.stroke();
    } else {
      const sway = Math.sin(this.time * 6) * 4;
      ctx.fillRect(-28, -102 - breath, 14, 34);
      ctx.fillRect(14, -102 - breath + sway, 16, 30);
    }

    // Head (using fighter's actual skin & hair colors!)
    ctx.fillStyle = f.skin || '#e0b08a';
    ctx.beginPath();
    ctx.arc(0, -130 - breath, 19, 0, Math.PI * 2);
    ctx.fill();
    // Hair & Headband
    ctx.fillStyle = f.hair || '#18181b';
    ctx.beginPath();
    ctx.arc(0, -135 - breath, 19.5, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    ctx.fillStyle = f.isPlayer ? '#facc15' : f.accentColor || '#ef4444';
    ctx.fillRect(-20, -140 - breath, 40, 6);

    // Focused eye
    ctx.fillStyle = '#09090b';
    ctx.fillRect(7, -131 - breath, 5, 4);

    ctx.restore();
  }
}
