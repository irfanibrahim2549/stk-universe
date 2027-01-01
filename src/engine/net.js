// Lightweight WebSocket Multiplayer Client — Warung STK Universe
// Connects gracefully when ?ws=wss://... or window.STK_WS_URL is provided.
// Runs silently offline (local chat bubbles still work 100%!) when no server URL is configured.

export class NetClient {
  constructor(onChat, onStatusChange) {
    this.ws = null;
    this.connected = false;
    this.id = `w_${Math.random().toString(36).slice(2, 8)}`;
    this.remotePlayers = new Map(); // id -> remote player snapshot
    this.sendTimer = 0;
    this.onChat = onChat;
    this.onStatusChange = onStatusChange;

    const params = new URLSearchParams(window.location.search);
    const autoWs =
      window.location.protocol === 'https:'
        ? `wss://${window.location.host}/ws?room=stk-main-world`
        : '';
    this.url = params.get('ws') || window.STK_WS_URL || autoWs;
    if (this.url) {
      this.connect();
    }
  }

  connect() {
    if (!this.url) return;
    try {
      this.ws = new WebSocket(this.url);
    } catch {
      this.setStatus(false);
      return;
    }

    this.ws.addEventListener('open', () => {
      this.setStatus(true);
    });

    this.ws.addEventListener('close', () => {
      this.setStatus(false);
      this.remotePlayers.clear();
    });

    this.ws.addEventListener('error', () => {
      this.setStatus(false);
    });

    this.ws.addEventListener('message', (ev) => {
      let msg;
      try {
        msg = JSON.parse(ev.data);
      } catch {
        return;
      }
      if (!msg || msg.id === this.id) return;

      if (msg.type === 'state') {
        const existing = this.remotePlayers.get(msg.id);
        if (existing) {
          existing.tx = msg.x;
          existing.ty = msg.y;
          existing.room = msg.room;
          existing.name = msg.name;
          existing.shirt = msg.shirt;
          if (msg.hair) existing.hair = msg.hair;
          if (msg.hairStyle) existing.hairStyle = msg.hairStyle;
          if (msg.skin) existing.skin = msg.skin;
          if (msg.pants) existing.pants = msg.pants;
          existing.helmet = msg.helmet || null;
          existing.facing = msg.facing || { x: 0, y: 1 };
          existing.isMoving = Boolean(msg.isMoving);
          existing.sitting = Boolean(msg.sitting);
          existing.ordering = Boolean(msg.ordering);
          existing.lastSeen = performance.now();
        } else {
          this.remotePlayers.set(msg.id, {
            id: msg.id,
            name: msg.name || 'Warga',
            room: msg.room || 'outdoor',
            x: msg.x,
            y: msg.y,
            tx: msg.x,
            ty: msg.y,
            shirt: msg.shirt || '#38bdf8',
            pants: msg.pants || '#1e293b',
            skin: msg.skin || '#deb089',
            hair: msg.hair || '#1c1917',
            hairStyle: msg.hairStyle || 'classic',
            helmet: msg.helmet || null,
            facing: msg.facing || { x: 0, y: 1 },
            isMoving: Boolean(msg.isMoving),
            sitting: Boolean(msg.sitting),
            ordering: Boolean(msg.ordering),
            bubbleText: '',
            bubbleTimer: 0,
            lastSeen: performance.now(),
          });
          this.setStatus(this.connected);
        }
      } else if (msg.type === 'chat') {
        const p = this.remotePlayers.get(msg.id);
        if (p) {
          p.bubbleText = String(msg.text || '').slice(0, 80);
          p.bubbleTimer = 5.2;
        }
        if (this.onChat) this.onChat(msg);
      } else if (msg.type === 'leave') {
        this.remotePlayers.delete(msg.id);
        this.setStatus(this.connected);
      }
    });
  }

  setStatus(ok) {
    this.connected = ok;
    if (this.onStatusChange) this.onStatusChange(ok, this.remotePlayers.size + (ok ? 1 : 0));
  }

  sendChat(text, state) {
    if (!this.connected || !this.ws || this.ws.readyState !== 1) return;
    this.ws.send(
      JSON.stringify({
        type: 'chat',
        id: this.id,
        name: state.player.name || 'Warga',
        room: state.activeInterior ? state.activeInterior.id : 'outdoor',
        text: String(text || '').slice(0, 80),
      })
    );
  }

  update(dt, state) {
    const now = performance.now();
    // Interpolate remote players smoothly & prune stale ones
    let pruned = false;
    for (const [id, p] of this.remotePlayers) {
      p.x += (p.tx - p.x) * Math.min(1, dt * 10);
      p.y += (p.ty - p.y) * Math.min(1, dt * 10);
      if (p.bubbleTimer > 0) p.bubbleTimer -= dt;
      if (now - p.lastSeen > 8000) {
        this.remotePlayers.delete(id);
        pruned = true;
      }
    }
    if (pruned) this.setStatus(this.connected);

    if (!this.connected || !this.ws || this.ws.readyState !== 1) return;
    this.sendTimer -= dt;
    if (this.sendTimer <= 0) {
      this.sendTimer = 0.085; // ~12 Hz snapshot
      this.ws.send(
        JSON.stringify({
          type: 'state',
          id: this.id,
          name: state.player.name || 'Warga',
          room: state.activeInterior ? state.activeInterior.id : 'outdoor',
          x: Number(state.player.x.toFixed(2)),
          y: Number(state.player.y.toFixed(2)),
          facing: state.player.facing,
          shirt: state.player.shirt,
          hair: state.player.hair,
          hairStyle: state.player.hairStyle || 'classic',
          skin: state.player.skin,
          pants: state.player.pants,
          helmet: state.player.helmet || null,
          isMoving: state.player.isMoving,
          sitting: state.player.sitting,
          ordering: Boolean(state.player.ordering),
        })
      );
    }
  }

  getPlayersInRoom(roomId) {
    const list = [];
    for (const p of this.remotePlayers.values()) {
      if (p.room === roomId) list.push(p);
    }
    return list;
  }
}
