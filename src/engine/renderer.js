// Crisp 2.5D Procedural Isometric Canvas Renderer for Warung STK Open World
import { TILE_W, TILE_H, HALF_W, HALF_H, worldToIso, depthKey } from './iso.js';
import { WORLD_SIZE, TILE } from '../data/worldData.js';

export class IsoRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.lightCanvas = document.createElement('canvas');
    this.lightCtx = this.lightCanvas.getContext('2d');
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = 0;
    this.height = 0;
    this.resize();
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;

    // Offscreen lighting buffer at half resolution for ultra-smooth radial glow performance
    this.lightCanvas.width = Math.max(1, Math.floor(this.width * 0.5));
    this.lightCanvas.height = Math.max(1, Math.floor(this.height * 0.5));
  }

  // Lightweight pulsing emerald-green entrance/activity beacon with soft vertical linear-gradient beam
  drawGreenBeacon(ctx, pos, rx, ry, time, beamH = 38, label = null) {
    const pulse = 0.55 + 0.45 * Math.sin(time * 5.0);
    const alphaGlow = 0.24 + pulse * 0.28;
    ctx.save();

    // Soft rising linear-gradient vertical glow column (no shadowBlur — entry-level friendly!)
    const g = ctx.createLinearGradient(pos.x, pos.y, pos.x, pos.y - beamH);
    g.addColorStop(0, `rgba(34, 197, 94, ${alphaGlow.toFixed(3)})`);
    g.addColorStop(0.55, `rgba(74, 222, 128, ${(alphaGlow * 0.36).toFixed(3)})`);
    g.addColorStop(1, 'rgba(74, 222, 128, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y, rx * 0.92, ry * 0.92, 0, 0, Math.PI, false);
    ctx.lineTo(pos.x - rx * 0.72, pos.y - beamH);
    ctx.lineTo(pos.x + rx * 0.72, pos.y - beamH);
    ctx.closePath();
    ctx.fill();

    // Pulsing green ground ring
    ctx.beginPath();
    ctx.ellipse(pos.x, pos.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(34, 197, 94, ${(0.22 + pulse * 0.2).toFixed(3)})`;
    ctx.fill();
    ctx.strokeStyle = `rgba(74, 222, 128, ${(0.65 + pulse * 0.35).toFixed(3)})`;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    if (label) {
      ctx.fillStyle = '#f0fdf4';
      ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, pos.x, pos.y + 0.5);
    }
    ctx.restore();
  }

  // Helper: Draw a filled isometric diamond tile
  drawTileDiamond(ctx, sx, sy, fill, stroke = null) {
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + HALF_W, sy + HALF_H);
    ctx.lineTo(sx, sy + TILE_H);
    ctx.lineTo(sx - HALF_W, sy + HALF_H);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
  }

  // Helper: Draw a 2.5D isometric extruded box from world rectangle (x, y, w, h) with height zHeight
  drawIsoBox(ctx, x, y, w, h, zBase, zHeight, colors) {
    const pTop = worldToIso(x, y, zBase + zHeight);
    const pRight = worldToIso(x + w, y, zBase + zHeight);
    const pFront = worldToIso(x + w, y + h, zBase + zHeight);
    const pLeft = worldToIso(x, y + h, zBase + zHeight);

    const bRight = worldToIso(x + w, y, zBase);
    const bFront = worldToIso(x + w, y + h, zBase);
    const bLeft = worldToIso(x, y + h, zBase);

    // Left visible face (facing down-left: y+h edge)
    ctx.beginPath();
    ctx.moveTo(pLeft.x, pLeft.y);
    ctx.lineTo(pFront.x, pFront.y);
    ctx.lineTo(bFront.x, bFront.y);
    ctx.lineTo(bLeft.x, bLeft.y);
    ctx.closePath();
    ctx.fillStyle = colors.left;
    ctx.fill();
    if (colors.outline) {
      ctx.strokeStyle = colors.outline;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Right visible face (facing down-right: x+w edge)
    ctx.beginPath();
    ctx.moveTo(pRight.x, pRight.y);
    ctx.lineTo(pFront.x, pFront.y);
    ctx.lineTo(bFront.x, bFront.y);
    ctx.lineTo(bRight.x, bRight.y);
    ctx.closePath();
    ctx.fillStyle = colors.right;
    ctx.fill();
    if (colors.outline) {
      ctx.strokeStyle = colors.outline;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Top face
    ctx.beginPath();
    ctx.moveTo(pTop.x, pTop.y);
    ctx.lineTo(pRight.x, pRight.y);
    ctx.lineTo(pFront.x, pFront.y);
    ctx.lineTo(pLeft.x, pLeft.y);
    ctx.closePath();
    ctx.fillStyle = colors.top;
    ctx.fill();
    if (colors.outline) {
      ctx.strokeStyle = colors.outline;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    return { pTop, pRight, pFront, pLeft, bRight, bFront, bLeft };
  }

  // Helper: Draw a pitched hip/gable roof over building footprint
  drawPitchedRoof(ctx, x, y, w, h, zBase, ridgeHeight, colorDark, colorLight, overhang = 0.22) {
    const ox = x - overhang;
    const oy = y - overhang;
    const ow = w + overhang * 2;
    const oh = h + overhang * 2;

    const cTop = worldToIso(ox, oy, zBase);
    const cRight = worldToIso(ox + ow, oy, zBase);
    const cFront = worldToIso(ox + ow, oy + oh, zBase);
    const cLeft = worldToIso(ox, oy + oh, zBase);

    // Ridge runs along longer axis (x axis for horizontal buildings)
    const rA = worldToIso(ox + ow * 0.18, oy + oh * 0.5, zBase + ridgeHeight);
    const rB = worldToIso(ox + ow * 0.82, oy + oh * 0.5, zBase + ridgeHeight);

    // Back-right slope (partially visible top)
    ctx.beginPath();
    ctx.moveTo(cTop.x, cTop.y);
    ctx.lineTo(cRight.x, cRight.y);
    ctx.lineTo(rB.x, rB.y);
    ctx.lineTo(rA.x, rA.y);
    ctx.closePath();
    ctx.fillStyle = colorDark;
    ctx.fill();

    // Front-left slope (main visible sunny roof)
    ctx.beginPath();
    ctx.moveTo(cLeft.x, cLeft.y);
    ctx.lineTo(cFront.x, cFront.y);
    ctx.lineTo(rB.x, rB.y);
    ctx.lineTo(rA.x, rA.y);
    ctx.closePath();
    ctx.fillStyle = colorLight;
    ctx.fill();

    // Right hip triangle
    ctx.beginPath();
    ctx.moveTo(cRight.x, cRight.y);
    ctx.lineTo(cFront.x, cFront.y);
    ctx.lineTo(rB.x, rB.y);
    ctx.closePath();
    ctx.fillStyle = colorDark;
    ctx.fill();

    // Left hip triangle
    ctx.beginPath();
    ctx.moveTo(cTop.x, cTop.y);
    ctx.lineTo(cLeft.x, cLeft.y);
    ctx.lineTo(rA.x, rA.y);
    ctx.closePath();
    ctx.fillStyle = colorLight;
    ctx.fill();

    // Roof ridge line highlight
    ctx.beginPath();
    ctx.moveTo(rA.x, rA.y);
    ctx.lineTo(rB.x, rB.y);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Roof eaves subtle outline
    ctx.beginPath();
    ctx.moveTo(cLeft.x, cLeft.y);
    ctx.lineTo(cFront.x, cFront.y);
    ctx.lineTo(cRight.x, cRight.y);
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  render(state) {
    const { ctx, width, height, dpr } = this;

    // Full-Screen First-Person POV Order Mode (shared menu + live multiplayer presence!)
    if (state.orderPov && state.orderPov.active) {
      ctx.save();
      ctx.scale(dpr, dpr);
      state.orderPov.render(ctx, width, height, state);
      ctx.restore();
      return;
    }

    // Full-Screen First-Person POV Barista Mode!
    if (state.barista && state.barista.active) {
      ctx.save();
      ctx.scale(dpr, dpr);
      state.barista.render(ctx, width, height);
      ctx.restore();
      return;
    }

    // Real-Time 2D Arcade 8-Ball Billiard Mode!
    if (state.billiard && state.billiard.active) {
      ctx.save();
      ctx.scale(dpr, dpr);
      state.billiard.render(ctx, width, height);
      ctx.restore();
      return;
    }

    // Straight-Line Drag Race Mode!
    if (state.race && state.race.active) {
      ctx.save();
      ctx.scale(dpr, dpr);
      state.race.render(ctx, width, height);
      ctx.restore();
      return;
    }

    // 5v5 Real-Time Arcade Futsal Mode!
    if (state.futsal && state.futsal.active) {
      ctx.save();
      ctx.scale(dpr, dpr);
      state.futsal.render(ctx, width, height);
      ctx.restore();
      return;
    }

    // Behind-the-player Padel Tennis POV Mode!
    if (state.padel && state.padel.active) {
      ctx.save();
      ctx.scale(dpr, dpr);
      state.padel.render(ctx, width, height);
      ctx.restore();
      return;
    }

    // Tekken/Naruto Side-View Fighting Arena Mode!
    if (state.fight && state.fight.active) {
      ctx.save();
      ctx.scale(dpr, dpr);
      state.fight.render(ctx, width, height);
      ctx.restore();
      return;
    }

    const { player, camera, time, particles, clickMarker, nearestInteractable, activeInterior, activity } = state;
    const map = activeInterior || state.world;
    const npcs = activeInterior ? activeInterior.npcs : state.npcs;
    const lighting = activeInterior
      ? {
          bg: activeInterior.ambientBg,
          tintR: activeInterior.tint.r,
          tintG: activeInterior.tint.g,
          tintB: activeInterior.tint.b,
          tintAlpha: activeInterior.tint.a,
          lampStrength: activeInterior.tint.lamp,
          shadowAlpha: 0.2,
          isNightish: true,
        }
      : state.weather === 'hujan'
        ? {
            ...state.lighting,
            tintR: 15,
            tintG: 23,
            tintB: 42,
            tintAlpha: Math.max(state.lighting.tintAlpha, 0.22),
            lampStrength: Math.max(state.lighting.lampStrength, 0.9),
            isNightish: true,
          }
        : state.lighting;

    ctx.save();
    ctx.scale(dpr, dpr);

    // 1. Background sky/void matching time of day or cozy interior room
    ctx.fillStyle = lighting.bg;
    ctx.fillRect(0, 0, width, height);

    // Camera transform: center screen on camera iso target
    const camIso = worldToIso(camera.x, camera.y, 0);
    const halfViewW = (width * 0.5) / camera.zoom;
    const halfViewH = (height * 0.5) / camera.zoom;
    const viewBounds = {
      minX: camIso.x - halfViewW,
      maxX: camIso.x + halfViewW,
      minY: camIso.y - halfViewH,
      maxY: camIso.y + halfViewH,
    };
    const isPointVisible = (wx, wy, padX = 160, padUp = 220, padDown = 140) => {
      const pIso = worldToIso(wx, wy, 0);
      return !(
        pIso.x + padX < viewBounds.minX ||
        pIso.x - padX > viewBounds.maxX ||
        pIso.y + padDown < viewBounds.minY ||
        pIso.y - padUp > viewBounds.maxY
      );
    };

    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(camera.zoom, camera.zoom);
    ctx.translate(-camIso.x, -camIso.y);

    // 2. Render isometric ground tiles + slab rim (and interior cutaway walls if indoors)
    this.renderGround(ctx, map, time, lighting, Boolean(activeInterior), viewBounds);
    if (activeInterior) {
      this.renderInteriorWalls(ctx, activeInterior, time);
    }

    // 3. Render click-to-walk destination ripple on ground
    if (clickMarker && clickMarker.alpha > 0.01) {
      const mp = worldToIso(clickMarker.x, clickMarker.y, 1);
      ctx.save();
      ctx.strokeStyle = `rgba(251, 146, 60, ${clickMarker.alpha})`;
      ctx.lineWidth = 2.2;
      const r = 8 + (1 - clickMarker.alpha) * 20;
      ctx.beginPath();
      ctx.ellipse(mp.x, mp.y, r, r * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Collect all depth-sorted 2.5D drawable entities
    const drawList = [];
    const doorBeacons = [];

    for (const b of map.buildings || []) {
      const bMinX = (b.x - (b.y + b.h)) * HALF_W;
      const bMaxX = (b.x + b.w - b.y) * HALF_W;
      const bMinY = (b.x + b.y) * HALF_H;
      const bMaxY = (b.x + b.w + b.y + b.h) * HALF_H;
      if (
        bMaxX + 140 < viewBounds.minX ||
        bMinX - 140 > viewBounds.maxX ||
        bMaxY + 120 < viewBounds.minY ||
        bMinY - 360 > viewBounds.maxY
      ) {
        continue;
      }
      drawList.push({
        depth: depthKey(b.x + b.w, b.y + b.h, -0.15),
        draw: () => this.drawBuilding(ctx, b, time, lighting),
      });
    }

    for (const p of map.props) {
      if (p.collected) continue;
      if (p.type === 'etalase') continue; // Drawn as part of Warung STK
      if (!activeInterior && !isPointVisible(p.x, p.y, 170, 240, 140)) continue;
      if (p.type === 'door_mat') doorBeacons.push(p);
      const bias =
        p.type === 'door_mat' || p.type === 'sajadah_spot' || p.type === 'cushion_mat' || p.type === 'ps_sofa'
          ? -0.45
          : p.type === 'badminton_net'
            ? -0.2
            : 0;
      drawList.push({
        depth: depthKey(p.x, p.y, bias),
        draw: () => this.drawProp(ctx, p, time, lighting, activity),
      });
    }

    for (const npc of npcs) {
      if (!activeInterior && !isPointVisible(npc.x, npc.y, 140, 180, 120)) continue;
      drawList.push({
        depth: depthKey(npc.x, npc.y, 0.05),
        draw: () => this.drawCharacterOrCat(ctx, npc, time, lighting, false, null),
      });
    }

    // Drivable Vehicles (outdoors)
    if (!activeInterior && map.vehicles) {
      for (const v of map.vehicles) {
        if (!isPointVisible(v.x, v.y, 160, 180, 140)) continue;
        const hasDriver = player.vehicleId === v.id;
        drawList.push({
          depth: depthKey(v.x, v.y, 0.07),
          draw: () => this.drawVehicle(ctx, v, time, lighting, hasDriver ? player : null),
        });
      }
    }

    // Moving NPC Road Traffic (motor with rider, mobil, angkot!)
    if (!activeInterior && state.traffic) {
      for (const tv of state.traffic) {
        if (!isPointVisible(tv.x, tv.y, 160, 180, 140)) continue;
        const trafficDriver = tv.kind === 'motor'
          ? { shirt: tv.riderShirt || '#334155', skin: '#deb089', helmet: tv.riderHelmet || '#1e293b' }
          : null;
        drawList.push({
          depth: depthKey(tv.x, tv.y, 0.06),
          draw: () => this.drawVehicle(ctx, tv, time, lighting, trafficDriver),
        });
      }
    }

    if ((!player.vehicleId && !player.ridingTraffic) || activeInterior) {
      drawList.push({
        depth: depthKey(player.x, player.y, 0.08),
        draw: () => this.drawCharacterOrCat(ctx, player, time, lighting, true, activity),
      });
    }

    // Remote multiplayer players in the same room (live WebSocket sync!)
    if (state.remotePlayersInRoom && state.remotePlayersInRoom.length > 0) {
      for (const rp of state.remotePlayersInRoom) {
        if (!activeInterior && !isPointVisible(rp.x, rp.y, 150, 180, 120)) continue;
        drawList.push({
          depth: depthKey(rp.x, rp.y, 0.075),
          draw: () => this.drawCharacterOrCat(ctx, rp, time, lighting, false, null),
        });
      }
    }

    // Sort painter's order back-to-front
    drawList.sort((a, b) => a.depth - b.depth);
    for (const item of drawList) {
      item.draw();
    }

    // 4b. Draw simple entrance chevron arrow & soft rising linear-gradient glow ON TOP of buildings!
    if (doorBeacons.length > 0) {
      const pulse = 0.55 + 0.45 * Math.sin(time * 5.0);
      const bob = Math.sin(time * 4.5) * 3;
      for (const db of doorBeacons) {
        const dp = worldToIso(db.x, db.y, 0);
        const beamH = 34;
        const ag = ctx.createLinearGradient(dp.x, dp.y, dp.x, dp.y - beamH);
        ag.addColorStop(0, `rgba(34, 197, 94, ${(0.24 + pulse * 0.22).toFixed(3)})`);
        ag.addColorStop(0.6, `rgba(74, 222, 128, ${(0.08 + pulse * 0.08).toFixed(3)})`);
        ag.addColorStop(1, 'rgba(74, 222, 128, 0)');
        ctx.save();
        ctx.fillStyle = ag;
        ctx.beginPath();
        ctx.moveTo(dp.x - 16, dp.y);
        ctx.lineTo(dp.x + 16, dp.y);
        ctx.lineTo(dp.x + 11, dp.y - beamH);
        ctx.lineTo(dp.x - 11, dp.y - beamH);
        ctx.closePath();
        ctx.fill();

        // Simple minimal green downward triangle pointer
        ctx.fillStyle = '#4ade80';
        ctx.strokeStyle = '#052e16';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(dp.x, dp.y - 12 + bob);
        ctx.lineTo(dp.x - 6, dp.y - 21 + bob);
        ctx.lineTo(dp.x + 6, dp.y - 21 + bob);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    // 5. Render world particles (steam, hearts, sparkles, fireflies)
    this.renderParticles(ctx, particles, lighting, Boolean(activeInterior));

    // 6. Render ambient NPC speech bubbles, active [E] prompt, & in-world Activity Timer
    this.renderOverlays(ctx, npcs, player, nearestInteractable, time, activity, state.remotePlayersInRoom || []);

    ctx.restore(); // end camera transform

    // 7. Dynamic Atmospheric Lighting & Warm Lamp Glows (Screen space)
    this.renderLightingOverlay(ctx, { ...state, lighting, world: map }, camIso);

    // 7b. Dynamic Weather Layer (Mendung / Hujan Deras + Petir!)
    if (!activeInterior && state.weather && state.weather !== 'cerah') {
      this.renderWeather(ctx, state.weather, time, state.lightningAlpha || 0);
    }

    // 8. Smooth room transition fade veil
    if (state.transitionAlpha > 0.01) {
      ctx.fillStyle = `rgba(10, 14, 26, ${state.transitionAlpha})`;
      ctx.fillRect(0, 0, width, height);
    }

    ctx.restore(); // end DPR scale
  }

  renderInteriorWalls(ctx, room, time) {
    const W = room.width;
    const H = room.height;
    const wallH = room.wallHeight || 72;

    // Back-left wall along y = 0 (from x = 0 to W)
    const bl0 = worldToIso(0, 0, 0);
    const bl1 = worldToIso(W, 0, 0);
    const tl0 = worldToIso(0, 0, wallH);
    const tl1 = worldToIso(W, 0, wallH);

    ctx.beginPath();
    ctx.moveTo(tl0.x, tl0.y);
    ctx.lineTo(tl1.x, tl1.y);
    ctx.lineTo(bl1.x, bl1.y);
    ctx.lineTo(bl0.x, bl0.y);
    ctx.closePath();
    ctx.fillStyle = room.wallLeft;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Wainscot trim along back-left wall
    const wl0 = worldToIso(0, 0, 18);
    const wl1 = worldToIso(W, 0, 18);
    ctx.beginPath();
    ctx.moveTo(wl0.x, wl0.y);
    ctx.lineTo(wl1.x, wl1.y);
    ctx.lineTo(bl1.x, bl1.y);
    ctx.lineTo(bl0.x, bl0.y);
    ctx.closePath();
    ctx.fillStyle = room.wallTrim;
    ctx.fill();

    // Signature STK black horizontal stripe separating yellow upper & red lower wall!
    if (room.wallBlackStripe) {
      const sb0 = worldToIso(0, 0, 23);
      const sb1 = worldToIso(W, 0, 23);
      ctx.beginPath();
      ctx.moveTo(sb0.x, sb0.y);
      ctx.lineTo(sb1.x, sb1.y);
      ctx.lineTo(wl1.x, wl1.y);
      ctx.lineTo(wl0.x, wl0.y);
      ctx.closePath();
      ctx.fillStyle = '#18181b';
      ctx.fill();
    }

    // Back-right wall along x = 0 (from y = 0 to H)
    const br0 = worldToIso(0, 0, 0);
    const br1 = worldToIso(0, H, 0);
    const tr0 = worldToIso(0, 0, wallH);
    const tr1 = worldToIso(0, H, wallH);

    ctx.beginPath();
    ctx.moveTo(tr0.x, tr0.y);
    ctx.lineTo(tr1.x, tr1.y);
    ctx.lineTo(br1.x, br1.y);
    ctx.lineTo(br0.x, br0.y);
    ctx.closePath();
    ctx.fillStyle = room.wallRight;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Wainscot trim along back-right wall
    const wr0 = worldToIso(0, 0, 18);
    const wr1 = worldToIso(0, H, 18);
    ctx.beginPath();
    ctx.moveTo(wr0.x, wr0.y);
    ctx.lineTo(wr1.x, wr1.y);
    ctx.lineTo(br1.x, br1.y);
    ctx.lineTo(br0.x, br0.y);
    ctx.closePath();
    ctx.fillStyle = room.wallTrim;
    ctx.fill();

    if (room.wallBlackStripe) {
      const srb0 = worldToIso(0, 0, 23);
      const srb1 = worldToIso(0, H, 23);
      ctx.beginPath();
      ctx.moveTo(srb0.x, srb0.y);
      ctx.lineTo(srb1.x, srb1.y);
      ctx.lineTo(wr1.x, wr1.y);
      ctx.lineTo(wr0.x, wr0.y);
      ctx.closePath();
      ctx.fillStyle = '#18181b';
      ctx.fill();
    }

    // Top wall rim thickness for crisp architectural look
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tr1.x, tr1.y);
    ctx.lineTo(tl0.x, tl0.y);
    ctx.lineTo(tl1.x, tl1.y);
    ctx.stroke();

    // Wall decorations (posters, windows, mihrab, tool pegboard)
    for (const d of room.decorations || []) {
      const p = d.wall === 'left' ? worldToIso(d.pos, 0.04, d.z) : worldToIso(0.04, d.pos, d.z);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.transform(1, d.wall === 'left' ? 0.5 : -0.5, 0, 1, 0, 0);

      if (d.kind === 'poster_stk_real') {
        // Authentic yellow / black / red STK Sidosermo banner!
        ctx.fillStyle = '#facc15';
        this.roundRect(ctx, -68, -20, 136, 38, 3);
        ctx.fill();
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-68, 2, 136, 5);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-68, 7, 136, 11);
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-68, -20, 136, 38);

        ctx.fillStyle = '#18181b';
        ctx.font = '900 8.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.title, 0, -7);
        ctx.fillStyle = '#fef08a';
        ctx.font = '700 5.9px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(d.sub, 0, 14);
      } else if (d.kind === 'poster_stk_warn') {
        // Iconic yellow warning signboards (DILARANG MASUK BAR / PESEN SISAN MBAYAR / CCTV)
        ctx.fillStyle = '#fef08a';
        this.roundRect(ctx, -40, -16, 80, 30, 3);
        ctx.fill();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-40, 8, 80, 6);
        ctx.strokeStyle = '#18181b';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-40, -16, 80, 30);

        ctx.fillStyle = '#dc2626';
        ctx.font = '900 7.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.title, 0, -5);
        ctx.fillStyle = '#18181b';
        ctx.font = '800 5.2px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(d.sub, 0, 4);
      } else if (d.kind === 'poster_stk' || d.kind === 'poster_ps') {
        const isPs = d.kind === 'poster_ps';
        ctx.fillStyle = isPs ? '#1e1b4b' : '#1e293b';
        this.roundRect(ctx, -50, -18, 100, 34, 4);
        ctx.fill();
        ctx.strokeStyle = isPs ? '#60a5fa' : '#fb923c';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = isPs ? '#93c5fd' : '#fef3c7';
        ctx.font = '800 10px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(d.title, 0, -3);
        ctx.fillStyle = isPs ? '#e0e7ff' : '#fdba74';
        ctx.font = '600 7.5px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(d.sub, 0, 9);
      } else if (d.kind === 'window_warm' || d.kind === 'window_arch') {
        ctx.fillStyle = '#fef08a';
        this.roundRect(ctx, -18, -16, 36, 30, d.kind === 'window_arch' ? 14 : 3);
        ctx.fill();
        ctx.strokeStyle = room.wallTrim;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -16);
        ctx.lineTo(0, 14);
        ctx.moveTo(-18, 0);
        ctx.lineTo(18, 0);
        ctx.stroke();
      } else if (d.kind === 'clock_wall') {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -6);
        ctx.moveTo(0, 0);
        ctx.lineTo(5, 2);
        ctx.stroke();
      } else if (d.kind === 'mihrab') {
        ctx.fillStyle = '#065f46';
        this.roundRect(ctx, -28, -26, 56, 54, 24);
        ctx.fill();
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = '700 11px serif';
        ctx.textAlign = 'center';
        ctx.fillText('☾ ★', 0, -2);
      } else if (d.kind === 'calligraphy') {
        ctx.fillStyle = '#064e3b';
        this.roundRect(ctx, -22, -12, 44, 24, 4);
        ctx.fill();
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.font = '700 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('❖ ❖ ❖', 0, 3);
      } else if (d.kind === 'tool_board') {
        ctx.fillStyle = '#334155';
        this.roundRect(ctx, -40, -16, 80, 30, 3);
        ctx.fill();
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        // Hanging silver tools
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2.5;
        for (let i = -3; i <= 3; i++) {
          ctx.beginPath();
          ctx.moveTo(i * 10, -10);
          ctx.lineTo(i * 10, 6);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  renderGround(ctx, world, time, lighting, isInterior = false, viewBounds = null) {
    const { tiles } = world;
    const mapW = isInterior ? world.width : WORLD_SIZE;
    const mapH = isInterior ? world.height : WORLD_SIZE;

    // Ground platform base drop edge (gives tactile diorama thickness)
    const cLeft = worldToIso(0, mapH, 0);
    const cFront = worldToIso(mapW, mapH, 0);
    const cRight = worldToIso(mapW, 0, 0);
    const slabH = isInterior ? 18 : 26;

    ctx.beginPath();
    ctx.moveTo(cLeft.x, cLeft.y);
    ctx.lineTo(cFront.x, cFront.y);
    ctx.lineTo(cFront.x, cFront.y + slabH);
    ctx.lineTo(cLeft.x, cLeft.y + slabH);
    ctx.closePath();
    ctx.fillStyle = isInterior ? '#29221d' : '#3f362c';
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cRight.x, cRight.y);
    ctx.lineTo(cFront.x, cFront.y);
    ctx.lineTo(cFront.x, cFront.y + slabH);
    ctx.lineTo(cRight.x, cRight.y + slabH);
    ctx.closePath();
    ctx.fillStyle = isInterior ? '#1d1814' : '#2d261f';
    ctx.fill();

    const cullMinX = viewBounds ? viewBounds.minX - 110 : -Infinity;
    const cullMaxX = viewBounds ? viewBounds.maxX + 110 : Infinity;
    const cullMinY = viewBounds ? viewBounds.minY - 110 : -Infinity;
    const cullMaxY = viewBounds ? viewBounds.maxY + 110 : Infinity;

    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        const p = worldToIso(x, y, 0);
        if (p.x < cullMinX || p.x > cullMaxX || p.y < cullMinY || p.y > cullMaxY) {
          continue;
        }
        const t = tiles[y][x];

        let fill = '#6fa354';
        let stroke = 'rgba(0,0,0,0.035)';

        switch (t) {
          case TILE.GRASS: fill = '#76ab58'; break;
          case TILE.GRASS_DARK: fill = '#6ca050'; break;
          case TILE.ROAD:
          case TILE.ROAD_LINE:
          case TILE.ZEBRA:
            fill = '#3b4252';
            stroke = 'rgba(255,255,255,0.03)';
            break;
          case TILE.SIDEWALK:
            fill = (x + y) % 2 === 0 ? '#cbd5e1' : '#bfc9d6';
            stroke = 'rgba(51,65,85,0.12)';
            break;
          case TILE.PAVING:
            fill = (x + y) % 2 === 0 ? '#b7a99a' : '#ab9c8c';
            stroke = 'rgba(68,54,40,0.12)';
            break;
          case TILE.PATIO:
            fill = (x + y) % 2 === 0 ? '#e6d3b8' : '#dcc6a8';
            stroke = 'rgba(120,80,40,0.12)';
            break;
          case TILE.LESEHAN:
            fill = '#c2410c';
            stroke = '#9a3412';
            break;
          case TILE.WATER: {
            const shimmer = Math.sin(time * 2.2 + x * 0.9 + y * 0.7) * 6;
            fill = `rgb(${Math.round(38 + shimmer)}, ${Math.round(148 + shimmer)}, ${Math.round(176 + shimmer)})`;
            stroke = 'rgba(255,255,255,0.08)';
            break;
          }
          case TILE.COURT:
            fill = '#5f8d6b';
            stroke = 'rgba(255,255,255,0.08)';
            break;
          case TILE.DIRT:
            fill = (x + y) % 2 === 0 ? '#a89f91' : '#9c9284';
            stroke = 'rgba(0,0,0,0.06)';
            break;
          case TILE.PSHT_FLOOR:
            fill = (x + y) % 2 === 0 ? '#3f3f46' : '#323238';
            stroke = 'rgba(250,204,21,0.16)';
            break;
          case TILE.SPBU_FLOOR:
            fill = (x + y) % 2 === 0 ? '#cbd5e1' : '#c0ccd9';
            stroke = 'rgba(15,23,42,0.1)';
            break;
          case TILE.SAND:
            fill = (x + y) % 2 === 0 ? '#f6d98a' : '#edd07b';
            stroke = 'rgba(180,120,40,0.08)';
            break;
          case TILE.PADEL:
            fill = (x + y) % 2 === 0 ? '#0284c7' : '#0369a1';
            stroke = x === 51 || x === 57 || y === 25 || y === 33 ? 'rgba(255,255,255,0.75)' : 'rgba(186,230,253,0.18)';
            break;
          case TILE.FUTSAL:
            fill = y % 2 === 0 ? '#15803d' : '#16a34a';
            stroke = x === 6 || x === 12 || y === 43 || y === 51 || y === 47 ? 'rgba(255,255,255,0.78)' : 'rgba(255,255,255,0.12)';
            break;
          case TILE.OCEAN: {
            const wave = Math.sin(time * 2.6 + x * 0.45 + y * 0.8) * 14;
            const depthBoost = Math.max(0, (y - 60) * 12);
            fill = `rgb(${Math.round(Math.max(4, 14 + wave * 0.5 - depthBoost * 0.4))}, ${Math.round(Math.max(95, 165 + wave - depthBoost))}, ${Math.round(Math.max(150, 215 + wave * 0.7 - depthBoost * 0.5))})`;
            stroke = 'rgba(255,255,255,0.12)';
            break;
          }
          // Interior floor tile types!
          case 'wood_a': fill = '#d7be9e'; stroke = 'rgba(100,65,30,0.12)'; break;
          case 'wood_b': fill = '#ccb08e'; stroke = 'rgba(100,65,30,0.12)'; break;
          case 'kitchen_tile': fill = (x + y) % 2 === 0 ? '#f1f5f9' : '#e2e8f0'; stroke = 'rgba(15,23,42,0.1)'; break;
          case 'stk_paving_a': fill = '#9ca3af'; stroke = 'rgba(31,41,55,0.22)'; break;
          case 'stk_paving_b': fill = '#9299a5'; stroke = 'rgba(31,41,55,0.22)'; break;
          case 'warkop_a': fill = '#3f3f46'; stroke = 'rgba(250,204,21,0.16)'; break;
          case 'warkop_b': fill = '#323238'; stroke = 'rgba(250,204,21,0.16)'; break;
          case 'carpet_ps': fill = (x + y) % 2 === 0 ? '#272452' : '#1f1d45'; stroke = 'rgba(99,102,241,0.28)'; break;
          case 'mall_a': fill = '#f1f5f9'; stroke = 'rgba(148,163,184,0.22)'; break;
          case 'mall_b': fill = '#e2e8f0'; stroke = 'rgba(148,163,184,0.22)'; break;
          case 'ice_rink': {
            const sh = Math.sin(time * 2.4 + x * 0.6 + y * 0.5) * 8;
            fill = `rgb(${Math.round(186 + sh)}, ${Math.round(230 + sh * 0.6)}, 253)`;
            stroke = 'rgba(255,255,255,0.45)';
            break;
          }
          case 'sajadah': fill = '#047857'; stroke = 'rgba(250,204,21,0.32)'; break;
          case 'marble_a': fill = '#e6f5ee'; stroke = 'rgba(4,120,87,0.12)'; break;
          case 'marble_b': fill = '#d8eee4'; stroke = 'rgba(4,120,87,0.12)'; break;
          case 'concrete_a': fill = '#94a3b8'; stroke = 'rgba(15,23,42,0.1)'; break;
          case 'concrete_b': fill = '#8796ab'; stroke = 'rgba(15,23,42,0.1)'; break;
          case 'workshop_mat': fill = '#334155'; stroke = 'rgba(148,163,184,0.2)'; break;
          case 'bamboo_a': fill = '#c7955c'; stroke = 'rgba(69,26,3,0.18)'; break;
          case 'bamboo_b': fill = '#b8864d'; stroke = 'rgba(69,26,3,0.18)'; break;
        }

        this.drawTileDiamond(ctx, p.x, p.y, fill, stroke);

        // Sajadah ornamental golden inner diamond trim
        if (t === 'sajadah') {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y + 4);
          ctx.lineTo(p.x + HALF_W - 8, p.y + HALF_H);
          ctx.lineTo(p.x, p.y + TILE_H - 4);
          ctx.lineTo(p.x - HALF_W + 8, p.y + HALF_H);
          ctx.closePath();
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }

        // Road dashed line (auto-aligned to E-W or N-S lane direction!)
        if (t === TILE.ROAD_LINE) {
          const isRoadTile = (tx, ty) => {
            const v = tiles[ty]?.[tx];
            return v === TILE.ROAD || v === TILE.ROAD_LINE || v === TILE.ZEBRA;
          };
          const ewLine = isRoadTile(x - 2, y) && isRoadTile(x + 2, y);
          const nsLine = isRoadTile(x, y - 2) && isRoadTile(x, y + 2);
          if (ewLine && !nsLine) {
            // East-West lane (top-left -> bottom-right)
            const a = worldToIso(x + 0.14, y + 0.5, 0);
            const b = worldToIso(x + 0.86, y + 0.5, 0);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
            ctx.lineWidth = 2.8;
            ctx.stroke();
          } else if (nsLine && !ewLine) {
            // North-South lane (top-right -> bottom-left)
            const a = worldToIso(x + 0.5, y + 0.14, 0);
            const b = worldToIso(x + 0.5, y + 0.86, 0);
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
            ctx.lineWidth = 2.8;
            ctx.stroke();
          }
        }

        // Zebra crossing stripes (continuous parallel bars aligned along the road!)
        if (t === TILE.ZEBRA) {
          const x0 = tiles[y]?.[x - 1] === TILE.ZEBRA ? x : x + 0.18;
          const x1 = tiles[y]?.[x + 1] === TILE.ZEBRA ? x + 1 : x + 0.82;
          ctx.fillStyle = 'rgba(248, 250, 252, 0.84)';
          for (const v0 of [0.16, 0.62]) {
            const v1 = v0 + 0.24;
            const c0 = worldToIso(x0, y + v0, 0);
            const c1 = worldToIso(x1, y + v0, 0);
            const c2 = worldToIso(x1, y + v1, 0);
            const c3 = worldToIso(x0, y + v1, 0);
            ctx.beginPath();
            ctx.moveTo(c0.x, c0.y);
            ctx.lineTo(c1.x, c1.y);
            ctx.lineTo(c2.x, c2.y);
            ctx.lineTo(c3.x, c3.y);
            ctx.closePath();
            ctx.fill();
          }
        }

        // Indonesian black-white painted trotoar kerb along main road edge
        if (t === TILE.SIDEWALK && (y === 19 || y === 23)) {
          ctx.beginPath();
          if (y === 19) {
            ctx.moveTo(p.x - HALF_W, p.y + HALF_H);
            ctx.lineTo(p.x, p.y + TILE_H);
          } else {
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x + HALF_W, p.y + HALF_H);
          }
          ctx.strokeStyle = x % 2 === 0 ? '#1e293b' : '#f8fafc';
          ctx.lineWidth = 3;
          ctx.stroke();
        }

        // Woven Lesehan mat pattern
        if (t === TILE.LESEHAN) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y + 4);
          ctx.lineTo(p.x + HALF_W - 7, p.y + HALF_H);
          ctx.lineTo(p.x, p.y + TILE_H - 4);
          ctx.lineTo(p.x - HALF_W + 7, p.y + HALF_H);
          ctx.closePath();
          ctx.fillStyle = '#ea580c';
          ctx.fill();
          ctx.strokeStyle = '#fed7aa';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        // Badminton court chalk border lines
        if (t === TILE.COURT && (x === 14 || x === 21 || y === 25 || y === 29)) {
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.lineWidth = 1.5;
          this.drawTileDiamond(ctx, p.x, p.y, 'rgba(0,0,0,0)', 'rgba(255,255,255,0.4)');
        }

        // Rolling white shoreline foam where wide sandy beach meets ocean (y === 63)
        if (t === TILE.OCEAN && y === 63) {
          const foam = Math.sin(time * 3.0 + x * 0.65) * 4;
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
          ctx.lineWidth = 3.2;
          ctx.beginPath();
          ctx.moveTo(p.x - HALF_W, p.y + HALF_H + foam * 0.5);
          ctx.lineTo(p.x, p.y + foam * 0.5);
          ctx.lineTo(p.x + HALF_W, p.y + HALF_H + foam * 0.5);
          ctx.stroke();
        }
      }
    }

    if (isInterior) return;

    // Swimming Koi Fish & Lily Pads in Taman Pond (x: 26..29, y: 14..16)
    const lilyCoords = [
      [26.6, 14.7], [28.4, 15.8], [29.2, 14.6], [27.2, 16.3],
    ];
    for (const [lx, ly] of lilyCoords) {
      const lp = worldToIso(lx, ly, 0.5);
      ctx.beginPath();
      ctx.ellipse(lp.x, lp.y, 7.5, 4.2, 0, 0.25, Math.PI * 2);
      ctx.fillStyle = '#2e7d32';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(lp.x + 2, lp.y - 1, 2.2, 0, Math.PI * 2);
      ctx.fillStyle = '#f9a8d4';
      ctx.fill();
    }

    // 4 Koi fish swimming smoothly
    for (let i = 0; i < 4; i++) {
      const angle = time * (0.65 + i * 0.14) + i * 1.7;
      const fx = 27.9 + Math.cos(angle) * 1.15;
      const fy = 15.4 + Math.sin(angle * 1.3) * 0.72;
      const fp = worldToIso(fx, fy, 1);
      ctx.save();
      ctx.translate(fp.x, fp.y);
      ctx.fillStyle = i % 2 === 0 ? '#fb923c' : '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(0, 0, 4.5, 2.1, Math.cos(angle) * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Gentle water shimmer highlight
    const wp = worldToIso(27.8, 15.3, 1);
    const rip = 12 + ((time * 14) % 24);
    ctx.strokeStyle = `rgba(255,255,255,${Math.max(0, 0.35 - (rip - 12) / 70)})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(wp.x, wp.y, rip, rip * 0.48, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawBuilding(ctx, b, time, lighting) {
    // Ground contact shadow
    const sh1 = worldToIso(b.x + 0.1, b.y + b.h, 0);
    const sh2 = worldToIso(b.x + b.w + 0.35, b.y + b.h + 0.35, 0);
    const sh3 = worldToIso(b.x + b.w + 0.35, b.y + 0.25, 0);
    const sh4 = worldToIso(b.x + b.w, b.y + b.h, 0);
    ctx.beginPath();
    ctx.moveTo(sh1.x, sh1.y);
    ctx.lineTo(sh4.x, sh4.y);
    ctx.lineTo(sh2.x, sh2.y);
    ctx.lineTo(sh3.x, sh3.y);
    ctx.closePath();
    ctx.fillStyle = `rgba(15, 23, 42, ${lighting.shadowAlpha})`;
    ctx.fill();

    if (b.type === 'warung_stk' || b.type === 'warung_stk_kenjeran') {
      this.drawWarungSTKKenjeran(ctx, b, time, lighting);
      return;
    }
    if (b.type === 'psht_hq') {
      this.drawPshtHQ(ctx, b, time, lighting);
      return;
    }
    if (b.type === 'gas_station') {
      this.drawGasStation(ctx, b, time, lighting);
      return;
    }
    if (b.type === 'grand_city') {
      this.drawGrandCityMall(ctx, b, time, lighting);
      return;
    }
    if (b.type === 'pos_ronda') {
      this.drawPosRonda(ctx, b, time, lighting);
      return;
    }
    if (b.type === 'katedral_hky') {
      this.drawKatedralHKY(ctx, b, time, lighting);
      return;
    }
    if (b.type === 'mushola') {
      this.drawMushola(ctx, b, time, lighting);
      return;
    }
    if (b.type === 'bengkel') {
      this.drawBengkel(ctx, b, time, lighting);
      return;
    }
    this.drawHouse(ctx, b, lighting);
  }

  drawKatedralHKY(ctx, b, time, lighting) {
    const { x, y, w, h, zHeight } = b;
    // White Art Deco/Neo-Gothic main nave
    this.drawIsoBox(ctx, x, y, w, h, 0, zHeight, {
      left: '#f8fafc',
      right: '#e2e8f0',
      top: '#cbd5e1',
      outline: 'rgba(15,23,42,0.18)',
    });
    // Terracotta pitched roof trim
    this.drawIsoBox(ctx, x + 0.15, y + 0.15, w - 0.3, h - 0.3, zHeight, 12, {
      left: '#c2410c',
      right: '#9a3412',
      top: '#ea580c',
      outline: 'rgba(0,0,0,0.2)',
    });
    // Tall slender white bell tower (menara lonceng khas HKY Surabaya!)
    this.drawIsoBox(ctx, x + w * 0.32, y + h - 1.15, 1.55, 1.35, zHeight, 72, {
      left: '#ffffff',
      right: '#cbd5e1',
      top: '#e2e8f0',
      outline: 'rgba(15,23,42,0.22)',
    });
    // Bell tower louvered vertical vents
    const tv1 = worldToIso(x + w * 0.32 + 0.45, y + h + 0.22, zHeight + 14);
    const tv2 = worldToIso(x + w * 0.32 + 1.05, y + h + 0.22, zHeight + 14);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(tv1.x, tv1.y); ctx.lineTo(tv1.x, tv1.y - 42);
    ctx.moveTo(tv2.x, tv2.y); ctx.lineTo(tv2.x, tv2.y - 42);
    ctx.stroke();
    // Cross crowning the bell tower!
    const topPos = worldToIso(x + w * 0.32 + 0.78, y + h - 0.48, zHeight + 72);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(topPos.x, topPos.y);
    ctx.lineTo(topPos.x, topPos.y - 26);
    ctx.moveTo(topPos.x - 8, topPos.y - 18);
    ctx.lineTo(topPos.x + 8, topPos.y - 18);
    ctx.stroke();

    // Wide white front entrance canopy / porte-cochère supported by columns
    this.drawIsoBox(ctx, x + 0.7, y + h, w - 1.4, 1.1, 22, 6, {
      left: '#f8fafc',
      right: '#cbd5e1',
      top: '#ffffff',
      outline: 'rgba(15,23,42,0.2)',
    });
    // Columns under canopy
    for (const cxOff of [0.95, 2.0, 3.0, 4.05]) {
      const colB = worldToIso(x + cxOff, y + h + 0.95, 0);
      const colT = worldToIso(x + cxOff, y + h + 0.95, 22);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(colB.x, colB.y);
      ctx.lineTo(colT.x, colT.y);
      ctx.stroke();
    }
    // Signboard on canopy front
    const signP = worldToIso(x + w * 0.5, y + h + 1.12, 26);
    ctx.save();
    ctx.translate(signP.x, signP.y);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-52, -10, 104, 15);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1;
    ctx.strokeRect(-52, -10, 104, 15);
    ctx.fillStyle = '#fef08a';
    ctx.font = '800 8px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KATEDRAL HKY', 0, 0.5);
    ctx.restore();

    // Glowing night lamps & cross halo on Katedral HKY!
    if (lighting.lampStrength > 0.15) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const glowCross = ctx.createRadialGradient(topPos.x, topPos.y - 16, 2, topPos.x, topPos.y - 16, 48);
      glowCross.addColorStop(0, `rgba(254, 240, 138, ${0.85 * lighting.lampStrength})`);
      glowCross.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = glowCross;
      ctx.beginPath();
      ctx.arc(topPos.x, topPos.y - 16, 48, 0, Math.PI * 2);
      ctx.fill();
      for (const cxOff of [1.2, 2.5, 3.8]) {
        const lp = worldToIso(x + cxOff, y + h + 0.9, 18);
        const lg = ctx.createRadialGradient(lp.x, lp.y, 1, lp.x, lp.y, 32);
        lg.addColorStop(0, `rgba(254, 249, 195, ${0.72 * lighting.lampStrength})`);
        lg.addColorStop(1, 'rgba(254, 249, 195, 0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.arc(lp.x, lp.y, 32, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawWarungSTK(ctx, b, time, lighting) {
    const { x, y, w, h, zHeight } = b;

    // 1. Main building walls (Iconic Sedulur Tunggal Kopi: Black base + Yellow upper wall!)
    this.drawIsoBox(ctx, x, y, w, h, 0, 22, {
      left: '#18181b',
      right: '#09090b',
      top: '#27272a',
      outline: 'rgba(0,0,0,0.28)',
    });
    this.drawIsoBox(ctx, x, y, w, h, 22, zHeight - 22, {
      left: b.wallColor,
      right: b.sideColor,
      top: '#eab308',
      outline: 'rgba(24,24,27,0.25)',
    });

    // 2. Open service window / warm glowing kitchen interior on the front-left face (y+h)
    const winL = worldToIso(x + 0.55, y + h, 20);
    const winR = worldToIso(x + w - 0.55, y + h, 20);
    const winTL = worldToIso(x + 0.55, y + h, 56);
    const winTR = worldToIso(x + w - 0.55, y + h, 56);

    ctx.beginPath();
    ctx.moveTo(winTL.x, winTL.y);
    ctx.lineTo(winTR.x, winTR.y);
    ctx.lineTo(winR.x, winR.y);
    ctx.lineTo(winL.x, winL.y);
    ctx.closePath();
    ctx.fillStyle = lighting.isNightish ? '#7c2d12' : '#431407';
    ctx.fill();

    // Warm kitchen glow inside
    const grad = ctx.createLinearGradient(winTL.x, winTL.y, winR.x, winR.y);
    grad.addColorStop(0, lighting.isNightish ? 'rgba(251, 191, 36, 0.55)' : 'rgba(251, 191, 36, 0.2)');
    grad.addColorStop(1, 'rgba(234, 88, 12, 0.15)');
    ctx.fillStyle = grad;
    ctx.fill();

    // Hanging kopi sachets (kopi rentengan) inside window top!
    const sachetColors = ['#dc2626', '#facc15', '#16a34a', '#2563eb', '#f97316', '#facc15'];
    for (let i = 0; i < 6; i++) {
      const frac = 0.14 + i * 0.14;
      const sx = winTL.x + (winTR.x - winTL.x) * frac;
      const sy = winTL.y + (winTR.y - winTL.y) * frac + 3;
      ctx.fillStyle = sachetColors[i];
      ctx.fillRect(sx - 2, sy, 4, 8);
      ctx.fillStyle = '#fff';
      ctx.fillRect(sx - 1.5, sy + 9, 3, 6);
    }

    // 3. Iconic Etalase Kaca (Glass Food Display Counter) projecting in front
    this.drawIsoBox(ctx, x + 0.4, y + h, 2.3, 0.55, 0, 26, {
      left: '#d97706',
      right: '#b45309',
      top: '#fef3c7',
      outline: 'rgba(120,53,15,0.45)',
    });
    // Glass upper showcase with warm dishes
    this.drawIsoBox(ctx, x + 0.45, y + h + 0.04, 2.2, 0.46, 26, 15, {
      left: 'rgba(254, 243, 199, 0.72)',
      right: 'rgba(253, 230, 138, 0.65)',
      top: 'rgba(255, 255, 255, 0.65)',
      outline: 'rgba(180, 83, 9, 0.5)',
    });

    // Steaming Wok / Kompor on right end of counter
    const wokP = worldToIso(x + 3.45, y + h + 0.28, 25);
    this.drawIsoBox(ctx, x + 2.95, y + h, 1.35, 0.55, 0, 24, {
      left: '#b45309',
      right: '#92400e',
      top: '#78716c',
      outline: 'rgba(0,0,0,0.2)',
    });
    ctx.beginPath();
    ctx.ellipse(wokP.x, wokP.y, 11, 6, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#1c1917';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(wokP.x, wokP.y - 1, 7, 3.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fill();

    // 4. Corrugated Roof (Atap Seng)
    this.drawPitchedRoof(ctx, x, y, w, h, zHeight, 26, b.roofColor, b.roofLight, 0.25);

    // 5. Iconic Striped Warung STK Awning (Tenda Terpal) sloping down over the counter
    const awBackL = worldToIso(x - 0.1, y + h, zHeight - 8);
    const awBackR = worldToIso(x + w + 0.1, y + h, zHeight - 8);
    const awFrontL = worldToIso(x - 0.1, y + h + 1.05, zHeight - 24);
    const awFrontR = worldToIso(x + w + 0.1, y + h + 1.05, zHeight - 24);

    const stripes = 8;
    for (let i = 0; i < stripes; i++) {
      const t0 = i / stripes;
      const t1 = (i + 1) / stripes;
      const b0x = awBackL.x + (awBackR.x - awBackL.x) * t0;
      const b0y = awBackL.y + (awBackR.y - awBackL.y) * t0;
      const b1x = awBackL.x + (awBackR.x - awBackL.x) * t1;
      const b1y = awBackL.y + (awBackR.y - awBackL.y) * t1;
      const f0x = awFrontL.x + (awFrontR.x - awFrontL.x) * t0;
      const f0y = awFrontL.y + (awFrontR.y - awFrontL.y) * t0;
      const f1x = awFrontL.x + (awFrontR.x - awFrontL.x) * t1;
      const f1y = awFrontL.y + (awFrontR.y - awFrontL.y) * t1;

      ctx.beginPath();
      ctx.moveTo(b0x, b0y);
      ctx.lineTo(b1x, b1y);
      ctx.lineTo(f1x, f1y);
      ctx.lineTo(f0x, f0y);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0 ? '#18181b' : '#facc15';
      ctx.fill();
    }

    // Awning front valence flap (Signature Red STK stripe!)
    ctx.beginPath();
    ctx.moveTo(awFrontL.x, awFrontL.y);
    ctx.lineTo(awFrontR.x, awFrontR.y);
    ctx.lineTo(awFrontR.x, awFrontR.y + 8);
    ctx.lineTo(awFrontL.x, awFrontL.y + 8);
    ctx.closePath();
    ctx.fillStyle = '#dc2626';
    ctx.fill();

    // 6. Hanging Edison Bulbs under the awning!
    for (let i = 0; i < 5; i++) {
      const t = 0.1 + i * 0.2;
      const bx = awFrontL.x + (awFrontR.x - awFrontL.x) * t;
      const by = awFrontL.y + (awFrontR.y - awFrontL.y) * t + 11;
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(bx, by - 5);
      ctx.lineTo(bx, by);
      ctx.stroke();

      const glow = lighting.lampStrength;
      if (glow > 0.15) {
        const pulse = 1 + Math.sin(time * 3 + i) * 0.08;
        const g = ctx.createRadialGradient(bx, by + 2, 1, bx, by + 2, 15 * pulse);
        g.addColorStop(0, `rgba(255, 224, 130, ${0.85 * glow})`);
        g.addColorStop(1, 'rgba(255, 160, 40, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by + 2, 15 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.beginPath();
      ctx.arc(bx, by + 2, 3, 0, Math.PI * 2);
      ctx.fillStyle = glow > 0.2 ? '#fef08a' : '#e2e8f0';
      ctx.fill();
    }

    // 7. Hero Signboard / Spanduk '"STK" (Sedulur Tunggal Kopi)' — exact Yellow / Black / Red banner!
    const signCenter = worldToIso(x + w * 0.5, y + h + 0.15, zHeight + 8);
    ctx.save();
    ctx.translate(signCenter.x, signCenter.y);
    ctx.transform(1, 0.5, 0, 1, 0, 0);

    if (lighting.lampStrength > 0.2) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 18 * lighting.lampStrength;
    }
    ctx.fillStyle = '#facc15';
    this.roundRect(ctx, -108, -22, 216, 40, 4);
    ctx.fill();
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-108, 2, 216, 5);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-108, 7, 216, 11);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2;
    ctx.strokeRect(-108, -22, 216, 40);

    ctx.shadowBlur = 0;
    ctx.fillStyle = '#18181b';
    ctx.font = '900 13.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('"STK" (Sedulur Tunggal Kopi)', 0, -9);

    ctx.fillStyle = '#fef08a';
    ctx.font = '700 7.2px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('Jl. Sidosermo Airdas No. A 27 Surabaya • 24 JAM', 0, 12.5);
    ctx.restore();
  }

  // Authentic 2.5D Isometric Warkop "STK" Cabang Kenjeran (Jl. Kenjeran No. 329 Surabaya)
  // Entry-level friendly: zero ctx.shadowBlur!
  drawWarungSTKKenjeran(ctx, b, time, lighting) {
    const { x, y, w, h, zHeight } = b;

    // 1. Back & side perimeter walls (Iconic STK tricolor: Red bottom dado, Black stripe, Yellow upper wall)
    this.drawIsoBox(ctx, x, y, w, 0.35, 0, 18, {
      left: '#dc2626', right: '#b91c1c', top: '#18181b', outline: 'rgba(0,0,0,0.2)',
    });
    this.drawIsoBox(ctx, x, y, w, 0.35, 18, 8, {
      left: '#18181b', right: '#09090b', top: '#27272a', outline: 'rgba(0,0,0,0.2)',
    });
    this.drawIsoBox(ctx, x, y, w, 0.35, 26, zHeight - 26, {
      left: '#facc15', right: '#eab308', top: '#fde047', outline: 'rgba(24,24,27,0.2)',
    });

    // Left boundary wall along motor parking lane (x side)
    this.drawIsoBox(ctx, x, y, 0.32, h, 0, 18, {
      left: '#dc2626', right: '#b91c1c', top: '#18181b', outline: 'rgba(0,0,0,0.2)',
    });
    this.drawIsoBox(ctx, x, y, 0.32, h, 18, 8, {
      left: '#18181b', right: '#09090b', top: '#27272a', outline: 'rgba(0,0,0,0.2)',
    });
    this.drawIsoBox(ctx, x, y, 0.32, h, 26, zHeight - 26, {
      left: '#facc15', right: '#eab308', top: '#fde047', outline: 'rgba(24,24,27,0.2)',
    });

    // Right wall (behind right-front kasir/bar, matching real Photo 4!)
    this.drawIsoBox(ctx, x + w - 0.35, y, 0.35, h, 0, 18, {
      left: '#dc2626', right: '#b91c1c', top: '#18181b', outline: 'rgba(0,0,0,0.2)',
    });
    this.drawIsoBox(ctx, x + w - 0.35, y, 0.35, h, 18, 8, {
      left: '#18181b', right: '#09090b', top: '#27272a', outline: 'rgba(0,0,0,0.2)',
    });
    this.drawIsoBox(ctx, x + w - 0.35, y, 0.35, h, 26, zHeight - 26, {
      left: '#facc15', right: '#eab308', top: '#fde047', outline: 'rgba(24,24,27,0.2)',
    });

    // 2. Deep shaded open-air hall interior (center-left to center-right)
    const hallTL = worldToIso(x + 0.35, y + h, zHeight - 14);
    const hallTR = worldToIso(x + w - 0.35, y + h, zHeight - 14);
    const hallBR = worldToIso(x + w - 0.35, y + h, 0);
    const hallBL = worldToIso(x + 0.35, y + h, 0);
    ctx.beginPath();
    ctx.moveTo(hallTL.x, hallTL.y);
    ctx.lineTo(hallTR.x, hallTR.y);
    ctx.lineTo(hallBR.x, hallBR.y);
    ctx.lineTo(hallBL.x, hallBL.y);
    ctx.closePath();
    ctx.fillStyle = lighting.isNightish ? 'rgba(30, 24, 16, 0.78)' : 'rgba(24, 24, 27, 0.56)';
    ctx.fill();

    // Visible mini rows of yellow-top / red-frame warkop tables inside the open hall
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 2; col++) {
        const tx = x + 3.2 + col * 1.9;
        const ty = y + 1.8 + row * 1.35;
        this.drawIsoBox(ctx, tx, ty, 1.35, 0.6, 0, 12, {
          left: '#dc2626', right: '#b91c1c', top: '#facc15', outline: 'rgba(0,0,0,0.22)',
        });
      }
    }

    // 3. Yellow Steel Support Pillars across the open front (proportional to width, zero clipping!)
    const pillarXs = [x + 0.35, x + w * 0.36, x + w * 0.66, x + w - 0.35];
    for (const px of pillarXs) {
      const pBot = worldToIso(px, y + h, 0);
      const pTop = worldToIso(px, y + h, zHeight - 10);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pBot.x, pBot.y);
      ctx.lineTo(pTop.x, pTop.y);
      ctx.stroke();
      ctx.strokeStyle = '#18181b';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(pBot.x, pBot.y);
      ctx.lineTo(pBot.x, pBot.y - 10);
      ctx.stroke();
    }

    // Two grey stone hand-washing basins (wastafel) in front of inner pillars
    for (const wx of [x + w * 0.36, x + w * 0.66]) {
      const wp = worldToIso(wx, y + h + 0.28, 0);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(wp.x - 3, wp.y - 14, 6, 14);
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.ellipse(wp.x, wp.y - 14, 6.5, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Wide Corrugated Galvalume / Zinc Roof (matching Photos 2 & 3)
    this.drawIsoBox(ctx, x - 0.15, y - 0.1, w + 0.3, h + 0.45, zHeight - 6, 9, {
      left: '#94a3b8',
      right: '#64748b',
      top: '#cbd5e1',
      outline: 'rgba(15,23,42,0.28)',
    });
    // Corrugated roof ribs
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 10; i++) {
      const rx = x + (w * i) / 11;
      const r1 = worldToIso(rx, y, zHeight + 3);
      const r2 = worldToIso(rx, y + h + 0.25, zHeight + 3);
      ctx.beginPath();
      ctx.moveTo(r1.x, r1.y);
      ctx.lineTo(r2.x, r2.y);
      ctx.stroke();
    }

    // 6. Iconic Full-Width Cream-Yellow Fascia Banner: "STK" (Sedulur Tunggal Kopi) · Jl. Kenjeran No. 329 Surabaya
    const banL = worldToIso(x - 0.1, y + h + 0.35, zHeight - 16);
    const banR = worldToIso(x + w + 0.1, y + h + 0.35, zHeight - 16);
    const dx = banR.x - banL.x;
    const dy = banR.y - banL.y;
    const banLen = Math.hypot(dx, dy);
    const banAngle = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate((banL.x + banR.x) * 0.5, (banL.y + banR.y) * 0.5);
    ctx.rotate(banAngle);

    // Cream-yellow main fascia board
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-banLen * 0.5, -18, banLen, 20);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-banLen * 0.5, -18, banLen, 20);

    // Black divider stripe + Red address stripe (matching Photo 4!)
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-banLen * 0.5, 1, banLen, 3);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-banLen * 0.5, 4, banLen, 8);

    // Small circular STK logo on left
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(-banLen * 0.38, -8, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Bold title text
    ctx.fillStyle = '#18181b';
    ctx.font = '900 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('"STK" (Sedulur Tunggal Kopi)', 6, -8);

    // White address text on red bar
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 6.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(b.address || 'Jl. Kenjeran No. 329 Surabaya', 0, 8);
    ctx.restore();

    // 7. Bright white LED strip bulbs under the roof front (lightweight circles, no shadowBlur!)
    const bulbCount = 7;
    for (let i = 0; i < bulbCount; i++) {
      const f = (i + 0.5) / bulbCount;
      const bx = banL.x + dx * f;
      const by = banL.y + dy * f + 14;
      if (lighting.lampStrength > 0.15) {
        ctx.fillStyle = `rgba(254, 249, 195, ${(0.32 * lighting.lampStrength).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(bx, by, 10, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = lighting.lampStrength > 0.15 ? '#ffffff' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(bx, by, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawBengkel(ctx, b, time, lighting) {
    const { x, y, w, h, zHeight } = b;
    this.drawIsoBox(ctx, x, y, w, h, 0, zHeight, {
      left: b.wallColor,
      right: b.sideColor,
      top: '#cbd5e1',
      outline: 'rgba(30,58,138,0.18)',
    });

    // Open dark garage bay
    const gL = worldToIso(x + 0.5, y + h, 0);
    const gR = worldToIso(x + w - 0.5, y + h, 0);
    const gTL = worldToIso(x + 0.5, y + h, 42);
    const gTR = worldToIso(x + w - 0.5, y + h, 42);
    ctx.beginPath();
    ctx.moveTo(gTL.x, gTL.y);
    ctx.lineTo(gTR.x, gTR.y);
    ctx.lineTo(gR.x, gR.y);
    ctx.lineTo(gL.x, gL.y);
    ctx.closePath();
    ctx.fillStyle = '#1e293b';
    ctx.fill();

    // Slanted corrugated blue roof
    this.drawPitchedRoof(ctx, x, y, w, h, zHeight, 16, b.roofColor, b.roofLight, 0.25);

    // Signboard "BENGKEL AGUS"
    const sc = worldToIso(x + w * 0.5, y + h + 0.08, zHeight + 2);
    ctx.save();
    ctx.translate(sc.x, sc.y);
    ctx.transform(1, 0.5, 0, 1, 0, 0);
    ctx.fillStyle = '#1e3a8a';
    this.roundRect(ctx, -50, -11, 100, 21, 4);
    ctx.fill();
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 10px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BENGKEL AGUS', 0, -0.5);
    ctx.restore();
  }

  drawPosRonda(ctx, b, time, lighting) {
    const { x, y, w, h, zHeight } = b;
    // Raised wooden deck
    this.drawIsoBox(ctx, x, y, w, h, 0, 11, {
      left: '#a16207',
      right: '#854d0e',
      top: '#ca8a04',
      outline: 'rgba(60,30,10,0.3)',
    });

    // 4 Corner wooden pillars
    const corners = [
      [x + 0.15, y + 0.15],
      [x + w - 0.25, y + 0.15],
      [x + 0.15, y + h - 0.25],
      [x + w - 0.25, y + h - 0.25],
    ];
    for (const [cx, cy] of corners) {
      this.drawIsoBox(ctx, cx, cy, 0.16, 0.16, 11, zHeight - 11, {
        left: '#78350f',
        right: '#5c280b',
        top: '#92400e',
      });
    }

    // Hanging glowing lantern in center (lightweight halo, zero shadowBlur!)
    const lp = worldToIso(x + w * 0.5, y + h * 0.5, zHeight - 12);
    if (lighting.lampStrength > 0.1) {
      const pulse = 1 + Math.sin(time * 3.5) * 0.06;
      const r = 24 * pulse;
      const lg = ctx.createRadialGradient(lp.x, lp.y, 1, lp.x, lp.y, r);
      lg.addColorStop(0, `rgba(254, 240, 138, ${(0.82 * lighting.lampStrength).toFixed(2)})`);
      lg.addColorStop(0.45, `rgba(251, 191, 36, ${(0.34 * lighting.lampStrength).toFixed(2)})`);
      lg.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(lp.x, lp.y, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = lighting.lampStrength > 0.2 ? '#fef08a' : '#fef3c7';
    ctx.fill();

    // Pitched Joglo-style roof
    this.drawPitchedRoof(ctx, x, y, w, h, zHeight, 22, b.roofColor, b.roofLight, 0.3);

    // Small sign "POS RONDA RT 04"
    const sc = worldToIso(x + w * 0.5, y + h + 0.12, zHeight + 1);
    ctx.save();
    ctx.translate(sc.x, sc.y);
    ctx.transform(1, 0.5, 0, 1, 0, 0);
    ctx.fillStyle = '#451a03';
    this.roundRect(ctx, -40, -9, 80, 16, 3);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.font = '700 8.5px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POS RONDA RT 04', 0, -0.5);
    ctx.restore();
  }

  drawMushola(ctx, b, time, lighting) {
    // === MASJID NASIONAL AL-AKBAR SURABAYA (100% authentic from real photos!) ===
    const { x, y, w, h, zHeight } = b;
    const cxP = worldToIso(x + w * 0.5, y + h * 0.5, 0);

    // 1. 8-Pointed Star Mosaic Courtyard in front of grand steps!
    const starP = worldToIso(x + w * 0.5, y + h + 1.7, 0);
    ctx.save();
    ctx.translate(starP.x, starP.y);
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a - 0.2) * 32, Math.sin(a - 0.2) * 16);
      ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 20);
      ctx.lineTo(Math.cos(a + 0.2) * 32, Math.sin(a + 0.2) * 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // 2. Main Ivory/Cream Monumental Hall + Raised Step Plinth
    this.drawIsoBox(ctx, x - 0.3, y - 0.2, w + 0.6, h + 0.6, 0, 10, {
      left: '#64748b', right: '#475569', top: '#cbd5e1', outline: 'rgba(15,23,42,0.22)',
    });
    this.drawIsoBox(ctx, x, y, w, h, 10, zHeight - 10, {
      left: '#fef9e7', right: '#e5dcc5', top: '#f5efe0', outline: 'rgba(15,23,42,0.18)',
    });

    // 3. Symmetrical Front Towers/Wings with tall Deep-Blue Glass Panels
    for (const wxOff of [0.25, w - 2.05]) {
      this.drawIsoBox(ctx, x + wxOff, y + h - 0.3, 1.8, 0.9, 10, zHeight + 4, {
        left: '#d6ccb4', right: '#b8ae96', top: '#fef9e7', outline: 'rgba(15,23,42,0.22)',
      });
      // Blue glass vertical panel
      const gp = worldToIso(x + wxOff + 0.9, y + h + 0.62, 34);
      ctx.save();
      ctx.fillStyle = lighting.lampStrength > 0.2 ? '#0284c7' : '#0369a1';
      ctx.fillRect(gp.x - 10, gp.y - 24, 20, 40);
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(gp.x - 10, gp.y - 24, 20, 40);
      ctx.restore();

      // Side teal pyramid cap roof
      this.drawPitchedRoof(ctx, x + wxOff - 0.1, y + h - 0.4, 2.0, 1.1, zHeight + 14, 18, '#0284c7', '#14b8a6', 0.1);
    }

    // 4. 5 Tall Front Arcade Portals + "MASJID NASIONAL AL-AKBAR SURABAYA" Sign!
    for (let i = 0; i < 5; i++) {
      const ap = worldToIso(x + 2.3 + i * 0.98, y + h + 0.04, 24);
      ctx.save();
      ctx.fillStyle = lighting.lampStrength > 0.2 ? '#fde68a' : '#1e293b';
      ctx.beginPath();
      ctx.arc(ap.x, ap.y - 12, 7.5, Math.PI, 0, false);
      ctx.lineTo(ap.x + 7.5, ap.y + 10);
      ctx.lineTo(ap.x - 7.5, ap.y + 10);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    const bannerP = worldToIso(x + w * 0.5, y + h + 0.12, zHeight - 6);
    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(bannerP.x - 74, bannerP.y - 9, 148, 13);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.strokeRect(bannerP.x - 74, bannerP.y - 9, 148, 13);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = '800 7px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('MASJID NASIONAL AL-AKBAR SURABAYA', bannerP.x, bannerP.y);
    ctx.restore();

    // 5. Iconic Blue-Turquoise Roof Deck + 4 Smaller Side Domes + Giant Central Egg Dome!
    this.drawPitchedRoof(ctx, x, y, w, h, zHeight, 22, '#0369a1', '#0d9488', 0.22);

    // Giant Central Half-Egg Dome (Kubah Biru Wajik khas Al-Akbar!)
    const domeBase = worldToIso(x + w * 0.5, y + h * 0.45, zHeight + 18);
    ctx.save();
    const dGrad = ctx.createLinearGradient(domeBase.x - 46, domeBase.y, domeBase.x + 46, domeBase.y);
    dGrad.addColorStop(0.0, '#0369a1');
    dGrad.addColorStop(0.35, '#0ea5e9');
    dGrad.addColorStop(0.6, '#2dd4bf');
    dGrad.addColorStop(1.0, '#0f766e');
    ctx.fillStyle = dGrad;
    ctx.beginPath();
    ctx.moveTo(domeBase.x - 44, domeBase.y);
    ctx.bezierCurveTo(domeBase.x - 46, domeBase.y - 46, domeBase.x - 20, domeBase.y - 78, domeBase.x, domeBase.y - 88);
    ctx.bezierCurveTo(domeBase.x + 20, domeBase.y - 78, domeBase.x + 46, domeBase.y - 46, domeBase.x + 44, domeBase.y);
    ctx.closePath();
    ctx.fill();

    // Diamond lattice texture (pola wajik biru-toska!)
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.38)';
    ctx.lineWidth = 1.2;
    for (let i = -30; i <= 30; i += 12) {
      ctx.beginPath();
      ctx.moveTo(domeBase.x + i - 14, domeBase.y - 4);
      ctx.quadraticCurveTo(domeBase.x + i * 0.5, domeBase.y - 46, domeBase.x + i * 0.2, domeBase.y - 76);
      ctx.moveTo(domeBase.x + i + 14, domeBase.y - 4);
      ctx.quadraticCurveTo(domeBase.x + i * 0.5, domeBase.y - 46, domeBase.x + i * 0.2, domeBase.y - 76);
      ctx.stroke();
    }
    // Golden crescent finial on main dome
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(domeBase.x, domeBase.y - 94, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 6. Towering Slender White 99m Minaret on the Right!
    const minBase = worldToIso(x + w - 0.5, y + 0.5, zHeight);
    ctx.save();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(minBase.x - 7, minBase.y - 118, 14, 118);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(minBase.x, minBase.y - 118, 7, 118);
    // Blue observation balcony ring
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(minBase.x - 11, minBase.y - 96, 22, 6);
    ctx.fillStyle = '#0d9488';
    ctx.beginPath();
    ctx.moveTo(minBase.x - 7, minBase.y - 118);
    ctx.lineTo(minBase.x, minBase.y - 142);
    ctx.lineTo(minBase.x + 7, minBase.y - 118);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(minBase.x, minBase.y - 146, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 7. Bright Night Illumination (floodlights on dome, arcade & 99m minaret!)
    if (lighting.lampStrength > 0.15) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const dg = ctx.createRadialGradient(domeBase.x, domeBase.y - 42, 6, domeBase.x, domeBase.y - 42, 88);
      dg.addColorStop(0, `rgba(45, 212, 191, ${0.58 * lighting.lampStrength})`);
      dg.addColorStop(1, 'rgba(45, 212, 191, 0)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(domeBase.x, domeBase.y - 42, 88, 0, Math.PI * 2);
      ctx.fill();
      const mg = ctx.createRadialGradient(minBase.x, minBase.y - 138, 2, minBase.x, minBase.y - 138, 38);
      mg.addColorStop(0, `rgba(254, 240, 138, ${0.85 * lighting.lampStrength})`);
      mg.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = mg;
      ctx.beginPath();
      ctx.arc(minBase.x, minBase.y - 138, 38, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return;
  }

  _oldUnusedMusholaTail() {
    const topP = { x: 0, y: 0 };
    ctx.beginPath();
    ctx.arc(topP.x, topP.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#eab308';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(topP.x, topP.y - 6);
    ctx.lineTo(topP.x, topP.y - 13);
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  drawHouse(ctx, b, lighting) {
    const { x, y, w, h, zHeight } = b;
    this.drawIsoBox(ctx, x, y, w, h, 0, zHeight, {
      left: b.wallColor,
      right: b.sideColor,
      top: '#e2e8f0',
      outline: 'rgba(15,23,42,0.12)',
    });

    // Door & glowing windows on front face
    const doorP = worldToIso(x + 0.9, y + h, 14);
    ctx.save();
    ctx.translate(doorP.x, doorP.y);
    ctx.transform(1, 0.5, 0, 1, 0, 0);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-7, -14, 14, 28);
    ctx.restore();

    const winP = worldToIso(x + 2.4, y + h, 28);
    ctx.save();
    ctx.translate(winP.x, winP.y);
    ctx.transform(1, 0.5, 0, 1, 0, 0);
    ctx.fillStyle = lighting.lampStrength > 0.25 ? '#fde047' : '#64748b';
    ctx.fillRect(-12, -9, 24, 16);
    ctx.strokeStyle = b.trimColor || '#1e293b';
    ctx.lineWidth = 2;
    ctx.strokeRect(-12, -9, 24, 16);
    ctx.restore();

    this.drawPitchedRoof(ctx, x, y, w, h, zHeight, 24, b.roofColor, b.roofLight, 0.24);
  }

  drawGrandCityMall(ctx, b, time, lighting) {
    const { x, y, w, h, zHeight } = b;
    // Lower white-silver base + huge glass curtain wall facade!
    this.drawIsoBox(ctx, x, y, w, h, 0, 26, {
      left: '#cbd5e1', right: '#94a3b8', top: '#e2e8f0', outline: 'rgba(15,23,42,0.18)',
    });
    this.drawIsoBox(ctx, x, y, w, h, 26, zHeight - 26, {
      left: '#bae6fd', right: '#7dd3fc', top: '#e2e8f0', outline: 'rgba(2,132,199,0.35)',
    });

    // Horizontal steel window mullion bands
    for (const zh of [48, 70, 90]) {
      const l0 = worldToIso(x, y + h, zh);
      const l1 = worldToIso(x + w, y + h, zh);
      const r1 = worldToIso(x + w, y, zh);
      ctx.strokeStyle = 'rgba(15,23,42,0.26)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(l0.x, l0.y);
      ctx.lineTo(l1.x, l1.y);
      ctx.lineTo(r1.x, r1.y);
      ctx.stroke();
    }

    // Grand entrance glass doors
    const dL = worldToIso(x + w * 0.5 - 1.2, y + h, 0);
    const dR = worldToIso(x + w * 0.5 + 1.2, y + h, 0);
    const dTL = worldToIso(x + w * 0.5 - 1.2, y + h, 28);
    const dTR = worldToIso(x + w * 0.5 + 1.2, y + h, 28);
    ctx.beginPath();
    ctx.moveTo(dTL.x, dTL.y);
    ctx.lineTo(dTR.x, dTR.y);
    ctx.lineTo(dR.x, dR.y);
    ctx.lineTo(dL.x, dL.y);
    ctx.closePath();
    ctx.fillStyle = lighting.lampStrength > 0.2 ? '#fef08a' : '#0c4a6e';
    ctx.fill();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Rooftop blue-gold accent parapet
    this.drawIsoBox(ctx, x - 0.15, y - 0.15, w + 0.3, h + 0.3, zHeight, 8, {
      left: '#0284c7', right: '#0369a1', top: '#f8fafc', outline: 'rgba(255,255,255,0.4)',
    });

    // Huge Glowing Signboard: "GRAND CITY MALL"
    const sc = worldToIso(x + w * 0.5, y + h + 0.18, zHeight + 18);
    ctx.save();
    ctx.translate(sc.x, sc.y);
    ctx.transform(1, 0.5, 0, 1, 0, 0);
    if (lighting.lampStrength > 0.2) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 18 * lighting.lampStrength;
    }
    ctx.fillStyle = '#0f172a';
    this.roundRect(ctx, -96, -18, 192, 34, 6);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#38bdf8';
    ctx.font = '800 14.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GRAND CITY MALL', 0, -2);
    ctx.fillStyle = '#facc15';
    ctx.font = '700 7.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('XXI • FOOD LOFT • ICE SKATING • ARCADE', 0, 9.5);
    ctx.restore();
  }

  drawGasStation(ctx, b, time, lighting) {
    const { x, y, w, h, zHeight } = b;
    // Concrete pump island base underneath canopy
    this.drawIsoBox(ctx, x + w * 0.25, y + h * 0.35, w * 0.5, h * 0.28, 0, 5, {
      left: '#94a3b8', right: '#64748b', top: '#e2e8f0', outline: 'rgba(15,23,42,0.2)',
    });

    // 4 Canopy support pillars
    const pillars = [
      [x + 0.35, y + 0.35],
      [x + w - 0.55, y + 0.35],
      [x + 0.35, y + h - 0.55],
      [x + w - 0.55, y + h - 0.55],
    ];
    for (const [px, py] of pillars) {
      this.drawIsoBox(ctx, px, py, 0.22, 0.22, 0, zHeight - 10, {
        left: b.accent || '#f8fafc', right: '#cbd5e1', top: '#f8fafc',
      });
    }

    // Thick iconic brand Canopy fascia!
    this.drawIsoBox(ctx, x, y, w, h, zHeight - 10, 18, {
      left: b.primary,
      right: b.secondary,
      top: '#f1f5f9',
      outline: 'rgba(15,23,42,0.28)',
    });

    // Brand stripe across canopy front
    const stL = worldToIso(x, y + h, zHeight - 3);
    const stR = worldToIso(x + w, y + h, zHeight - 3);
    ctx.strokeStyle = b.secondary;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(stL.x, stL.y);
    ctx.lineTo(stR.x, stR.y);
    ctx.stroke();

    // Glowing brand signboard on canopy front
    const sc = worldToIso(x + w * 0.5, y + h + 0.08, zHeight + 2);
    ctx.save();
    ctx.translate(sc.x, sc.y);
    ctx.transform(1, 0.5, 0, 1, 0, 0);
    if (lighting.lampStrength > 0.2) {
      ctx.shadowColor = b.primary;
      ctx.shadowBlur = 16 * lighting.lampStrength;
    }
    ctx.fillStyle = b.brand === 'shell' ? '#dc2626' : b.brand === 'bp' ? '#14532d' : '#0f172a';
    this.roundRect(ctx, -80, -14, 160, 26, 4);
    ctx.fill();
    ctx.strokeStyle = b.brand === 'pertamina' ? '#f8fafc' : b.secondary;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = b.brand === 'shell' ? '#fef08a' : '#ffffff';
    ctx.font = '800 11.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.name, 0, -2);
    ctx.fillStyle = b.brand === 'bp' ? '#fde047' : '#e2e8f0';
    ctx.font = '700 6.5px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(b.sub, 0, 8);
    ctx.restore();
  }

  drawPshtHQ(ctx, b, time, lighting) {
    const { x, y, w, h, zHeight } = b;
    // Bold black & white-gold Padepokan PSHT architecture
    this.drawIsoBox(ctx, x, y, w, h, 0, 16, {
      left: '#f8fafc', right: '#e2e8f0', top: '#f8fafc', outline: 'rgba(0,0,0,0.2)',
    });
    this.drawIsoBox(ctx, x, y, w, h, 16, zHeight - 16, {
      left: b.wallColor, right: b.sideColor, top: '#27272a', outline: 'rgba(250,204,21,0.2)',
    });

    // Double dojo doors
    const dL = worldToIso(x + w * 0.5 - 0.85, y + h, 0);
    const dR = worldToIso(x + w * 0.5 + 0.85, y + h, 0);
    const dTL = worldToIso(x + w * 0.5 - 0.85, y + h, 46);
    const dTR = worldToIso(x + w * 0.5 + 0.85, y + h, 46);
    ctx.beginPath();
    ctx.moveTo(dTL.x, dTL.y);
    ctx.lineTo(dTR.x, dTR.y);
    ctx.lineTo(dR.x, dR.y);
    ctx.lineTo(dL.x, dL.y);
    ctx.closePath();
    ctx.fillStyle = '#09090b';
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Two-tier Joglo roof
    this.drawPitchedRoof(ctx, x, y, w, h, zHeight, 24, '#18181b', '#27272a', 0.35);
    this.drawPitchedRoof(ctx, x + 1.1, y + 0.65, w - 2.2, h - 1.3, zHeight + 22, 18, '#09090b', '#3f3f46', 0.2);

    // Golden lotus finial on top
    const topP = worldToIso(x + w * 0.5, y + h * 0.5, zHeight + 43);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(topP.x, topP.y, 7, 0, Math.PI * 2);
    ctx.fill();

    // Signboard "PADEPOKAN PSHT"
    const sc = worldToIso(x + w * 0.5, y + h + 0.14, zHeight + 6);
    ctx.save();
    ctx.translate(sc.x, sc.y);
    ctx.transform(1, 0.5, 0, 1, 0, 0);
    if (lighting.lampStrength > 0.2) {
      ctx.shadowColor = '#facc15';
      ctx.shadowBlur = 16 * lighting.lampStrength;
    }
    ctx.fillStyle = '#09090b';
    this.roundRect(ctx, -78, -16, 156, 30, 5);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#facc15';
    ctx.font = '800 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('PADEPOKAN PSHT', 0, -2);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 7px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('ARENA LATIH TANDING • TEKKEN POV', 0, 9);
    ctx.restore();
  }

  drawVehicle(ctx, v, time, lighting, driver) {
    const pos = worldToIso(v.x, v.y, 0);
    const fx = v.facing?.x ?? 1;
    const fy = v.facing?.y ?? 0;
    const flip = fx - fy < 0 ? -1 : 1;

    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Ground shadow
    ctx.fillStyle = `rgba(15,23,42,${lighting.shadowAlpha + 0.1})`;
    ctx.beginPath();
    if (v.kind === 'car') {
      ctx.ellipse(0, 4, 34, 15, 0, 0, Math.PI * 2);
    } else {
      ctx.ellipse(0, 3, 18, 8, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // Headlight glow beam at night/dusk
    if (lighting.lampStrength > 0.25 && driver) {
      ctx.save();
      ctx.scale(flip, 1);
      const beam = ctx.createRadialGradient(28, -6, 2, 58, -6, 48);
      beam.addColorStop(0, `rgba(254, 249, 195, ${0.42 * lighting.lampStrength})`);
      beam.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.ellipse(54, -6, 44, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.scale(flip, 1);

    if (v.kind === 'car') {
      // Sleek 2.5D Isometric-style Car
      // Wheels
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-16, -2, 8, 0, Math.PI * 2);
      ctx.arc(16, -2, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(-16, -2, 3.6, 0, Math.PI * 2);
      ctx.arc(16, -2, 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Lower chassis
      ctx.fillStyle = v.color;
      this.roundRect(ctx, -30, -18, 60, 16, 5);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Cabin & windshield
      ctx.fillStyle = v.accent || '#334155';
      this.roundRect(ctx, -18, -32, 34, 15, 5);
      ctx.fill();
      ctx.fillStyle = driver ? '#7dd3fc' : '#64748b';
      this.roundRect(ctx, -13, -29, 24, 9, 3);
      ctx.fill();

      // Headlight & tail light
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(26, -15, 5, 5);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-30, -15, 4, 5);

      if (driver || v.passenger) {
        // Subtle player badge floating above car/angkot
        ctx.scale(flip, 1);
        ctx.fillStyle = '#facc15';
        ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(v.passenger ? 'NEBENG' : 'KAMU', 0, -40);
      }
    } else {
      // Drivable Motorcycle
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(-11, -2, 6, 0, Math.PI * 2);
      ctx.arc(11, -2, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(-11, -2, 2.4, 0, Math.PI * 2);
      ctx.arc(11, -2, 2.4, 0, Math.PI * 2);
      ctx.fill();

      // Body
      ctx.fillStyle = v.color;
      this.roundRect(ctx, -14, -15, 26, 11, 4);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      this.roundRect(ctx, -12, -18, 14, 5, 2);
      ctx.fill();
      ctx.fillStyle = v.color;
      this.roundRect(ctx, 6, -25, 7, 15, 3);
      ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(13, -21, 3, 0, Math.PI * 2);
      ctx.fill();

      // Green GoFood delivery thermal box on the rear rack!
      if (v.isGofood) {
        ctx.fillStyle = '#16a34a';
        this.roundRect(ctx, -26, -32, 16, 15, 3);
        ctx.fill();
        ctx.strokeStyle = '#dcfce7';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // Optional passenger sitting behind rider (when player is nebeng!)
      if (v.passenger) {
        ctx.fillStyle = v.passenger.shirt || '#f97316';
        this.roundRect(ctx, -16, -33, 12, 16, 4);
        ctx.fill();
        ctx.fillStyle = v.passenger.skin || '#deb089';
        ctx.beginPath();
        ctx.arc(-10, -39, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#18181b';
        ctx.beginPath();
        ctx.arc(-10, -41, 6.4, Math.PI * 0.9, Math.PI * 2.1);
        ctx.fill();
      }

      // Rider visibly sitting on the motorcycle!
      if (driver) {
        ctx.fillStyle = driver.shirt || '#f97316';
        this.roundRect(ctx, -6, -34, 13, 17, 4);
        ctx.fill();
        ctx.fillStyle = driver.skin || '#deb089';
        ctx.beginPath();
        ctx.arc(1, -40, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = driver.helmet || '#18181b';
        ctx.beginPath();
        ctx.arc(1, -41.5, 7.6, Math.PI * 0.85, Math.PI * 2.15);
        ctx.fill();
        if (driver.helmet) {
          ctx.fillStyle = 'rgba(186,230,253,0.75)';
          ctx.fillRect(3, -43, 5, 3.2);
        }
      }
    }
    ctx.restore();
  }

  drawProp(ctx, p, time, lighting, activity = null) {
    const pos = worldToIso(p.x, p.y, 0);

    switch (p.type) {
      case 'mall_booth': {
        const col = p.color || '#0284c7';
        const acc = p.accent || '#facc15';
        this.drawIsoBox(ctx, p.x - 0.9, p.y - 0.5, 1.8, 1.0, 0, 26, {
          left: col, right: '#0f172a', top: '#f8fafc', outline: 'rgba(15,23,42,0.28)',
        });
        this.drawIsoBox(ctx, p.x - 0.95, p.y - 0.55, 1.9, 1.1, 46, 12, {
          left: col, right: col, top: acc, outline: 'rgba(255,255,255,0.4)',
        });
        const sp = worldToIso(p.x, p.y + 0.5, 52);
        ctx.save();
        ctx.translate(sp.x, sp.y);
        ctx.transform(1, 0.5, 0, 1, 0, 0);
        ctx.fillStyle = acc;
        ctx.font = '900 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.title || 'SHOP', 0, 2);
        ctx.restore();
        break;
      }

      case 'banana_boat': {
        const bob = Math.sin(time * 3.2 + p.x) * 3;
        ctx.save();
        ctx.translate(pos.x, pos.y + bob);
        // Water ripple
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 6, 30, 12, 0, 0, Math.PI * 2);
        ctx.stroke();
        // Inflatable yellow Banana Boat!
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 9, -0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ca8a04';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Red tip & handle straps
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(23, -3, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#18181b';
        ctx.fillRect(-10, -5, 5, 4);
        ctx.fillRect(2, -5, 5, 4);
        ctx.restore();
        break;
      }

      case 'sailboat': {
        const bob = Math.sin(time * 2.0 + p.x) * 3.5;
        ctx.save();
        ctx.translate(pos.x, pos.y + bob);
        // Hull
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(22, 0);
        ctx.lineTo(14, 10);
        ctx.lineTo(-14, 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-16, 4, 32, 3);
        // Mast & Sail
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -40);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(2, -38);
        ctx.lineTo(22, -10);
        ctx.lineTo(2, -6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'fishing_spot': {
        const pulse = 0.65 + 0.35 * Math.sin(time * 4.2);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y, 26, 12, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(34, 197, 94, ${0.22 + pulse * 0.16})`;
        ctx.fill();
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎣 MANCING', pos.x, pos.y + 3);
        ctx.restore();
        break;
      }

      case 'bonfire': {
        const flick = Math.sin(time * 12) * 3;
        ctx.save();
        ctx.translate(pos.x, pos.y);
        // Warm campfire glow
        const bg = ctx.createRadialGradient(0, -6, 2, 0, -6, 42);
        bg.addColorStop(0, 'rgba(251, 146, 60, 0.55)');
        bg.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(0, -6, 42, 0, Math.PI * 2);
        ctx.fill();
        // Crossed logs
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-12, -2, 24, 5);
        ctx.fillRect(-10, -5, 20, 5);
        // Flame
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.moveTo(-9, -2);
        ctx.lineTo(0, -24 + flick);
        ctx.lineTo(9, -2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(-4, -2);
        ctx.lineTo(0, -14 + flick * 0.7);
        ctx.lineTo(4, -2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'surf_board_spot': {
        const pulse = 0.65 + 0.35 * Math.sin(time * 4.0);
        ctx.save();
        ctx.translate(pos.x, pos.y);
        // Glowing ocean wave ring
        ctx.beginPath();
        ctx.ellipse(0, 2, 34, 15, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(14, 165, 233, ${0.22 + pulse * 0.16})`;
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Colorful surfboard resting on shoreline
        ctx.rotate(-0.28);
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.ellipse(0, -8, 18, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-14, -8);
        ctx.lineTo(14, -8);
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'beach_umbrella': {
        const col = p.color || '#ef4444';
        ctx.fillStyle = `rgba(15, 23, 42, ${lighting.shadowAlpha})`;
        ctx.beginPath();
        ctx.ellipse(pos.x + 4, pos.y + 3, 20, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        // Wooden pole
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(pos.x, pos.y - 34);
        ctx.stroke();
        // Umbrella canopy
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y - 34, 22, 11, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y - 34, 6, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'ice_spot': {
        const pulse = 0.65 + 0.35 * Math.sin(time * 3.8);
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y, 44, 22, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${0.28 + pulse * 0.2})`;
        ctx.fill();
        ctx.strokeStyle = '#0284c7';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#0369a1';
        ctx.font = '800 9.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('❄ ICE SKATING', pos.x, pos.y + 3);
        ctx.restore();
        break;
      }

      case 'arcade_machine': {
        this.drawIsoBox(ctx, p.x - 0.35, p.y - 0.6, 0.7, 1.2, 0, 44, {
          left: '#7c3aed', right: '#4c1d95', top: '#a78bfa', outline: 'rgba(15,23,42,0.4)',
        });
        const ap = worldToIso(p.x - 0.35, p.y, 26);
        ctx.fillStyle = Math.sin(time * 8) > 0 ? '#38bdf8' : '#f472b6';
        ctx.fillRect(ap.x - 6, ap.y - 8, 12, 14);
        break;
      }

      case 'fuel_pump': {
        const col = p.color || '#dc2626';
        // Dispenser cabinet
        this.drawIsoBox(ctx, p.x - 0.28, p.y - 0.2, 0.56, 0.4, 0, 28, {
          left: col, right: '#1e293b', top: '#f8fafc', outline: 'rgba(15,23,42,0.35)',
        });
        // Digital fuel screen
        const sp = worldToIso(p.x, p.y + 0.2, 20);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(sp.x - 7, sp.y - 5, 14, 8);
        ctx.fillStyle = '#4ade80';
        ctx.fillRect(sp.x - 5, sp.y - 3, 10, 4);

        // Glowing marker ring
        const pulse = 0.65 + 0.35 * Math.sin(time * 4.5);
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.55 + pulse * 0.35;
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 2, 22, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
        break;
      }

      case 'church_altar': {
        // Grand sanctuary apse arch with warm golden backlight, white marble altar & wooden cross!
        ctx.save();
        // Warm glow arch behind altar
        const g = ctx.createRadialGradient(pos.x, pos.y - 44, 6, pos.x, pos.y - 44, 66);
        g.addColorStop(0, 'rgba(254, 240, 138, 0.65)');
        g.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y - 44, 66, 0, Math.PI * 2);
        ctx.fill();

        // Arched cream sanctuary backdrop
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y - 44, 34, Math.PI, 0, false);
        ctx.lineTo(pos.x + 34, pos.y - 4);
        ctx.lineTo(pos.x - 34, pos.y - 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Prominent wooden cross
        ctx.strokeStyle = '#5c2d16';
        ctx.lineWidth = 5.5;
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y - 22);
        ctx.lineTo(pos.x, pos.y - 68);
        ctx.moveTo(pos.x - 14, pos.y - 54);
        ctx.lineTo(pos.x + 14, pos.y - 54);
        ctx.stroke();

        // White marble altar table
        this.drawIsoBox(ctx, p.x - 1.1, p.y - 0.35, 2.2, 0.7, 0, 18, {
          left: '#f8fafc', right: '#cbd5e1', top: '#ffffff', outline: 'rgba(15,23,42,0.2)',
        });
        // Gold altar cloth trim & flower accent
        ctx.fillStyle = '#eab308';
        ctx.fillRect(pos.x - 24, pos.y - 17, 48, 3);
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(pos.x - 16, pos.y - 22, 4, 0, Math.PI * 2);
        ctx.arc(pos.x + 16, pos.y - 22, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'gua_maria': {
        // Authentic Gua Maria Katedral HKY (rocky grotto, Mother Mary in white & blue mantle, flowers & candles!)
        ctx.save();
        // Warm glowing halo behind rocky grotto
        const g = ctx.createRadialGradient(pos.x, pos.y - 38, 4, pos.x, pos.y - 38, 52);
        g.addColorStop(0, 'rgba(147, 197, 253, 0.55)');
        g.addColorStop(1, 'rgba(147, 197, 253, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y - 38, 52, 0, Math.PI * 2);
        ctx.fill();

        // Rocky stone grotto arch
        ctx.fillStyle = '#78716c';
        ctx.beginPath();
        ctx.moveTo(pos.x - 32, pos.y + 2);
        ctx.lineTo(pos.x - 22, pos.y - 54);
        ctx.lineTo(pos.x, pos.y - 74);
        ctx.lineTo(pos.x + 22, pos.y - 54);
        ctx.lineTo(pos.x + 32, pos.y + 2);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#44403c';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y - 30, 18, Math.PI, 0, false);
        ctx.lineTo(pos.x + 18, pos.y - 6);
        ctx.lineTo(pos.x - 18, pos.y - 6);
        ctx.closePath();
        ctx.fill();

        // Mother Mary statue (white robe + bright blue mantle)
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(pos.x - 6, pos.y - 10);
        ctx.lineTo(pos.x, pos.y - 38);
        ctx.lineTo(pos.x + 6, pos.y - 10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#2563eb';
        ctx.beginPath();
        ctx.moveTo(pos.x - 8, pos.y - 14);
        ctx.lineTo(pos.x, pos.y - 36);
        ctx.lineTo(pos.x + 8, pos.y - 14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y - 40, 3.6, 0, Math.PI * 2);
        ctx.fill();

        // Colorful flower bed & flickering prayer candles
        const cols = ['#ec4899', '#a855f7', '#f8fafc', '#fb7185', '#facc15'];
        cols.forEach((c, i) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(pos.x - 16 + i * 8, pos.y - 4 + (i % 2) * 2, 4, 0, Math.PI * 2);
          ctx.fill();
        });
        const fl = Math.sin(time * 9) * 1.2;
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(pos.x - 24, pos.y - 2 + fl * 0.4, 2.5, 0, Math.PI * 2);
        ctx.arc(pos.x + 24, pos.y - 2 - fl * 0.4, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'church_pew': {
        // Dark mahogany wooden church bench
        this.drawIsoBox(ctx, p.x - 1.35, p.y - 0.25, 2.7, 0.5, 0, 12, {
          left: '#5c2d16', right: '#3f1e0e', top: '#78350f', outline: 'rgba(0,0,0,0.3)',
        });
        this.drawIsoBox(ctx, p.x - 1.35, p.y - 0.25, 2.7, 0.14, 12, 12, {
          left: '#451a03', right: '#290f02', top: '#78350f', outline: 'rgba(0,0,0,0.3)',
        });
        break;
      }

      case 'stained_window': {
        // Colorful tall arched stained-glass window along church wall
        ctx.save();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(pos.x - 6, pos.y - 70, 12, 44);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(pos.x - 4, pos.y - 66, 8, 12);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(pos.x - 4, pos.y - 52, 8, 12);
        ctx.fillStyle = '#a855f7';
        ctx.fillRect(pos.x - 4, pos.y - 38, 8, 10);
        ctx.strokeStyle = '#451a03';
        ctx.lineWidth = 2;
        ctx.strokeRect(pos.x - 6, pos.y - 70, 12, 44);
        ctx.restore();
        break;
      }

      case 'tugu_pahlawan': {
        // Authentic Tugu Pahlawan Surabaya — Centered inside a grand symmetrical plaza!
        const cx = pos.x;
        const cy = pos.y;

        // 1. Wide symmetrical circular/octagonal granite Alun-Alun apron
        ctx.save();
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 118, 59, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Inner cream-granite compass ring
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 102, 51, 0, 0, Math.PI * 2);
        ctx.fill();

        // 4 manicured green & red-flower garden quadrants around the monument
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx - 102, cy);
        ctx.lineTo(cx + 102, cy);
        ctx.moveTo(cx, cy - 51);
        ctx.lineTo(cx, cy + 51);
        ctx.stroke();

        const flowerAngles = [0.62, Math.PI - 0.62, Math.PI + 0.62, -0.62];
        for (const a of flowerAngles) {
          const fx = cx + Math.cos(a) * 76;
          const fy = cy + Math.sin(a) * 38;
          ctx.fillStyle = '#15803d';
          ctx.beginPath();
          ctx.ellipse(fx, fy, 17, 8.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#dc2626';
          ctx.beginPath();
          ctx.ellipse(fx, fy - 1, 9, 4.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.arc(fx, fy - 1, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Ground shadow stretching from the monument
        ctx.fillStyle = `rgba(15,23,42,${Math.min(0.45, lighting.shadowAlpha + 0.12)})`;
        ctx.beginPath();
        ctx.ellipse(cx + 34, cy - 8, 56, 18, -0.18, 0, Math.PI * 2);
        ctx.fill();

        // 2. Stepped circular/octagonal monumental base (Tugu Pahlawan authentic tiered plinth)
        // Outer dark stone step
        ctx.fillStyle = '#64748b';
        ctx.beginPath();
        ctx.ellipse(cx, cy, 56, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 6, 56, 28, 0, 0, Math.PI * 2);
        ctx.fill();

        // Middle white stone octagonal plinth
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 6, 42, 21, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f1f5f9';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 16, 42, 21, 0, 0, Math.PI * 2);
        ctx.fill();

        // Bronze/gold ornamental relief band wrapping the pedestal
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(cx, cy - 13, 38, 18.5, 0, 0.12, Math.PI - 0.12);
        ctx.stroke();

        // Upper white concrete pedestal directly supporting the fluted column
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 18, 28, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.ellipse(cx, cy - 28, 28, 14, 0, 0, Math.PI * 2);
        ctx.fill();

        // 4 glowing brass garden bollard lamps around the terrace
        const lampAngles = [0.4, Math.PI - 0.4, Math.PI + 0.4, -0.4];
        for (const a of lampAngles) {
          const lx = cx + Math.cos(a) * 90;
          const ly = cy + Math.sin(a) * 45;
          ctx.fillStyle = '#334155';
          ctx.fillRect(lx - 1.5, ly - 16, 3, 16);
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(lx, ly - 18, 3.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // 3. Iconic Tugu Pahlawan "Paku Terbalik" Column — 10 vertical flutes/lengkungan!
        const baseY = cy - 28;
        const topY = cy - 196;
        const baseR = 23;
        const topR = 5.5;

        // Cylindrical base gradient for the towering white monument
        const colGrad = ctx.createLinearGradient(cx - baseR, baseY, cx + baseR, baseY);
        colGrad.addColorStop(0.0, '#94a3b8');
        colGrad.addColorStop(0.28, '#e2e8f0');
        colGrad.addColorStop(0.5, '#ffffff');
        colGrad.addColorStop(0.76, '#cbd5e1');
        colGrad.addColorStop(1.0, '#64748b');

        ctx.fillStyle = colGrad;
        ctx.beginPath();
        ctx.moveTo(cx - baseR, baseY);
        ctx.quadraticCurveTo(cx - baseR * 0.56, (baseY + topY) * 0.52, cx - topR, topY);
        ctx.lineTo(cx + topR, topY);
        ctx.quadraticCurveTo(cx + baseR * 0.56, (baseY + topY) * 0.52, cx + baseR, baseY);
        ctx.closePath();
        ctx.fill();

        // Draw 6 visible sculpted concave vertical flutes (lengkungan khas Tugu Pahlawan)
        const flutePos = [-0.72, -0.44, -0.16, 0.16, 0.44, 0.72];
        for (let i = 0; i < flutePos.length; i++) {
          const f = flutePos[i];
          const bx = cx + f * baseR;
          const tx = cx + f * topR;
          const mx = cx + f * baseR * 0.56;
          // Deep flute groove
          ctx.strokeStyle = i < 2 || i > 4 ? 'rgba(71,85,105,0.58)' : 'rgba(100,116,139,0.42)';
          ctx.lineWidth = i === 2 || i === 3 ? 2.2 : 1.7;
          ctx.beginPath();
          ctx.moveTo(bx, baseY);
          ctx.quadraticCurveTo(mx, (baseY + topY) * 0.52, tx, topY);
          ctx.stroke();

          // Sunlit rib ridge next to groove
          ctx.strokeStyle = 'rgba(255,255,255,0.85)';
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(bx + 2.2, baseY - 1);
          ctx.quadraticCurveTo(mx + 1.4, (baseY + topY) * 0.52, tx + 0.8, topY + 2);
          ctx.stroke();
        }

        // Curved scalloped arch bases of each flute (authentic bottom detail)
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.2;
        for (let i = 0; i < flutePos.length - 1; i++) {
          const x1 = cx + flutePos[i] * baseR;
          const x2 = cx + flutePos[i + 1] * baseR;
          ctx.beginPath();
          ctx.arc((x1 + x2) * 0.5, baseY + 1, (x2 - x1) * 0.46, Math.PI, 0, false);
          ctx.stroke();
        }

        // Finial / crown cap on top with subtle gold collar
        ctx.fillStyle = '#b45309';
        ctx.fillRect(cx - topR - 1, topY - 2, (topR + 1) * 2, 3);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(cx - topR, topY - 2);
        ctx.lineTo(cx, topY - 14);
        ctx.lineTo(cx + topR, topY - 2);
        ctx.closePath();
        ctx.fill();

        // 4. Separate ceremonial Merah Putih flagpole on front-left of plaza (waving!)
        const fx = cx - 64;
        const fy = cy + 16;
        const wave = Math.sin(time * 4.2) * 2.5;
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(fx, fy - 64);
        ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(fx, fy - 65, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Animated Red-White flag
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.moveTo(fx + 1, fy - 62);
        ctx.quadraticCurveTo(fx + 13, fy - 62 + wave, fx + 24, fy - 61 - wave * 0.6);
        ctx.lineTo(fx + 24, fy - 54 - wave * 0.6);
        ctx.quadraticCurveTo(fx + 13, fy - 54 + wave, fx + 1, fy - 54);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.moveTo(fx + 1, fy - 54);
        ctx.quadraticCurveTo(fx + 13, fy - 54 + wave, fx + 24, fy - 54 - wave * 0.6);
        ctx.lineTo(fx + 24, fy - 47 - wave * 0.6);
        ctx.quadraticCurveTo(fx + 13, fy - 47 + wave, fx + 1, fy - 47);
        ctx.closePath();
        ctx.fill();

        // Subtle "TUGU PAHLAWAN" front plaque label
        ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
        ctx.fillRect(cx - 38, cy + 32, 76, 13);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1;
        ctx.strokeRect(cx - 38, cy + 32, 76, 13);
        ctx.fillStyle = '#fef08a';
        ctx.font = '800 8px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('TUGU PAHLAWAN', cx, cy + 41.5);

        ctx.restore();
        break;
      }

      case 'fountain': {
        const sp = Math.sin(time * 6) * 4;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y, 28, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.quadraticCurveTo(pos.x - 10, pos.y - 28 + sp, pos.x - 18, pos.y);
        ctx.moveTo(pos.x, pos.y);
        ctx.quadraticCurveTo(pos.x + 10, pos.y - 28 - sp, pos.x + 18, pos.y);
        ctx.stroke();
        break;
      }

      case 'gofood_spot': {
        this.drawGreenBeacon(ctx, pos, 34, 16, time, 38, '🛵 GOFOOD STK');
        break;
      }

      case 'billiard_iso': {
        this.drawIsoBox(ctx, p.x - 1.1, p.y - 0.65, 2.2, 1.3, 0, 12, { left: '#78350f', right: '#5c280b', top: '#78350f' });
        this.drawIsoBox(ctx, p.x - 1.0, p.y - 0.55, 2.0, 1.1, 12, 4, { left: '#0f766e', right: '#115e59', top: '#14b8a6', outline: '#fef08a' });
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 8.5px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🎱 BILIAR 8-BALL', pos.x, pos.y - 18);
        break;
      }

      case 'race_spot': {
        this.drawGreenBeacon(ctx, pos, 34, 16, time, 40, '🏁 DRAG RACE');
        break;
      }

      case 'barista_spot': {
        this.drawGreenBeacon(ctx, pos, 30, 13, time, 32, '☕ BARISTA');
        break;
      }

      case 'order_spot': {
        this.drawGreenBeacon(ctx, pos, 28, 12.5, time, 32, 'PESAN');
        break;
      }

      case 'futsal_court_spot': {
        this.drawGreenBeacon(ctx, pos, 44, 21, time, 42, '⚽ FUTSAL 5v5');
        break;
      }

      case 'padel_court_spot': {
        this.drawGreenBeacon(ctx, pos, 40, 19, time, 40, '🎾 MAIN PADEL');
        break;
      }

      case 'psht_arena_spot': {
        this.drawGreenBeacon(ctx, pos, 38, 19, time, 42, '⚔ ARENA FIGHT PSHT');
        break;
      }

      case 'door_mat': {
        this.drawGreenBeacon(ctx, pos, 21, 10, time, 18, null);
        break;
      }

      case 'stk_table': {
        // Authentic Sidosermo STK long wooden table with RED metal frame legs + benches + power strip + colorful basket!
        // Two long benches (back & front) with red legs
        this.drawIsoBox(ctx, p.x - 0.72, p.y - 0.56, 1.44, 0.2, 0, 8, {
          left: '#b91c1c', right: '#991b1b', top: '#eab308',
        });
        this.drawIsoBox(ctx, p.x - 0.72, p.y + 0.36, 1.44, 0.2, 0, 8, {
          left: '#b91c1c', right: '#991b1b', top: '#f0b94b',
        });
        // Red steel table frame legs
        this.drawIsoBox(ctx, p.x - 0.68, p.y - 0.26, 0.1, 0.52, 0, 12, { left: '#dc2626', right: '#991b1b', top: '#dc2626' });
        this.drawIsoBox(ctx, p.x + 0.58, p.y - 0.26, 0.1, 0.52, 0, 12, { left: '#dc2626', right: '#991b1b', top: '#dc2626' });
        // Warm yellow-wood long table top!
        this.drawIsoBox(ctx, p.x - 0.76, p.y - 0.3, 1.52, 0.6, 12, 4.5, {
          left: '#dc2626', right: '#991b1b', top: '#f2be4b', outline: 'rgba(120,53,15,0.35)',
        });
        // Iconic white power strip (colokan) + glass ashtray on table!
        const tp = worldToIso(p.x, p.y - 0.02, 17);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(tp.x - 6, tp.y - 3, 10, 4.5);
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.arc(tp.x + 2, tp.y - 5, 3, 0, Math.PI * 2);
        ctx.fill();
        // Colorful plastic trash basket (blue / pink / red / green) beside table!
        if (p.basket) {
          const bp = worldToIso(p.x + 0.85, p.y + 0.42, 0);
          ctx.fillStyle = p.basket;
          ctx.beginPath();
          ctx.moveTo(bp.x - 5, bp.y - 9);
          ctx.lineTo(bp.x + 5, bp.y - 9);
          ctx.lineTo(bp.x + 4, bp.y);
          ctx.lineTo(bp.x - 4, bp.y);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        break;
      }

      case 'stk_pillar': {
        // Signature tall steel support pole: RED bottom, BLACK middle, YELLOW top!
        this.drawIsoBox(ctx, p.x - 0.08, p.y - 0.08, 0.16, 0.16, 0, 18, { left: '#dc2626', right: '#991b1b', top: '#dc2626' });
        this.drawIsoBox(ctx, p.x - 0.08, p.y - 0.08, 0.16, 0.16, 18, 8, { left: '#18181b', right: '#09090b', top: '#18181b' });
        this.drawIsoBox(ctx, p.x - 0.08, p.y - 0.08, 0.16, 0.16, 26, 62, { left: '#facc15', right: '#eab308', top: '#fef08a' });
        break;
      }

      case 'sachet_wall': {
        // Huge iconic hanging kopi rentengan wall behind Bang Dimas's bar!
        const sw = worldToIso(p.x, p.y, 44);
        ctx.save();
        ctx.translate(sw.x, sw.y);
        ctx.transform(1, 0.5, 0, 1, 0, 0);
        ctx.fillStyle = 'rgba(15,23,42,0.55)';
        ctx.fillRect(-52, -20, 104, 34);
        const colors = ['#dc2626', '#facc15', '#16a34a', '#2563eb', '#f97316', '#f8fafc', '#ec4899', '#a855f7'];
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 12; col++) {
            ctx.fillStyle = colors[(row * 5 + col * 3) % colors.length];
            ctx.fillRect(-48 + col * 8, -17 + row * 8, 6, 6);
          }
        }
        ctx.restore();
        break;
      }

      case 'stk_speaker': {
        // Party speaker with glowing RGB woofer rings next to fridge!
        this.drawIsoBox(ctx, p.x - 0.25, p.y - 0.25, 0.5, 0.5, 0, 36, {
          left: '#18181b', right: '#09090b', top: '#27272a', outline: 'rgba(168,85,247,0.45)',
        });
        const sp = worldToIso(p.x, p.y + 0.25, 22);
        const col = Math.sin(time * 6) > 0 ? '#a855f7' : '#38bdf8';
        ctx.strokeStyle = col;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y - 5, 5, 0, Math.PI * 2);
        ctx.arc(sp.x, sp.y + 6, 5, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }

      case 'playbox_table': {
        // Authentic STK Playbox set right on top of a wooden warkop dining table!
        const isPlayingHere = activity && activity.type === 'playing_ps' && activity.stationNum === p.stationNum;

        // 2 Wooden benches/stools along front edge for P1 & P2 to sit side-by-side
        this.drawIsoBox(ctx, p.x - 0.85, p.y + 0.42, 0.65, 0.28, 0, 9, {
          left: '#18181b', right: '#09090b', top: '#27272a',
        });
        this.drawIsoBox(ctx, p.x + 0.2, p.y + 0.42, 0.65, 0.28, 0, 9, {
          left: '#18181b', right: '#09090b', top: '#27272a',
        });

        // Large wooden warkop table
        this.drawIsoBox(ctx, p.x - 0.9, p.y - 0.42, 1.8, 0.78, 12, 5, {
          left: '#78350f', right: '#5c280b', top: '#d97706', outline: 'rgba(24,24,27,0.45)',
        });
        // Table legs
        this.drawIsoBox(ctx, p.x - 0.82, p.y - 0.34, 0.12, 0.12, 0, 12, { left: '#18181b', right: '#09090b', top: '#18181b' });
        this.drawIsoBox(ctx, p.x + 0.7, p.y + 0.2, 0.12, 0.12, 0, 12, { left: '#18181b', right: '#09090b', top: '#18181b' });

        // Coffee glass & fried snack plate beside Playbox on the warkop table!
        const cupP = worldToIso(p.x - 0.62, p.y - 0.05, 19);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(cupP.x - 3, cupP.y - 6, 6, 7);
        ctx.fillStyle = '#1c1917';
        ctx.fillRect(cupP.x - 2.2, cupP.y - 4, 4.4, 4.5);

        const plateP = worldToIso(p.x + 0.62, p.y - 0.02, 18);
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.ellipse(plateP.x, plateP.y, 7, 3.8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ea580c';
        ctx.beginPath();
        ctx.ellipse(plateP.x, plateP.y - 1, 4.2, 2.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Portable hinged BLACK & YELLOW PLAYBOX SUITCASE sitting ON the table!
        this.drawIsoBox(ctx, p.x - 0.38, p.y - 0.28, 0.76, 0.44, 17, 6, {
          left: '#18181b', right: '#09090b', top: '#facc15', outline: 'rgba(0,0,0,0.6)',
        });

        // Hinged open Playbox lid + live animated screen facing the players!
        const tvP = worldToIso(p.x, p.y - 0.18, 35);
        ctx.save();
        ctx.translate(tvP.x, tvP.y);
        ctx.transform(1, 0.22, 0, 1, 0, 0);

        ctx.fillStyle = '#18181b';
        this.roundRect(ctx, -21, -15, 42, 26, 3.5);
        ctx.fill();
        ctx.strokeStyle = isPlayingHere ? '#38bdf8' : '#facc15';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Live animated soccer field inside Playbox screen
        ctx.fillStyle = isPlayingHere ? '#15803d' : '#166534';
        ctx.fillRect(-18, -12, 36, 20);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(0, 8);
        ctx.stroke();

        const spd = isPlayingHere ? 5.6 : 2.2;
        const bx = Math.sin(time * spd + p.stationNum) * 11;
        const by = -2 + Math.cos(time * spd * 1.3) * 6;
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(bx * 0.5 - 6, by * 0.6 - 2, 3, 3);
        ctx.fillStyle = '#60a5fa';
        ctx.fillRect(bx * 0.6 + 4, -by * 0.5 - 2, 3, 3);
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Label badge above Playbox
        if (isPlayingHere && activity.partner) {
          const scoreStr = `${activity.scorePlayer} - ${activity.scorePartner}`;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
          this.roundRect(ctx, -24, -29, 48, 13, 4);
          ctx.fill();
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.font = '800 8px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`2P ${scoreStr}`, 0, -20);
        } else {
          ctx.fillStyle = '#18181b';
          this.roundRect(ctx, -26, -27, 52, 11, 3);
          ctx.fill();
          ctx.fillStyle = '#facc15';
          ctx.font = '800 6.8px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`PLAYBOX ${p.stationNum === 1 ? 'A' : 'B'}`, 0, -19.5);
        }
        ctx.restore();
        break;
      }

      case 'nobar_tv': {
        // Large wall-mounted Nobar Bola TV inside Warkop STK
        const tvP = worldToIso(p.x, p.y, 44);
        ctx.save();
        ctx.translate(tvP.x, tvP.y);
        ctx.transform(1, 0.5, 0, 1, 0, 0);
        ctx.fillStyle = '#09090b';
        this.roundRect(ctx, -36, -22, 72, 42, 4);
        ctx.fill();
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#166534';
        ctx.fillRect(-32, -18, 64, 34);
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.moveTo(0, -18);
        ctx.lineTo(0, 16);
        ctx.stroke();
        const bx = Math.sin(time * 3.1) * 18;
        const by = Math.cos(time * 2.5) * 9;
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(bx, by, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#dc2626';
        this.roundRect(ctx, -28, -16, 22, 8, 2);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.font = '800 5.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('LIVE', -17, -10.5);
        ctx.restore();
        break;
      }

      case 'ps_station': {
        // Wooden TV stand + PlayStation console + Animated Gaming TV!
        const isPlayingHere = activity && activity.type === 'playing_ps' && activity.stationNum === p.stationNum;
        this.drawIsoBox(ctx, p.x - 0.38, p.y - 0.52, 0.76, 1.04, 0, 18, {
          left: '#334155', right: '#1e293b', top: '#475569', outline: 'rgba(15,23,42,0.5)',
        });
        // PlayStation console box on shelf
        this.drawIsoBox(ctx, p.x - 0.22, p.y - 0.35, 0.44, 0.5, 18, 5, {
          left: '#0f172a', right: '#020617', top: '#1e293b',
        });
        // PS Blue/Cyan power LED
        const ledP = worldToIso(p.x - 0.22, p.y + 0.05, 20.5);
        ctx.fillStyle = isPlayingHere ? '#38bdf8' : '#22c55e';
        ctx.beginPath();
        ctx.arc(ledP.x, ledP.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // TV Frame (angled facing down-left toward the player sofa!)
        const tvP = worldToIso(p.x, p.y, 35);
        ctx.save();
        ctx.translate(tvP.x, tvP.y);
        ctx.transform(1, -0.5, 0, 1, 0, 0);

        // TV casing
        ctx.fillStyle = '#0f172a';
        this.roundRect(ctx, -20, -16, 40, 28, 4);
        ctx.fill();
        ctx.strokeStyle = isPlayingHere ? '#38bdf8' : '#475569';
        ctx.lineWidth = isPlayingHere ? 2 : 1.4;
        ctx.stroke();

        // Live Animated Soccer/Arcade Game Screen!
        ctx.fillStyle = isPlayingHere ? '#15803d' : '#166534';
        ctx.fillRect(-17, -13, 34, 22);
        // Pitch center line & circle
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.lineTo(0, 9);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -2, 4, 0, Math.PI * 2);
        ctx.stroke();

        // Animated pixel players & bouncing ball!
        const speed = isPlayingHere ? 5.5 : 2.1;
        const bx = Math.sin(time * speed + p.stationNum) * 11;
        const by = -2 + Math.cos(time * speed * 1.4) * 7;
        // Team Red & Team Blue dots
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(bx * 0.5 - 6, by * 0.6 - 2, 3, 3);
        ctx.fillRect(-10, Math.sin(time * speed) * 5 - 3, 3, 3);
        ctx.fillStyle = '#60a5fa';
        ctx.fillRect(bx * 0.6 + 4, -by * 0.5 - 2, 3, 3);
        ctx.fillRect(9, Math.cos(time * speed) * 5 - 3, 3, 3);
        // White ball
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
        ctx.fill();

        // Label PS1 / PS2 badge (and LIVE 2P SCORE when mabar!)
        if (isPlayingHere && activity.partner) {
          const scoreStr = `${activity.scorePlayer} - ${activity.scorePartner}`;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          this.roundRect(ctx, -20, -28, 40, 12, 4);
          ctx.fill();
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.font = '800 8px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`2P ${scoreStr}`, 0, -19.5);
        } else {
          ctx.fillStyle = '#38bdf8';
          ctx.font = '800 7px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(`PS-${p.stationNum}`, 0, -19);
        }
        ctx.restore();
        break;
      }

      case 'ps_sofa': {
        // Wide cozy 2-player gaming sofa
        this.drawIsoBox(ctx, p.x - 0.36, p.y - 0.68, 0.72, 1.36, 0, 9, {
          left: '#4338ca', right: '#3730a3', top: '#6366f1', outline: 'rgba(15,23,42,0.35)',
        });
        this.drawIsoBox(ctx, p.x - 0.36, p.y - 0.68, 0.2, 1.36, 9, 10, {
          left: '#3730a3', right: '#312e81', top: '#4f46e5',
        });
        break;
      }

      case 'indoor_counter': {
        // Signature Black-Yellow-Red Warkop STK Bar Counter
        this.drawIsoBox(ctx, p.x - 1.65, p.y - 0.38, 3.3, 0.76, 0, 22, {
          left: '#18181b', right: '#09090b', top: '#facc15', outline: 'rgba(24,24,27,0.45)',
        });
        // Red accent front stripe
        const strL = worldToIso(p.x - 1.65, p.y + 0.38, 17);
        const strR = worldToIso(p.x + 1.65, p.y + 0.38, 17);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(strL.x, strL.y);
        ctx.lineTo(strR.x, strR.y);
        ctx.stroke();

        // Glass etalase on left half
        this.drawIsoBox(ctx, p.x - 1.4, p.y - 0.25, 1.5, 0.5, 22, 13, {
          left: 'rgba(254, 243, 199, 0.78)', right: 'rgba(253, 230, 138, 0.65)', top: 'rgba(255,255,255,0.6)',
        });
        // Steaming pot on right half
        const pot = worldToIso(p.x + 0.9, p.y, 24);
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.ellipse(pot.x, pot.y, 9, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'fridge': {
        this.drawIsoBox(ctx, p.x - 0.35, p.y - 0.35, 0.7, 0.7, 0, 44, {
          left: '#e2e8f0', right: '#cbd5e1', top: '#f8fafc', outline: 'rgba(15,23,42,0.2)',
        });
        const fp = worldToIso(p.x, p.y + 0.35, 22);
        ctx.save();
        ctx.translate(fp.x, fp.y);
        ctx.transform(1, 0.5, 0, 1, 0, 0);
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(-9, -15, 18, 28);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-6, -10, 4, 6);
        ctx.fillStyle = '#22c55e';
        ctx.fillRect(0, -10, 4, 6);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-6, 1, 4, 6);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(0, 1, 4, 6);
        ctx.restore();
        break;
      }

      case 'potted_plant': {
        ctx.fillStyle = '#9a3412';
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y - 2, 8, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(pos.x - 7, pos.y - 11, 14, 9);
        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.arc(pos.x - 5, pos.y - 16, 7, 0, Math.PI * 2);
        ctx.arc(pos.x + 5, pos.y - 16, 7, 0, Math.PI * 2);
        ctx.arc(pos.x, pos.y - 22, 8, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'sajadah_spot': {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y - 12);
        ctx.lineTo(pos.x + 22, pos.y);
        ctx.lineTo(pos.x, pos.y + 12);
        ctx.lineTo(pos.x - 22, pos.y);
        ctx.closePath();
        ctx.fillStyle = 'rgba(16, 185, 129, 0.35)';
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
        break;
      }

      case 'bookshelf': {
        this.drawIsoBox(ctx, p.x - 0.35, p.y - 0.55, 0.7, 1.1, 0, 38, {
          left: '#78350f', right: '#5c280b', top: '#92400e', outline: 'rgba(0,0,0,0.25)',
        });
        const bp = worldToIso(p.x - 0.35, p.y, 22);
        ctx.fillStyle = '#10b981';
        ctx.fillRect(bp.x - 4, bp.y - 10, 6, 8);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(bp.x + 3, bp.y - 8, 6, 8);
        break;
      }

      case 'cushion_mat': {
        this.drawIsoBox(ctx, p.x - 0.5, p.y - 0.4, 1.0, 0.8, 0, 4, {
          left: '#0f766e', right: '#115e59', top: '#14b8a6', outline: 'rgba(255,255,255,0.25)',
        });
        break;
      }

      case 'toolbox': {
        this.drawIsoBox(ctx, p.x - 0.35, p.y - 0.25, 0.7, 0.5, 0, 14, {
          left: '#dc2626', right: '#b91c1c', top: '#ef4444', outline: 'rgba(0,0,0,0.3)',
        });
        break;
      }

      case 'chess_table': {
        this.drawIsoBox(ctx, p.x - 0.48, p.y - 0.48, 0.96, 0.96, 12, 5, {
          left: '#78350f', right: '#5c280b', top: '#d97706', outline: 'rgba(0,0,0,0.35)',
        });
        this.drawIsoBox(ctx, p.x - 0.12, p.y - 0.12, 0.24, 0.24, 0, 12, {
          left: '#5c280b', right: '#451a03', top: '#5c280b',
        });
        // Mini checkered chess board on top
        const cp = worldToIso(p.x, p.y, 18);
        ctx.save();
        ctx.translate(cp.x, cp.y);
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.moveTo(0, -8);
        ctx.lineTo(15, 0);
        ctx.lineTo(0, 8);
        ctx.lineTo(-15, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-5, -3, 4, 3);
        ctx.fillRect(2, 0, 4, 3);
        ctx.fillRect(-2, 2, 4, 3);
        ctx.restore();
        break;
      }

      case 'warung_table': {
        // Wooden bench behind/front + table top with tissue box & sambal bottle
        this.drawIsoBox(ctx, p.x - 0.5, p.y + 0.3, 1.0, 0.24, 0, 10, {
          left: '#92400e', right: '#78350f', top: '#b45309',
        });
        this.drawIsoBox(ctx, p.x - 0.52, p.y - 0.32, 1.04, 0.56, 12, 5, {
          left: '#b45309', right: '#92400e', top: '#d97706', outline: 'rgba(60,30,10,0.35)',
        });
        // Table legs
        this.drawIsoBox(ctx, p.x - 0.45, p.y - 0.25, 0.12, 0.12, 0, 12, { left: '#78350f', right: '#5c280b', top: '#78350f' });
        this.drawIsoBox(ctx, p.x + 0.33, p.y + 0.1, 0.12, 0.12, 0, 12, { left: '#78350f', right: '#5c280b', top: '#78350f' });
        // Cute yellow tissue box & red kecap bottle
        const tp = worldToIso(p.x, p.y - 0.05, 18);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(tp.x - 5, tp.y - 4, 7, 5);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(tp.x + 5, tp.y - 6, 3, 7);
        break;
      }

      case 'lesehan_table': {
        this.drawIsoBox(ctx, p.x - 0.55, p.y - 0.35, 1.1, 0.7, 4, 5, {
          left: '#92400e', right: '#78350f', top: '#d97706', outline: 'rgba(60,30,10,0.3)',
        });
        const lp = worldToIso(p.x, p.y, 10);
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(lp.x - 4, lp.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(lp.x + 4, lp.y - 5, 3, 6);
        break;
      }

      case 'park_bench': {
        this.drawIsoBox(ctx, p.x - 0.55, p.y - 0.18, 1.1, 0.36, 6, 4, {
          left: '#92400e', right: '#78350f', top: '#b45309',
        });
        this.drawIsoBox(ctx, p.x - 0.55, p.y - 0.24, 1.1, 0.1, 10, 9, {
          left: '#78350f', right: '#5c280b', top: '#92400e',
        });
        break;
      }

      case 'galon': {
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 2, 9, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0284c7';
        this.roundRect(ctx, pos.x - 7, pos.y - 18, 14, 18, 4);
        ctx.fill();
        ctx.fillStyle = '#7dd3fc';
        ctx.fillRect(pos.x - 4, pos.y - 15, 3, 12);
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(pos.x - 3, pos.y - 22, 6, 4);
        break;
      }

      case 'trashbin': {
        ctx.fillStyle = '#15803d';
        this.roundRect(ctx, pos.x - 6, pos.y - 16, 12, 16, 2);
        ctx.fill();
        ctx.fillStyle = '#166534';
        ctx.fillRect(pos.x - 7, pos.y - 18, 14, 4);
        break;
      }

      case 'scooter': {
        const dir = p.facing || 1;
        ctx.save();
        ctx.translate(pos.x, pos.y);
        // Shadow
        ctx.fillStyle = `rgba(15,23,42,${lighting.shadowAlpha})`;
        ctx.beginPath();
        ctx.ellipse(0, 3, 17, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        if (dir < 0) ctx.scale(-1, 1);

        // Wheels
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.ellipse(-10, -2, 5.5, 5.5, 0, 0, Math.PI * 2);
        ctx.ellipse(10, -2, 5.5, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath();
        ctx.arc(-10, -2, 2.2, 0, Math.PI * 2);
        ctx.arc(10, -2, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Body
        ctx.fillStyle = p.color || '#dc2626';
        this.roundRect(ctx, -13, -14, 24, 10, 4);
        ctx.fill();
        // Seat
        ctx.fillStyle = '#0f172a';
        this.roundRect(ctx, -11, -17, 13, 5, 2.5);
        ctx.fill();
        // Front shield & handlebar
        ctx.fillStyle = p.color || '#dc2626';
        this.roundRect(ctx, 5, -24, 7, 14, 3);
        ctx.fill();
        // Headlight
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(12, -20, 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        break;
      }

      case 'streetlamp': {
        // Pole shadow
        ctx.fillStyle = `rgba(15,23,42,${lighting.shadowAlpha})`;
        ctx.beginPath();
        ctx.ellipse(pos.x + 6, pos.y + 3, 14, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Metal pole
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(pos.x, pos.y - 68);
        ctx.quadraticCurveTo(pos.x, pos.y - 78, pos.x + 12, pos.y - 76);
        ctx.stroke();

        // Lamp head
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.ellipse(pos.x + 13, pos.y - 75, 6.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();

        // Warm bulb
        ctx.fillStyle = lighting.lampStrength > 0.2 ? '#fef08a' : '#cbd5e1';
        ctx.beginPath();
        ctx.arc(pos.x + 13, pos.y - 73, 3.6, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'bulletin_board': {
        // Two legs + corkboard with colorful notes
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(pos.x - 10, pos.y);
        ctx.lineTo(pos.x - 10, pos.y - 34);
        ctx.moveTo(pos.x + 10, pos.y);
        ctx.lineTo(pos.x + 10, pos.y - 34);
        ctx.stroke();

        ctx.fillStyle = '#92400e';
        this.roundRect(ctx, pos.x - 17, pos.y - 44, 34, 24, 3);
        ctx.fill();
        ctx.fillStyle = '#e7d2b5';
        ctx.fillRect(pos.x - 14, pos.y - 41, 28, 18);
        // Pinned notes
        ctx.fillStyle = '#f97316';
        ctx.fillRect(pos.x - 11, pos.y - 38, 8, 7);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(pos.x - 1, pos.y - 39, 9, 6);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(pos.x + 1, pos.y - 31, 10, 6);
        break;
      }

      case 'kentongan': {
        // Hanging bamboo slit drum
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(pos.x - 8, pos.y);
        ctx.lineTo(pos.x - 8, pos.y - 36);
        ctx.lineTo(pos.x + 8, pos.y - 36);
        ctx.lineTo(pos.x + 8, pos.y);
        ctx.stroke();

        const swing = Math.sin(time * 2.2) * 1.5;
        ctx.fillStyle = '#d97706';
        this.roundRect(ctx, pos.x - 4 + swing, pos.y - 31, 8, 20, 3);
        ctx.fill();
        ctx.fillStyle = '#451a03';
        ctx.fillRect(pos.x - 1 + swing, pos.y - 27, 2, 12);
        break;
      }

      case 'bedug': {
        ctx.fillStyle = '#78350f';
        ctx.fillRect(pos.x - 12, pos.y - 14, 24, 14);
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y - 16, 13, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.ellipse(pos.x + 9, pos.y - 15, 5, 7.5, 0, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'tires': {
        for (let i = 0; i < 3; i++) {
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.ellipse(pos.x, pos.y - i * 6, 11, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#475569';
          ctx.beginPath();
          ctx.ellipse(pos.x, pos.y - i * 6 - 1, 5, 2.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        break;
      }

      case 'compressor': {
        ctx.fillStyle = '#dc2626';
        this.roundRect(ctx, pos.x - 11, pos.y - 14, 22, 11, 5);
        ctx.fill();
        ctx.fillStyle = '#334155';
        ctx.fillRect(pos.x - 6, pos.y - 20, 12, 6);
        break;
      }

      case 'gerobak': {
        // Indonesian street cart (Gerobak Martabak)
        this.drawIsoBox(ctx, p.x - 0.65, p.y - 0.35, 1.3, 0.7, 6, 20, {
          left: '#0284c7', right: '#0369a1', top: '#bae6fd', outline: 'rgba(12,74,110,0.4)',
        });
        // Glass box top
        this.drawIsoBox(ctx, p.x - 0.55, p.y - 0.28, 1.1, 0.56, 26, 16, {
          left: lighting.isNightish ? 'rgba(254, 240, 138, 0.82)' : 'rgba(224, 242, 254, 0.72)',
          right: 'rgba(254, 240, 138, 0.6)',
          top: '#0369a1',
          outline: 'rgba(15,23,42,0.35)',
        });
        // Wheels
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(pos.x - 12, pos.y + 4, 6, 0, Math.PI * 2);
        ctx.arc(pos.x + 12, pos.y + 4, 6, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'stand_mie_ayam': {
        // Bakul Mie Ayam Cart (Yellow-Wood & Glass Showcase + Steaming Dandang)
        this.drawIsoBox(ctx, p.x - 0.85, p.y - 0.42, 1.7, 0.84, 0, 22, {
          left: '#eab308', right: '#ca8a04', top: '#fef08a', outline: 'rgba(113,63,18,0.45)',
        });
        // Glass noodle display cabinet on left side
        this.drawIsoBox(ctx, p.x - 0.78, p.y - 0.34, 0.92, 0.64, 22, 18, {
          left: 'rgba(254, 249, 195, 0.82)',
          right: 'rgba(254, 240, 138, 0.7)',
          top: '#15803d',
          outline: 'rgba(20,83,45,0.55)',
        });
        // Silver boiling soup pot (dandang kuah) on right side
        const potP = worldToIso(p.x + 0.45, p.y, 26);
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.ellipse(potP.x, potP.y, 10, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#64748b';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Crisp "MIE AYAM" sign header
        const signP = worldToIso(p.x - 0.25, p.y, 44);
        ctx.fillStyle = '#15803d';
        this.roundRect(ctx, signP.x - 28, signP.y - 10, 56, 15, 4);
        ctx.fill();
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.font = '800 8px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('MIE AYAM', signP.x, signP.y - 2.5);
        break;
      }

      case 'stand_penyetan': {
        // Warung Penyetan Stall (Red-Orange Banner + Food Showcase + Big Cobek Sambal!)
        this.drawIsoBox(ctx, p.x - 0.9, p.y - 0.44, 1.8, 0.88, 0, 22, {
          left: '#dc2626', right: '#b91c1c', top: '#fed7aa', outline: 'rgba(127,29,29,0.45)',
        });
        // Glass lauk showcase (ayam, lele, tempe, tahu)
        this.drawIsoBox(ctx, p.x - 0.82, p.y - 0.34, 0.98, 0.64, 22, 16, {
          left: 'rgba(255, 237, 213, 0.82)',
          right: 'rgba(254, 215, 170, 0.72)',
          top: '#ea580c',
          outline: 'rgba(154,52,18,0.5)',
        });
        // Big stone cobek with red sambal on right counter!
        const cobekP = worldToIso(p.x + 0.48, p.y + 0.04, 24);
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.ellipse(cobekP.x, cobekP.y, 9.5, 5.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.ellipse(cobekP.x, cobekP.y - 0.8, 6.2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        // Crisp "PENYETAN" sign header
        const signP = worldToIso(p.x - 0.2, p.y, 44);
        ctx.fillStyle = '#dc2626';
        this.roundRect(ctx, signP.x - 30, signP.y - 10, 60, 15, 4);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 8px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('PENYETAN', signP.x, signP.y - 2.5);
        break;
      }

      case 'badminton_net': {
        const p1 = worldToIso(p.x, p.y - 2.1, 0);
        const p2 = worldToIso(p.x, p.y + 2.1, 0);
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p1.x, p1.y - 26);
        ctx.moveTo(p2.x, p2.y);
        ctx.lineTo(p2.x, p2.y - 26);
        ctx.stroke();

        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y - 25);
        ctx.lineTo(p2.x, p2.y - 25);
        ctx.lineTo(p2.x, p2.y - 10);
        ctx.lineTo(p1.x, p1.y - 10);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y - 25);
        ctx.lineTo(p2.x, p2.y - 25);
        ctx.stroke();
        break;
      }

      case 'collectible': {
        const bob = Math.sin(time * 3.8 + p.x) * 4;
        ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
        ctx.beginPath();
        ctx.ellipse(pos.x, pos.y + 2, 11, 5.5, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.translate(pos.x, pos.y - 14 + bob);
        ctx.fillStyle = '#facc15';
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#92400e';
        ctx.font = '800 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', 0, 0.5);
        ctx.restore();
        break;
      }

      case 'mango_tree': {
        const sc = p.scale || 1;
        const sway = Math.sin(time * 1.4 + (p.swayOffset || 0)) * 2.5;
        // Shadow
        ctx.fillStyle = `rgba(15, 23, 42, ${lighting.shadowAlpha})`;
        ctx.beginPath();
        ctx.ellipse(pos.x + 6, pos.y + 4, 26 * sc, 13 * sc, 0, 0, Math.PI * 2);
        ctx.fill();

        // Trunk
        ctx.fillStyle = '#713f12';
        ctx.beginPath();
        ctx.moveTo(pos.x - 5 * sc, pos.y + 2);
        ctx.lineTo(pos.x - 3 * sc, pos.y - 28 * sc);
        ctx.lineTo(pos.x + 4 * sc, pos.y - 28 * sc);
        ctx.lineTo(pos.x + 6 * sc, pos.y + 2);
        ctx.closePath();
        ctx.fill();

        // Layered tropical canopy
        const cx = pos.x + sway;
        const cy = pos.y - 42 * sc;
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(cx - 12 * sc, cy + 6 * sc, 18 * sc, 0, Math.PI * 2);
        ctx.arc(cx + 13 * sc, cy + 5 * sc, 17 * sc, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#16a34a';
        ctx.beginPath();
        ctx.arc(cx, cy - 4 * sc, 21 * sc, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#22c55e';
        ctx.beginPath();
        ctx.arc(cx - 5 * sc, cy - 10 * sc, 12 * sc, 0, Math.PI * 2);
        ctx.fill();

        // Tiny ripe mangoes!
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(cx + 7 * sc, cy + 2 * sc, 2.6, 0, Math.PI * 2);
        ctx.arc(cx - 9 * sc, cy + 5 * sc, 2.4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'banana_tree': {
        const sc = p.scale || 1;
        const sway = Math.sin(time * 1.8 + (p.swayOffset || 0)) * 3;
        ctx.fillStyle = `rgba(15, 23, 42, ${lighting.shadowAlpha})`;
        ctx.beginPath();
        ctx.ellipse(pos.x + 4, pos.y + 3, 18 * sc, 9 * sc, 0, 0, Math.PI * 2);
        ctx.fill();

        // Trunk
        ctx.fillStyle = '#4d7c0f';
        ctx.fillRect(pos.x - 3 * sc, pos.y - 26 * sc, 6 * sc, 27 * sc);

        // Broad curved banana fronds
        const fronds = [
          [-22, -34, -0.45],
          [22, -32, 0.45],
          [-14, -44, -0.25],
          [14, -44, 0.25],
          [0, -48, 0],
        ];
        fronds.forEach(([dx, dy, rot], idx) => {
          ctx.save();
          ctx.translate(pos.x + sway * 0.6, pos.y - 26 * sc);
          ctx.rotate(rot + sway * 0.015);
          ctx.fillStyle = idx % 2 === 0 ? '#65a30d' : '#4d7c0f';
          ctx.beginPath();
          ctx.ellipse(dx * 0.55 * sc, (dy + 26) * 0.55 * sc, 14 * sc, 5.2 * sc, rot * 0.8, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
        break;
      }

      case 'bush': {
        ctx.fillStyle = '#15803d';
        ctx.beginPath();
        ctx.arc(pos.x - 6, pos.y - 5, 9, 0, Math.PI * 2);
        ctx.arc(pos.x + 7, pos.y - 5, 8, 0, Math.PI * 2);
        ctx.arc(pos.x, pos.y - 10, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(pos.x - 4, pos.y - 11, 2, 0, Math.PI * 2);
        ctx.arc(pos.x + 5, pos.y - 7, 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
    }
  }

  drawCharacterOrCat(ctx, entity, time, lighting, isPlayer, activity = null) {
    const pos = worldToIso(entity.x, entity.y, 0);

    if (entity.isCat) {
      this.drawCat(ctx, entity, pos, time, lighting);
      return;
    }

    const actType = isPlayer && activity ? activity.type : entity.playingPs ? 'playing_ps' : null;
    const isSwimming = isPlayer && entity.swimming && !actType;
    const moving = entity.isMoving && !entity.sitting && !actType;
    const walkPhase = moving ? Math.sin(time * 11 + (entity.x + entity.y)) : 0;
    let bob = isSwimming ? Math.sin(time * 4.5) * 2.0 : moving ? Math.abs(Math.sin(time * 11)) * 2.5 : Math.sin(time * 2.5 + entity.x) * 0.6;
    let sitDrop = entity.sitting ? 5 : isSwimming ? 11 : 0;
    let bowTilt = isSwimming ? 0.1 : 0;

    // Activity-specific visible posture animations!
    if (actType === 'playing_ps') {
      sitDrop = 5;
      bob = Math.abs(Math.sin(time * 9.5 + (isPlayer ? 0 : 1.7))) * 2.2;
      bowTilt = 0.14;
    } else if (actType === 'eating') {
      sitDrop = 5;
      bob = Math.sin(time * 6.5) * 1.4;
    } else if (actType === 'praying') {
      // Smooth calm cycle through standing -> ruku -> sujud -> sitting dua
      const prog = activity ? (activity.duration - activity.remaining) / activity.duration : 0;
      if (prog < 0.25) {
        sitDrop = 0;
        bob = 0;
      } else if (prog < 0.5) {
        sitDrop = 3;
        bowTilt = 0.42;
        bob = 0;
      } else if (prog < 0.78) {
        sitDrop = 11;
        bowTilt = 0.72;
        bob = 0;
      } else {
        sitDrop = 7;
        bowTilt = 0.05;
        bob = 0;
      }
    } else if (actType === 'reading' || actType === 'chess' || actType === 'resting' || actType === 'guarding') {
      sitDrop = 5;
      bob = Math.sin(time * 3.2) * 1.0;
    } else if (actType === 'repairing' || actType === 'pumping') {
      sitDrop = 2;
      bob = Math.abs(Math.sin(time * 8.5)) * 2.4;
      bowTilt = 0.18;
    }

    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Serene aura ring when praying or gaming glow when playing PS
    if (actType === 'praying') {
      const g = ctx.createRadialGradient(0, -10, 2, 0, -10, 26);
      g.addColorStop(0, 'rgba(52, 211, 153, 0.34)');
      g.addColorStop(1, 'rgba(52, 211, 153, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, -10, 26, 0, Math.PI * 2);
      ctx.fill();
    } else if (actType === 'playing_ps') {
      const g = ctx.createRadialGradient(8, -14, 2, 8, -14, 28);
      g.addColorStop(0, `rgba(56, 189, 248, ${0.26 + Math.sin(time * 12) * 0.08})`);
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(8, -14, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ground contact shadow (replaced by SURFBOARD or BANANA BOAT & splash!)
    if (actType === 'banana_boat') {
      const tilt = Math.sin(time * 6.5) * 0.12;
      ctx.save();
      ctx.rotate(tilt);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      ctx.ellipse(-18, 6, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(2, 2, 30, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(28, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (actType === 'surfing') {
      const tilt = Math.sin(time * 5.2) * 0.14;
      ctx.save();
      ctx.rotate(tilt);
      // White wave wake foam behind surfboard
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.beginPath();
      ctx.ellipse(-12, 5, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Colorful surfboard!
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(2, 2, 26, 8.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-18, 2);
      ctx.lineTo(22, 2);
      ctx.stroke();
      ctx.restore();
    } else if (isSwimming) {
      // Animated white water ripple ring around swimmer!
      const rip = 15 + Math.sin(time * 4.2) * 3.5;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 1, rip, rip * 0.48, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(14, 165, 233, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 2, 13, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(15, 23, 42, ${lighting.shadowAlpha + 0.08})`;
      ctx.beginPath();
      ctx.ellipse(0, 2, 11, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle player locator ring under feet
    if (isPlayer) {
      ctx.strokeStyle = actType ? 'rgba(56, 189, 248, 0.85)' : 'rgba(251, 146, 60, 0.72)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 2, 13.5, 6.8, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Legs (hidden underwater while swimming!)
    if (!isSwimming) {
      ctx.fillStyle = entity.pants || '#1e293b';
      if (entity.sitting || sitDrop >= 5) {
        this.roundRect(ctx, -6, -6, 5, 7, 2);
        ctx.fill();
        this.roundRect(ctx, 1, -6, 5, 7, 2);
        ctx.fill();
      } else {
        this.roundRect(ctx, -5.5, -10 + walkPhase * 3, 4.5, 11, 2);
        ctx.fill();
        this.roundRect(ctx, 1, -10 - walkPhase * 3, 4.5, 11, 2);
        ctx.fill();
      }
    }

    // Upper body (with optional subtle lean for playing PS, repairing, praying)
    ctx.save();
    ctx.translate(0, -10 + sitDrop);
    if (bowTilt) ctx.rotate(bowTilt * (entity.facing?.x < 0 ? -1 : 1));
    ctx.translate(0, 10 - sitDrop);

    // Torso / Shirt
    ctx.fillStyle = entity.shirt || '#f97316';
    this.roundRect(ctx, -7.5, -24 - bob + sitDrop, 15, 16, 4.5);
    ctx.fill();

    // Apron for Bang Dimas
    if (entity.apron) {
      ctx.fillStyle = entity.apron;
      this.roundRect(ctx, -5, -18 - bob + sitDrop, 10, 11, 2);
      ctx.fill();
    }

    // Acoustic guitar for Raka
    if (entity.hasGuitar) {
      ctx.save();
      ctx.translate(6, -15 - bob + sitDrop);
      ctx.rotate(-0.45);
      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.ellipse(0, 2, 5.5, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-1.5, -12, 3, 10);
      ctx.restore();
    }

    // Arms (animated per activity!)
    ctx.fillStyle = entity.skin || '#d9a47e';
    if (actType === 'eating') {
      const lift = Math.max(0, Math.sin(time * 5.2)) * 7;
      this.roundRect(ctx, -10.5, -22 - bob + sitDrop, 3.6, 10, 1.8);
      ctx.fill();
      // Right hand raising spoon/drink to mouth!
      this.roundRect(ctx, 5.5, -23 - bob + sitDrop - lift, 3.6, 9, 1.8);
      ctx.fill();
      // Silver spoon
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(7, -23 - bob + sitDrop - lift);
      ctx.lineTo(2, -26 - bob + sitDrop - lift);
      ctx.stroke();
    } else if (actType === 'playing_ps') {
      const jitter = Math.sin(time * 24 + (isPlayer ? 0 : 2.1)) * 1.3;
      this.roundRect(ctx, -9.5, -19 - bob + sitDrop + jitter, 5, 7, 1.8);
      ctx.fill();
      this.roundRect(ctx, 4.5, -19 - bob + sitDrop - jitter, 5, 7, 1.8);
      ctx.fill();
      // Visible dark PlayStation Gamepad (Stik PS) held in both hands! P1 = cyan LED, P2 = rose LED
      ctx.fillStyle = '#0f172a';
      this.roundRect(ctx, -6, -18 - bob + sitDrop, 12, 5.5, 2.2);
      ctx.fill();
      ctx.fillStyle = isPlayer ? '#38bdf8' : '#fb7185';
      ctx.fillRect(2, -16.5 - bob + sitDrop, 2.2, 2.2);
      ctx.fillStyle = isPlayer ? '#f43f5e' : '#facc15';
      ctx.fillRect(-3.5, -16.5 - bob + sitDrop, 2, 2);
    } else if (actType === 'repairing') {
      const swing = Math.sin(time * 12) * 0.7;
      this.roundRect(ctx, -10.5, -22 - bob + sitDrop, 3.6, 10, 1.8);
      ctx.fill();
      ctx.save();
      ctx.translate(8, -20 - bob + sitDrop);
      ctx.rotate(-0.6 + swing);
      this.roundRect(ctx, -1.8, 0, 3.6, 10, 1.8);
      ctx.fill();
      // Visible silver wrench!
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-1.5, 7, 3, 10);
      ctx.beginPath();
      ctx.arc(0, 17, 3.2, 0.3, Math.PI * 1.8);
      ctx.fill();
      ctx.restore();
    } else if (actType === 'reading') {
      this.roundRect(ctx, -9.5, -20 - bob + sitDrop, 4, 8, 1.8);
      ctx.fill();
      this.roundRect(ctx, 5.5, -20 - bob + sitDrop, 4, 8, 1.8);
      ctx.fill();
      // Open book / mushaf
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-6, -19 - bob + sitDrop, 5.5, 7);
      ctx.fillRect(0.5, -19 - bob + sitDrop, 5.5, 7);
      ctx.strokeStyle = '#047857';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-6, -19 - bob + sitDrop, 12, 7);
    } else if (actType === 'chess') {
      const reach = Math.max(0, Math.sin(time * 2.8)) * 5;
      this.roundRect(ctx, -10.5, -22 - bob + sitDrop, 3.6, 10, 1.8);
      ctx.fill();
      this.roundRect(ctx, 6.2, -22 - bob + sitDrop - reach * 0.4, 3.6, 10 + reach * 0.4, 1.8);
      ctx.fill();
    } else if (isSwimming) {
      // Freestyle arm paddling animation!
      const stroke = Math.sin(time * (moving ? 9.5 : 3.5)) * 5.5;
      this.roundRect(ctx, -12, -20 - bob + sitDrop + stroke, 4.2, 9, 2);
      ctx.fill();
      this.roundRect(ctx, 8, -20 - bob + sitDrop - stroke, 4.2, 9, 2);
      ctx.fill();
    } else {
      this.roundRect(ctx, -10.5, -22 - bob + sitDrop - walkPhase * 2, 3.6, 10, 1.8);
      ctx.fill();
      this.roundRect(ctx, 6.9, -22 - bob + sitDrop + walkPhase * 2, 3.6, 10, 1.8);
      ctx.fill();
    }

    // Head
    ctx.fillStyle = entity.skin || '#d9a47e';
    ctx.beginPath();
    ctx.arc(0, -30.5 - bob + sitDrop, 7.6, 0, Math.PI * 2);
    ctx.fill();

    // Hair style (supports 6 selectable models!)
    const hStyle = entity.hairStyle || 'classic';
    const hy = -32.2 - bob + sitDrop;
    ctx.fillStyle = entity.hair || '#1c1917';
    if (hStyle === 'spiky') {
      // Tight crown base centered on head so no bald skin shows while spikes stand out clearly
      ctx.beginPath();
      ctx.arc(0, hy + 1.7, 7.85, Math.PI * 0.98, Math.PI * 2.02);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-8.0, hy + 0.6);
      ctx.lineTo(-9.5, hy - 5.5);
      ctx.lineTo(-5.2, hy - 4.4);
      ctx.lineTo(-4.8, hy - 10.6);
      ctx.lineTo(-1.6, hy - 6.0);
      ctx.lineTo(0.0, hy - 12.5);
      ctx.lineTo(1.6, hy - 6.0);
      ctx.lineTo(4.8, hy - 10.6);
      ctx.lineTo(5.2, hy - 4.4);
      ctx.lineTo(9.5, hy - 5.5);
      ctx.lineTo(8.0, hy + 0.6);
      ctx.closePath();
      ctx.fill();
    } else if (hStyle === 'long') {
      // Side locks flowing down past shoulders
      this.roundRect(ctx, -8.5, hy - 1, 3.6, 15, 1.8);
      ctx.fill();
      this.roundRect(ctx, 4.9, hy - 1, 3.6, 15, 1.8);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, hy, 7.9, Math.PI * 0.9, Math.PI * 2.1);
      ctx.fill();
    } else if (hStyle === 'bun') {
      ctx.beginPath();
      ctx.arc(0, hy - 7.5, 4.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, hy, 7.8, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fill();
    } else if (hStyle === 'curly') {
      const puffs = [[-5.6, -2.5, 4.1], [-2.5, -5.4, 4.3], [1.2, -5.6, 4.3], [4.8, -3.5, 4.0], [-6.6, 0.5, 3.2], [6.4, 0.2, 3.2]];
      for (const [px, py, pr] of puffs) {
        ctx.beginPath();
        ctx.arc(px, hy + py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (hStyle === 'peci') {
      // Classic Surabaya warkop peci / kopiah!
      this.roundRect(ctx, -7.8, hy - 6.8, 15.6, 7.2, 1.8);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-7.4, hy - 0.6, 14.8, 1.4);
    } else {
      ctx.beginPath();
      ctx.arc(0, hy, 7.7, Math.PI * 0.92, Math.PI * 2.08);
      ctx.fill();
    }

    // Cute expressive eyes oriented slightly by facing direction
    const fx = (entity.facing?.x || 0) * 1.6;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-2.4 + fx, -30.2 - bob + sitDrop, 1.15, 0, Math.PI * 2);
    ctx.arc(2.4 + fx, -30.2 - bob + sitDrop, 1.15, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // end upper body tilt

    // Visible Plate / Bowl right in front of player when EATING!
    if (actType === 'eating') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(0, -10, 8.5, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = activity.foodColor || '#ea580c';
      ctx.beginPath();
      ctx.ellipse(0, -11, 5.8, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle name badge for key NPCs (not cluttering)
    if (!isPlayer && entity.name) {
      ctx.font = '700 9.5px "Plus Jakarta Sans", system-ui, sans-serif';
      const tw = ctx.measureText(entity.name).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.74)';
      this.roundRect(ctx, -tw / 2 - 6, -50 - bob + sitDrop, tw + 12, 15, 7);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(entity.name, 0, -42.5 - bob + sitDrop);
    }

    ctx.restore();
  }

  drawCat(ctx, cat, pos, time, lighting) {
    const wag = Math.sin(time * 5 + cat.x) * 3;
    const bob = cat.isMoving ? Math.abs(Math.sin(time * 10)) * 1.5 : 0;

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.fillStyle = `rgba(15, 23, 42, ${lighting.shadowAlpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 2, 8.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Tail
    ctx.strokeStyle = cat.catColor;
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -4 - bob);
    ctx.quadraticCurveTo(-12, -10 + wag, -9, -14 + wag * 0.5);
    ctx.stroke();

    // Body
    ctx.fillStyle = cat.catColor;
    ctx.beginPath();
    ctx.ellipse(0, -5 - bob, 7.5, 4.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Head + pointy ears
    ctx.beginPath();
    ctx.arc(5.5, -9 - bob, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(2, -12 - bob);
    ctx.lineTo(3.5, -16.5 - bob);
    ctx.lineTo(6, -13 - bob);
    ctx.moveTo(6.5, -13 - bob);
    ctx.lineTo(8.5, -16.5 - bob);
    ctx.lineTo(9.5, -12 - bob);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(4.5, -10 - bob, 1.3, 1.3);
    ctx.fillRect(7.4, -10 - bob, 1.3, 1.3);

    // Name tag
    ctx.font = '700 8.5px "Plus Jakarta Sans", system-ui, sans-serif';
    const tw = ctx.measureText(cat.name).width;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
    this.roundRect(ctx, -tw / 2 - 5, -29, tw + 10, 13, 6);
    ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cat.name, 0, -22.5);
    ctx.restore();
  }

  renderParticles(ctx, particles, lighting, isInterior = false) {
    for (const pt of particles) {
      if (pt.kind === 'firefly' && isInterior) continue;
      if (pt.indoorOnly && !isInterior) continue;
      if (pt.outdoorOnly && isInterior) continue;
      const p = worldToIso(pt.x, pt.y, pt.z);
      ctx.save();
      if (pt.kind === 'steam') {
        ctx.fillStyle = `rgba(255, 252, 245, ${pt.alpha * 0.52})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (pt.kind === 'firefly') {
        if (lighting.lampStrength > 0.25) {
          const glow = lighting.lampStrength * pt.alpha;
          const g = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, pt.size * 3.8);
          g.addColorStop(0, `rgba(217, 249, 157, ${glow})`);
          g.addColorStop(1, 'rgba(163, 230, 53, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, pt.size * 3.8, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (pt.kind === 'heart') {
        ctx.fillStyle = `rgba(244, 63, 94, ${pt.alpha})`;
        ctx.font = `700 ${Math.round(pt.size)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('♥', p.x, p.y);
      } else if (pt.kind === 'note') {
        ctx.fillStyle = `rgba(196, 181, 253, ${pt.alpha})`;
        ctx.font = `700 ${Math.round(pt.size)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText('♪', p.x, p.y);
      } else if (pt.kind === 'text') {
        ctx.font = '800 11px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = `rgba(15, 23, 42, ${pt.alpha * 0.8})`;
        ctx.fillText(pt.text, p.x + 1, p.y + 1);
        ctx.fillStyle = pt.color || `rgba(254, 240, 138, ${pt.alpha})`;
        ctx.fillText(pt.text, p.x, p.y);
      }
      ctx.restore();
    }
  }

  renderOverlays(ctx, npcs, player, nearest, time, activity = null, remotePlayers = []) {
    // Ambient speech bubbles above NPCs (skip if active [E] prompt is on the same NPC)
    for (const npc of npcs) {
      if (nearest && nearest.kind === 'npc' && nearest.ref === npc) continue;
      if (npc.bubbleText && npc.bubbleTimer > 0) {
        const p = worldToIso(npc.x, npc.y, npc.isCat ? 36 : 58);
        ctx.save();
        ctx.font = '600 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
        const tw = ctx.measureText(npc.bubbleText).width;
        const bw = tw + 18;
        const bh = 24;
        const alpha = Math.min(1, npc.bubbleTimer * 1.4);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = 'rgba(255, 251, 245, 0.96)';
        this.roundRect(ctx, p.x - bw / 2, p.y - bh, bw, bh, 10);
        ctx.fill();
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.24)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.fillStyle = '#1e293b';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(npc.bubbleText, p.x, p.y - bh / 2);
        ctx.restore();
      }
    }

    // Ambient speech bubbles above Player & Remote Players!
    const chatBubbles = [];
    if (player.bubbleText && player.bubbleTimer > 0 && !activity) {
      chatBubbles.push({ x: player.x, y: player.y, text: player.bubbleText, timer: player.bubbleTimer, isSelf: true });
    }
    for (const rp of remotePlayers) {
      if (rp.bubbleText && rp.bubbleTimer > 0) {
        chatBubbles.push({ x: rp.x, y: rp.y, text: rp.bubbleText, timer: rp.bubbleTimer, isSelf: false });
      }
    }
    for (const cb of chatBubbles) {
      const p = worldToIso(cb.x, cb.y, 62);
      ctx.save();
      ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
      const tw = ctx.measureText(cb.text).width;
      const bw = tw + 20;
      const bh = 25;
      ctx.globalAlpha = Math.min(1, cb.timer * 1.4);
      ctx.fillStyle = '#ffffff';
      this.roundRect(ctx, p.x - bw / 2, p.y - bh, bw, bh, 11);
      ctx.fill();
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cb.text, p.x, p.y - bh / 2);
      ctx.restore();
    }

    // In-World Floating Activity Countdown Capsule above Player!
    if (activity) {
      const p = worldToIso(player.x, player.y, 58);
      const sec = Math.max(0, Math.ceil(activity.remaining));
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      const pct = Math.max(0, Math.min(1, (activity.duration - activity.remaining) / activity.duration));
      const titleText = `${activity.shortLabel} · ${mm}:${ss}`;

      ctx.save();
      ctx.font = '700 10.5px "Plus Jakarta Sans", system-ui, sans-serif';
      const tw = ctx.measureText(titleText).width;
      const bw = Math.max(118, tw + 22);
      const bh = 30;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      this.roundRect(ctx, p.x - bw / 2, p.y - bh, bw, bh, 10);
      ctx.fill();
      ctx.strokeStyle = activity.accentColor || '#38bdf8';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(titleText, p.x, p.y - bh + 10.5);

      // Progress bar inside capsule
      const barX = p.x - bw / 2 + 8;
      const barY = p.y - 9;
      const barW = bw - 16;
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      this.roundRect(ctx, barX, barY, barW, 4.5, 2.5);
      ctx.fill();
      ctx.fillStyle = activity.accentColor || '#38bdf8';
      this.roundRect(ctx, barX, barY, Math.max(4, barW * pct), 4.5, 2.5);
      ctx.fill();
      ctx.restore();
      return; // Hide [E] prompt while actively busy in a timed activity
    }

    // Crisp interactive [E] floating pill above closest interactable
    if (nearest) {
      const bob = Math.sin(time * 5) * 2.2;
      const p = worldToIso(nearest.x, nearest.y, (nearest.zOffset || 44) + bob);
      const label = nearest.label || 'Interaksi';
      ctx.save();
      ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
      const tw = ctx.measureText(label).width;
      const bw = tw + 38;
      const bh = 26;

      ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
      this.roundRect(ctx, p.x - bw / 2, p.y - bh, bw, bh, 13);
      ctx.fill();
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Key badge [E]
      ctx.fillStyle = '#f97316';
      this.roundRect(ctx, p.x - bw / 2 + 5, p.y - bh + 4, 18, 18, 5);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('E', p.x - bw / 2 + 14, p.y - bh + 13.5);

      ctx.fillStyle = '#fff7ed';
      ctx.font = '700 11px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(label, p.x - bw / 2 + 28, p.y - bh + 13.5);
      ctx.restore();
    }
  }

  renderLightingOverlay(ctx, state, camIso) {
    const { lighting, world, camera, time } = state;
    const { width, height, lightCanvas, lightCtx } = this;

    if (lighting.tintAlpha <= 0.01 && lighting.lampStrength <= 0.01) return;

    const lw = lightCanvas.width;
    const lh = lightCanvas.height;
    const scaleX = lw / width;
    const scaleY = lh / height;

    lightCtx.save();
    lightCtx.clearRect(0, 0, lw, lh);

    // Fill darkness / sunset atmospheric veil
    lightCtx.fillStyle = `rgba(${lighting.tintR}, ${lighting.tintG}, ${lighting.tintB}, ${lighting.tintAlpha})`;
    lightCtx.fillRect(0, 0, lw, lh);

    // Punch warm holes in the night darkness around lamps & Warung STK!
    if (lighting.lampStrength > 0.05) {
      lightCtx.globalCompositeOperation = 'destination-out';
      for (const l of world.lights) {
        const iso = worldToIso(l.x, l.y, 18);
        const sx = (width / 2 + (iso.x - camIso.x) * camera.zoom) * scaleX;
        const sy = (height / 2 + (iso.y - camIso.y) * camera.zoom) * scaleY;
        const flicker = 1 + Math.sin(time * 4.2 + l.x * 2) * 0.025;
        const r = l.radius * camera.zoom * scaleX * flicker * (0.45 + 0.55 * lighting.lampStrength);

        if (!Number.isFinite(sx) || !Number.isFinite(sy) || !Number.isFinite(r) || r <= 0) continue;
        if (sx + r < 0 || sx - r > lw || sy + r < 0 || sy - r > lh) continue;

        const g = lightCtx.createRadialGradient(sx, sy, 0, sx, sy, r);
        g.addColorStop(0, `rgba(0,0,0,${Math.min(0.92, 0.85 * lighting.lampStrength * (l.intensity || 1))})`);
        g.addColorStop(0.55, `rgba(0,0,0,${0.42 * lighting.lampStrength})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        lightCtx.fillStyle = g;
        lightCtx.beginPath();
        lightCtx.arc(sx, sy, r, 0, Math.PI * 2);
        lightCtx.fill();
      }
    }
    lightCtx.restore();

    // Composite atmospheric tint + punched light holes
    ctx.drawImage(lightCanvas, 0, 0, width, height);

    // Add warm additive golden bloom halos around Warung STK & streetlamps at dusk/night!
    if (lighting.lampStrength > 0.12) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      for (const l of world.lights) {
        const iso = worldToIso(l.x, l.y, 20);
        const sx = width / 2 + (iso.x - camIso.x) * camera.zoom;
        const sy = height / 2 + (iso.y - camIso.y) * camera.zoom;
        const r = l.radius * 0.72 * camera.zoom;
        if (!Number.isFinite(sx) || !Number.isFinite(sy) || !Number.isFinite(r) || r <= 2) continue;
        if (sx + r < 0 || sx - r > width || sy + r < 0 || sy - r > height) continue;

        const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, r);
        g.addColorStop(0, this.hexWithAlpha(l.color, 0.34 * lighting.lampStrength * (l.intensity || 1)));
        g.addColorStop(0.5, this.hexWithAlpha(l.color, 0.11 * lighting.lampStrength));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  renderWeather(ctx, weather, time, lightningAlpha) {
    const { width, height } = this;
    if (weather === 'mendung') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
      ctx.fillRect(0, 0, width, height);
      return;
    }
    if (weather === 'hujan') {
      ctx.fillStyle = 'rgba(12, 20, 38, 0.22)';
      ctx.fillRect(0, 0, width, height);
      const spanW = width + 140;
      const spanH = height + 100;
      // Two-layer calm diagonal rain (streak angle matched to fall direction)
      ctx.lineCap = 'round';

      // Back layer: softer, slower, finer streaks
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 0; i < 42; i++) {
        const rawX = (i * 137 - time * 75) % spanW;
        const rx = (rawX < 0 ? rawX + spanW : rawX) - 70;
        const ry = ((i * 179 + time * 280) % spanH) - 50;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 7, ry + 26);
      }
      ctx.stroke();

      // Front layer: longer, clearer raindrops at moderate relaxing speed
      ctx.strokeStyle = 'rgba(219, 234, 254, 0.34)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let i = 0; i < 32; i++) {
        const rawX = (i * 193 + 57 - time * 110) % spanW;
        const rx = (rawX < 0 ? rawX + spanW : rawX) - 70;
        const ry = ((i * 227 + 41 + time * 410) % spanH) - 50;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 10, ry + 37);
      }
      ctx.stroke();

      if (lightningAlpha > 0.01) {
        ctx.fillStyle = `rgba(224, 242, 254, ${lightningAlpha * 0.65})`;
        ctx.fillRect(0, 0, width, height);
      }
    }
  }

  hexWithAlpha(hex, alpha) {
    const v = parseInt(hex.slice(1), 16);
    return `rgba(${(v >> 16) & 255}, ${(v >> 8) & 255}, ${v & 255}, ${alpha.toFixed(3)})`;
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
