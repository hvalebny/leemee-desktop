let rooms = {};

module.exports = (io) => {
  io.on("connection", (socket) => {

    socket.on("join", ({ room, username, avatar }) => {
      socket.join(room);

      if (!rooms[room]) rooms[room] = [];
      rooms[room].push({ username, avatar });

      io.to(room).emit("users", rooms[room]);
    });

    socket.on("chat", (data) => {
      io.to(data.room).emit("chat", {
        username: data.username,
        avatar: data.avatar,
        msg: data.msg
      });
    });

    socket.on("play", (d) => {
      socket.to(d.room).emit("play", d.time);
    });

  });
};


