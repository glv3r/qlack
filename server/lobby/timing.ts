import type { KeyVerdict } from "@qlack/engine";
import type { ClockSync, Player, SocketData } from "./rooms";
import type { ServerWebSocket } from "bun";

export const LAG_ON = process.env.QLACK_LAG === "1"
export const DROP_ON = process.env.QLACK_DROP === "1"


export function checkKey(stamp: number, arrivedAt: number, sync: ClockSync, lastTime: number): KeyVerdict {
    const pressed = stamp - sync.offset
    const transit = arrivedAt - pressed

    // This check tells us that it claims to have been 
    // pressed after it arrived, by more than the sync error allows

    if (transit < -sync.errorBound!) return { ok: false, reason: "from the future" }

    let time = pressed
    let clamped = false

    if (transit < 0) { time = arrivedAt; clamped = true }
    else if (transit > sync.window) { time = arrivedAt - sync.window; clamped = true }

    if (time < lastTime) { time = lastTime; clamped = true }

    return { ok: true, time, clamped }
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function lag(ws: ServerWebSocket<SocketData>, direction: "in" | "out", fn: () => void, droppable: boolean){
    const now = performance.now()
    const release = Math.max(now + getRandomInt(20, 200), ws.data.lastRelease[direction] + 1)
    ws.data.lastRelease[direction] = release

    if (!LAG_ON) {
        fn();
        return;
    }

    if (DROP_ON && droppable && Math.random() < 0.1) return;

    setTimeout(fn, release - now)
}