import * as taskModel from "../models/taskModel.js";

export async function getTasks(userId) {
  return await taskModel.getTasks(userId);
}

export async function addTask(userId, title) {
  return await taskModel.addTask(userId, title);
}

export async function toggleTask(taskId) {
  return await taskModel.toggleTask(taskId);
}

export async function updateTaskTitle(taskId, newTitle) {
  return await taskModel.updateTaskTitle(taskId, newTitle);
}

export async function deleteTask(taskId) {
  return await taskModel.deleteTask(taskId);
}