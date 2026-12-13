import { NETWORK } from './config.js';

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
    this.conn = null;
    this.isHost = false;
    this.roomCode = '';
    this.hostDifficulty = 'VETERAN';
    this.localSkinId = 'STANDARD_ISSUE';
    this.localBoosters = null;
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
    this.hostDifficulty = difficulty;
    this.localSkinId = skinId;
    this.localBoosters = boosters;
    this._hostRetries = 0;
    this._tryCreateHostPeer(playerName);
  }

  _tryCreateHostPeer(playerName) {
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
      this.callbacks.onRoomCreated?.(code);
    });

    peer.on('connection', (conn) => {
      if (this._destroyed) return;
      if (this.conn && this.conn.open) {
        conn.on('open', () => {
          conn.send({ type: 'room_full' });
          setTimeout(() => conn.close(), 100);
        });
        return;
      }
      this._attachConnection(conn, playerName);
    });

    peer.on('error', (err) => {
      if (this._destroyed) return;
      if (err.type === 'unavailable-id' && this._hostRetries < 5) {
        this._hostRetries++;
        try { peer.destroy(); } catch {}
        this._tryCreateHostPeer(playerName);
        return;
      }
      this._emitError(this._formatPeerError(err));
    });

    peer.on('disconnected', () => {
      if (!this._destroyed && !this.connected) {
        this._emitError('Signaling server disconnected.');
      }
    });
  }

  joinGame(rawCode, playerName, skinId = 'STANDARD_ISSUE', boosters = null) {
    this.destroy();
    this._destroyed = false;
    this.isHost = false;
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
      this._attachConnection(conn, playerName);
    });

    peer.on('error', (err) => {
      if (this._destroyed) return;
      clearTimeout(this._connectTimer);
      this._emitError(this._formatPeerError(err, code));
    });
  }

  _attachConnection(conn, localName) {
    this.conn = conn;

    conn.on('open', () => {
      if (this._destroyed) return;
      clearTimeout(this._connectTimer);
      this.connected = true;
      const hello = {
        type: 'hello',
        name: localName,
        skin: this.localSkinId,
        boosters: this.localBoosters,
      };
      if (this.isHost) hello.difficulty = this.hostDifficulty;
      conn.send(hello);
      clearInterval(this._heartbeatTimer);
      this._heartbeatTimer = setInterval(() => {
        if (!this._destroyed && this.connected && this.conn && this.conn.open) {
          try {
            this.conn.send({ type: 'ping' });
          } catch {}
        }
      }, 2000);
      this.callbacks.onConnected?.(this.isHost);
    });

    conn.on('data', (msg) => {
      if (this._destroyed || !msg || typeof msg !== 'object') return;
      if (msg.type === 'ping') return;
      if (msg.type === 'room_full') {
        this._emitError('Room is already full (2/2 players).');
        this.destroy();
        return;
      }
      this.callbacks.onMessage?.(msg);
    });

    conn.on('close', () => {
      if (this._destroyed) return;
      const wasConnected = this.connected;
      this.connected = false;
      clearTimeout(this._connectTimer);
      clearInterval(this._heartbeatTimer);
      this._heartbeatTimer = null;
      if (wasConnected) {
        this.callbacks.onDisconnected?.('Teammate disconnected.');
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

  send(payload) {
    if (this.conn && this.conn.open) {
      this.conn.send(payload);
    }
  }

  sendMatchStart(mapId, difficulty) {
    this.send({ type: 'match_start', mapId, difficulty });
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
    if (this.conn) {
      try { this.conn.close(); } catch {}
      this.conn = null;
    }
    if (this.peer) {
      try { this.peer.destroy(); } catch {}
      this.peer = null;
    }
  }
}
