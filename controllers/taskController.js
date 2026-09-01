import express from "express";
import path from "path";
import { fileURLToPath } from "url";
// Se importa desde la capa de servicios (Lógica de Negocio) en vez de models
import { getTasks, addTask, toggleTask, updateTaskTitle, deleteTask } from "../services/taskService.js";

export const taskRouter = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const viewsDir = path.join(__dirname, "../views");

// Vista principal
taskRouter.get("/tasks", (req, res) => {
  res.sendFile(path.join(viewsDir, "tasks.html"));
});

// Obtener tareas (GET)
taskRouter.get("/api/tasks/:userId", async (req, res) => {
  try {
    const tasks = await getTasks(req.params.userId);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Crear tarea (POST)
taskRouter.post("/api/tasks", express.urlencoded({ extended: true }), async (req, res) => {
  try {
    const { userId, title } = req.body;
    await addTask(userId, title);
    res.redirect(`/tasks?user=${userId}`);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Cambiar estado (toggle)
taskRouter.get("/api/toggle/:id", async (req, res) => {
  try {
    await toggleTask(req.params.id);
    res.redirect("back");
  } catch (error) {
    console.error("Error al cambiar estado:", error.message);
    res.status(404).send("Tarea no encontrada");
  }
});

// Actualizar título (PUT)
taskRouter.put("/api/tasks/:id", express.json(), async (req, res) => {
  try {
    await updateTaskTitle(req.params.id, req.body.title);
    res.json({ success: true });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

// Eliminar tarea (DELETE)
taskRouter.delete("/api/tasks/:id", async (req, res) => {
  try {
    await deleteTask(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});