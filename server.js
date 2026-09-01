import express from "express";
import { authRouter } from "./controllers/authController.js";
import { taskRouter } from "./controllers/taskController.js";
import { initDB } from "./models/db.js";

const app = express();

// Inicializar la base de datos
await initDB();

// Archivos estáticos
app.use("/public", express.static("public"));

// Rutas MVC
app.use("/", authRouter);
app.use("/", taskRouter);

// Ruta raíz -> redirigir al login
app.get("/", (req, res) => {
  res.redirect("/login");
});

// Puerto dinámico para la nube o 8080 en local
const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`✅ Servidor en http://localhost:${PORT}`));