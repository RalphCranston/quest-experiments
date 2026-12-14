import PeerImport from 'peerjs';

const Peer = typeof PeerImport === 'function' ? PeerImport : (PeerImport.Peer || PeerImport.default || PeerImport);

const PEER_PREFIX = 'tablekart-ar-';

/**
 * Zero-server PeerJS WebRTC Star Topology Multiplayer (up to 4 human players: P1 Host + P2..P4 Guests).
 * Host runs authoritative 60 Hz physics/item simulation and broadcasts 20 Hz snapshots + FX events.
 * Guests transform their own stick inputs using their own local TableOrientation glowing bar before sending!
 */
export class NetworkManager {
  constructor() {
    this.mode = 'solo'; // 'solo' | 'host' | 'guest'
    this.playerId = 1;
    this.roomCode = '';
    this.peer = null;
    this.isHost = true;
    this.isMultiplayer = false;

    this.guestConnections = new Map(); // playerId (2..4) -> DataConnection
    this.hostConnection = null;
    this.activePlayers = [1];
    this.maxPlayers = 4;

    this.onStatusChange = () => {};
    this.onPlayersChanged = () => {};
    this.onGuestInput = () => {};
    this.onStateSnapshot = () => {};
    this.onFx = () => {};
    this.onRaceEvent = () => {};
  }

  initSolo() {
    this.destroy();
    this.mode = 'solo';
    this.playerId = 1;
    this.isHost = true;
    this.isMultiplayer = false;
    this.roomCode = '';
    this.activePlayers = [1];
    this.onStatusChange('Solo mode — 1 player + 5 AI rivals.');
    this.onPlayersChanged(this.activePlayers, this.playerId);
  }

  generateRoomCode() {
    return String(Math.floor(1000 + Math.random() * 9000));
  }

  getPeerId(code) {
    return `${PEER_PREFIX}${code}`;
  }

  async hostRoom(desiredCode = null, maxPlayers = 4) {
    this.destroy();
    this.mode = 'host';
    this.isHost = true;
    this.isMultiplayer = true;
    this.playerId = 1;
    this.activePlayers = [1];
    this.maxPlayers = Math.max(2, Math.min(4, maxPlayers || 4));

    const code = desiredCode || this.generateRoomCode();
    this.roomCode = code;
    this.onStatusChange(`Creating ${this.maxPlayers}P Room ${code}…`);

    return new Promise((resolve, reject) => {
      try {
        this.peer = new Peer(this.getPeerId(code), { debug: 0 });

        this.peer.on('open', () => {
          const maxLabel = this.maxPlayers === 2 ? 'P2' : `P2–P${this.maxPlayers}`;
          this.onStatusChange(`Hosting Room ${code} — Share code for ${maxLabel}!`);
          this.onPlayersChanged(this.activePlayers, this.playerId);
          resolve(code);
        });

        this.peer.on('connection', (conn) => {
          this._handleIncoming(conn);
        });

        this.peer.on('error', (err) => {
          if (err?.type === 'unavailable-id' && !desiredCode) {
            this.hostRoom(null, this.maxPlayers).then(resolve).catch(reject);
            return;
          }
          this.onStatusChange(`Host error: ${err?.message || err?.type || 'failed'}`, true);
          reject(err);
        });
      } catch (err) {
        this.onStatusChange(`Host init failed: ${err.message}`, true);
        reject(err);
      }
    });
  }

  _handleIncoming(conn) {
    let slot = null;
    for (let candidate = 2; candidate <= this.maxPlayers; candidate++) {
      if (!this.guestConnections.has(candidate)) {
        slot = candidate;
        break;
      }
    }

    if (!slot) {
      conn.on('open', () => {
        conn.send({ type: 'error', message: `Room is full (${this.maxPlayers}/${this.maxPlayers} players).` });
        setTimeout(() => { try { conn.close(); } catch {} }, 400);
      });
      return;
    }

    conn.on('open', () => {
      this.guestConnections.set(slot, conn);
      if (!this.activePlayers.includes(slot)) {
        this.activePlayers.push(slot);
        this.activePlayers.sort();
      }

      conn.send({
        type: 'welcome',
        playerId: slot,
        roomCode: this.roomCode,
        activePlayers: this.activePlayers,
      });

      this.broadcast({
        type: 'players_update',
        activePlayers: this.activePlayers,
        joinedPlayerId: slot,
      });

      this.onStatusChange(`P${slot} joined Room ${this.roomCode} (${this.activePlayers.length}/${this.maxPlayers} humans)`);
      this.onPlayersChanged(this.activePlayers, this.playerId);
    });

    conn.on('data', (data) => {
      if (!data || typeof data !== 'object') return;
      if (data.type === 'input') {
        this.onGuestInput(slot, data);
      } else if (data.type === 'rematch') {
        this.onRaceEvent({ type: 'rematch', playerId: slot });
      }
    });

    const cleanup = () => {
      if (this.guestConnections.get(slot) === conn) {
        this.guestConnections.delete(slot);
        this.activePlayers = this.activePlayers.filter((id) => id !== slot);
        this.broadcast({
          type: 'players_update',
          activePlayers: this.activePlayers,
          leftPlayerId: slot,
        });
        this.onStatusChange(`P${slot} disconnected (${this.activePlayers.length}/${this.maxPlayers} humans)`);
        this.onPlayersChanged(this.activePlayers, this.playerId);
      }
    };

    conn.on('close', cleanup);
    conn.on('error', cleanup);
  }

  async joinRoom(rawCode) {
    const code = String(rawCode || '').replace(/\D/g, '').slice(0, 4);
    if (code.length !== 4) {
      const err = new Error('Enter a 4-digit room code.');
      this.onStatusChange(err.message, true);
      throw err;
    }

    this.destroy();
    this.mode = 'guest';
    this.isHost = false;
    this.isMultiplayer = true;
    this.roomCode = code;
    this.onStatusChange(`Joining Room ${code}…`);

    return new Promise((resolve, reject) => {
      try {
        const guestPeerId = `tablekart-guest-${code}-${Math.floor(Math.random() * 100000)}`;
        this.peer = new Peer(guestPeerId, { debug: 0 });

        this.peer.on('open', () => {
          const conn = this.peer.connect(this.getPeerId(code), { reliable: false });
          this.hostConnection = conn;

          conn.on('open', () => {
            this.onStatusChange(`Connected to Host, assigning slot…`);
          });

          conn.on('data', (data) => {
            if (!data || typeof data !== 'object') return;
            if (data.type === 'welcome') {
              this.playerId = data.playerId;
              this.activePlayers = data.activePlayers || [1, this.playerId];
              this.onStatusChange(`Joined Room ${code} as P${this.playerId}!`);
              this.onPlayersChanged(this.activePlayers, this.playerId);
              resolve(this.playerId);
            } else if (data.type === 'players_update') {
              this.activePlayers = data.activePlayers;
              this.onPlayersChanged(this.activePlayers, this.playerId);
            } else if (data.type === 'state') {
              this.onStateSnapshot(data);
            } else if (data.type === 'fx') {
              this.onFx(data);
            } else if (data.type === 'race_event') {
              this.onRaceEvent(data);
            } else if (data.type === 'error') {
              this.onStatusChange(data.message || 'Room error', true);
              reject(new Error(data.message || 'Room error'));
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
          const msg = err?.type === 'peer-unavailable' ? `Room ${code} not found.` : (err?.message || 'Join failed');
          this.onStatusChange(msg, true);
          reject(new Error(msg));
        });
      } catch (err) {
        this.onStatusChange(`Join failed: ${err.message}`, true);
        reject(err);
      }
    });
  }

  broadcast(data) {
    if (!this.isHost) return;
    this.guestConnections.forEach((conn) => {
      if (conn && conn.open) {
        try { conn.send(data); } catch {}
      }
    });
  }

  sendToHost(data) {
    if (this.hostConnection && this.hostConnection.open) {
      try { this.hostConnection.send(data); } catch {}
    }
  }

  destroy() {
    if (this.hostConnection) {
      try { this.hostConnection.close(); } catch {}
      this.hostConnection = null;
    }
    this.guestConnections.forEach((conn) => {
      try { conn.close(); } catch {}
    });
    this.guestConnections.clear();
    if (this.peer) {
      try { this.peer.destroy(); } catch {}
      this.peer = null;
    }
  }
}
