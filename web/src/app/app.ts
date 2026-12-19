import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Landing } from './landing/landing';
import { Room } from './net/room';
import { Race } from './race/race';
import { codeFromLink } from './room-link';
import { TooSmall } from './ui/too-small/too-small';
import { Viewport } from './viewport';

@Component({
  imports: [RouterOutlet, TooSmall],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('qlack-web');
  protected readonly viewport = inject(Viewport);
  // On the race page? It has its own too-small screen, with your progress on it.
  protected readonly racing = signal(false);

  // The room link the landing page was opened from, so a phone can pass it on.
  protected readonly linkCode = signal<string | null>(null);

  // The router hands over each page it opens.
  protected onPage(page: unknown) {
    this.racing.set(page instanceof Race);
    this.linkCode.set(page instanceof Landing ? page.linkCode : null);
  }

  constructor() {
    // The root component is created once per page load, so this runs after every refresh.
    // Except when a link to another room opened this tab: forget the old room and go to the new one.
    const room = inject(Room);
    const invite = codeFromLink();
    if (invite && invite !== room.savedSession()?.code) room.leave();
    else room.rejoin();
  }
}
