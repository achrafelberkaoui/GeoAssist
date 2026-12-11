import { apiFetch } from "./api";

export const getMesSites = async () => {
  return await apiFetch("/sites/mes-sites");
};
