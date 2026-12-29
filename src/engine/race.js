// Straight-Line Drag Race Engine — Boulevard Pantai Selatan STK

const TRACK_LEN = 1200;

export class DragRaceEngine {
  constructor(sound, onFinish) {
    this.sound = sound;
    this.onFinish = onFinish;
    this.active = false;
    this.keys = new Set();
    this.time = 0;
    this.pDist = 0;
    this.pSpeed = 0;
    this.nitro = 100;
    this.aiDist = 0;
    this.aiSpeed = 0;
    this.result = null;
    this.countdown = 2.4;
    this.shake = 0;
  }

  start() {
    this.active = true;
    this.time = 0;
    this.pDist = 0;
    this.pSpeed = 0;
    this.nitro = 100;
    this.aiDist = 0;
    this.aiSpeed = 0;
    this.result = null;
    this.countdown = 2.2;
    this.shake = 0;
    this.keys.clear();
    if (this.sound) this.sound.playKentongan();
  }

  setVirtualInput(act, pressed) {
    if (pressed) this.keys.add(act);
    else this.keys.delete(act);
  }

  handleKeyDown(e) {
    if (!this.active) return;
    const k = e.key.toLowerCase();
    if (['d', 'arrowright', ' ', 'l', 'shift'].includes(k)) e.preventDefault();
    if (k === 'd' || k === 'arrowright' || k === ' ') this.keys.add('gas');
    if (k === 'l' || k === 'shift') this.keys.add('nitro');
  }

  handleKeyUp(e) {
    if (!this.active) return;
    const k = e.key.toLowerCase();
    if (k === 'd' || k === 'arrowright' || k === ' ') this.keys.delete('gas');
    if (k === 'l' || k === 'shift') this.keys.delete('nitro');
  }

  update(dt) {
    if (!this.active) return;
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 20);
    if (this.result) return;

    if (this.countdown > 0) {
      this.countdown -= dt;
      return;
    }

    const gas = this.keys.has('gas');
    const useNitro = this.keys.has('nitro') && this.nitro > 0;

    if (gas) this.pSpeed = Math.min(useNitro ? 360 : 230, this.pSpeed + (useNitro ? 420 : 185) * dt);
    else this.pSpeed = Math.max(0, this.pSpeed - 120 * dt);

    if (useNitro) {
      this.nitro = Math.max(0, this.nitro - dt * 42);
      this.shake = 5;
    }

    // Competitive AI racer
    const aiTarget = 205 + Math.sin(this.time * 2.1) * 28;
    this.aiSpeed += (aiTarget - this.aiSpeed) * Math.min(1, dt * 1.4);

    this.pDist += this.pSpeed * dt;
    this.aiDist += this.aiSpeed * dt;

    if (this.pDist >= TRACK_LEN || this.aiDist >= TRACK_LEN) {
      this.result = this.pDist >= this.aiDist ? 'win' : 'lose';
      if (this.sound) this.sound.playComplete();
      if (this.onFinish) this.onFinish(this.result);
    }
  }

  render(ctx, width, height) {
    if (!this.active) return;
    const fit = Math.min(width / 1000, height / 560);
    const ox = (width - 1000 * fit) * 0.5;
    const oy = (height - 560 * fit) * 0.5;
    const sx = (Math.random() - 0.5) * this.shake;

    ctx.save();
    ctx.fillStyle = '#090912';
    ctx.fillRect(0, 0, width, height);
    ctx.translate(ox + sx, oy);
    ctx.scale(fit, fit);

    // Night sunset sky
    const sky = ctx.createLinearGradient(0, 0, 0, 260);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(1, '#9a3412');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1000, 260);

    // Asphalt highway
    ctx.fillStyle = '#27272a';
    ctx.fillRect(0, 260, 1000, 230);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 260, 1000, 5);
    ctx.fillRect(0, 485, 1000, 5);

    // Moving lane dashes
    const scroll = (this.pDist * 1.4) % 80;
    ctx.fillStyle = '#f8fafc';
    for (let x = -80; x < 1080; x += 80) {
      ctx.fillRect(x - scroll, 372, 42, 6);
    }

    // Finish line checker when close
    const finX = 140 + (TRACK_LEN - this.pDist) * 0.85;
    if (finX < 1080) {
      for (let r = 0; r < 10; r++) {
        ctx.fillStyle = r % 2 === 0 ? '#fff' : '#000';
        ctx.fillRect(finX, 265 + r * 22, 18, 22);
      }
    }

    // AI Racer (top lane)
    const aiScreenX = Math.max(40, Math.min(920, 160 + (this.aiDist - this.pDist) * 0.75));
    this.drawRacerCar(ctx, aiScreenX, 315, '#2563eb', '#93c5fd', 'LAWAN');

    // Player Racer (bottom lane)
    this.drawRacerCar(ctx, 160, 425, '#f97316', '#facc15', 'KAMU', this.keys.has('nitro') && this.nitro > 0);

    // Countdown / Result Banner
    ctx.textAlign = 'center';
    if (this.countdown > 0) {
      const txt = this.countdown > 1.4 ? '3' : this.countdown > 0.7 ? '2' : '1 · GAS!!';
      ctx.font = '900 54px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = '#facc15';
      ctx.fillText(txt, 500, 170);
    } else if (this.result) {
      ctx.font = '900 44px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = this.result === 'win' ? '#4ade80' : '#f87171';
      ctx.fillText(this.result === 'win' ? '🏁 KAMU MENANG BALAP!' : '🏁 KALAH TIPIS!', 500, 170);
    }

    // Mini track progress bar
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(100, 32, 800, 16);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(100 + Math.min(1, this.aiDist / TRACK_LEN) * 788, 32, 12, 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(100 + Math.min(1, this.pDist / TRACK_LEN) * 788, 40, 12, 8);

    ctx.restore();
  }

  drawRacerCar(ctx, x, y, color, accent, label, flame = false) {
    ctx.save();
    ctx.translate(x, y);
    if (flame) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-44, 0);
      ctx.lineTo(-82 - Math.random() * 18, -8);
      ctx.lineTo(-82 - Math.random() * 18, 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(-44, 14, 88, 8);
    ctx.fillStyle = color;
    ctx.fillRect(-42, -16, 84, 30);
    ctx.fillStyle = accent;
    ctx.fillRect(-20, -28, 42, 16);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-24, 15, 10, 0, Math.PI * 2);
    ctx.arc(24, 15, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(38, -10, 6, 8);
    ctx.fillStyle = '#fff';
    ctx.font = '800 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, 0, -34);
    ctx.restore();
  }
}
