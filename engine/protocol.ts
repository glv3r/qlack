import type { PlayerColor } from "./engine";
import type { Keystroke } from "./types";
import type { AVATARS } from "./words";


export type ClientMessage = 
    | { type: "create_room", name: string }
    | { type: "join_room", code: string, token?: string, name: string }
    | { type: "start", mode: RaceMode }
    | { type: "pong", id: string, clientTime: number }
    | { type: "keys", keys: { key: string, t: number }[] }
    | { type: "rematch" }
    | { type: "pick_avatar", avatar: AvatarKey }
    | { type: "ready", ready: boolean } 


export type ServerMessage = 
    | { type: "joined", code: string, token: string, you: string, hostId: string, players: PlayerInfo[], phase:  "lobby" | "countdown" | "racing" | "results"}
    | { type: "countdown", seed: number, mode: RaceMode, startAt: number }
    | { type: "resume", keys: Keystroke[] }
    | { type: "lobby_update", hostId: string, players: PlayerInfo[] }
    | { type: "error", message: string }
    | { type: "room_closed" }
    | { type: "ping", id: string }
    | { type: "carets", carets: { id: string, wordIndex: number, charIndex: number }[] }
    | { type: "standings", wpms: number[], you?: number }
    | { type: "results", results: { id: string, name: string, wpm: number, accuracy: number, dnf: boolean, rank: number, color: PlayerColor, avatar?: AvatarKey }[] }
    | { type: "player_status", id: string, name: string, status: "disconnected" | "back" | "dnf" }
    

export type KeyVerdict =
    | { ok: true,  time: number, clamped: boolean }
    | { ok: false, reason: string }

export type RaceMode =
  | { kind: "timer",   duration: 15 | 30 | 60 }
  | { kind: "passage", words: 25 | 50 | 100 }

export type AvatarKey = (typeof AVATARS)[number];

export type PlayerInfo = {
    id: string,
    name: string,
    avatar?: AvatarKey,
    ready: boolean,
    color: PlayerColor
}