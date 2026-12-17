import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { registerUser, loginUser } from "../services/authService.js";

export const authRouter = express.Router();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const viewsDir = path.join(__dirname, "../views");

authRouter.get("/login", (req, res) => {
  res.sendFile(path.join(viewsDir, "login.html"));
});

authRouter.get("/register", (req, res) => {
  res.sendFile(path.join(viewsDir, "register.html"));
});

authRouter.post("/register", express.urlencoded({ extended: true }), async (req, res) => {
  const { username, password } = req.body;
  try {
    await registerUser(username, password);
    res.redirect(`/login?msg=${encodeURIComponent("Registrado correctamente, inicia sesión")}`);
  } catch {
    res.redirect(`/register?error=${encodeURIComponent("Usuario ya existe")}`);
  }
});

authRouter.post(["/login", "/api/login"], express.json(), express.urlencoded({ extended: true }), async (req, res) => {
  const { username, password } = req.body;
  const result = await loginUser(username, password);
  if (result) {
    res.json({
      message: "Autenticación exitosa",
      token: result.token,
      user: { id: result.user.id, username: result.user.username }
    });
  } else {
    res.status(401).json({ error: "Credenciales incorrectas" });
  }
});