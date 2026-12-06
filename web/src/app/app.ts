import { Component, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Room } from './net/room';

@Component({
  imports: [RouterOutlet],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('qlack-web');

  constructor() {
    // The root component is created once per page load, so this runs after every refresh.
    inject(Room).rejoin();
  }
}
