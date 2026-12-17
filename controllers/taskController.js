import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { getTasks, addTask, toggleTask, updateTaskTitle, deleteTask } from "../services/taskService.js";
import { verifyToken } from "../middlewares/authMiddleware.js";

export const taskRouter = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const viewsDir = path.join(__dirname, "../views");

taskRouter.get("/tasks", (req, res) => {
  res.sendFile(path.join(viewsDir, "tasks.html"));
});

taskRouter.get("/api/tasks/:userId", verifyToken, async (req, res) => {
  try {
    const tasks = await getTasks(req.params.userId);
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

taskRouter.post("/api/tasks", verifyToken, express.json(), express.urlencoded({ extended: true }), async (req, res) => {
  try {
    const { userId, title } = req.body;

    if (!title || title.trim().length < 3) {
      return res.status(400).json({ error: "El título es obligatorio y debe tener al menos 3 caracteres." });
    }

    await addTask(userId, title.trim());
    res.status(201).json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

taskRouter.get("/api/toggle/:id", verifyToken, async (req, res) => {
  try {
    await toggleTask(req.params.id);
    res.json({ success: true });
  } catch (error) {
    console.error("Error al cambiar estado:", error.message);
    res.status(404).json({ error: "Tarea no encontrada" });
  }
});

taskRouter.put("/api/tasks/:id", verifyToken, express.json(), async (req, res) => {
  try {
    const { title } = req.body;

    if (!title || title.trim().length < 3) {
      return res.status(400).json({ error: "El nuevo título debe tener al menos 3 caracteres." });
    }

    await updateTaskTitle(req.params.id, title.trim());
    res.json({ success: true });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

taskRouter.delete("/api/tasks/:id", verifyToken, async (req, res) => {
  try {
    await deleteTask(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});