import { createServer } from "http";
import next from "next";
import { Server } from "socket.io";

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

interface OnlinePlayer {
  id: string;
  name: string;
  region: string;
  zoneId?: string;
  x: number;
  y: number;
  outfit: string;
  hat: string;
}

const players = new Map<string, OnlinePlayer>();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    handle(req, res);
  });

  const io = new Server(httpServer, {
    cors: { origin: "*" },
  });

  io.on("connection", (socket) => {
    socket.on("player:join", (data: Omit<OnlinePlayer, "id">) => {
      const player: OnlinePlayer = { id: socket.id, ...data };
      players.set(socket.id, player);
      io.emit("players:sync", Array.from(players.values()));
    });

    socket.on("player:move", (pos: { x: number; y: number; region: string; zoneId?: string }) => {
      const p = players.get(socket.id);
      if (p) {
        p.x = pos.x;
        p.y = pos.y;
        p.region = pos.region;
        if (pos.zoneId) p.zoneId = pos.zoneId;
        socket.broadcast.emit("player:moved", p);
      }
    });

    socket.on("pvp:challenge", (targetId: string) => {
      const challenger = players.get(socket.id);
      if (challenger) {
        io.to(targetId).emit("pvp:incoming", { fromId: socket.id, fromName: challenger.name });
      }
    });

    socket.on("pvp:accept", (fromId: string) => {
      io.to(fromId).emit("pvp:started", { opponentId: socket.id });
      socket.emit("pvp:started", { opponentId: fromId });
    });

    socket.on("pvp:move", (payload: { opponentId: string; moveName: string; damage: number }) => {
      io.to(payload.opponentId).emit("pvp:opponentMove", payload);
    });

    socket.on("trade:offer", (payload: { targetId: string; pokemonName: string; dexId: number }) => {
      io.to(payload.targetId).emit("trade:received", {
        fromId: socket.id,
        pokemonName: payload.pokemonName,
        dexId: payload.dexId,
      });
    });

    socket.on("chat:send", (msg: { name: string; text: string }) => {
      io.emit("chat:message", { id: Date.now(), ...msg });
    });

    socket.on("disconnect", () => {
      players.delete(socket.id);
      io.emit("players:sync", Array.from(players.values()));
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Pokémon World HD-2D ready on http://${hostname}:${port}`);
  });
});
