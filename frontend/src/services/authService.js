import { apiFetch } from "./api";

export const loginUser = async (credentials) => {
  return await apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });
};

export const getCurrentUser = async () => {
  return await apiFetch("/auth/me");
};

export const logoutUser = async () => {
  return await apiFetch("/auth/logout", {
    method: "POST",
  });
};
