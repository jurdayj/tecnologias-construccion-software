import * as taskModel from "../models/taskModel.js";

/**Función Stateless 1:
 * Valida y limpia el texto de una tarea.
 * No accede a la base de datos ni altera variables externas.
 */
export function validateTaskTitle(title) {
  if (!title || typeof title !== "string") {
    throw new Error("El título de la tarea es obligatorio.");
  }
  const cleanTitle = title.trim();
  if (cleanTitle.length < 3) {
    throw new Error("El título debe tener al menos 3 caracteres.");
  }
  if (cleanTitle.length > 100) {
    throw new Error("El título no puede exceder los 100 caracteres.");
  }
  return cleanTitle;
}

/**Función Stateless 2:
 * Calcula estadísticas a partir de un arreglo recibido por parámetro.
 * Es determinista y no realiza consultas de almacenamiento.
 */
export function calculateTaskStats(tasks = []) {
  const total = tasks.length;
  const completed = tasks.filter(task => Boolean(task.completed)).length;
  const pending = total - completed;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, completed, pending, percentage };
}



export async function getTasks(userId) {
  return await taskModel.getTasks(userId);
}

/**Función Stateful 1:
 * Modifica el estado global agregando un nuevo registro persistente.
 * Usa la función stateless previa para validar la entrada.
 */
export async function addTask(userId, title) {
  const cleanTitle = validateTaskTitle(title);
  return await taskModel.addTask(userId, cleanTitle);
}

/**Función Stateful 2:
 * Altera el estado booleano de un registro existente en la base de datos.
 */
export async function toggleTask(taskId) {
  return await taskModel.toggleTask(taskId);
}

export async function updateTaskTitle(taskId, newTitle) {
  const cleanTitle = validateTaskTitle(newTitle);
  return await taskModel.updateTaskTitle(taskId, cleanTitle);
}

export async function deleteTask(taskId) {
  return await taskModel.deleteTask(taskId);
}