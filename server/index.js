const express = require("express");
const cors = require("cors");
const http = require("http");
const { Server } = require("socket.io");

require("./db");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads"));

 app.use("/auth", require("./auth"));
app.use("/rooms", require("./rooms"));
app.use("/upload", require("./upload"));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
require("./sockets")(io);

server.listen(5000,  "0.0.0.0",() => {
  console.log("server running")
});