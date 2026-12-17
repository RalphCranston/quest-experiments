import PeerImport from 'peerjs';

const Peer = typeof PeerImport === 'function' ? PeerImport : (PeerImport.Peer || PeerImport.default || PeerImport);

export const PLAYER_CONFIGS = {
  1: { id: 1, label: 'P1', role: 'Host', colorHex: 0xfbbf24, colorCss: '#fbbf24', laneX: 0.0 },
  2: { id: 2, label: 'P2', role: 'Guest 1', colorHex: 0x38bdf8, colorCss: '#38bdf8', laneX: -1.35 },
  3: { id: 3, label: 'P3', role: 'Guest 2', colorHex: 0xf472b6, colorCss: '#f472b6', laneX: 1.35 },
};

export class NetworkManager {
  constructor() {
    this.mode = 'solo';
    this.playerId = 1;
    this.roomCode = null;
    this.peer = null;
    this.isHost = true;
    this.isMultiplayer = false;

    this.guestConnections = new Map();
    this.hostConnection = null;
    this.activePlayers = [1];

    this.onStatusChange = () => {};
    this.onPlayersChanged = () => {};
    this.onStateSnapshot = () => {};
    this.onPose = () => {};
    this.onShot = () => {};
    this.onFx = () => {};
    this.onPlayerName = () => {};
  }

  initSolo() {
    this.destroy();
    this.mode = 'solo';
    this.playerId = 1;
    this.isHost = true;
    this.isMultiplayer = false;
    this.roomCode = null;
    this.activePlayers = [1];
    this.onStatusChange('Solo mode active. Ready to shoot!');
    this.onPlayersChanged(this.activePlayers, this.playerId);
  }

  generateRoomCode() {
    return Math.floor(1000 + Math.random() * 9000).toString();
  }

  getPeerId(roomCode) {
    return `timberline-${roomCode}`;
  }

  async hostRoom(desiredCode = null) {
    this.destroy();
    this.mode = 'host';
    this.isHost = true;
    this.isMultiplayer = true;
    this.playerId = 1;
    this.activePlayers = [1];

    const code = desiredCode || this.generateRoomCode();
    this.roomCode = code;
    const peerId = this.getPeerId(code);

    this.onStatusChange(`Creating Room ${code}…`);

    return new Promise((resolve, reject) => {
      try {
        this.peer = new Peer(peerId, { debug: 1 });
        this.peer.on('open', () => {
          this.onStatusChange(`Hosting Room ${code}. Waiting for players (P2 & P3)…`);
          this.onPlayersChanged(this.activePlayers, this.playerId);
          resolve(code);
        });
        this.peer.on('connection', (conn) => this._handleIncomingConnection(conn));
        this.peer.on('error', (err) => {
          if (err.type === 'unavailable-id' && !desiredCode) {
            this.hostRoom().then(resolve).catch(reject);
            return;
          }
          this.onStatusChange(`Peer error: ${err.message}`, true);
          reject(err);
        });
      } catch (err) {
        this.onStatusChange(`Failed to host: ${err.message}`, true);
        reject(err);
      }
    });
  }

  _handleIncomingConnection(conn) {
    let assignedSlot = null;
    if (!this.guestConnections.has(2)) assignedSlot = 2;
    else if (!this.guestConnections.has(3)) assignedSlot = 3;

    if (!assignedSlot) {
      conn.on('open', () => {
        conn.send({ type: 'error', message: 'Room is full (3/3 players).' });
        setTimeout(() => conn.close(), 500);
      });
      return;
    }

    conn.on('open', () => {
      this.guestConnections.set(assignedSlot, conn);
      if (!this.activePlayers.includes(assignedSlot)) {
        this.activePlayers.push(assignedSlot);
        this.activePlayers.sort();
      }
      conn.send({
        type: 'welcome',
        playerId: assignedSlot,
        roomCode: this.roomCode,
        activePlayers: this.activePlayers,
      });
      this.broadcast({
        type: 'players_update',
        activePlayers: this.activePlayers,
        joinedPlayerId: assignedSlot,
      });
      this.onStatusChange(`Player ${assignedSlot} connected! (${this.activePlayers.length}/3)`);
      this.onPlayersChanged(this.activePlayers, this.playerId);
    });

    conn.on('data', (data) => {
      if (!data || typeof data !== 'object') return;
      if (data.type === 'shot') {
        this.onShot({ ...data, playerId: assignedSlot });
      } else if (data.type === 'pose') {
        const poseMsg = { ...data, playerId: assignedSlot };
        this.onPose(poseMsg);
        this.broadcastToOthers(assignedSlot, poseMsg, { dropIfCongested: true });
      } else if (data.type === 'player_name') {
        this.onPlayerName({ playerId: assignedSlot, name: data.name });
      }
    });

    const cleanup = () => {
      if (this.guestConnections.get(assignedSlot) === conn) {
        this.guestConnections.delete(assignedSlot);
        this.activePlayers = this.activePlayers.filter((id) => id !== assignedSlot);
        this.broadcast({
          type: 'players_update',
          activePlayers: this.activePlayers,
          leftPlayerId: assignedSlot,
        });
        this.onStatusChange(`Player ${assignedSlot} disconnected.`);
        this.onPlayersChanged(this.activePlayers, this.playerId);
      }
    };
    conn.on('close', cleanup);
    conn.on('error', cleanup);
  }

  async joinRoom(code) {
    this.destroy();
    this.mode = 'guest';
    this.isHost = false;
    this.isMultiplayer = true;
    this.roomCode = code.trim();
    const targetPeerId = this.getPeerId(this.roomCode);

    this.onStatusChange(`Connecting to Room ${this.roomCode}…`);

    return new Promise((resolve, reject) => {
      try {
        const guestId = `timberline-guest-${this.roomCode}-${Math.floor(Math.random() * 100000)}`;
        this.peer = new Peer(guestId, { debug: 1 });

        this.peer.on('open', () => {
          const conn = this.peer.connect(targetPeerId, { reliable: true });
          this.hostConnection = conn;

          conn.on('open', () => {
            this.onStatusChange('Connected to Host! Waiting for slot…');
          });

          conn.on('data', (data) => {
            if (data.type === 'welcome') {
              this.playerId = data.playerId;
              this.activePlayers = data.activePlayers || [1, this.playerId];
              this.onStatusChange(`Joined as Player ${this.playerId} in Room ${this.roomCode}!`);
              this.onPlayersChanged(this.activePlayers, this.playerId);
              resolve(this.playerId);
            } else if (data.type === 'players_update') {
              this.activePlayers = data.activePlayers;
              this.onPlayersChanged(this.activePlayers, this.playerId);
            } else if (data.type === 'state' || data.type === 'sync') {
              this.onStateSnapshot(data);
            } else if (data.type === 'fx') {
              this.onFx(data);
            } else if (data.type === 'pose') {
              this.onPose(data);
            } else if (data.type === 'error') {
              this.onStatusChange(`Connection error: ${data.message}`, true);
              reject(new Error(data.message));
            }
          });

          const onDisconnect = () => {
            this.onStatusChange('Disconnected from Host.', true);
            this.activePlayers = [this.playerId];
            this.onPlayersChanged(this.activePlayers, this.playerId);
          };
          conn.on('close', onDisconnect);
          conn.on('error', onDisconnect);
        });

        this.peer.on('error', (err) => {
          this.onStatusChange(`Cannot connect to room ${this.roomCode}: ${err.message}`, true);
          reject(err);
        });
      } catch (err) {
        this.onStatusChange(`Failed to join: ${err.message}`, true);
        reject(err);
      }
    });
  }

  _canSend(conn, dropIfCongested = false) {
    if (!conn || !conn.open) return false;
    if (dropIfCongested) {
      const dc = conn.dataChannel || conn._dc;
      if (dc && typeof dc.bufferedAmount === 'number' && dc.bufferedAmount > 24576) {
        return false;
      }
    }
    return true;
  }

  broadcast(data, { dropIfCongested = false } = {}) {
    if (!this.isHost) return;
    this.guestConnections.forEach((conn) => {
      if (this._canSend(conn, dropIfCongested)) conn.send(data);
    });
  }

  broadcastToOthers(excludePlayerId, data, { dropIfCongested = false } = {}) {
    if (!this.isHost) return;
    this.guestConnections.forEach((conn, playerId) => {
      if (playerId !== excludePlayerId && this._canSend(conn, dropIfCongested)) conn.send(data);
    });
  }

  sendToHost(data, { dropIfCongested = false } = {}) {
    if (this._canSend(this.hostConnection, dropIfCongested)) {
      this.hostConnection.send(data);
    }
  }

  sendPose(data) {
    if (this.isHost) {
      this.broadcast(data, { dropIfCongested: true });
    } else {
      this.sendToHost(data, { dropIfCongested: true });
    }
  }

  sendPlayerName(name) {
    if (!this.isHost) {
      this.sendToHost({ type: 'player_name', name });
    }
  }

  destroy() {
    if (this.hostConnection) {
      try { this.hostConnection.close(); } catch (_) {}
      this.hostConnection = null;
    }
    if (this.guestConnections) {
      this.guestConnections.forEach((conn) => {
        try { conn.close(); } catch (_) {}
      });
      this.guestConnections.clear();
    }
    if (this.peer) {
      try { this.peer.destroy(); } catch (_) {}
      this.peer = null;
    }
  }
}
