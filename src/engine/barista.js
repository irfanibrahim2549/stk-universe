// Full-Screen First-Person POV Barista Game — Warkop STK (Sidosermo & Kenjeran)
// Capsule characters matching our 2.5D world + Queue (1-3) + Multi-item orders + Prep Cutscene + 3-Strike Penalty!

export const BARISTA_RECIPES = [
  { id: 'es_teh', name: 'Es Teh Jumbo', short: 'Es Teh', color: '#b45309', liquid: '#d97706', icon: '🍹', price: 5000, kind: 'pour_ice' },
  { id: 'kopi_hitam', name: 'Kopi Racik STK', short: 'Kopi Racik', color: '#1c1917', liquid: '#292524', icon: '☕', price: 6000, kind: 'stir_hot' },
  { id: 'goodday', name: 'Good Day Cappuccino', short: 'Good Day', color: '#78350f', liquid: '#92400e', icon: '🧋', price: 6000, kind: 'stir_hot' },
  { id: 'pop_ice', name: 'Pop Ice Blender', short: 'Pop Ice', color: '#a21caf', liquid: '#d946ef', icon: '🥤', price: 5000, kind: 'blend' },
  { id: 'jossu', name: 'Extra Joss Susu', short: 'Jossu', color: '#ca8a04', liquid: '#facc15', icon: '⚡', price: 6000, kind: 'pour_ice' },
  { id: 'nutrisari', name: 'Nutrisari Jeruk', short: 'Nutrisari', color: '#ea580c', liquid: '#fb923c', icon: '🍊', price: 5000, kind: 'pour_ice' },
  { id: 'kapal_api', name: 'Kapal Api Mix', short: 'Kapal Api', color: '#334155', liquid: '#1c1917', icon: '🫖', price: 5000, kind: 'stir_hot' },
  { id: 'indomie', name: 'Indomie Telur', short: 'Indomie', color: '#dc2626', liquid: '#facc15', icon: '🍜', price: 12000, kind: 'stir_noodle' },
];

const CUSTOMER_POOL = [
  { name: 'Mas Doni', shirt: '#16a34a', hair: '#1c1917', skin: '#c68d65', pants: '#1e293b' },
  { name: 'Tiara', shirt: '#eab308', hair: '#3b2f2f', skin: '#e0b08a', pants: '#18181b' },
  { name: 'Rizky', shirt: '#0284c7', hair: '#1c1917', skin: '#d9a47e', pants: '#1e293b' },
  { name: 'Mbak Sari', shirt: '#ec4899', hair: '#292524', skin: '#e0b08a', pants: '#334155' },
  { name: 'Pak Budi', shirt: '#6366f1', hair: '#475569', skin: '#c68d65', pants: '#0f172a' },
  { name: 'Bimo', shirt: '#f97316', hair: '#292524', skin: '#deb089', pants: '#334155' },
  { name: 'Putri', shirt: '#a855f7', hair: '#1c1917', skin: '#e0b08a', pants: '#1e293b' },
  { name: 'Cak Hendro', shirt: '#0d9488', hair: '#1c1917', skin: '#c68d65', pants: '#1e293b' },
];

const DIFFICULTIES = [
  { id: 'easy', label: 'Santai', badge: 'Tip 1×', icon: '☕', color: '#22c55e', bg: 'rgba(34,197,94,0.12)', btnText: '#052e16', baseSec: 10, perItemSec: 14, mult: 1.0 },
  { id: 'normal', label: 'Normal', badge: 'Tip 1.25×', icon: '⚡', color: '#facc15', bg: 'rgba(250,204,21,0.12)', btnText: '#18181b', baseSec: 7, perItemSec: 10, mult: 1.25 },
  { id: 'hard', label: 'Ngebut', badge: 'Tip 1.6×', icon: '🔥', color: '#ef4444', bg: 'rgba(239,68,68,0.12)', btnText: '#ffffff', baseSec: 5, perItemSec: 6.5, mult: 1.6 },
];

export class BaristaGame {
  constructor(sound, onFinish) {
    this.sound = sound;
    this.onFinish = onFinish;
    this.active = false;
    this.choosingDifficulty = false;
    this.difficulty = DIFFICULTIES[1]; // default: Normal
    this.gameOver = false;
    this.time = 0;

    this.servedCustomers = 0;
    this.servedItems = 0;
    this.earned = 0;
    this.penaltyTotal = 0;
    this.strikes = 0;
    this.maxStrikes = 3;

    this.customers = [];
    this.selectedId = null;
    this.hoveredCustomerId = null;
    this.hoveredMenuId = null;
    this.onboardingStep = 0; // 0 = done, 1 = click customer, 2 = click menu
    this.nextCid = 1;

    // Prep cutscene state
    this.prep = null; // { recipe, targetId, progress, duration }
    this.popups = []; // floating text feedbacks
    this.flashAlpha = 0;
    this.flashColor = '#22c55e';

    // Hitboxes computed on render for click handling
    this.customerBoxes = [];
    this.menuBoxes = [];
    this.diffBoxes = [];
    this.exitBox = null;
    this.restartBox = null;
    this.overExitBox = null;
  }

  start(selectedDiff = null) {
    this.active = true;
    this.gameOver = false;
    this.time = 0;
    this.servedCustomers = 0;
    this.servedItems = 0;
    this.earned = 0;
    this.penaltyTotal = 0;
    this.strikes = 0;
    this.customers = [];
    this.selectedId = null;
    this.prep = null;
    this.popups = [];
    this.flashAlpha = 0;
    if (selectedDiff) {
      this.difficulty = selectedDiff;
      this.choosingDifficulty = false;
      this.onboardingStep = 1;
      this.spawnWave();
    } else {
      this.choosingDifficulty = true;
      this.onboardingStep = 0;
    }
  }

  stop() {
    this.active = false;
    this.prep = null;
  }

  spawnWave() {
    const count = 1 + Math.floor(Math.random() * 3); // 1 to 3 customers in queue!
    const slots = count === 1 ? [0.5] : count === 2 ? [0.34, 0.66] : [0.22, 0.5, 0.78];
    const usedNames = new Set();

    slots.forEach((slotX, idx) => {
      let tpl;
      do {
        tpl = CUSTOMER_POOL[Math.floor(Math.random() * CUSTOMER_POOL.length)];
      } while (usedNames.has(tpl.name) && usedNames.size < CUSTOMER_POOL.length);
      usedNames.add(tpl.name);

      const orderCount = 1 + Math.floor(Math.random() * 3); // 1 to 3 items per customer!
      const orders = [];
      for (let i = 0; i < orderCount; i++) {
        orders.push(BARISTA_RECIPES[Math.floor(Math.random() * BARISTA_RECIPES.length)]);
      }

      const maxPatience = Math.round(this.difficulty.baseSec + orderCount * this.difficulty.perItemSec);
      const startX = idx % 2 === 0 ? -0.15 - idx * 0.12 : 1.15 + idx * 0.12;
      this.customers.push({
        id: this.nextCid++,
        ...tpl,
        x: startX,
        targetX: slotX,
        orders,
        patience: maxPatience,
        maxPatience,
        state: 'walking_in', // 'walking_in' | 'waiting' | 'happy_leave' | 'sad_leave'
        walkPhase: Math.random() * 6,
        happyTimer: 0,
      });
    });
  }

  update(dt) {
    if (!this.active) return;
    this.time += dt;
    if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.2);

    if (this.choosingDifficulty) return;

    // Update customers walking, waiting timer & leaving
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      if (c.state === 'walking_in') {
        const diff = c.targetX - c.x;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 0.42);
        c.x += step;
        c.walkPhase += dt * 10;
        if (Math.abs(c.targetX - c.x) < 0.004) {
          c.x = c.targetX;
          c.state = 'waiting';
        }
      } else if (c.state === 'waiting' && !this.gameOver) {
        // Count down per-customer order timer (pause gently during prep cutscene!)
        if (!this.prep) {
          c.patience -= dt;
          if (c.patience <= 0) {
            c.patience = 0;
            c.state = 'sad_leave';
            c.happyTimer = 0;
            if (this.selectedId === c.id) this.selectedId = null;
            this.strikes += 1;
            const fine = 5000;
            this.earned -= fine;
            this.penaltyTotal += fine;
            this.flashColor = '#ef4444';
            this.flashAlpha = 0.34;
            if (this.sound) this.sound.playClick();
            this.popups.push({
              text: `✗ Kelamaan! Kabur (-Rp ${fine.toLocaleString('id-ID')})`,
              x: c.targetX,
              y: 0,
              color: '#f87171',
              life: 1.6,
            });
            if (this.strikes >= this.maxStrikes) {
              this.gameOver = true;
              this.selectedId = null;
            }
          }
        }
      } else if (c.state === 'happy_leave' || c.state === 'sad_leave') {
        c.happyTimer += dt;
        if (c.happyTimer > 0.55) {
          c.x += dt * 0.6;
          c.walkPhase += dt * 12;
          if (c.x > 1.25) {
            if (this.selectedId === c.id) this.selectedId = null;
            this.customers.splice(i, 1);
          }
        }
      }
    }

    // Spawn next wave when all waiting customers are finished
    const activeWaiting = this.customers.filter((c) => c.state === 'waiting' || c.state === 'walking_in');
    if (!this.gameOver && activeWaiting.length === 0 && !this.prep) {
      this.spawnWave();
    }

    // Update active prep cutscene
    if (this.prep) {
      this.prep.progress += dt / this.prep.duration;
      if (this.prep.progress >= 1) {
        this.finishPrep();
      }
    }

    // Update floating feedback popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const p = this.popups[i];
      p.life -= dt;
      p.y -= dt * 42;
      if (p.life <= 0) this.popups.splice(i, 1);
    }
  }

  finishPrep() {
    const { recipe, targetId } = this.prep;
    this.prep = null;
    const customer = this.customers.find((c) => c.id === targetId && c.state === 'waiting');
    if (!customer) return;

    const matchIdx = customer.orders.findIndex((o) => o.id === recipe.id);
    if (matchIdx >= 0) {
      // CORRECT! Apply difficulty tip multiplier
      const payout = Math.round((recipe.price * this.difficulty.mult) / 500) * 500;
      customer.orders.splice(matchIdx, 1);
      this.servedItems += 1;
      this.earned += payout;
      this.flashColor = '#22c55e';
      this.flashAlpha = 0.25;
      if (this.sound) this.sound.playCoin();
      this.popups.push({
        text: `✓ ${recipe.short} +Rp ${payout.toLocaleString('id-ID')}`,
        x: customer.targetX,
        y: 0,
        color: '#4ade80',
        life: 1.35,
      });

      if (customer.orders.length === 0) {
        this.servedCustomers += 1;
        customer.state = 'happy_leave';
        customer.happyTimer = 0;
        if (this.selectedId === customer.id) this.selectedId = null;
        if (this.sound) this.sound.playComplete();
        this.popups.push({
          text: `★ Makasih lur!`,
          x: customer.targetX,
          y: -24,
          color: '#fde047',
          life: 1.4,
        });
      }
    } else {
      // WRONG! Must refund/pay penalty, 3x wrong = Game Over!
      this.strikes += 1;
      const fine = recipe.price;
      this.earned -= fine;
      this.penaltyTotal += fine;
      this.flashColor = '#ef4444';
      this.flashAlpha = 0.36;
      if (this.sound) this.sound.playClick();
      this.popups.push({
        text: `✗ SALAH! Ganti Rugi -Rp ${fine.toLocaleString('id-ID')}`,
        x: customer.targetX,
        y: 0,
        color: '#f87171',
        life: 1.6,
      });

      if (this.strikes >= this.maxStrikes) {
        this.gameOver = true;
        this.selectedId = null;
      }
    }
  }

  handlePointerMove(sx, sy) {
    if (!this.active) return 'default';
    const hit = (box) =>
      box && sx >= box.x && sx <= box.x + box.w && sy >= box.y && sy <= box.y + box.h;

    this.hoveredCustomerId = null;
    this.hoveredMenuId = null;

    if (this.choosingDifficulty) {
      return this.diffBoxes.some((db) => hit(db.box)) || hit(this.exitBox) ? 'pointer' : 'default';
    }
    if (this.gameOver) {
      return hit(this.restartBox) || hit(this.overExitBox) || hit(this.exitBox) ? 'pointer' : 'default';
    }
    if (hit(this.exitBox)) return 'pointer';
    if (this.prep) return 'default';

    for (const cb of this.customerBoxes) {
      if (hit(cb.box)) {
        const c = this.customers.find((cu) => cu.id === cb.id && cu.state === 'waiting');
        if (c) {
          this.hoveredCustomerId = c.id;
          return 'pointer';
        }
      }
    }
    for (const mb of this.menuBoxes) {
      if (hit(mb.box)) {
        this.hoveredMenuId = mb.id;
        return 'pointer';
      }
    }
    return 'default';
  }

  handleClick(sx, sy) {
    if (!this.active) return;

    const hit = (box) =>
      box && sx >= box.x && sx <= box.x + box.w && sy >= box.y && sy <= box.y + box.h;

    if (hit(this.exitBox)) {
      this.exitGame();
      return;
    }

    if (this.choosingDifficulty) {
      for (const db of this.diffBoxes) {
        if (hit(db.box)) {
          const picked = DIFFICULTIES.find((d) => d.id === db.id);
          if (picked) {
            if (this.sound) this.sound.playClick();
            this.start(picked);
          }
          return;
        }
      }
      return;
    }

    if (this.gameOver) {
      if (hit(this.restartBox)) {
        if (this.sound) this.sound.playClick();
        this.start();
        return;
      }
      if (hit(this.overExitBox)) {
        this.exitGame();
      }
      return;
    }

    if (this.prep) return; // Wait for current prep cutscene to finish

    // 1. Check customer click first (must click customer to serve them!)
    for (const cb of this.customerBoxes) {
      if (hit(cb.box)) {
        const c = this.customers.find((cu) => cu.id === cb.id && cu.state === 'waiting');
        if (c) {
          this.selectedId = c.id;
          if (this.onboardingStep === 1) this.onboardingStep = 2;
          if (this.sound) this.sound.playClick();
          return;
        }
      }
    }

    // 2. Check bottom menu item button click
    for (const mb of this.menuBoxes) {
      if (hit(mb.box)) {
        const selected = this.customers.find((cu) => cu.id === this.selectedId && cu.state === 'waiting');
        if (!selected) {
          this.popups.push({
            text: 'Klik pembeli dulu di depan bar!',
            x: 0.5,
            y: -10,
            color: '#fde047',
            life: 1.25,
          });
          if (this.sound) this.sound.playClick();
          return;
        }
        // Start short prep cutscene!
        const recipe = BARISTA_RECIPES.find((r) => r.id === mb.id);
        if (recipe) {
          if (this.onboardingStep === 2) this.onboardingStep = 0;
          this.prep = {
            recipe,
            targetId: selected.id,
            progress: 0,
            duration: 0.9,
          };
          if (this.sound) this.sound.playPour ? this.sound.playPour() : this.sound.playClick();
        }
        return;
      }
    }
  }

  exitGame() {
    this.stop();
    if (this.onFinish) {
      this.onFinish(this.servedCustomers, this.servedItems, this.earned, this.penaltyTotal);
    }
  }

  // Draw rounded capsule character matching our game's signature 2.5D style (Photo 1!)
  drawCapsuleCharacter(ctx, cx, footY, scale, c, isSelected, walkBob, smile) {
    ctx.save();
    ctx.translate(cx, footY);
    ctx.scale(scale, scale);

    // Selection or hover ground shadow ring
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.fill();
    if (isSelected) {
      const pulse = 0.65 + 0.35 * Math.sin(this.time * 7);
      ctx.strokeStyle = `rgba(74, 222, 128, ${pulse.toFixed(2)})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(0, 0, 31, 11.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (c.isHovered) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.95)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 30, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const bob = walkBob;

    // Legs (2 dark capsule legs)
    ctx.fillStyle = c.pants || '#334155';
    this.roundRect(ctx, -11, -24 + bob * 0.4, 9, 23, 4.5);
    ctx.fill();
    this.roundRect(ctx, 2, -24 - bob * 0.4, 9, 23, 4.5);
    ctx.fill();

    // Torso (rounded capsule shirt)
    ctx.fillStyle = c.shirt || '#f97316';
    this.roundRect(ctx, -16, -62 + bob, 32, 41, 10);
    ctx.fill();

    // Arms (2 peach capsule arms)
    ctx.fillStyle = c.skin || '#deb089';
    this.roundRect(ctx, -25, -58 + bob, 9, 28, 4.5);
    ctx.fill();
    this.roundRect(ctx, 16, -58 + bob, 9, 28, 4.5);
    ctx.fill();

    // Head (circle)
    ctx.fillStyle = c.skin || '#deb089';
    ctx.beginPath();
    ctx.arc(0, -76 + bob, 16, 0, Math.PI * 2);
    ctx.fill();

    // Rounded Hair Cap (exact match to Photo 1!)
    ctx.fillStyle = c.hair || '#3b2f2f';
    ctx.beginPath();
    ctx.arc(0, -77 + bob, 16.4, Math.PI * 1.02, Math.PI * 1.98, false);
    ctx.closePath();
    ctx.fill();

    // Eyes (two dark dots or happy arcs!)
    ctx.fillStyle = '#18181b';
    if (smile) {
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-5.5, -73 + bob, 3, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(5.5, -73 + bob, 3, Math.PI * 1.1, Math.PI * 1.9);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(-5.5, -73 + bob, 2.3, 0, Math.PI * 2);
      ctx.arc(5.5, -73 + bob, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawPrepCutscene(ctx, w, h, counterY) {
    if (!this.prep) return;
    const { recipe, progress } = this.prep;
    const cx = w * 0.5;
    const cy = counterY + 12;

    ctx.save();
    // Soft dark spotlight behind cup/pot
    ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
    this.roundRect(ctx, cx - 115, cy - 112, 230, 142, 18);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (recipe.kind === 'pour_ice') {
      // Tall glass filling with Es Teh / Jossu / Nutrisari + dropping ice cubes!
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      this.roundRect(ctx, cx - 26, cy - 82, 52, 74, 8);
      ctx.fill();
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      const fillH = Math.min(66, Math.max(4, progress * 68));
      ctx.fillStyle = recipe.liquid;
      this.roundRect(ctx, cx - 23, cy - 11 - fillH, 46, fillH, 5);
      ctx.fill();

      // Ice cubes dropping in!
      const iceDrop = Math.min(1, progress * 1.8);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.9)';
      ctx.fillRect(cx - 14, cy - 82 + iceDrop * 24, 12, 12);
      ctx.fillRect(cx + 3, cy - 90 + iceDrop * 38, 11, 11);

      // Pouring stream from top
      if (progress < 0.78) {
        ctx.fillStyle = recipe.liquid;
        ctx.fillRect(cx - 4, cy - 108, 8, 96 - fillH);
      }
    } else if (recipe.kind === 'stir_noodle') {
      // Boiling pot + swirling noodles + chopsticks stirring!
      ctx.fillStyle = '#475569';
      this.roundRect(ctx, cx - 44, cy - 58, 88, 48, 12);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(cx, cy - 56, 39, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // Animated stirring noodles
      const sx = Math.cos(progress * Math.PI * 7) * 14;
      const sy = Math.sin(progress * Math.PI * 7) * 4;
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx + sx, cy - 56 + sy);
      ctx.lineTo(cx + sx + 22, cy - 102);
      ctx.stroke();

      // Rising steam
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(cx - 18 + i * 18, cy - 72 - ((progress * 45 + i * 12) % 28), 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (recipe.kind === 'blend') {
      // Pop Ice spinning blender cup!
      const shake = Math.sin(progress * Math.PI * 20) * 3;
      ctx.fillStyle = 'rgba(255,255,255,0.28)';
      this.roundRect(ctx, cx - 26 + shake, cy - 84, 52, 74, 10);
      ctx.fill();
      ctx.fillStyle = recipe.liquid;
      this.roundRect(ctx, cx - 22 + shake, cy - 64, 44, 50, 7);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(cx + shake, cy - 42, 12, progress * 14, progress * 14 + Math.PI * 1.4);
      ctx.stroke();
    } else {
      // Hot coffee mug + stirring spoon + steam!
      ctx.fillStyle = '#f8fafc';
      this.roundRect(ctx, cx - 26, cy - 68, 52, 56, 8);
      ctx.fill();
      ctx.fillStyle = recipe.liquid;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 66, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      const sx = Math.cos(progress * Math.PI * 8) * 10;
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx + sx, cy - 65);
      ctx.lineTo(cx + sx + 12, cy - 96);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.arc(cx - 8, cy - 84 - progress * 14, 5, 0, Math.PI * 2);
      ctx.arc(cx + 8, cy - 80 - progress * 18, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Label & progress bar
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    const actionLabel =
      recipe.kind === 'pour_ice'
        ? `Menuang ${recipe.short}...`
        : recipe.kind === 'stir_noodle'
          ? `Ngaduk ${recipe.short}...`
          : recipe.kind === 'blend'
            ? `Blender ${recipe.short}...`
            : `Ngaduk ${recipe.short}...`;
    ctx.fillText(actionLabel, cx, cy + 8);

    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    this.roundRect(ctx, cx - 80, cy + 16, 160, 7, 4);
    ctx.fill();
    ctx.fillStyle = '#4ade80';
    this.roundRect(ctx, cx - 80, cy + 16, Math.max(6, 160 * progress), 7, 4);
    ctx.fill();
    ctx.restore();
  }

  render(ctx, w, h) {
    const counterY = Math.round(h * 0.62);
    const trayTop = Math.round(h * 0.72);

    // 1. Background — Looking out across Warkop STK street / open-air hall
    const skyG = ctx.createLinearGradient(0, 0, 0, counterY);
    skyG.addColorStop(0, '#0f172a');
    skyG.addColorStop(0.45, '#1e293b');
    skyG.addColorStop(1, '#334155');
    ctx.fillStyle = skyG;
    ctx.fillRect(0, 0, w, counterY);

    // Warm yellow STK ceiling beam & Edison bulbs
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, 58);
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 58, w, 8);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 66, w, 10);

    // Hanging kopi sachets along the top rack!
    const sachetColors = ['#dc2626', '#facc15', '#16a34a', '#a21caf', '#ea580c', '#0284c7', '#f59e0b', '#78350f'];
    const rackCount = Math.max(8, Math.floor(w / 95));
    for (let i = 0; i < rackCount; i++) {
      const sx = (i + 0.5) * (w / rackCount);
      ctx.fillStyle = sachetColors[i % sachetColors.length];
      this.roundRect(ctx, sx - 12, 76, 24, 30, 3);
      ctx.fill();
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Subtle background Surabaya warkop paving horizon
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, counterY - 96, w, 96);
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 64) {
      ctx.beginPath();
      ctx.moveTo(gx, counterY - 96);
      ctx.lineTo(gx, counterY);
      ctx.stroke();
    }

    // Warm yellow side pillars framing POV view
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 76, 18, counterY - 76);
    ctx.fillRect(w - 18, 76, 18, counterY - 76);

    // 2. Customers queuing across the counter (Capsule Characters matching Photo 1!)
    this.customerBoxes = [];
    const charScale = Math.max(1.05, Math.min(1.55, h / 560));
    const footY = counterY + 8;
    for (const c of this.customers) {
      const cx = c.x * w;
      const isSelected = this.selectedId === c.id;
      const isHovered = this.hoveredCustomerId === c.id && c.state === 'waiting';
      c.isHovered = isHovered;
      const walkBob =
        c.state === 'walking_in' || c.state === 'happy_leave' || c.state === 'sad_leave'
          ? Math.sin(c.walkPhase) * 3.5
          : Math.sin(this.time * 2.2 + c.id) * 1.2;
      const smile = c.state === 'happy_leave';
      const liftY = isHovered && !isSelected ? -4 : 0;
      this.drawCapsuleCharacter(ctx, cx, footY + liftY, charScale, c, isSelected, walkBob, smile);

      // Clickable hitbox
      const hw = 44 * charScale;
      const hh = 104 * charScale;
      this.customerBoxes.push({ id: c.id, box: { x: cx - hw, y: footY - hh, w: hw * 2, h: hh + 10 } });

      // Clear hover pill right above character feet
      if (isHovered && !isSelected) {
        ctx.save();
        ctx.fillStyle = '#facc15';
        this.roundRect(ctx, cx - 54, footY - 12, 108, 22, 11);
        ctx.fill();
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#18181b';
        ctx.font = '800 10.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Klik untuk layani', cx, footY - 1);
        ctx.restore();
      }

      // White Order Speech Bubble above waiting customers
      if (c.state === 'waiting' && c.orders.length > 0) {
        const bw = Math.max(182, c.orders.length * 88 + 20);
        const bh = 74;
        const bx = cx - bw * 0.5;
        const by = footY - 114 * charScale - bh;

        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = isSelected ? '#22c55e' : isHovered ? '#facc15' : '#18181b';
        ctx.lineWidth = isSelected || isHovered ? 3.5 : 2.2;
        this.roundRect(ctx, bx, by, bw, bh, 14);
        ctx.fill();
        ctx.stroke();

        // Large, clear name pill on top-left (never collides with timer!)
        ctx.fillStyle = isSelected ? '#16a34a' : '#18181b';
        this.roundRect(ctx, bx + 8, by - 14, Math.min(bw - 66, 122), 24, 12);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const nameW = Math.min(bw - 66, 122);
        ctx.fillText(isSelected ? `▶ ${c.name}` : c.name, bx + 8 + nameW * 0.5, by - 2);

        // Draw ordered items inside bubble
        const slotW = (bw - 20) / c.orders.length;
        c.orders.forEach((o, i) => {
          const ox = bx + 10 + slotW * (i + 0.5);
          const oy = by + bh * 0.52;
          ctx.font = '24px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(o.icon, ox, oy - 7);
          ctx.fillStyle = '#18181b';
          ctx.font = '800 11.5px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(o.short, ox, oy + 14);
        });

        // Thicker per-customer patience timer bar right below bubble
        const pct = Math.max(0, Math.min(1, c.patience / Math.max(1, c.maxPatience)));
        const tBarW = bw - 20;
        const tBarX = bx + 10;
        const tBarY = by + bh - 10;
        ctx.fillStyle = '#e2e8f0';
        this.roundRect(ctx, tBarX, tBarY, tBarW, 7, 3.5);
        ctx.fill();
        ctx.fillStyle = pct > 0.5 ? '#22c55e' : pct > 0.25 ? '#f59e0b' : '#ef4444';
        this.roundRect(ctx, tBarX, tBarY, Math.max(4, tBarW * pct), 7, 3.5);
        ctx.fill();

        // Large, crisp seconds badge on top-right corner of bubble
        const sec = Math.ceil(c.patience);
        ctx.fillStyle = pct > 0.25 ? '#0f172a' : '#dc2626';
        this.roundRect(ctx, bx + bw - 50, by - 14, 46, 24, 12);
        ctx.fill();
        ctx.fillStyle = pct > 0.25 ? '#fde047' : '#ffffff';
        ctx.font = '800 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${sec}d`, bx + bw - 27, by - 2);
        ctx.restore();
      }
    }

    // 3. First-Person Wooden Warkop STK Counter Top
    const deskG = ctx.createLinearGradient(0, counterY, 0, trayTop);
    deskG.addColorStop(0, '#b45309');
    deskG.addColorStop(0.25, '#d97706');
    deskG.addColorStop(1, '#78350f');
    ctx.fillStyle = deskG;
    ctx.fillRect(0, counterY, w, trayTop - counterY);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, counterY, w, 6);

    // Subtle instruction text on counter
    ctx.fillStyle = 'rgba(254, 243, 199, 0.92)';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    const hintText = this.selectedId
      ? 'Klik menu minuman / Indomie di bawah untuk mulai meracik!'
      : '👆 Klik pembeli dulu di depan bar untuk melayani pesanannya!';
    ctx.fillText(hintText, w * 0.5, counterY + Math.max(24, (trayTop - counterY) * 0.58));

    // 4. Bottom Prep Tray with 8 Drink/Food Buttons
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, trayTop, w, h - trayTop);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, trayTop, w, 4);

    this.menuBoxes = [];
    const cols = w < 640 ? 4 : 8;
    const rows = Math.ceil(BARISTA_RECIPES.length / cols);
    const padX = Math.max(12, Math.min(48, w * 0.04));
    const gap = 10;
    const areaW = w - padX * 2;
    const areaH = h - trayTop - 24;
    const btnW = (areaW - gap * (cols - 1)) / cols;
    const btnH = Math.min(118, (areaH - gap * (rows - 1)) / rows);
    const startY = trayTop + (h - trayTop - (btnH * rows + gap * (rows - 1))) * 0.5 + 2;

    BARISTA_RECIPES.forEach((r, idx) => {
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const bx = padX + col * (btnW + gap);
      const by = startY + row * (btnH + gap);

      const isBtnHover = this.hoveredMenuId === r.id;
      ctx.save();
      ctx.fillStyle = isBtnHover ? '#334155' : '#1e293b';
      this.roundRect(ctx, bx, by + (isBtnHover ? -3 : 0), btnW, btnH, 12);
      ctx.fill();
      ctx.strokeStyle = isBtnHover ? '#4ade80' : this.selectedId ? '#facc15' : 'rgba(255,255,255,0.16)';
      ctx.lineWidth = isBtnHover ? 2.6 : this.selectedId ? 2 : 1.5;
      ctx.stroke();

      // Colored accent bar
      ctx.fillStyle = r.color;
      this.roundRect(ctx, bx + 8, by + 8, btnW - 16, 6, 3);
      ctx.fill();

      ctx.font = `${Math.min(34, Math.max(22, btnH * 0.36))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(r.icon, bx + btnW * 0.5, by + btnH * 0.44);

      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(r.short, bx + btnW * 0.5, by + btnH * 0.72);

      ctx.fillStyle = '#fde047';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillText(`Rp ${(r.price / 1000).toFixed(0)}rb`, bx + btnW * 0.5, by + btnH * 0.87);
      ctx.restore();

      this.menuBoxes.push({ id: r.id, box: { x: bx, y: by, w: btnW, h: btnH } });
    });

    // 5. Top HUD Bar (Money, Served, Strikes 0/3, Exit)
    ctx.save();
    ctx.fillStyle = '#18181b';
    ctx.font = '900 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('☕ BARISTA POV · WARKOP STK', 20, 29);

    // Stats pills
    const midX = w * 0.5;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    this.roundRect(ctx, midX - 205, 11, 410, 36, 10);
    ctx.fill();
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#4ade80';
    ctx.fillText(`Dilayani: ${this.servedCustomers}`, midX - 135, 29);
    ctx.fillStyle = this.earned >= 0 ? '#fde047' : '#f87171';
    ctx.fillText(`Kas: ${this.earned >= 0 ? '+' : ''}Rp ${this.earned.toLocaleString('id-ID')}`, midX, 29);
    ctx.fillStyle = this.strikes > 0 ? '#f87171' : '#cbd5e1';
    const xs = '✗'.repeat(this.strikes) + '○'.repeat(this.maxStrikes - this.strikes);
    ctx.fillText(`Salah: ${xs}`, midX + 135, 29);

    // Exit button
    this.exitBox = { x: w - 108, y: 12, w: 88, h: 34 };
    ctx.fillStyle = '#dc2626';
    this.roundRect(ctx, this.exitBox.x, this.exitBox.y, this.exitBox.w, this.exitBox.h, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Keluar [ESC]', this.exitBox.x + 44, this.exitBox.y + 17);
    ctx.restore();

    // 6. Active Prep Cutscene Overlay (pouring / stirring / blending)
    this.drawPrepCutscene(ctx, w, h, counterY);

    // 6b. Friendly Onboarding Bubble right after choosing difficulty!
    if (!this.choosingDifficulty && !this.gameOver && !this.prep && this.onboardingStep > 0) {
      const msg =
        this.onboardingStep === 1
          ? '👆 Klik pelanggan untuk melayani pesanannya!'
          : '☕ Sekarang klik menu di bawah sesuai pesanan!';
      const obY = this.onboardingStep === 1 ? 142 : trayTop - 52;
      const pulse = Math.sin(this.time * 5) * 3;
      ctx.save();
      ctx.font = '800 13.5px "Plus Jakarta Sans", sans-serif';
      const tw = ctx.measureText(msg).width;
      const bw = Math.min(w - 32, tw + 36);
      const bh = 38;
      const bx = (w - bw) * 0.5;
      const by = obY + pulse;

      ctx.fillStyle = '#fef08a';
      this.roundRect(ctx, bx, by, bw, bh, 19);
      ctx.fill();
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // Pointer triangle toward customers (step 1) or menu tray (step 2)
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - 8, by + bh);
      ctx.lineTo(w * 0.5 + 8, by + bh);
      ctx.lineTo(w * 0.5, by + bh + 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#18181b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(msg, w * 0.5, by + bh * 0.5 + 0.5);
      ctx.restore();
    }

    // 7. Screen flash on hit/miss
    if (this.flashAlpha > 0.01) {
      ctx.fillStyle = this.flashColor;
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
    }

    // 8. Floating feedback popups
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.font = '900 16px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(p.text, p.x * w + 1.5, counterY - 22 + p.y + 1.5);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x * w, counterY - 22 + p.y);
      ctx.restore();
    }

    // 9. Difficulty Selector Overlay (clean modern cards, no seconds clutter!)
    if (this.choosingDifficulty) {
      this.diffBoxes = [];
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
      ctx.fillRect(0, 0, w, h);

      const pw = Math.min(540, w - 32);
      const ph = 278;
      const px = (w - pw) * 0.5;
      const py = (h - ph) * 0.5;

      ctx.fillStyle = '#0f172a';
      this.roundRect(ctx, px, py, pw, ph, 20);
      ctx.fill();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Pilih Level Shift Barista', w * 0.5, py + 40);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '600 12.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('Salah racik atau pembeli kelamaan 3× = Game Over', w * 0.5, py + 66);

      const gap = 14;
      const bw = (pw - 52 - gap * 2) / 3;
      const bh = 158;
      DIFFICULTIES.forEach((d, idx) => {
        const bx = px + 26 + idx * (bw + gap);
        const by = py + 94;

        ctx.fillStyle = '#182234';
        this.roundRect(ctx, bx, by, bw, bh, 16);
        ctx.fill();
        ctx.strokeStyle = d.color;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // Soft icon circle
        ctx.fillStyle = d.bg;
        ctx.beginPath();
        ctx.arc(bx + bw * 0.5, by + 36, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = '21px sans-serif';
        ctx.fillText(d.icon, bx + bw * 0.5, by + 37);

        // Title
        ctx.fillStyle = '#f8fafc';
        ctx.font = '900 17px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(d.label, bx + bw * 0.5, by + 76);

        // Clean Tip badge pill
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        this.roundRect(ctx, bx + bw * 0.5 - 38, by + 91, 76, 20, 10);
        ctx.fill();
        ctx.fillStyle = d.color;
        ctx.font = '800 11px "JetBrains Mono", monospace';
        ctx.fillText(d.badge, bx + bw * 0.5, by + 101);

        // Solid CTA button
        ctx.fillStyle = d.color;
        this.roundRect(ctx, bx + 14, by + bh - 38, bw - 28, 28, 9);
        ctx.fill();
        ctx.fillStyle = d.btnText;
        ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Mulai', bx + bw * 0.5, by + bh - 24);

        this.diffBoxes.push({ id: d.id, box: { x: bx, y: by, w: bw, h: bh } });
      });
      ctx.restore();
    }

    // 10. Game Over Panel (3x Wrong)
    if (this.gameOver) {
      ctx.save();
      ctx.fillStyle = 'rgba(2, 6, 23, 0.78)';
      ctx.fillRect(0, 0, w, h);

      const pw = Math.min(420, w - 32);
      const ph = 250;
      const px = (w - pw) * 0.5;
      const py = (h - ph) * 0.5;

      ctx.fillStyle = '#0f172a';
      this.roundRect(ctx, px, py, pw, ph, 18);
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#f87171';
      ctx.font = '900 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('SHIFT BERAKHIR!', w * 0.5, py + 46);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 13.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('3× salah pesanan — kamu harus ganti rugi!', w * 0.5, py + 76);

      ctx.fillStyle = '#fde047';
      ctx.font = '800 15px "JetBrains Mono", monospace';
      ctx.fillText(`Dilayani: ${this.servedCustomers} pembeli (${this.servedItems} menu)`, w * 0.5, py + 114);
      ctx.fillStyle = this.earned >= 0 ? '#4ade80' : '#f87171';
      ctx.fillText(`Total Bersih: ${this.earned >= 0 ? '+' : ''}Rp ${this.earned.toLocaleString('id-ID')}`, w * 0.5, py + 140);
      ctx.fillStyle = '#fca5a5';
      ctx.fillText(`Total Ganti Rugi: -Rp ${this.penaltyTotal.toLocaleString('id-ID')}`, w * 0.5, py + 164);

      this.restartBox = { x: px + 24, y: py + 188, w: pw * 0.5 - 30, h: 42 };
      this.overExitBox = { x: px + pw * 0.5 + 6, y: py + 188, w: pw * 0.5 - 30, h: 42 };

      ctx.fillStyle = '#22c55e';
      this.roundRect(ctx, this.restartBox.x, this.restartBox.y, this.restartBox.w, this.restartBox.h, 10);
      ctx.fill();
      ctx.fillStyle = '#052e16';
      ctx.font = '800 13.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('🔄 Main Lagi', this.restartBox.x + this.restartBox.w * 0.5, this.restartBox.y + 22);

      ctx.fillStyle = '#334155';
      this.roundRect(ctx, this.overExitBox.x, this.overExitBox.y, this.overExitBox.w, this.overExitBox.h, 10);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillText('Keluar', this.overExitBox.x + this.overExitBox.w * 0.5, this.overExitBox.y + 22);
      ctx.restore();
    }
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
}
