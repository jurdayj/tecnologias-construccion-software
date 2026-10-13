import * as userModel from "../models/userModel.js";


// Stateful: Inserta un nuevo usuario en la base de datos
export async function registerUser(username, password) {
  return await userModel.createUser(username, password);
}

// Stateful: Consulta y valida credenciales contra el estado persistente
export async function loginUser(username, password) {
  return await userModel.getUser(username, password);
}