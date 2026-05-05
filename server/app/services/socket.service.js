const { Server } = require("socket.io");
let io;

function socketSetup(ioInstance) {
  io = ioInstance;
  io.on("connection", (socket) => {
    console.log("Socket connected:", socket.id);

    socket.on("register", (userId) => {
      console.log("User registered for socket:", userId);
      socket.join(userId.toString());
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", socket.id);
    });
  });
}

function emitToUser(userId, eventName, payload) {
  io.to(userId.toString()).emit(eventName, payload);
}

function getIO() {
  return io;
}

module.exports = {
  socketSetup,
  getIO,
  emitToUser,
};
