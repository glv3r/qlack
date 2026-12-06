import { Component } from '@angular/core';
import { Wordmark } from '../wordmark/wordmark';

// The top bar on every loud screen, from design/.../ui_kits/qlack-web/Header.jsx:
// the wordmark on the left, and whatever the page puts inside <app-header> on the right
// (a "joining Q7KX" pill, your name chip, the mode pill and "Leave room"…).
// Anything marked center (<x center>) goes in the middle instead, like the countdown's beat keys.
@Component({
  selector: 'app-header',
  imports: [Wordmark],
  template: `
    <!-- justify-self-start: grid cells stretch their item by default. -->
    <app-wordmark class="justify-self-start" />
    <ng-content select="[center]" />
    <!-- col-start-3: stays on the right even when there is nothing in the middle. -->
    <div class="col-start-3 flex items-center justify-end gap-7"><ng-content /></div>
  `,
  host: {
    // 1fr on both sides keeps the middle column centred on the page, whatever the sides hold.
    class: 'grid grid-cols-[1fr_auto_1fr] items-center px-page-gutter py-[36px]',
  },
})
export class Header {}
