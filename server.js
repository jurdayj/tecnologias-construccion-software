import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { authRouter } from "./controllers/authController.js";
import { taskRouter } from "./controllers/taskController.js";
import { initDB } from "./models/db.js";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

// Inicializar la base de datos
await initDB();

// Archivos estáticos
app.use("/public", express.static("public"));

// === LÓGICA DE WEBSOCKETS (CONEXIONES EN VIVO) ===
let activeUsers = 0;

io.on("connection", (socket) => {
  activeUsers++;
  io.emit("usersCount", activeUsers);
  console.log(`🟢 Usuario conectado al WebSocket. En línea: ${activeUsers}`);

  socket.on("disconnect", () => {
    activeUsers = Math.max(0, activeUsers - 1);
    io.emit("usersCount", activeUsers);
    console.log(`🔴 Usuario desconectado. En línea: ${activeUsers}`);
  });
});

// Rutas MVC
app.use("/", authRouter);
app.use("/", taskRouter);

// Ruta raíz -> redirigir al login
app.get("/", (req, res) => {
  res.redirect("/login");
});

// Puerto dinámico para la nube o 8080 en local
const PORT = process.env.PORT || 8080;
httpServer.listen(PORT, () => console.log(`✅ Servidor en http://localhost:${PORT}`));