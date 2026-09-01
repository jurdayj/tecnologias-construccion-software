import { openDB } from "./db.js";

// Obtener todas las tareas de un usuario
export async function getTasks(userId) {
  const db = await openDB();
  return db.all("SELECT * FROM tasks WHERE user_id = ?", [userId]);
}

// Agregar tarea
export async function addTask(userId, title) {
  const db = await openDB();
  await db.run("INSERT INTO tasks (user_id, title, done) VALUES (?, ?, 0)", [userId, title]);
}

// Cambiar estado (toggle)
export async function toggleTask(taskId) {
  const db = await openDB();

  // Obtener la tarea
  const task = await db.get("SELECT id, done FROM tasks WHERE id = ?", [taskId]);

  // Si no existe, controlamos el error
  if (!task) {
    console.warn(`⚠️ No se encontró ninguna tarea con id=${taskId}`);
    throw new Error("Tarea no encontrada");
  }

  // Si el campo "done" no está definido o es null, lo tratamos como 0
  const currentState = task.done ?? 0;
  const newState = currentState ? 0 : 1;

  // Actualizar la tarea
  await db.run("UPDATE tasks SET done = ? WHERE id = ?", [newState, taskId]);

  return { success: true, done: newState };
}

// Actualizar título
export async function updateTaskTitle(taskId, newTitle) {
  const db = await openDB();
  const result = await db.run("UPDATE tasks SET title = ? WHERE id = ?", [newTitle, taskId]);
  if (result.changes === 0) throw new Error("Tarea no encontrada");
  return { success: true };
}

// Eliminar tarea
export async function deleteTask(taskId) {
  const db = await openDB();
  const result = await db.run("DELETE FROM tasks WHERE id = ?", [taskId]);
  if (result.changes === 0) throw new Error("Tarea no encontrada");
  return { success: true };
}
