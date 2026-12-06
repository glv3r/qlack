import { Routes } from '@angular/router';
import { Countdown } from './countdown/countdown';
import { Landing } from './landing/landing';
import { Lobby } from './lobby/lobby';
import { Pick } from './pick/pick';
import { Setup } from './setup/setup';
import { Sheet } from './sheet/sheet';

export const routes: Routes = [
  { path: '', component: Landing },
  { path: 'pick', component: Pick },
  { path: 'setup', component: Setup },
  { path: 'lobby', component: Lobby },
  { path: 'countdown', component: Countdown },
  { path: 'sheet', component: Sheet },
];
