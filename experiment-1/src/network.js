import PeerImport from 'peerjs';

const Peer = typeof PeerImport === 'function' ? PeerImport : (PeerImport.Peer || PeerImport.default || PeerImport);

export const PLAYER_CONFIGS = {
  1: {
    id: 1,
    label: 'P1',
    role: 'Host',
    colorHex: 0xfbbf24, // Warm gold
    colorCss: '#fbbf24',
    laneX: 0.0, // Center lane
  },
  2: {
    id: 2,
    label: 'P2',
    role: 'Guest 1',
    colorHex: 0x38bdf8, // Sky cyan
    colorCss: '#38bdf8',
    laneX: -1.35, // Left lane
  },
  3: {
    id: 3,
    label: 'P3',
    role: 'Guest 2',
    colorHex: 0xf472b6, // Coral pink
    colorCss: '#f472b6',
    laneX: 1.35, // Right lane
  },
};

/**
 * NetworkManager: WebRTC Star Topology with PeerJS
 * - Zero backend required (runs 100% serverless on GitHub Pages)
 * - Host acts as authoritative server (P1, Center)
 * - Up to 2 Guests (P2 Left, P3 Right)
 * - Default Solo mode works with 0 clicks
 */
export class NetworkManager {
  constructor() {
    this.mode = 'solo'; // 'solo' | 'host' | 'guest'
    this.playerId = 1;
    this.roomCode = null;
    this.peer = null;
    this.isHost = true;
    this.isMultiplayer = false;

    // Active connections (for host: map of playerId -> DataConnection)
    this.guestConnections = new Map(); // 2 -> conn, 3 -> conn
    this.hostConnection = null; // for guest: conn to host

    // Active player IDs list
    this.activePlayers = [1];

    // Event Callbacks
    this.onStatusChange = () => {};
    this.onPlayersChanged = () => {};
    this.onStateSnapshot = () => {};
    this.onPose = () => {};
    this.onShot = () => {};
    this.onFx = () => {};
  }

  initSolo() {
    this.destroy();
    this.mode = 'solo';
    this.playerId = 1;
    this.isHost = true;
    this.isMultiplayer = false;
    this.roomCode = null;
    this.activePlayers = [1];
    this.onStatusChange('Solo mode active. Ready to hunt!');
    this.onPlayersChanged(this.activePlayers, this.playerId);
  }

  generateRoomCode() {
    return Math.floor(1000 + Math.random() * 9000).toString();
  }

  getPeerId(roomCode) {
    return `balloon-buck-${roomCode}`;
  }

  /**
   * Host a 3-player room
   */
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
        this.peer = new Peer(peerId, {
          debug: 1,
        });

        this.peer.on('open', (id) => {
          this.onStatusChange(`Hosting Room ${code}. Waiting for players (P2 & P3)…`);
          this.onPlayersChanged(this.activePlayers, this.playerId);
          resolve(code);
        });

        this.peer.on('connection', (conn) => {
          this._handleIncomingConnection(conn);
        });

        this.peer.on('error', (err) => {
          if (err.type === 'unavailable-id') {
            // Room code already taken, retry with new code if auto-generated
            if (!desiredCode) {
              this.hostRoom().then(resolve).catch(reject);
              return;
            }
            this.onStatusChange(`Room code ${code} already in use. Please try another code.`, true);
          } else {
            this.onStatusChange(`Peer error: ${err.message}`, true);
          }
          reject(err);
        });
      } catch (err) {
        this.onStatusChange(`Failed to initialize host: ${err.message}`, true);
        reject(err);
      }
    });
  }

  _handleIncomingConnection(conn) {
    // Find next available slot: Player 2 or Player 3
    let assignedSlot = null;
    if (!this.guestConnections.has(2)) {
      assignedSlot = 2;
    } else if (!this.guestConnections.has(3)) {
      assignedSlot = 3;
    }

    if (!assignedSlot) {
      // Room is full (3 players max)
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

      // Send welcome handshake with player slot
      conn.send({
        type: 'welcome',
        playerId: assignedSlot,
        roomCode: this.roomCode,
        activePlayers: this.activePlayers,
      });

      // Broadcast updated player list to other guest
      this.broadcast({
        type: 'players_update',
        activePlayers: this.activePlayers,
        joinedPlayerId: assignedSlot,
      });

      this.onStatusChange(`Player ${assignedSlot} connected! (${this.activePlayers.length}/3 players)`);
      this.onPlayersChanged(this.activePlayers, this.playerId);
    });

    conn.on('data', (data) => {
      this._handleMessageFromGuest(assignedSlot, data);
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

        this.onStatusChange(`Player ${assignedSlot} disconnected. (${this.activePlayers.length}/3 players)`);
        this.onPlayersChanged(this.activePlayers, this.playerId);
      }
    };

    conn.on('close', cleanup);
    conn.on('error', cleanup);
  }

  _handleMessageFromGuest(senderSlot, data) {
    if (!data || typeof data !== 'object') return;

    if (data.type === 'shot') {
      this.onShot({ ...data, playerId: senderSlot });
    } else if (data.type === 'pose') {
      this.onPose({ ...data, playerId: senderSlot });
      // Relay pose to other guests
      this.broadcastToOthers(senderSlot, data);
    }
  }

  /**
   * Join an existing room as a Guest
   */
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
        // Create guest peer with random unique ID
        const guestId = `balloon-guest-${this.roomCode}-${Math.floor(Math.random() * 100000)}`;
        this.peer = new Peer(guestId, { debug: 1 });

        this.peer.on('open', () => {
          const conn = this.peer.connect(targetPeerId, { reliable: true });
          this.hostConnection = conn;

          conn.on('open', () => {
            this.onStatusChange(`Connected to Host! Waiting for slot assignment…`);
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
            this.onStatusChange(`Disconnected from Host.`, true);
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
        this.onStatusChange(`Failed to join room: ${err.message}`, true);
        reject(err);
      }
    });
  }

  // --- Host Broadcasting ---
  broadcast(data) {
    if (!this.isHost) return;
    this.guestConnections.forEach((conn) => {
      if (conn && conn.open) {
        conn.send(data);
      }
    });
  }

  broadcastToOthers(excludePlayerId, data) {
    if (!this.isHost) return;
    this.guestConnections.forEach((conn, playerId) => {
      if (playerId !== excludePlayerId && conn && conn.open) {
        conn.send(data);
      }
    });
  }

  // --- Guest Sending to Host ---
  sendToHost(data) {
    if (this.hostConnection && this.hostConnection.open) {
      this.hostConnection.send(data);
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
