// Cloudflare Worker + Durable Object — Real-Time WebSocket Room for Warung STK Universe
import { DurableObject } from 'cloudflare:workers';

export class WorldRoom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sessions = new Map(); // WebSocket -> player metadata
  }

  async fetch(request) {
    if (request.headers.get('Upgrade') !== 'websocket') {
      return new Response('Expected WebSocket upgrade', { status: 426 });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    this.sessions.set(server, { id: null });
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, raw) {
    let msg;
    try {
      msg = JSON.parse(typeof raw === 'string' ? raw : new TextDecoder().decode(raw));
    } catch {
      return;
    }
    if (!msg || !msg.id) return;

    const meta = this.sessions.get(ws) || {};
    meta.id = msg.id;
    this.sessions.set(ws, meta);

    // Broadcast to all other connected players in the room
    const payload = JSON.stringify(msg);
    for (const sock of this.ctx.getWebSockets()) {
      if (sock !== ws) {
        try {
          sock.send(payload);
        } catch {
          // ignore closed socket
        }
      }
    }
  }

  async webSocketClose(ws) {
    const meta = this.sessions.get(ws);
    this.sessions.delete(ws);
    if (meta?.id) {
      const leavePayload = JSON.stringify({ type: 'leave', id: meta.id });
      for (const sock of this.ctx.getWebSockets()) {
        try {
          sock.send(leavePayload);
        } catch {
          // ignore closed socket
        }
      }
    }
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/ws') {
      const roomName = url.searchParams.get('room') || 'stk-main-world';
      const stub = env.WORLD_ROOM.getByName(roomName);
      return stub.fetch(request);
    }
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return Response.json({
      ok: true,
      service: 'stk-universe-multiplayer',
      wsPath: '/ws?room=stk-main-world',
    });
  },
};
