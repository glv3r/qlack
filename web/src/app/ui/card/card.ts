import { Component } from '@angular/core';

@Component({
  selector: 'app-card',
  template: '<ng-content />',
  host: {
    // Raised, per the design: the 10px card shadow (shadow-card), in the register's shadow colour.
    class: 'block p-10 bg-surface text-fg border-3 border-line rounded-card shadow-[10px_10px_0_var(--shadow-color)]',
  },
})
export class Card {}
