// Full-Screen POV Order Screen — Warkop STK (Matches Barista POV + Live Multiplayer Presence!)
import { BARISTA_RECIPES } from './barista.js';

export class OrderPovScreen {
  constructor(sound, onOrderItem, onExit) {
    this.sound = sound;
    this.onOrderItem = onOrderItem;
    this.onExit = onExit;
    this.active = false;
    this.time = 0;
    this.shopName = 'Warkop STK';
    this.baristaName = 'Bang Dimas';
    this.hoveredMenuId = null;
    this.menuBoxes = [];
    this.exitBox = null;
    this.popups = [];
    this.lastOrdered = null; // { name, icon, timer }
    // Animated cashier fetch & serve scene: { recipe, targetX, phase: 'walk_to'|'grab'|'walk_back'|'serve', t }
    this.scene = null;
    this.cashierX = 0.5;
    this.cashierWalkPhase = 0;
  }

  start(state) {
    this.active = true;
    this.time = 0;
    this.popups = [];
    this.lastOrdered = null;
    this.scene = null;
    this.cashierX = 0.5;
    this.cashierWalkPhase = 0;
    this.hoveredMenuId = null;
    const isKenj = state.activeInterior?.id === 'warung_stk_kenjeran';
    this.shopName = isKenj ? 'STK Cabang Kenjeran' : 'STK Sidosermo';
    this.address = isKenj ? 'Jl. Kenjeran No. 329 Surabaya' : 'Jl. Sidosermo Airdas No. A 27 Surabaya';
    this.baristaName = isKenj ? 'Mas Arief' : 'Bang Dimas';
    state.player.ordering = true;
    document.body.classList.add('is-barista');
  }

  stop(state) {
    this.active = false;
    if (state?.player) state.player.ordering = false;
    document.body.classList.remove('is-barista');
  }

  update(dt) {
    if (!this.active) return;
    this.time += dt;
    if (this.lastOrdered) {
      this.lastOrdered.timer -= dt;
      if (this.lastOrdered.timer <= 0) this.lastOrdered = null;
    }

    // Update animated cashier fetch & serve scene
    if (this.scene) {
      this.scene.t += dt;
      const s = this.scene;
      if (s.phase === 'walk_to') {
        const diff = s.targetX - this.cashierX;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 0.36);
        this.cashierX += step;
        this.cashierWalkPhase += dt * 10;
        if (Math.abs(s.targetX - this.cashierX) < 0.01) {
          this.cashierX = s.targetX;
          s.phase = 'grab';
          s.t = 0;
        }
      } else if (s.phase === 'grab') {
        if (s.t >= 1.05) {
          s.phase = 'walk_back';
          s.t = 0;
        }
      } else if (s.phase === 'walk_back') {
        const diff = 0.5 - this.cashierX;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), dt * 0.36);
        this.cashierX += step;
        this.cashierWalkPhase += dt * 10;
        if (Math.abs(0.5 - this.cashierX) < 0.01) {
          this.cashierX = 0.5;
          s.phase = 'serve';
          s.t = 0;
          if (this.sound) this.sound.playComplete();
        }
      } else if (s.phase === 'serve') {
        if (s.t >= 1.6) {
          this.scene = null;
        }
      }
    }

    for (let i = this.popups.length - 1; i >= 0; i--) {
      this.popups[i].life -= dt;
      this.popups[i].y -= dt * 36;
      if (this.popups[i].life <= 0) this.popups.splice(i, 1);
    }
  }

  handlePointerMove(sx, sy) {
    if (!this.active) return 'default';
    const hit = (box) =>
      box && sx >= box.x && sx <= box.x + box.w && sy >= box.y && sy <= box.y + box.h;
    this.hoveredMenuId = null;
    if (hit(this.exitBox)) return 'pointer';
    for (const mb of this.menuBoxes) {
      if (hit(mb.box)) {
        this.hoveredMenuId = mb.id;
        return 'pointer';
      }
    }
    return 'default';
  }

  handleClick(sx, sy, state) {
    if (!this.active) return;
    const hit = (box) =>
      box && sx >= box.x && sx <= box.x + box.w && sy >= box.y && sy <= box.y + box.h;

    if (hit(this.exitBox)) {
      if (this.sound) this.sound.playClick();
      this.stop(state);
      if (this.onExit) this.onExit();
      return;
    }

    for (const mb of this.menuBoxes) {
      if (hit(mb.box)) {
        const recipe = BARISTA_RECIPES.find((r) => r.id === mb.id);
        if (!recipe) return;
        const ok = this.onOrderItem ? this.onOrderItem(recipe) : false;
        if (ok) {
          this.lastOrdered = { name: recipe.short, icon: recipe.icon, timer: 2.2 };
          // Trigger animated cashier fetch & serve scene!
          const isIceOrder =
            recipe.id === 'es_teh' ||
            recipe.id === 'goodday' ||
            recipe.id === 'pop_ice' ||
            recipe.id === 'jossu' ||
            recipe.id === 'nutrisari';
          const targetX =
            recipe.id === 'indomie'
              ? 0.09 // Walk left to RAK INDOMIE
              : isIceOrder
                ? 0.88 // Walk right to ES BATU cooler box!
                : 0.36 + Math.random() * 0.28; // Grab sachet from center wall!
          this.scene = {
            recipe,
            targetX,
            isIceOrder,
            phase: 'walk_to',
            t: 0,
            kindLabel:
              recipe.id === 'indomie'
                ? 'Ambil Indomie di rak kiri...'
                : isIceOrder
                  ? 'Ambil es batu di box kanan...'
                  : 'Ambil sachet di rak belakang...',
          };
          this.popups.push({
            text: `✓ ${recipe.short} masuk Tas! (-Rp ${recipe.price.toLocaleString('id-ID')})`,
            color: '#4ade80',
            y: 0,
            life: 1.35,
          });
        } else {
          this.popups.push({
            text: `Uang kurang! Butuh Rp ${recipe.price.toLocaleString('id-ID')}`,
            color: '#f87171',
            y: 0,
            life: 1.35,
          });
        }
        return;
      }
    }
  }

  drawCapsule(ctx, cx, footY, scale, c, isBarista = false, walkBob = 0, reachUp = false, heldItem = null) {
    ctx.save();
    ctx.translate(cx, footY);
    ctx.scale(scale, scale);

    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.fill();

    const bob = walkBob;

    ctx.fillStyle = c.pants || '#1e293b';
    this.roundRect(ctx, -11, -24 + bob * 0.35, 9, 23, 4.5);
    ctx.fill();
    this.roundRect(ctx, 2, -24 - bob * 0.35, 9, 23, 4.5);
    ctx.fill();

    ctx.fillStyle = c.shirt || '#f97316';
    this.roundRect(ctx, -16, -62 + bob, 32, 41, 10);
    ctx.fill();

    if (isBarista) {
      // Yellow STK apron!
      ctx.fillStyle = '#facc15';
      this.roundRect(ctx, -10, -48 + bob, 20, 26, 4);
      ctx.fill();
    }

    ctx.fillStyle = c.skin || '#deb089';
    this.roundRect(ctx, -25, -58 + bob, 9, 28, 4.5);
    ctx.fill();
    if (reachUp) {
      // Right arm reaching up to grab sachet / Indomie / ice!
      this.roundRect(ctx, 14, -84 + bob, 9, 30, 4.5);
      ctx.fill();
    } else {
      this.roundRect(ctx, 16, -58 + bob, 9, 28, 4.5);
      ctx.fill();
    }

    ctx.beginPath();
    ctx.arc(0, -76 + bob, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = c.hair || '#1c1917';
    ctx.beginPath();
    ctx.arc(0, -77 + bob, 16.4, Math.PI * 1.02, Math.PI * 1.98, false);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(-5.5, -73 + bob, 2.3, 0, Math.PI * 2);
    ctx.arc(5.5, -73 + bob, 2.3, 0, Math.PI * 2);
    ctx.fill();

    // Show held sachet / Indomie / drink icon in hand!
    if (heldItem) {
      ctx.font = '22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(heldItem.icon, reachUp ? 19 : 22, reachUp ? -92 + bob : -54 + bob);
    }
    ctx.restore();
  }

  render(ctx, w, h, state) {
    const counterY = Math.round(h * 0.62);
    const trayTop = Math.round(h * 0.72);

    // 1. Authentic Warkop STK Cashier Background (matching real STK photo!)
    // Bright warm yellow back wall
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, w, counterY);
    // Subtle warm wall shading at bottom near counter
    const wallShade = ctx.createLinearGradient(0, counterY - 90, 0, counterY);
    wallShade.addColorStop(0, 'rgba(180, 120, 0, 0)');
    wallShade.addColorStop(1, 'rgba(146, 64, 14, 0.22)');
    ctx.fillStyle = wallShade;
    ctx.fillRect(0, counterY - 90, w, 90);

    // Top corrugated galvanized roof edge
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, w, 58);
    ctx.fillStyle = 'rgba(71,85,105,0.22)';
    for (let rx = 0; rx < w; rx += 22) {
      ctx.fillRect(rx, 0, 8, 58);
    }

    // Iconic giant yellow fascia banner: "STK" (Sedulur Tunggal Kopi) + black divider + red address bar
    ctx.fillStyle = '#fde047';
    ctx.fillRect(0, 56, w, 56);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 56);
    ctx.lineTo(w, 56);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.min(34, Math.max(20, w * 0.032))}px "Plus Jakarta Sans", sans-serif`;
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#fef9c3';
    ctx.strokeText('"STK" (Sedulur Tunggal Kopi)', w * 0.5, 84);
    ctx.fillStyle = '#18181b';
    ctx.fillText('"STK" (Sedulur Tunggal Kopi)', w * 0.5, 84);

    // Black divider stripe + red address bar
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 112, w, 5);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 117, w, 26);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(this.address || 'Jl. Sidosermo Airdas No. A 27 Surabaya', w * 0.5, 130);

    // Left rack: realistic horizontal stacked INDOMIE packs (red/green/orange stripes + wave!)
    const rackTop = 160;
    const rackH = Math.max(100, counterY - rackTop - 12);
    if (w >= 640) {
      const mieW = Math.min(138, w * 0.145);
      const mieX = 24;
      ctx.fillStyle = '#eab308';
      ctx.fillRect(mieX, rackTop, mieW, rackH);
      ctx.strokeStyle = '#854d0e';
      ctx.lineWidth = 2.2;
      ctx.strokeRect(mieX, rackTop, mieW, rackH);

      // Rack header
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(mieX + 4, rackTop + 4, mieW - 8, 18);
      ctx.fillStyle = '#fef08a';
      ctx.font = '900 10px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('RAK INDOMIE', mieX + mieW * 0.5, rackTop + 13);

      const flavors = [
        { top: '#dc2626', bot: '#facc15', mid: '#ffffff', tag: 'GORENG' },
        { top: '#16a34a', bot: '#facc15', mid: '#ffffff', tag: 'SOTO' },
        { top: '#ea580c', bot: '#fef08a', mid: '#ffffff', tag: 'AYAM' },
        { top: '#dc2626', bot: '#22c55e', mid: '#ffffff', tag: 'KARI' },
      ];
      const innerTop = rackTop + 26;
      const shelves = 4;
      const shelfH = (rackH - 32) / shelves;
      for (let s = 0; s < shelves; s++) {
        const sy = innerTop + s * shelfH;
        const fl = flavors[s % flavors.length];
        // Wooden shelf bar
        ctx.fillStyle = '#713f12';
        ctx.fillRect(mieX + 4, sy + shelfH - 5, mieW - 8, 4);
        // 2x stacked landscape Indomie packs per shelf!
        const cols = 2;
        const pw = (mieW - 18) / cols;
        const ph = (shelfH - 12) * 0.46;
        for (let c = 0; c < cols; c++) {
          for (let st = 0; st < 2; st++) {
            const px = mieX + 7 + c * (pw + 4);
            const py = sy + 2 + st * (ph + 2);
            ctx.fillStyle = fl.top;
            ctx.fillRect(px, py, pw, ph);
            ctx.fillStyle = fl.bot;
            ctx.fillRect(px, py + ph * 0.58, pw, ph * 0.42);
            ctx.fillStyle = fl.mid;
            ctx.fillRect(px + 2, py + ph * 0.3, pw - 4, Math.max(4, ph * 0.28));
            ctx.strokeStyle = 'rgba(24,24,27,0.35)';
            ctx.lineWidth = 1;
            ctx.strokeRect(px, py, pw, ph);
            ctx.fillStyle = '#18181b';
            ctx.font = '900 7px "Plus Jakarta Sans", sans-serif';
            ctx.fillText(fl.tag, px + pw * 0.5, py + ph * 0.45);
          }
        }
      }

      // Right wall framed yellow sign: "PESEN SISAN MBAYAR"
      const signW = Math.min(138, w * 0.145);
      const signX = w - signW - 24;
      const signY = rackTop + 6;
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(signX, signY, signW, 88);
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 3;
      ctx.strokeRect(signX, signY, signW, 88);
      ctx.fillStyle = '#dc2626';
      ctx.font = '900 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('INFO ...!!!', signX + signW * 0.5, signY + 24);
      ctx.fillStyle = '#18181b';
      ctx.font = '900 12.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('PESEN', signX + signW * 0.5, signY + 49);
      ctx.fillText('SISAN MBAYAR', signX + signW * 0.5, signY + 69);

      // Right-lower ICE COOLER BOX ("ES BATU") for iced drinks fetch scene!
      const iceY = counterY - 76;
      const iceActive = this.scene && this.scene.isIceOrder && (this.scene.phase === 'walk_to' || this.scene.phase === 'grab');
      ctx.fillStyle = iceActive ? '#38bdf8' : '#0284c7';
      this.roundRect(ctx, signX, iceY, signW, 68, 8);
      ctx.fill();
      ctx.strokeStyle = iceActive ? '#facc15' : '#0c4a6e';
      ctx.lineWidth = iceActive ? 4 : 2.5;
      ctx.stroke();
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(signX + 4, iceY + 4, signW - 8, 16);
      ctx.fillStyle = '#0369a1';
      ctx.font = '900 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('🧊 ES BATU', signX + signW * 0.5, iceY + 44);
    }

    // Center MASSIVE wall of hanging colorful kopi/sachet rentengan (exact vibe of photo!)
    const wallLeft = w >= 640 ? Math.min(182, w * 0.2) : 20;
    const wallRight = w >= 640 ? w - Math.min(182, w * 0.2) : w - 20;
    const wallW = Math.max(120, wallRight - wallLeft);
    const sachetTop = rackTop;
    const sachetBot = counterY - 8;
    ctx.fillStyle = '#eab308';
    ctx.fillRect(wallLeft - 4, sachetTop - 4, wallW + 8, sachetBot - sachetTop + 8);
    ctx.strokeStyle = '#854d0e';
    ctx.lineWidth = 2;
    ctx.strokeRect(wallLeft - 4, sachetTop - 4, wallW + 8, sachetBot - sachetTop + 8);

    const colPalette = [
      '#dc2626', '#f472b6', '#a855f7', '#38bdf8', '#22c55e',
      '#eab308', '#fb923c', '#78350f', '#e11d48', '#0ea5e9',
      '#c084fc', '#16a34a', '#b45309', '#64748b', '#f97316',
    ];
    const sCols = Math.max(12, Math.floor(wallW / 24));
    const sRows = Math.max(5, Math.floor((sachetBot - sachetTop) / 30));
    const cellW = wallW / sCols;
    const cellH = (sachetBot - sachetTop) / sRows;
    for (let c = 0; c < sCols; c++) {
      const colColor = colPalette[c % colPalette.length];
      for (let r = 0; r < sRows; r++) {
        const sx = wallLeft + c * cellW + 2;
        const sy = sachetTop + r * cellH + 2;
        // Sachet packet
        ctx.fillStyle = colColor;
        ctx.fillRect(sx, sy, cellW - 4, cellH - 4);
        // White label strip inside sachet (gives authentic rentengan texture!)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
        ctx.fillRect(sx + 2, sy + cellH * 0.25, cellW - 8, Math.max(4, cellH * 0.28));
        // Dark crisp top seam
        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.fillRect(sx, sy, cellW - 4, 2);
      }
    }

    // Hanging pendant cords & warm glowing Edison bulbs in front of the sachet wall
    const bulbXs = [0.28, 0.5, 0.72];
    for (const bxFrac of bulbXs) {
      const lx = w * bxFrac;
      ctx.strokeStyle = 'rgba(24, 24, 27, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(lx, 143);
      ctx.lineTo(lx, 212);
      ctx.stroke();
      ctx.fillStyle = 'rgba(254, 249, 195, 0.45)';
      ctx.beginPath();
      ctx.arc(lx, 216, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(lx, 216, 6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Yellow steel side pillars framing the cashier stall
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 56, 16, counterY - 56);
    ctx.fillRect(w - 16, 56, 16, counterY - 56);

    const charScale = Math.max(1.5, Math.min(2.1, h / 375));
    const footY = counterY + 12;

    // 2. BIG Cashier NPC (walks to fetch sachet / Indomie / ice, then serves!)
    const isWalking = this.scene && (this.scene.phase === 'walk_to' || this.scene.phase === 'walk_back');
    const isGrabbing = this.scene && this.scene.phase === 'grab';
    const isServing = this.scene && this.scene.phase === 'serve';
    const walkBob = isWalking
      ? Math.sin(this.cashierWalkPhase) * 3.5
      : Math.sin(this.time * 2.2) * 1.1;
    const heldItem =
      this.scene && (this.scene.phase === 'grab' || this.scene.phase === 'walk_back' || this.scene.phase === 'serve')
        ? this.scene.recipe
        : null;
    const cashierPx = this.cashierX * w;
    this.drawCapsule(
      ctx,
      cashierPx,
      footY,
      charScale,
      { shirt: '#18181b', pants: '#0f172a', skin: '#d6a17a', hair: '#1c1917' },
      true,
      walkBob,
      Boolean(isGrabbing),
      heldItem
    );

    // Friendly Barista Speech Bubble following cashier
    const line = this.scene
      ? isServing
        ? `${this.scene.recipe.icon} Silakan lur! ${this.scene.recipe.short} siap!`
        : `${this.scene.recipe.icon} ${this.scene.kindLabel}`
      : 'Monggo lur, mau pesan apa? Pesen sisan mbayar!';
    ctx.save();
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    const bw = Math.min(w - 40, Math.max(220, ctx.measureText(line).width + 36));
    const bh = 46;
    const bx = Math.max(14, Math.min(w - bw - 14, cashierPx - bw * 0.5));
    const by = Math.max(148, footY - 108 * charScale - bh);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = isServing ? '#22c55e' : '#18181b';
    ctx.lineWidth = 2.6;
    this.roundRect(ctx, bx, by, bw, bh, 14);
    ctx.fill();
    ctx.stroke();

    // Name pill
    ctx.fillStyle = '#18181b';
    this.roundRect(ctx, bx + 10, by - 13, 108, 22, 11);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.baristaName, bx + 64, by - 2);

    ctx.fillStyle = '#18181b';
    ctx.font = '700 13px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(line, bx + bw * 0.5, by + bh * 0.5 + 2);
    ctx.restore();

    // Served item presentation right on top of the counter during 'serve' phase!
    if (isServing) {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      this.roundRect(ctx, w * 0.5 - 64, counterY - 58, 128, 72, 14);
      ctx.fill();
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.font = '36px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(this.scene.recipe.icon, w * 0.5, counterY - 30);
      ctx.fillStyle = '#fde047';
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(this.scene.recipe.short, w * 0.5, counterY - 2);
      ctx.restore();
    }

    // 3. Other ONLINE multiplayer players currently ordering in the same room!
    const roomId = state.activeInterior ? state.activeInterior.id : 'outdoor';
    const peersOrdering = (state.remotePlayersInRoom || []).filter(
      (rp) => rp.room === roomId && rp.ordering
    );
    const peerSlots = [0.22, 0.78, 0.12, 0.88];
    peersOrdering.slice(0, 4).forEach((rp, idx) => {
      const px = peerSlots[idx] * w;
      this.drawCapsule(ctx, px, footY, charScale * 0.92, rp, false);

      ctx.save();
      ctx.fillStyle = '#16a34a';
      this.roundRect(ctx, px - 52, footY - 118 * charScale, 104, 22, 11);
      ctx.fill();
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`● ${rp.name || 'Warga'}`, px, footY - 118 * charScale + 11);
      ctx.restore();
    });

    // 4. Counter Top
    const deskG = ctx.createLinearGradient(0, counterY, 0, trayTop);
    deskG.addColorStop(0, '#b45309');
    deskG.addColorStop(0.25, '#d97706');
    deskG.addColorStop(1, '#78350f');
    ctx.fillStyle = deskG;
    ctx.fillRect(0, counterY, w, trayTop - counterY);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, counterY, w, 6);

    ctx.fillStyle = 'rgba(254, 243, 199, 0.94)';
    ctx.font = '700 12.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    const onlineTxt =
      peersOrdering.length > 0
        ? ` · ${peersOrdering.length} player lain ikut antri di sini!`
        : '';
    ctx.fillText(`Klik menu di bawah untuk memesan (masuk Tas)${onlineTxt}`, w * 0.5, counterY + Math.max(24, (trayTop - counterY) * 0.55));

    // 5. Bottom Menu Tray (exact same 8 items as Barista POV!)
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
      const isHover = this.hoveredMenuId === r.id;

      ctx.save();
      ctx.fillStyle = isHover ? '#334155' : '#1e293b';
      this.roundRect(ctx, bx, by + (isHover ? -3 : 0), btnW, btnH, 12);
      ctx.fill();
      ctx.strokeStyle = isHover ? '#4ade80' : '#facc15';
      ctx.lineWidth = isHover ? 2.6 : 1.8;
      ctx.stroke();

      ctx.fillStyle = r.color;
      this.roundRect(ctx, bx + 8, by + 8 + (isHover ? -3 : 0), btnW - 16, 6, 3);
      ctx.fill();

      ctx.font = `${Math.min(34, Math.max(22, btnH * 0.36))}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(r.icon, bx + btnW * 0.5, by + btnH * 0.44 + (isHover ? -3 : 0));

      ctx.fillStyle = '#f8fafc';
      ctx.font = '800 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(r.short, bx + btnW * 0.5, by + btnH * 0.72 + (isHover ? -3 : 0));

      ctx.fillStyle = '#fde047';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.fillText(`Rp ${(r.price / 1000).toFixed(0)}rb`, bx + btnW * 0.5, by + btnH * 0.87 + (isHover ? -3 : 0));
      ctx.restore();

      this.menuBoxes.push({ id: r.id, box: { x: bx, y: by, w: btnW, h: btnH } });
    });

    // 6. Top HUD Bar
    ctx.save();
    ctx.fillStyle = '#18181b';
    ctx.font = '900 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`☕ PESAN · ${this.shopName.toUpperCase()}`, 20, 29);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    this.roundRect(ctx, w * 0.5 - 120, 11, 240, 36, 10);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.font = '800 13.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`Dompet: Rp ${state.money.toLocaleString('id-ID')}`, w * 0.5, 29);

    this.exitBox = { x: w - 122, y: 12, w: 102, h: 34 };
    ctx.fillStyle = '#dc2626';
    this.roundRect(ctx, this.exitBox.x, this.exitBox.y, this.exitBox.w, this.exitBox.h, 8);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 12.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Keluar [ESC]', this.exitBox.x + 51, this.exitBox.y + 17);
    ctx.restore();

    // 7. Floating feedback popups
    for (const p of this.popups) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.font = '900 16px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(p.text, w * 0.5 + 1.5, counterY - 22 + p.y + 1.5);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, w * 0.5, counterY - 22 + p.y);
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
