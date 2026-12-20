import { Component, signal, viewChild } from '@angular/core';
import type { RaceTheme, Word } from '@qlack/engine';
import { Avatar } from '../ui/avatar/avatar';
import { AvatarTile } from '../ui/avatar-tile/avatar-tile';
import { Button } from '../ui/button/button';
import { Card } from '../ui/card/card';
import { Input } from '../ui/input/input';
import { ModeCard } from '../ui/mode-card/mode-card';
import { Confetti } from '../ui/confetti/confetti';
import { Passage } from '../ui/passage/passage';
import { Pill } from '../ui/pill/pill';
import { RacerRow } from '../ui/racer-row/racer-row';
import { ResultRow } from '../ui/result-row/result-row';
import { RoomCode } from '../ui/room-code/room-code';
import { Standings } from '../ui/standings/standings';
import { Sticker } from '../ui/sticker/sticker';
import { Tag } from '../ui/tag/tag';
import { TieCard, TiedRacer } from '../ui/tie-card/tie-card';
import { WinnerCard } from '../ui/winner-card/winner-card';
import { WordCounter } from '../ui/word-counter/word-counter';
import { PlayerColor } from '../ui/player-color';

// Every primitive, rendered once per register.
@Component({
  selector: 'app-sheet',
  imports: [Avatar, AvatarTile, Button, Card, Confetti, Input, ModeCard, Passage, Pill, RacerRow, ResultRow, RoomCode, Standings, Sticker, Tag, TieCard, WinnerCard, WordCounter],
  templateUrl: './sheet.html',
})
export class Sheet {
  protected readonly tied: TiedRacer[] = [
    { id: '1', name: 'nadia', avatar: 'enter', color: 'lime', you: false },
    { id: '2', name: 'priya', avatar: 'caps', color: 'pink', you: true },
    { id: '3', name: 'jules', avatar: 'tab', color: 'sky', you: false },
    { id: '4', name: 'maximilian', avatar: 'bksp', color: 'lilac', you: false },
    { id: '5', name: 'otto', avatar: 'esc', color: 'orange', you: false },
  ];
  protected readonly registers = ['loud', 'quiet'];
  protected readonly themes: RaceTheme[] = ['night', 'slate', 'pine', 'plum'];
  // A race in progress, for the themes: typed words, one mistake, then untyped.
  protected readonly raceWords: Word[] = [
    ...['group', 'order'].map((w) => ({ target: w, typed: w })),
    { target: 'plan', typed: 'plam' },
    { target: 'other', typed: 'oth' },
    ...['real', 'while', 'system', 'these', 'early', 'course', 'change', 'help'].map((w) => ({ target: w, typed: '' })),
  ];
  private readonly confetti = viewChild.required(Confetti);

  protected burst(e: MouseEvent) {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.confetti().fire(r.left + r.width / 2, r.top + r.height / 2, 'priya');
  }
  // Which ModeCard is selected on the sheet, so clicking one can be tried.
  protected readonly sheetMode = signal<'passage' | 'timer'>('passage');
  protected readonly players: { name: string; key: string; color: PlayerColor }[] = [
    { name: 'sam', key: 'enter', color: 'lime' },
    { name: 'priya', key: 'bksp', color: 'pink' },
    { name: 'nadia', key: 'tab', color: 'sky' },
    { name: 'theo', key: 'shift', color: 'lilac' },
    { name: 'jo', key: 'caps', color: 'orange' },
    { name: 'kofi', key: 'space', color: 'mint' },
    { name: 'mei', key: 'ctrl', color: 'sun' },
    { name: 'rae', key: 'alt', color: 'magenta' },
  ];
}
