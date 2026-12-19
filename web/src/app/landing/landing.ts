import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import type { ClientMessage } from '@qlack/engine';
import { Room } from '../net/room';
import { Socket } from '../net/socket';
import { codeFromLink } from '../room-link';
import { Button } from '../ui/button/button';
import { Card } from '../ui/card/card';
import { Header } from '../ui/header/header';
import { Input } from '../ui/input/input';
import { Ribbon } from '../ui/ribbon/ribbon';

// The landing page at /: pick a name, then create a room or join one by code.
// Also at /r/Q7KX, a room link: the same page with the code already filled in.
@Component({
  selector: 'app-landing',
  imports: [Button, Card, FormsModule, Header, Input, Ribbon],
  templateUrl: './landing.html',
})
export class Landing {
  private readonly socket = inject(Socket);
  private readonly router = inject(Router);
  // Injected first so Room is listening (and fills in its state) before our own handler runs.
  private readonly room = inject(Room);

  // The room you were invited to, or null. The app shows it on the too-small screen too.
  readonly linkCode = codeFromLink();

  // [(ngModel)] keeps these in step with the fields, both ways.
  protected readonly name = signal('');
  protected readonly code = signal(this.linkCode ?? '');
  // The last thing that went wrong, shown under the form. null hides it.
  protected readonly error = signal<string | null>(null);

  constructor() {
    this.socket.on('joined').pipe(takeUntilDestroyed()).subscribe(() => this.router.navigate(['/pick']));
    this.socket.on('error').pipe(takeUntilDestroyed()).subscribe((m) => this.error.set(m.message));
  }

  protected create() {
    this.send({ type: 'create_room', name: this.name() });
  }

  protected join() {
    this.send({ type: 'join_room', code: this.code(), name: this.name() });
  }

  // Connect if needed, then send. A new attempt clears the old error.
  private async send(msg: ClientMessage) {
    this.error.set(null);
    try {
      await this.socket.connect();
    } catch {
      this.error.set('Could not reach the server.');
      return;
    }
    this.socket.send(msg);
  }
}
