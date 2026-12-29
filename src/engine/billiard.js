// Playable 2D Arcade 8-Ball Billiard Engine — Billiard Hall STK

const TABLE_L = 120;
const TABLE_R = 880;
const TABLE_T = 95;
const TABLE_B = 485;
const BALL_R = 13;

const POCKETS = [
  { x: TABLE_L + 4, y: TABLE_T + 4 },
  { x: (TABLE_L + TABLE_R) / 2, y: TABLE_T },
  { x: TABLE_R - 4, y: TABLE_T + 4 },
  { x: TABLE_L + 4, y: TABLE_B - 4 },
  { x: (TABLE_L + TABLE_R) / 2, y: TABLE_B },
  { x: TABLE_R - 4, y: TABLE_B - 4 },
];

export class BilliardGame {
  constructor(sound, onFinish) {
    this.sound = sound;
    this.onFinish = onFinish;
    this.active = false;
    this.balls = [];
    this.pottedCount = 0;
    this.shots = 0;
    this.aimAngle = 0;
    this.power = 0;
    this.charging = false;
    this.banner = '';
    this.bannerTimer = 0;
    this.result = null;
  }

  start() {
    this.active = true;
    this.pottedCount = 0;
    this.shots = 0;
    this.aimAngle = 0;
    this.power = 0;
    this.charging = false;
    this.result = null;
    this.banner = 'Klik / Tekan [Spasi] Tembak Bola!';
    this.bannerTimer = 2.0;

    this.balls = [
      // Cue ball (white)
      { id: 'cue', x: 290, y: 290, vx: 0, vy: 0, color: '#f8fafc', num: '', potted: false },
    ];

    // Triangle rack of colorful balls
    const rackX = 650;
    const rackY = 290;
    const colors = ['#facc15', '#2563eb', '#dc2626', '#7c3aed', '#f97316', '#16a34a', '#18181b', '#ec4899', '#0284c7', '#eab308'];
    let idx = 0;
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row <= col; row++) {
        const bx = rackX + col * (BALL_R * 1.9);
        const by = rackY + (row - col * 0.5) * (BALL_R * 2.15);
        this.balls.push({
          id: `b_${idx}`,
          x: bx,
          y: by,
          vx: 0,
          vy: 0,
          color: colors[idx % colors.length],
          num: String(idx + 1),
          potted: false,
        });
        idx += 1;
      }
    }
  }

  isMoving() {
    return this.balls.some((b) => !b.potted && Math.hypot(b.vx, b.vy) > 4);
  }

  shootAt(angle, powerFrac = 0.85) {
    if (!this.active || this.result || this.isMoving()) return;
    const cue = this.balls[0];
    if (!cue || cue.potted) return;
    const spd = 340 + powerFrac * 520;
    cue.vx = Math.cos(angle) * spd;
    cue.vy = Math.sin(angle) * spd;
    this.shots += 1;
    if (this.sound) this.sound.playChessClick();
  }

  handlePointerMove(nx, ny) {
    const cue = this.balls[0];
    if (!cue || cue.potted) return;
    this.aimAngle = Math.atan2(ny - cue.y, nx - cue.x);
  }

  handleKeyDown(e) {
    if (!this.active) return;
    const k = e.key.toLowerCase();
    if (['a', 'd', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (k === 'a' || k === 'arrowleft') this.aimAngle -= 0.08;
    if (k === 'd' || k === 'arrowright') this.aimAngle += 0.08;
    if (k === ' ' || k === 'j') this.shootAt(this.aimAngle, 0.9);
  }

  update(dt) {
    if (!this.active) return;
    if (this.bannerTimer > 0) this.bannerTimer -= dt;

    // Move & wall bounce
    for (const b of this.balls) {
      if (b.potted) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vx *= Math.pow(0.32, dt);
      b.vy *= Math.pow(0.32, dt);
      if (Math.hypot(b.vx, b.vy) < 4) { b.vx = 0; b.vy = 0; }

      if (b.x < TABLE_L + BALL_R) { b.x = TABLE_L + BALL_R; b.vx = Math.abs(b.vx) * 0.86; }
      if (b.x > TABLE_R - BALL_R) { b.x = TABLE_R - BALL_R; b.vx = -Math.abs(b.vx) * 0.86; }
      if (b.y < TABLE_T + BALL_R) { b.y = TABLE_T + BALL_R; b.vy = Math.abs(b.vy) * 0.86; }
      if (b.y > TABLE_B - BALL_R) { b.y = TABLE_B - BALL_R; b.vy = -Math.abs(b.vy) * 0.86; }

      // Pocket check
      for (const pk of POCKETS) {
        if (Math.hypot(b.x - pk.x, b.y - pk.y) < 25) {
          if (b.id === 'cue') {
            // Scratch: respawn cue ball
            b.x = 290; b.y = 290; b.vx = 0; b.vy = 0;
            this.banner = 'SCRATCH! Bola putih kembali';
            this.bannerTimer = 1.2;
          } else {
            b.potted = true;
            b.vx = 0; b.vy = 0;
            this.pottedCount += 1;
            if (this.sound) this.sound.playCoin();
            this.banner = `MASUK! (${this.pottedCount}/10 Bola)`;
            this.bannerTimer = 1.2;
          }
          break;
        }
      }
    }

    // Ball-to-ball elastic collisions
    for (let i = 0; i < this.balls.length; i++) {
      const a = this.balls[i];
      if (a.potted) continue;
      for (let j = i + 1; j < this.balls.length; j++) {
        const b = this.balls[j];
        if (b.potted) continue;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < BALL_R * 2) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = (BALL_R * 2 - dist) * 0.5;
          a.x -= nx * overlap; a.y -= ny * overlap;
          b.x += nx * overlap; b.y += ny * overlap;
          const dvx = a.vx - b.vx;
          const dvy = a.vy - b.vy;
          const dot = dvx * nx + dvy * ny;
          if (dot > 0) {
            a.vx -= dot * nx * 0.94;
            a.vy -= dot * ny * 0.94;
            b.vx += dot * nx * 0.94;
            b.vy += dot * ny * 0.94;
            if (this.sound && dot > 35) this.sound.playClick();
          }
        }
      }
    }

    if (!this.result && this.pottedCount >= 5) {
      this.result = 'win';
      this.banner = `MENANG BILIAR! 5+ Bola Masuk (${this.shots} tembakan)`;
      this.bannerTimer = 99;
      if (this.sound) this.sound.playComplete();
      if (this.onFinish) this.onFinish(this.pottedCount, this.shots);
    }
  }

  render(ctx, width, height) {
    if (!this.active) return;
    const fit = Math.min(width / 1000, height / 580);
    const ox = (width - 1000 * fit) * 0.5;
    const oy = (height - 580 * fit) * 0.5;

    ctx.save();
    ctx.fillStyle = '#0e0b0a';
    ctx.fillRect(0, 0, width, height);
    ctx.translate(ox, oy);
    ctx.scale(fit, fit);

    // Wooden outer table frame
    ctx.fillStyle = '#5c2d16';
    ctx.fillRect(TABLE_L - 28, TABLE_T - 28, TABLE_R - TABLE_L + 56, TABLE_B - TABLE_T + 56);
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 6;
    ctx.strokeRect(TABLE_L - 24, TABLE_T - 24, TABLE_R - TABLE_L + 48, TABLE_B - TABLE_T + 48);

    // Classic green billiard felt
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(TABLE_L, TABLE_T, TABLE_R - TABLE_L, TABLE_B - TABLE_T);
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(290, TABLE_T); ctx.lineTo(290, TABLE_B);
    ctx.stroke();

    // 6 Pockets
    ctx.fillStyle = '#09090b';
    for (const pk of POCKETS) {
      ctx.beginPath();
      ctx.arc(pk.x, pk.y, 20, 0, Math.PI * 2);
      ctx.fill();
    }

    // Aim guideline & cue stick when stationary
    const cue = this.balls[0];
    if (cue && !cue.potted && !this.isMoving() && !this.result) {
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.55)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(cue.x, cue.y);
      ctx.lineTo(cue.x + Math.cos(this.aimAngle) * 240, cue.y + Math.sin(this.aimAngle) * 240);
      ctx.stroke();
      ctx.setLineDash([]);

      // Cue stick behind white ball
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(cue.x - Math.cos(this.aimAngle) * 22, cue.y - Math.sin(this.aimAngle) * 22);
      ctx.lineTo(cue.x - Math.cos(this.aimAngle) * 145, cue.y - Math.sin(this.aimAngle) * 145);
      ctx.stroke();
    }

    // Balls
    for (const b of this.balls) {
      if (b.potted) continue;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(b.x + 2, b.y + 4, BALL_R, BALL_R * 0.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(b.x, b.y, BALL_R, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.beginPath();
      ctx.arc(b.x - 4, b.y - 4, 4, 0, Math.PI * 2);
      ctx.fill();
      if (b.num) {
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(b.num, b.x, b.y + 0.5);
      }
    }

    if (this.bannerTimer > 0 && this.banner) {
      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.font = '900 26px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.banner, 502, 58);
      ctx.fillStyle = '#fde047';
      ctx.fillText(this.banner, 500, 56);
    }
    ctx.restore();
  }
}
