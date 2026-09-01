import { openDB } from "./db.js";

export async function createUser(username, password) {
  const db = await openDB();
  await db.run("INSERT INTO users (username, password) VALUES (?, ?)", [username, password]);
}

export async function getUser(username, password) {
  const db = await openDB();
  return db.get("SELECT * FROM users WHERE username = ? AND password = ?", [username, password]);
}
