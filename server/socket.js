
const { Server } = require("socket.io");

function initSocket(server) {
  const io = new Server(server);

  io.on("connection", (socket) => {
    console.log("connected", socket.id);

    socket.on("chat message", (msg) => {
      io.emit("chat message", msg);
    });
  });
}

module.exports = { initSocket };
