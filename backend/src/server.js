require("dotenv").config();

const http = require("http");
const app = require("./app");
const { connectDB } = require("./config/db");
const { initSocket } = require("./sockets");

const PORT = process.env.PORT || 5000;

const httpServer = http.createServer(app);
initSocket(httpServer);

connectDB().then(() => {
  httpServer.listen(PORT, () => {
    console.log(`NeoTube API + Socket.IO listening on port ${PORT}`);
  });
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});
