import { MAX_PLAYERS, NETWORK, SQUAD_COLORS } from './config.js';

function generateRoomCode() {
  let code = '';
  const chars = NETWORK.CODE_CHARS;
  for (let i = 0; i < NETWORK.CODE_LENGTH; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export class NetworkManager {
  constructor(callbacks = {}) {
    this.callbacks = callbacks;
    this.peer = null;
    this.connections = new Map(); // Host: peerId -> { conn, peerId, slot, color, name, skin, boosters }
    this.conn = null; // Client: single connection to Host
    this.isHost = false;
    this.roomCode = '';
    this.selfId = 'host';
    this.mySlot = 1;
    this.localName = 'VANGUARD';
    this.hostDifficulty = 'VETERAN';
    this.localSkinId = 'STANDARD_ISSUE';
    this.localBoosters = null;
    this.roster = [];
    this.connected = false;
    this._hostRetries = 0;
    this._destroyed = false;
    this._connectTimer = null;
    this._heartbeatTimer = null;
  }

  hostGame(playerName, difficulty = 'VETERAN', skinId = 'STANDARD_ISSUE', boosters = null) {
    this.destroy();
    this._destroyed = false;
    this.isHost = true;
    this.selfId = 'host';
    this.mySlot = 1;
    this.localName = (playerName || 'VANGUARD').trim().toUpperCase().slice(0, 14) || 'VANGUARD';
    this.hostDifficulty = difficulty;
    this.localSkinId = skinId;
    this.localBoosters = boosters;
    this._hostRetries = 0;
    this._tryCreateHostPeer();
  }

  updateLocalLobbyInfo(playerName, skinId, difficulty = null) {
    if (playerName) {
      this.localName = playerName.trim().toUpperCase().slice(0, 14) || 'VANGUARD';
    }
    if (skinId) {
      this.localSkinId = skinId;
    }
    if (difficulty && this.isHost) {
      this.hostDifficulty = difficulty;
    }
    if (this.isHost && this.peer && !this._destroyed) {
      this._broadcastRoster();
    } else if (!this.isHost && this.connected && this.conn?.open) {
      this.send({
        type: 'hello',
        name: this.localName,
        skin: this.localSkinId,
        boosters: this.localBoosters,
      });
    }
  }

  getRosterList() {
    if (!this.isHost) return this.roster;
    const list = [
      {
        id: 'host',
        slot: 1,
        isHost: true,
        name: this.localName,
        skin: this.localSkinId,
        color: SQUAD_COLORS[0],
      },
    ];
    for (const rec of this.connections.values()) {
      list.push({
        id: rec.peerId,
        slot: rec.slot,
        isHost: false,
        name: rec.name,
        skin: rec.skin,
        color: rec.color,
      });
    }
    list.sort((a, b) => a.slot - b.slot);
    this.roster = list;
    return list;
  }

  getPlayerCount() {
    if (this.isHost) return 1 + this.connections.size;
    return Math.max(1, this.roster.length);
  }

  _broadcastRoster() {
    const list = this.getRosterList();
    this.broadcast({ type: 'ROSTER', players: list });
    this.callbacks.onRosterChanged?.(list);
  }

  _startHeartbeat() {
    clearInterval(this._heartbeatTimer);
    this._heartbeatTimer = setInterval(() => {
      if (this._destroyed) return;
      if (this.isHost) {
        for (const rec of this.connections.values()) {
          if (rec.conn.open) {
            try {
              rec.conn.send({ type: 'ping' });
            } catch {}
          }
        }
      } else if (this.connected && this.conn && this.conn.open) {
        try {
          this.conn.send({ type: 'ping' });
        } catch {}
      }
    }, 2000);
  }

  _tryCreateHostPeer() {
    if (this._destroyed) return;
    if (typeof window.Peer === 'undefined') {
      this._emitError('PeerJS library failed to load. Check internet connection.');
      return;
    }

    const code = generateRoomCode();
    this.roomCode = code;
    const peerId = `${NETWORK.ROOM_PREFIX}${code}`;

    const peer = new window.Peer(peerId, { debug: 1 });
    this.peer = peer;

    peer.on('open', () => {
      if (this._destroyed) return;
      this.connected = true;
      this._startHeartbeat();
      this.callbacks.onRoomCreated?.(code);
      this.callbacks.onRosterChanged?.(this.getRosterList());
    });

    peer.on('connection', (conn) => {
      if (this._destroyed) return;
      if (this.connections.size >= MAX_PLAYERS - 1) {
        conn.on('open', () => {
          try {
            conn.send({ type: 'ROOM_FULL' });
          } catch {}
          setTimeout(() => {
            try {
              conn.close();
            } catch {}
          }, 120);
        });
        return;
      }
      this._attachHostClient(conn);
    });

    peer.on('error', (err) => {
      if (this._destroyed) return;
      if (err.type === 'unavailable-id' && this._hostRetries < 5) {
        this._hostRetries++;
        try {
          peer.destroy();
        } catch {}
        this._tryCreateHostPeer();
        return;
      }
      this._emitError(this._formatPeerError(err));
    });

    peer.on('disconnected', () => {
      if (!this._destroyed && this.connections.size === 0) {
        this._emitError('Signaling server disconnected.');
      }
    });
  }

  _attachHostClient(conn) {
    const usedSlots = new Set([1]);
    for (const r of this.connections.values()) usedSlots.add(r.slot);
    let slot = 2;
    while (usedSlots.has(slot) && slot <= MAX_PLAYERS) slot++;

    const rec = {
      conn,
      peerId: conn.peer,
      slot,
      color: SQUAD_COLORS[(slot - 1) % SQUAD_COLORS.length],
      name: `UNIT-${slot}`,
      skin: 'STANDARD_ISSUE',
      boosters: null,
    };

    conn.on('open', () => {
      if (this._destroyed) return;
      if (this.connections.size >= MAX_PLAYERS - 1 && !this.connections.has(conn.peer)) {
        try {
          conn.send({ type: 'ROOM_FULL' });
        } catch {}
        setTimeout(() => {
          try {
            conn.close();
          } catch {}
        }, 100);
        return;
      }

      this.connections.set(conn.peer, rec);
      const syncState = this.callbacks.getWelcomeState?.() || {};

      try {
        conn.send({
          type: 'WELCOME',
          selfId: conn.peer,
          slot: rec.slot,
          color: rec.color,
          mapId: syncState.mapId || 'HANGAR_ZERO',
          difficulty: this.hostDifficulty,
          wave: syncState.wave || 1,
          phase: syncState.phase || 'lobby',
          players: this.getRosterList(),
        });
      } catch {}

      this.callbacks.onPeerJoined?.(rec);
      this._broadcastRoster();
    });

    conn.on('data', (msg) => {
      if (this._destroyed || !msg || typeof msg !== 'object') return;
      if (msg.type === 'ping') return;

      if (msg.type === 'hello') {
        const cleanName = (msg.name || `UNIT-${rec.slot}`).trim().toUpperCase().slice(0, 14);
        rec.name = cleanName || `UNIT-${rec.slot}`;
        if (msg.skin) rec.skin = msg.skin;
        if (msg.boosters && typeof msg.boosters === 'object') rec.boosters = msg.boosters;
        this._broadcastRoster();
        this.callbacks.onMessage?.(msg, conn.peer, rec);
        return;
      }

      this.callbacks.onMessage?.(msg, conn.peer, rec);
    });

    conn.on('close', () => {
      if (this._destroyed) return;
      const existing = this.connections.get(conn.peer);
      if (existing) {
        this.connections.delete(conn.peer);
        this.callbacks.onPeerLeft?.(conn.peer, existing);
        this._broadcastRoster();
      }
    });

    conn.on('error', () => {
      if (this._destroyed) return;
      const existing = this.connections.get(conn.peer);
      if (existing) {
        this.connections.delete(conn.peer);
        this.callbacks.onPeerLeft?.(conn.peer, existing);
        this._broadcastRoster();
      }
    });
  }

  joinGame(rawCode, playerName, skinId = 'STANDARD_ISSUE', boosters = null) {
    this.destroy();
    this._destroyed = false;
    this.isHost = false;
    this.selfId = null;
    this.mySlot = 2;
    this.localName = (playerName || 'VANGUARD').trim().toUpperCase().slice(0, 14) || 'VANGUARD';
    this.localSkinId = skinId;
    this.localBoosters = boosters;

    const code = (rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (code.length !== NETWORK.CODE_LENGTH) {
      this._emitError('Enter a valid 4-character room code.');
      return;
    }
    if (typeof window.Peer === 'undefined') {
      this._emitError('PeerJS library failed to load. Check internet connection.');
      return;
    }

    this.roomCode = code;
    const peer = new window.Peer(undefined, { debug: 1 });
    this.peer = peer;

    this._connectTimer = setTimeout(() => {
      if (!this.connected && !this._destroyed) {
        this._emitError(`Connection timed out for room ${code}.`);
        this.destroy();
      }
    }, 10000);

    peer.on('open', () => {
      if (this._destroyed) return;
      const targetId = `${NETWORK.ROOM_PREFIX}${code}`;
      const conn = peer.connect(targetId, { reliable: true });
      this._attachClientConnection(conn);
    });

    peer.on('error', (err) => {
      if (this._destroyed) return;
      clearTimeout(this._connectTimer);
      this._emitError(this._formatPeerError(err, code));
    });
  }

  _attachClientConnection(conn) {
    this.conn = conn;

    conn.on('open', () => {
      if (this._destroyed) return;
      clearTimeout(this._connectTimer);
      this.connected = true;
      conn.send({
        type: 'hello',
        name: this.localName,
        skin: this.localSkinId,
        boosters: this.localBoosters,
      });
      this._startHeartbeat();
    });

    conn.on('data', (msg) => {
      if (this._destroyed || !msg || typeof msg !== 'object') return;
      if (msg.type === 'ping') return;
      if (msg.type === 'ROOM_FULL' || msg.type === 'room_full') {
        this._emitError(`Room is full (${MAX_PLAYERS}/${MAX_PLAYERS} players).`);
        this.destroy();
        return;
      }
      if (msg.type === 'WELCOME') {
        this.selfId = msg.selfId || 'client';
        this.mySlot = msg.slot || 2;
        this.roster = Array.isArray(msg.players) ? msg.players : [];
        this.callbacks.onWelcome?.(msg);
        this.callbacks.onRosterChanged?.(this.roster);
        return;
      }
      if (msg.type === 'ROSTER') {
        this.roster = Array.isArray(msg.players) ? msg.players : [];
        this.callbacks.onRosterChanged?.(this.roster);
        return;
      }
      this.callbacks.onMessage?.(msg, 'host');
    });

    conn.on('close', () => {
      if (this._destroyed) return;
      const wasConnected = this.connected;
      this.connected = false;
      clearTimeout(this._connectTimer);
      clearInterval(this._heartbeatTimer);
      this._heartbeatTimer = null;
      if (wasConnected) {
        this.callbacks.onDisconnected?.('Host disconnected from squad.');
      } else {
        this._emitError('Unable to connect to host room.');
      }
    });

    conn.on('error', (err) => {
      if (this._destroyed) return;
      clearTimeout(this._connectTimer);
      this._emitError(this._formatPeerError(err, this.roomCode));
    });
  }

  broadcast(payload) {
    if (this.isHost) {
      for (const rec of this.connections.values()) {
        if (rec.conn && rec.conn.open) {
          try {
            rec.conn.send(payload);
          } catch {}
        }
      }
    } else if (this.conn && this.conn.open) {
      try {
        this.conn.send(payload);
      } catch {}
    }
  }

  sendTo(peerId, payload) {
    const rec = this.connections.get(peerId);
    if (rec?.conn?.open) {
      try {
        rec.conn.send(payload);
      } catch {}
    }
  }

  send(payload) {
    this.broadcast(payload);
  }

  sendMatchStart(mapId, difficulty, isReset = false) {
    this.broadcast({ type: 'match_start', mapId, difficulty, isReset });
  }

  _emitError(msg) {
    this.callbacks.onError?.(msg);
  }

  _formatPeerError(err, code = '') {
    switch (err?.type) {
      case 'peer-unavailable':
        return `Room "${code}" not found or Host is offline.`;
      case 'network':
      case 'socket-error':
      case 'server-error':
        return 'Network/WebRTC signaling error. Please retry.';
      case 'browser-incompatible':
        return 'WebRTC is not supported in this browser.';
      default:
        return err?.message || 'Connection error.';
    }
  }

  destroy() {
    this._destroyed = true;
    this.connected = false;
    clearTimeout(this._connectTimer);
    clearInterval(this._heartbeatTimer);
    this._heartbeatTimer = null;
    for (const rec of this.connections.values()) {
      try {
        rec.conn.close();
      } catch {}
    }
    this.connections.clear();
    this.roster = [];
    if (this.conn) {
      try {
        this.conn.close();
      } catch {}
      this.conn = null;
    }
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {}
      this.peer = null;
    }
  }
}
