import * as userModel from "../models/userModel.js";

export async function registerUser(username, password) {
  return await userModel.createUser(username, password);
}

export async function loginUser(username, password) {
  return await userModel.getUser(username, password);
}