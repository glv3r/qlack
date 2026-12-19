import { Injectable, signal } from '@angular/core';
import type { ClientMessage, ServerMessage } from '@qlack/engine';
import { filter, Observable, Subject } from 'rxjs';

// The page's own address, at /ws: the dev server passes it on to the game server on port 3000
// (web/proxy.conf.json). One address for page and socket, so it works on this Mac, from another
// device on the LAN, and through a tunnel. wss on an https page (a tunnel), ws otherwise.
const SERVER_URL = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws`;
// Retry delays after a drop, in ms. The last one repeats. Several tries fit in the
// server's 8s race grace (server/index.ts), so a short blip keeps your seat.
const RETRY_MS = [250, 500, 1000, 2000];

// The one connection to the game server, shared by every page.
@Injectable({ providedIn: 'root' })
export class Socket {
  private ws?: WebSocket;
  private opening?: Promise<void>;
  private readonly incoming = new Subject<ServerMessage>();

  // True while the connection is open. Pages read it to show "Reconnecting…".
  readonly connected = signal(false);
  // Fires each time the connection comes back after a drop (not on the first open).
  // Room listens and reclaims the seat: the server sees a brand-new socket.
  readonly reconnected = new Subject<void>();

  // Have we ever been open? Only then is a close a drop worth retrying.
  private everOpen = false;
  private retries = 0;

  // Opens the connection once; later calls reuse it.
  connect(): Promise<void> {
    if (this.opening) return this.opening;

    this.opening = new Promise((resolve, reject) => {
      const ws = new WebSocket(SERVER_URL);
      ws.onopen = () => {
        this.connected.set(true);
        this.retries = 0;
        if (this.everOpen) this.reconnected.next();
        this.everOpen = true;
        resolve();
      };
      ws.onerror = () => reject(new Error('Could not reach the server'));
      // Fires after a drop, and after a failed retry too, so this keeps trying until one opens.
      ws.onclose = () => {
        this.opening = undefined;
        this.connected.set(false);
        if (!this.everOpen) return; // never reached the server: the landing page shows the error
        const delay = RETRY_MS[Math.min(this.retries++, RETRY_MS.length - 1)];
        setTimeout(() => this.connect().catch(() => {}), delay);
      };
      ws.onmessage = (e) => this.receive(JSON.parse(e.data));
      this.ws = ws;
    });
    return this.opening;
  }

  send(msg: ClientMessage) {
    this.ws?.send(JSON.stringify(msg));
  }

  // Messages of one type, typed to match: on('joined') gives joined messages.
  on<T extends ServerMessage['type']>(type: T): Observable<Extract<ServerMessage, { type: T }>> {
    return this.incoming.pipe(
      filter((m): m is Extract<ServerMessage, { type: T }> => m.type === type),
    );
  }

  private receive(msg: ServerMessage) {
    // Clock sync: answer every ping straight away, before anyone else sees it.
    if (msg.type === 'ping') {
      this.send({ type: 'pong', id: msg.id, clientTime: Date.now() });
      return;
    }
    this.incoming.next(msg);
  }
}
