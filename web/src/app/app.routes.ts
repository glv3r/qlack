import { Routes } from '@angular/router';
import { Countdown } from './countdown/countdown';
import { Landing } from './landing/landing';
import { Lobby } from './lobby/lobby';
import { Pick } from './pick/pick';
import { Race } from './race/race';
import { Results } from './results/results';
import { Setup } from './setup/setup';
import { Sheet } from './sheet/sheet';

export const routes: Routes = [
  { path: '', component: Landing },
  // A room link: the landing page with the code filled in (room-link.ts).
  { path: 'r/:code', component: Landing },
  { path: 'pick', component: Pick },
  { path: 'setup', component: Setup },
  { path: 'lobby', component: Lobby },
  { path: 'countdown', component: Countdown },
  { path: 'race', component: Race },
  { path: 'results', component: Results },
  { path: 'sheet', component: Sheet },
];
