const { Server } = require("socket.io");
const { verifyAccessToken } = require("../utils/jwt");

let io;

const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (token) {
        const decoded = verifyAccessToken(token);
        socket.userId = decoded._id;
      }
      next();
    } catch {
      next(); // allow anonymous viewers too (e.g. for live comment broadcast on a video page)
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.userId;
    if (userId) socket.join(`user:${userId}`);

    // Join a video "room" to receive live comments / live viewer count for that video
    socket.on("join-video", (videoId) => {
      socket.join(`video:${videoId}`);
      const room = io.sockets.adapter.rooms.get(`video:${videoId}`);
      io.to(`video:${videoId}`).emit("viewer-count", room?.size || 1);
    });

    socket.on("leave-video", (videoId) => {
      socket.leave(`video:${videoId}`);
      const room = io.sockets.adapter.rooms.get(`video:${videoId}`);
      io.to(`video:${videoId}`).emit("viewer-count", room?.size || 0);
    });

    socket.on("typing", ({ videoId, username }) => {
      socket.to(`video:${videoId}`).emit("user-typing", username);
    });

    socket.on("disconnect", () => {
      // room cleanup handled automatically by socket.io
    });
  });

  return io;
};

const getIO = () => {
  if (!io) throw new Error("Socket.IO not initialized");
  return io;
};

module.exports = { initSocket, getIO };
