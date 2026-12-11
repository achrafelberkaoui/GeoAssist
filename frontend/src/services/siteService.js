import { apiFetch } from "./api";

export const getMesSites = async () => {
  return await apiFetch("/sites/mes-sites");
};

export const createSite = async (siteData) => {
  return await apiFetch("/sites", {
    method: "POST",
    body: JSON.stringify(siteData),
  });
};