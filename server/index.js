const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");
require("dotenv").config();

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const trackRoutes = require("./routes/tracks");
const roomRoutes = require("./routes/rooms");

const app = express();
const server = http.createServer(app);

// =========================
// MIDDLEWARE
// =========================
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 🔥 ВАЖНО: отдача файлов из uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// =========================
// ROUTES
// =========================
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/tracks", trackRoutes);
app.use("/api/rooms", roomRoutes);

app.get("/", (req, res) => {
  res.json({ message: "Leemee API is running" });
});

// =========================
// DATABASE
// =========================
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.log("MongoDB error:", err.message));

// =========================
// SOCKET.IO
// =========================
const io = new Server(server, {
  cors: {
    origin: true,
    methods: ["GET", "POST"],
  },
});

const liveRooms = {};

const ensureRoom = (roomId) => {
  if (!liveRooms[roomId]) {
    liveRooms[roomId] = {
      users: [],
      messages: [],
      player: {
        track: null,
        isPlaying: false,
        currentTime: 0,
        updatedAt: Date.now(),
      },
    };
  }
  return liveRooms[roomId];
};

const emitPlayer = (roomId) => {
  const room = ensureRoom(roomId);
  io.to(roomId).emit("player_update", room.player);
};

io.on("connection", (socket) => {
  console.log("Socket connected:", socket.id);

  socket.on("join_room", ({ roomId, username }) => {
    if (!roomId || !username) return;

    const room = ensureRoom(roomId);

    socket.join(roomId);
    socket.data.roomId = roomId;
    socket.data.username = username;

    const alreadyExists = room.users.find((u) => u.socketId === socket.id);
    if (!alreadyExists) {
      room.users.push({
        socketId: socket.id,
        username,
      });
    }

    io.to(roomId).emit("room_state", room);
    io.to(roomId).emit("users_update", room.users);
    emitPlayer(roomId);
  });

  socket.on("send_message", ({ roomId, username, text }) => {
    if (!roomId || !text?.trim()) return;

    const room = ensureRoom(roomId);

    const message = {
      id: Date.now(),
      username,
      text,
      createdAt: new Date().toISOString(),
    };

    room.messages.push(message);
    io.to(roomId).emit("messages_update", room.messages);
  });

  socket.on("player_play", ({ roomId, currentTime }) => {
    if (!roomId) return;

    const room = ensureRoom(roomId);

    room.player.isPlaying = true;
    room.player.currentTime = Number(currentTime || 0);
    room.player.updatedAt = Date.now();

    emitPlayer(roomId);
  });

  socket.on("player_pause", ({ roomId, currentTime }) => {
    if (!roomId) return;

    const room = ensureRoom(roomId);

    room.player.isPlaying = false;
    room.player.currentTime = Number(currentTime || 0);
    room.player.updatedAt = Date.now();

    emitPlayer(roomId);
  });

  socket.on("player_seek", ({ roomId, currentTime }) => {
    if (!roomId) return;

    const room = ensureRoom(roomId);

    room.player.currentTime = Number(currentTime || 0);
    room.player.updatedAt = Date.now();

    emitPlayer(roomId);
  });

  socket.on("change_track", ({ roomId, track }) => {
    if (!roomId || !track) return;

    const room = ensureRoom(roomId);

    room.player.track = track;
    room.player.currentTime = 0;
    room.player.isPlaying = true;
    room.player.updatedAt = Date.now();

    emitPlayer(roomId);
  });

  socket.on("disconnect", () => {
    const roomId = socket.data.roomId;

    if (roomId && liveRooms[roomId]) {
      liveRooms[roomId].users = liveRooms[roomId].users.filter(
        (u) => u.socketId !== socket.id
      );

      io.to(roomId).emit("users_update", liveRooms[roomId].users);
      io.to(roomId).emit("room_state", liveRooms[roomId]);
      emitPlayer(roomId);
    }

    console.log("Socket disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on ${PORT}`);
});