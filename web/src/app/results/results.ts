import { Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Room } from '../net/room';
import { Header } from '../ui/header/header';
import { Tag } from '../ui/tag/tag';

// /results: a placeholder until GLO-241 builds the real screen (podium, your stats, rematch).
// For now, the server's ranked rows as a plain list, so the end of a race lands somewhere.
@Component({
  selector: 'app-results',
  imports: [Header, Tag],
  template: `
    <app-header />
    <main class="px-page-gutter pb-[40px] flex flex-col gap-6">
      <h1 class="text-[56px] font-bold tracking-[-0.03em] leading-none">Results</h1>
      <ol class="max-w-[720px] flex flex-col gap-3 font-mono text-[18px]">
        @for (r of room.results(); track r.id) {
          <li class="flex items-center gap-4 border-b-2 border-line pb-3">
            <span class="w-[32px]">{{ r.rank }}</span>
            <span class="flex-1 min-w-0 truncate font-sans text-[26px] font-bold">{{ r.name }}</span>
            @if (r.id === room.you()) {
              <app-tag>you</app-tag>
            }
            @if (r.dnf) {
              <app-tag variant="waiting">dnf</app-tag>
            }
            <span class="w-[110px] text-right">{{ r.wpm.toFixed(0) }} wpm</span>
            <span class="w-[70px] text-right">{{ (r.accuracy * 100).toFixed(0) }}%</span>
          </li>
        }
      </ol>
    </main>
  `,
})
export class Results {
  protected readonly room = inject(Room);

  constructor() {
    // No results (a refresh, or typing the URL): back to the lobby.
    const router = inject(Router);
    effect(() => {
      if (!this.room.results() && !this.room.rejoining()) router.navigate(['/lobby']);
    });
  }
}
