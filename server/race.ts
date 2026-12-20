import { broadcast, send } from "./messages";
import { type Room, type SocketData, rooms } from "./lobby/rooms";
import type { ServerWebSocket } from "bun";
import { checkKey } from "./lobby/timing";
import { applyKey, generateWords, initialState, passageRuleset, replay, stats, timerRuleset, type AvatarKey, type ClientMessage, type Keystroke, type RaceMode } from "@qlack/engine";
import { playerMapping, removePlayer, roomTopic } from ".";
import { startSync } from "./lobby/sync";
import type { PlayerColor } from "@qlack/engine"


export function handleStartRace(ws: ServerWebSocket<SocketData>, msg: Extract<ClientMessage, { type: "start" }>){
    const code = ws.data.roomCode
    if (!code) { 
        send(ws, { type: "error", message: "You're not in a room" });
        return;
    }

    const room = rooms.get(code)
    if (!room) {
        send(ws, { type: "error", message: "Not in a room" });
        return
    };

    if (ws.data.playerId !== room.hostId) {
        send(ws, { type: "error", message: "Only hosts are allowed to start the game." });
        return;
    }

    if (room.phase !== "lobby"){
        send(ws, { type: "error", message: "Race already started!" });
        return;
    }

    if (!Array.from(room.players.values()).every(p => p.sync)) {
        send(ws, { type: "error", message: "Waiting for everyone to sync before game starts" })
        return;
    }

    // No solo races
    if (room.players.size < 2){
        send(ws, { type: "error", message: "Need one more racer to begin"})
        return;
    }

    // Everyone must have the ready flag for us to begin
    if(!Array.from(room.players.values()).every(p => p.ready)){
        send(ws, { type: "error", message: "Everyone has to be ready for the game to begin"})
        return;
    }



    const mode = room.mode
    const seed = Math.floor(Math.random() * Math.pow(2, 32))
    const startAt = performance.now() + 3000
    const phase = "countdown"

    room.seed = seed; room.startAt = startAt; room.phase = phase;
    const count = mode.kind === "passage" ? mode.words : 200
    room.words = generateWords(seed, count) 

    room.players.forEach(p => {
        send(p.ws, { 
            type: "countdown", 
            seed: seed, 
            mode: mode, 
            // The gate above that checks if every player is synced
            // guarantees that we'll definitely have a value here
            startAt: startAt + p.sync!.offset}) 
        p.keystrokes = []
        p.lastTime = startAt
        p.finishedAt = undefined
        p.dnf = undefined
        // words is definitely generated so we can have the null bypass here
        p.state = initialState(room.words!) 
    });

    console.log("Words: ", room.words.join(" "))



    setTimeout(() => {
        if (rooms.get(code) !== room || room.phase !== "countdown") return;
        console.log("Counting down...")
        room.phase = "racing"

        if (mode.kind === "timer"){
            room.endTimer = setTimeout(() => endRace(room, code), mode.duration * 1000 + 500)
        }

        let ticks = 0

        room.tick = setInterval(() => {
            const cts: { id: string, wordIndex: number, charIndex: number }[] = []
            room.players.forEach(p => {
                if (!p.state) return;
                cts.push({ id: p.id, wordIndex: p.state.wordIndex, charIndex: p.state.words[p.state.wordIndex]?.typed.length ?? 0})
            })

            broadcast(roomTopic(code), { type: "carets", carets: cts })
            ticks++;
            if (ticks % 10 !== 0) return;

            const elapsed = performance.now() - startAt
            const ranked = []

            for (const p of room.players.values()){
                if (!p.state) continue;
                ranked.push({ id: p.id, wpm: stats(p.state, elapsed).netWPM })
            }

            ranked.sort((a, b) => b.wpm - a.wpm)
            const wpms = ranked.map((p) => p.wpm )

            for (const p of room.players.values()){
                const you = room.players.size >= 3 ? ranked.findIndex(r => r.id === p.id) : undefined;
                you === -1 ? undefined : you
                send(p.ws, { type: "standings", wpms, you })
            }
        }, 100)
    }, 3000)
}

export function handleKeys(ws: ServerWebSocket<SocketData>, msg: Extract<ClientMessage, { type: "keys" }>){
    const code = (ws.data.roomCode)
    if (!code) { 
        send(ws, { type: "error", message: "You're not in a room" });
        return;
    }

    const room = rooms.get(code)
    if (!room) {
        send(ws, { type: "error", message: "Room doesn't exist" });
        return
    };

    const player = room.players.get(ws.data.playerId)

    if (player?.finishedAt !== undefined) return;

    if (player?.dnf) return;

    if (room.phase !== "racing") return;

    if (!player?.sync) return;

    if (!player.state) return;

    if (!Array.isArray(msg.keys) || msg.keys.length > 50) return;

    const arrivedAt = performance.now()

    const startAt = room.startAt
    if (startAt === undefined) return;

    for (const raw of msg.keys){
        if (typeof raw.key !== "string" || typeof raw.t !== "number") continue;
        const stroke = toKeystroke(raw.key)

        if (stroke === null) continue;

        const verdict = checkKey(raw.t, arrivedAt, player.sync, player.lastTime)

        if (verdict.ok) {
            const key = { ...stroke, t: verdict.time - startAt }
            player.keystrokes.push(key)
            player.lastTime = verdict.time
            player.state = applyKey(player.state, key)

            if (room.mode.kind === "passage" && passageRuleset.shouldStop(player.state, key.t)){
                player.finishedAt = key.t

                if (!room.endTimer) room.endTimer = setTimeout(() => endRace(room, code), 30000)

                // Checking if every player has finishedAt (it's not undefined)
                if([...room.players.values()].every((p) => p.finishedAt !== undefined || p.dnf)){
                    endRace(room, code)
                }

                return;
            }

            console.log(player.state.wordIndex, player.state.words[player.state.wordIndex]?.typed)
            
            console.log("ok", stroke.kind, Math.round(verdict.time - startAt), verdict.clamped ? "clamped" : "");
        } else {
            console.log(verdict.reason) // Deliberately left blank for now
        }
    }

}

export function isValidMode(m: unknown): m is RaceMode {
  if (typeof m !== "object" || m === null) return false;

  const mode = m as { kind?: unknown; duration?: unknown; words?: unknown };

  return (
    (mode.kind === "timer" && [15, 30, 60].includes(mode.duration as number)) ||
    (mode.kind === "passage" && [25, 50, 100].includes(mode.words as number))
  );
}

function roundTo(value: number, decimals: number = 2): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function toKeystroke(key: string): { kind: "char", char: string} | { kind: "space" } | { kind: "backspace" } | null {
    if (key === " "){
        return { kind: "space" }
    } else if (key === "backspace"){
        return { kind: "backspace" }
    } else if (key.length === 1){
        return { kind: "char", char: key }
    } else {
        return null;
    }
}

export function endRace(room: Room, code: string){
    if (room.phase !== "racing") return;

    room.phase = "results"
    clearInterval(room.tick)
    clearTimeout(room.endTimer) 

    room.endTimer = undefined
    room.tick = undefined

    console.log("Race ended", code)

    const ruleset = room.mode.kind === "timer" ? timerRuleset(room.mode.duration * 1000) : passageRuleset
    const now = performance.now()

    const rows: { id: string, name: string, wpm: number, accuracy: number, dnf: boolean, color: PlayerColor, avatar?: AvatarKey }[]  = []
    
    const words = room.words
    const startAt = room.startAt
    const mode = room.mode


    if (!words || startAt === undefined) return

    Array.from(room.players.values()).forEach(p => {
        const final = replay(words, p.keystrokes, ruleset)
        const elapsed = mode.kind === "timer" ? 
            mode.duration * 1000 : 
            (p.finishedAt ?? now - startAt) 

        const s = stats(final, elapsed)
        const row = { id: p.id, name: p.name, wpm: roundTo(s.netWPM, 2), accuracy: s.accuracy, dnf: p.dnf ?? false, color: p.color, avatar: p.avatar }
        rows.push(row)
        p.id === room.hostId ? p.ready = true : p.ready = false // Player goes back to not being ready after a race has ended (except the host)
    })

    // separate into non-dnf and dnf rows
    const dnfRows = rows.filter(r => r.dnf)
    const nonDNFRows = rows.filter(r => !r.dnf)

    // Sort rows by wpm in desc. order
    dnfRows.sort((a, b) => {
        const byWpm = b.wpm - a.wpm
        a.name.localeCompare(b.name)
        if (byWpm !== 0) return byWpm
        return b.accuracy - a.accuracy
    })
    nonDNFRows.sort((a, b) => {
        const byWpm = b.wpm - a.wpm
        a.name.localeCompare(b.name)
        if (byWpm !== 0) return byWpm
        return b.accuracy - a.accuracy
    })

    const ordered = [...nonDNFRows, ...dnfRows]

    const updatedRows = ordered.map((r) => {
        // Index of the first row in ordered that has the same wpm, accuracy and 
        // dnf as r
        const first = ordered.findIndex((o) => 
            o.wpm === r.wpm && o.accuracy === r.accuracy && o.dnf === r.dnf
        )
        return {...r, rank: first + 1}
    })

    room.results = updatedRows;
    broadcast(roomTopic(code), { type: "results", results: updatedRows, mode: mode })
}

export function handleRematch(ws: ServerWebSocket<SocketData>, msg: Extract<ClientMessage, { type: "rematch" }>){
    const code = ws.data.roomCode

    if (!code) { 
        send(ws, { type: "error", message: "You're not in a room" });
        return;
    }

    const room = rooms.get(code)
    if (!room) {
        send(ws, { type: "error", message: "Room doesn't exist" });
        return
    };

    if (ws.data.playerId !== room.hostId) {
        send(ws, { type: "error", message: "Only hosts are allowed to rematch." });
        return;
    }

    if (room.phase !== "results"){
        send(ws, { type: "error", message: "Game should finish before restart can happen" });
        return;
    }

    // For each player disconnected, they dropped and didn't 
    // come back so we remove them from the player list
    room.players.forEach(p => {
        if (p.disconnected) {
            clearTimeout(p.graceTimer)
            removePlayer(room, p)
        }
    })

    room.phase = "lobby"
    room.results = []
    room.seed = undefined
    room.startAt = undefined
    room.words = undefined

    const players = playerMapping(room)

    broadcast(roomTopic(code), { type: "rematch" })
    broadcast(roomTopic(code), { type: "lobby_update", hostId: room.hostId, players: players, mode: room.mode, theme: room.theme })

    // Fresh offsets each round
    room.players.forEach(p => {
        startSync(p)
    })

}
