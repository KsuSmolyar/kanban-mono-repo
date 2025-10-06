const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const { createServer } = require("http");
const { WebSocketServer } = require("ws");
const authRoutes = require('./routes/auth');

const app = express();
app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use('/api/auth', authRoutes);

app.get("/api/hello", (req: import("express").Request, res: import("express").Response) => {
  res.json({ message: "Hello from backend!" });
});

// Раздача фронтенда
const clientPath = path.join(__dirname, "..", "frontend", "dist");
app.use(express.static(clientPath));

app.use((req:import("express").Request, res: import("express").Response, next: import("express").NextFunction) => {
  if (req.path.startsWith("/api") || req.path.startsWith("/ws")) {
    return next(); // пропускаем дальше к API/WebSocket
  }
  res.sendFile(path.join(clientPath, "index.html"));
});

// WebSocket
const server = createServer(app);
const wss = new WebSocketServer({ server, path: "/ws" });
wss.on("connection", (socket: import("ws").WebSocket) => {
  socket.send("Welcome to WebSocket!");
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
