import { broadcast, publish, send } from "./messages";
import type { ServerWebSocket } from "bun";
import { handlePong, startSync } from "./lobby/sync";
import { DROP_ON, lag } from "./lobby/timing";
import { endRace, handleKeys, handleRematch, handleStartRace, isValidMode } from "./race";
import { AVATARS, PALETTE, THEMES, type ClientMessage, type PlayerInfo } from "@qlack/engine";
import { rooms, type Player, type Room, type SocketData } from "./lobby/rooms";


const IDLE_MS  = 10 * 60 * 1000 
const SWEEP_MS = 60 * 1000

setInterval(() => {
    rooms.forEach((room, code) => {
        if ((Date.now() - room.lastActivity) > IDLE_MS){
            closeRoom(code, room)   
        }
    })
}, SWEEP_MS)

export const server = Bun.serve<SocketData>({
  port: 3000,
  // Makes it reacheable from other machines on the
  // same network
  hostname: "0.0.0.0",

  // Evey connection starting out as a normal HTTP request
  fetch(req, server) {
    // switch it to a websocket
    if (server.upgrade(req, { data: { playerId: crypto.randomUUID(), lastRelease: { in: 0, out: 0 } } })) {
      return;
    } else {
      return new Response("Not a websocket!");
    }
  },
  websocket: {
    open(ws) {
      console.log("Connected!: ", ws.data.playerId);
    },
    message(ws, raw) {
      lag(ws, "in", () => handleMessage(ws, raw), false)
    },
    close(ws) {
      handleDisconnect(ws)
      console.log("Disconnected: ", ws.data.playerId);
    },
  },
});













// Helper functions for server
export function roomTopic(code: string) {
  return "Room: " + code;
}

export function playerMapping(r: Room): PlayerInfo[] {
    return [...r.players.values()].map((p) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        ready: p.ready,
        color: p.color
    }));
}

function generateCode(): string {
  const characters: string = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code: string;

  do {
    code = "";

    // Generating code of length 4
    for (let i = 0; i < 4; i++) {
      const r = Math.floor(Math.random() * characters.length);
      code += characters[r];
    }
  } while (rooms.has(code));

  return code;
}

function handleReadyUp(ws: ServerWebSocket<SocketData>, msg: Extract<ClientMessage, { type: "ready" }>){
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

    if (ws.data.playerId === room.hostId) {
        send(ws, { type: "error", message: "Hosts aren't allowed to send ready-up messages" });
        return;
    }

    if (room.phase !== "lobby"){
        send(ws, { type: "error", message: "Race already started!" });
        return;
    }

    if (typeof msg.ready !== "boolean") {
      send(ws, { type: "error", message: "invalid flag" });
      return;
    }

    const currentPlayer =  room.players.get(ws.data.playerId)

    if (!currentPlayer) return;

    if (currentPlayer.avatar === undefined) {
      send(ws, { type: "error", message: "Avatar not selected yet. Cannot ready up as a result"})
      return;
    }

    // Find the player and set the flag (found already)
    currentPlayer.ready = msg.ready

    const players = playerMapping(room)
    broadcast(roomTopic(code), { type: "lobby_update", hostId: room.hostId, players: players, mode: room.mode, theme: room.theme })

}

function handleSettings(ws: ServerWebSocket<SocketData>, msg: Extract<ClientMessage, { type: "settings" }>){
    const code = ws.data.roomCode
    if (!code) return;

    const room = rooms.get(code)
    if (!room) {
      send(ws, { type: "error", message: "You're not in a room" })
      console.log("You're not in a room")
      return;
    }

    if (room.phase !== "lobby"){
        send(ws, { type: "error", message: "Race already started!" });
        return;
    }

    if (ws.data.playerId !== room.hostId) {
        send(ws, { type: "error", message: "Only hosts are allowed to change the settings" });
        return;
    }

    if(!isValidMode(msg.mode)) {
        send(ws, { type: "error", message: "Invalid race mode received" })
        return;
    }

    if(!THEMES.includes(msg.theme)){
      send(ws, { type: "error", message: "Invalid theme received" })
      return;
    }

    // Now store the mode and the theme, and broadcast a lobby update
    room.mode = msg.mode;
    room.theme = msg.theme;

    const players = playerMapping(room)

    broadcast(roomTopic(code), { type: "lobby_update", hostId: room.hostId, players: players, mode: room.mode, theme: room.theme })
}

function handleCreateRoom(ws: ServerWebSocket<SocketData>, msg: Extract<ClientMessage, { type: "create_room" }>) {
  console.log("Create: ", msg.name);

  if (typeof msg.name !== "string") {
    send(ws, { type: "error", message: "invalid name" });
    return;
  }

  const name = msg.name.trim();

  if (name.length > 16 || name === "") {
    send(ws, { type: "error", message: "invalid name" });
    return;
  }

  if (ws.data.roomCode) {
    send(ws, { type: "error", message: "already in a room" });
    return;
  }

  const code = generateCode();
  const room: Room = {
    code: code,
    phase: "lobby",
    hostId: ws.data.playerId,
    players: new Map<string, Player>(),
    lastActivity: Date.now(),
    results: [],
    theme: "night",
    mode: { kind: "timer", duration: 30 }
  };

  const token = crypto.randomUUID()

  const randomInt: number = Math.floor(Math.random() * PALETTE.length);
  const colorChosen = PALETTE[randomInt]

  const thisPlayer: Player = {
    id: ws.data.playerId,
    name: name,
    ws: ws,
    pending: new Map(),
    samples: [],
    syncAttempts: 0,
    keystrokes: [],
    lastTime: 0,
    token: token,
    ready: true,
    color: colorChosen! // Trust me, it's not undefined
  }

  room.players.set(ws.data.playerId, thisPlayer);

  rooms.set(code, room);

  ws.data.roomCode = code;
  ws.subscribe(roomTopic(code));

  const players = playerMapping(room)
  
  send(ws, { type: "joined", token: token, code: code, you: ws.data.playerId, hostId: ws.data.playerId, players: players, phase: room.phase, mode: room.mode, theme: room.theme });
  startSync(thisPlayer)
}

function handleJoinRoom(ws: ServerWebSocket<SocketData>, msg: Extract<ClientMessage, { type: "join_room" }>){
  if (typeof msg.name !== "string") {
    send(ws, { type: "error", message: "invalid name" });
    return;
  }

  const name = msg.name.trim();


  if (name.length > 16 || name === "") {
    send(ws, { type: "error", message: "invalid name" });
    return;
  }

  if (typeof msg.code !== "string") {
    send(ws, { type: "error", message: "invalid code" });
    return;
  }

  const code = msg.code.trim().toUpperCase()

  if (ws.data.roomCode) { 
    send(ws, { type: "error", message: "already in a room" })
    return; 
  }

  const room = rooms.get(code)

  if (!room){
    send(ws, { type: "error", message: "room not found" })
    return;
  }

  // Reclaim logic
  if (msg.token && typeof msg.token === "string"){
    const seat = Array.from(room.players.values()).find(p => p.token === msg.token)
    if (!seat){
      send(ws, { type: "error", message: "Invalid session" }) 
      return;
    }

    const old = seat.ws
    if (old !== ws){
      old.data.roomCode = undefined
      old.close()
    }

    seat.ws = ws
    seat.sync = undefined
    seat.lastTime = performance.now()
    ws.data.playerId = seat.id          
    ws.data.roomCode = code
    ws.subscribe(roomTopic(code))

    clearTimeout(seat.graceTimer)
    seat.disconnected = false
    broadcast(roomTopic(code), { type: "player_status", id: seat.id, name: seat.name, status: "back" } )


    const players = playerMapping(room)
    send(ws, { type: "joined", code: code, token: seat.token, you: ws.data.playerId, hostId: room.hostId, players: players, phase: room.phase, mode: room.mode, theme: room.theme })
    startSync(seat, () => {

      if (room.phase === "countdown" || room.phase === "racing"){
        seat.dnf = undefined // Indicating they're back in the race
        send(ws, { type: "countdown", seed: room.seed!, mode: room.mode, startAt: room.startAt! + seat.sync!.offset})
        send(ws, { type: "resume", keys: seat.keystrokes })

      } else if (room.phase === "results"){
        // DNF or not, they're in the results so send it to them
        send(ws, { type: "results", results: room.results, mode: room.mode })
      }
    })
    return;

  }

  if (room.phase !== 'lobby') {
    send(ws, { type: "error", message: "race in progress" })
    return;
  }
  
  if (room.players.size >= 8) { 
    send(ws, { type: "error", message: "room full" })
    return;
  }

  const token = crypto.randomUUID()

  // Filter palette to the free colors
  const chosenColors = Array.from(room.players.values()).map(p => p.color)
  const freeColors = PALETTE.filter(c => !chosenColors.includes(c))

  if (freeColors.length == 0) {
    send(ws, { type: "error", message: "room full"})
    return;
  }

  const randomInt: number = Math.floor(Math.random() * freeColors.length);
  const colorChosen = freeColors[randomInt]

  const thisPlayer: Player = {
    id: ws.data.playerId,
    name: name,
    ws: ws,
    pending: new Map(),
    samples: [],
    syncAttempts: 0,
    keystrokes: [],
    lastTime: 0,
    token: token,
    ready: false,
    color: colorChosen!
  }

  room.players.set(ws.data.playerId, thisPlayer)

  ws.data.roomCode = code
  ws.subscribe(roomTopic(code))

  const players = playerMapping(room)

  send(ws, { type: "joined", code: code, token: token, you: ws.data.playerId, hostId: room.hostId, players: players, phase: room.phase, mode: room.mode, theme: room.theme });
  publish(ws, roomTopic(code), { type: "lobby_update", hostId: room.hostId, players: players, mode: room.mode, theme: room.theme })
  startSync(thisPlayer)

}

function handlePickAvatar(ws: ServerWebSocket<SocketData>, msg: Extract<ClientMessage, { type: "pick_avatar" }>){
   const code = ws.data.roomCode
    if (!code) return;

    const room = rooms.get(code)
    if (!room) {
      send(ws, { type: "error", message: "You're not in a room" })
      console.log("You're not in a room")
      return;
    }

    if (room.phase !== "lobby"){
      send(ws, { type: "error", message: "Room not in lobby" })
      console.log("Room not in lobby")
      return;
    }

    // Avatar is in the global array of avatars
    const isMessageInAvatar = AVATARS.includes(msg.avatar)
    if (!isMessageInAvatar){
      send(ws, { type: "error", message: `Unknown avatar` })
      console.log("Error: Unknown avatar.")
      return;
    }

    // Another player in the room has it
    const owner = [...room.players.values()].find(p => p.avatar === msg.avatar);
    if (owner && owner !== room.players.get(ws.data.playerId)){
      send(ws, { type: "error", message: `Avatar taken by: ${owner?.name}` })
      return;
    }
    

    const player = room.players.get(ws.data.playerId)
    if(!player) return;

    
    player.avatar = msg.avatar
    const players = playerMapping(room)
    
    broadcast(roomTopic(code), { type: "lobby_update", hostId: room.hostId, players: players, mode: room.mode, theme: room.theme })
}


function handleLeaveRoom(ws: ServerWebSocket<SocketData>){
    const code = ws.data.roomCode
    if (!code) return;

    const room = rooms.get(code)
    if (!room) return;

    const player = room.players.get(ws.data.playerId)
    if(!player || player.ws !== ws) return;

    // We clear room and unsubscribe so the leaver doesn't get
    // the lobby_update broadcast
    clearTimeout(player.graceTimer)
    ws.unsubscribe(roomTopic(code))

    ws.data.roomCode = undefined
    removePlayer(room, player)

}

function handleDisconnect(ws: ServerWebSocket<SocketData>){
    const code = ws.data.roomCode
    if (!code) return;

    const room = rooms.get(code)
    if (!room) return;

    const player = room.players.get(ws.data.playerId)
    if(!player || player.ws !== ws) return;

    player.disconnected = true
    broadcast(roomTopic(code), { type: "player_status", id: player.id, name: player.name, status: "disconnected" } )

    const grace = room.phase === "countdown" || room.phase === "racing" ? 8000 : 30000

    player.graceTimer = setTimeout(() => graceExpired(room, player), grace)
}

function graceExpired(room: Room, player: Player){
  if (rooms.get(room.code) !== room) return;
  if (!player.disconnected) return;

  if(room.phase === "countdown" || room.phase === "racing"){
    if (player.finishedAt !== undefined) return;

    player.dnf = true
    broadcast(roomTopic(room.code), { type: "player_status", id: player.id, name: player.name, status: "dnf" })

    if(room.mode.kind === "passage" && Array.from(room.players.values()).every(p => p.finishedAt !== undefined || p.dnf)){
      endRace(room, room.code)
    }
  } else {
    removePlayer(room, player)
  }
}

export function removePlayer(room: Room, player: Player){
  room.players.delete(player.id)

    if (room.players.size === 0) {
        closeRoom(room.code, room)
        return;
    }
    
    if (player.id === room.hostId){
        room.hostId = room.players.keys().next().value!
        const newHost = room.players.get(room.hostId)!
        newHost.ready = true;
    }

    const players = playerMapping(room)
    broadcast(roomTopic(room.code), { type: "lobby_update", hostId: room.hostId, players: players, mode: room.mode, theme: room.theme })
}


function handleMessage(ws: ServerWebSocket<SocketData>, raw: string | Buffer<ArrayBuffer>){
    const senderCode = ws.data.roomCode

      const room = senderCode ? rooms.get(senderCode) : undefined

      if (room) room.lastActivity = Date.now()
      
      let data: unknown;

      const rawString =
        typeof raw === "string" ? raw
          : new TextDecoder().decode(raw as Buffer<ArrayBuffer>);

      try {
        data = JSON.parse(rawString);
      } catch (error) {
        send(ws, { type: "error", message: "bad json" });
        return;
      }

      if (data === null || typeof data !== "object" || !("type" in data) || typeof data.type !== "string") {
        send(ws, { type: "error", message: "bad message" });
        return;
      }

      const msg = data as ClientMessage;

      switch (msg.type) {
        case "create_room": 
            handleCreateRoom(ws, msg)
            break;

        case "join_room":
            handleJoinRoom(ws, msg)
            break;

        case "start":
            handleStartRace(ws, msg)
            break;

        case "pong":
            if (DROP_ON && Math.random() < 0.1) return;
            handlePong(ws, msg)
            break;

        case "keys":
            handleKeys(ws, msg);
            break;

        case "rematch":
            handleRematch(ws, msg);
            break;
        case "pick_avatar":
            handlePickAvatar(ws, msg);
            break;
        case "ready":
            handleReadyUp(ws, msg);
            break;
        case "leave_room":
            handleLeaveRoom(ws);
            break;
        case "settings":
            handleSettings(ws, msg);
            break;

        default:
            send(ws, { type: "error", message: "unknown type" });
      }
}



function closeRoom(code: string, room: Room){
  clearInterval(room.tick)

    for (const player of room.players.values()){
        send(player.ws, { type: "room_closed" })
        player.ws.data.roomCode = undefined
        player.ws.unsubscribe(roomTopic(code))
        player.graceTimer = undefined
    }

    rooms.delete(code)
}


