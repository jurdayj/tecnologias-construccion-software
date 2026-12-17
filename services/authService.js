import jwt from "jsonwebtoken";
import * as userModel from "../models/userModel.js";

export const JWT_SECRET = process.env.JWT_SECRET || "clave_secreta_jwt_proyecto";

export async function registerUser(username, password) {
  return await userModel.createUser(username, password);
}

export async function loginUser(username, password) {
  const user = await userModel.getUser(username, password);
  if (!user) return null;

  const token = jwt.sign(
    { id: user.id, username: user.username },
    JWT_SECRET,
    { expiresIn: "2h" }
  );

  return { user, token };
}