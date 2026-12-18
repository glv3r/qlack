import { Component, signal } from '@angular/core';
import { Avatar } from '../ui/avatar/avatar';
import { AvatarTile } from '../ui/avatar-tile/avatar-tile';
import { Button } from '../ui/button/button';
import { Card } from '../ui/card/card';
import { Input } from '../ui/input/input';
import { ModeCard } from '../ui/mode-card/mode-card';
import { Pill } from '../ui/pill/pill';
import { RacerRow } from '../ui/racer-row/racer-row';
import { ResultRow } from '../ui/result-row/result-row';
import { RoomCode } from '../ui/room-code/room-code';
import { Sticker } from '../ui/sticker/sticker';
import { Tag } from '../ui/tag/tag';
import { WinnerCard } from '../ui/winner-card/winner-card';
import { PlayerColor } from '../ui/player-color';

// Every primitive, rendered once per register.
@Component({
  selector: 'app-sheet',
  imports: [Avatar, AvatarTile, Button, Card, Input, ModeCard, Pill, RacerRow, ResultRow, RoomCode, Sticker, Tag, WinnerCard],
  templateUrl: './sheet.html',
})
export class Sheet {
  protected readonly registers = ['loud', 'quiet'];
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
