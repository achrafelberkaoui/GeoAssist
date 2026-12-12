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
export const updateSite = async (siteId, siteData) => {
  return await apiFetch(`/sites/${siteId}`, {
    method: "PATCH",
    body: JSON.stringify(siteData),
  });
};
