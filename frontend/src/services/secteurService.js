import { apiFetch } from "./api";

export const getSecteursActifs = async () => {
  return await apiFetch("/secteurs/actifs");
};
