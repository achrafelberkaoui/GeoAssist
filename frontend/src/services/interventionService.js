import { apiFetch } from "./api";

export const signalerPanne = async (panneData) => {
  return await apiFetch("/interventions", {
    method: "POST",
    body: JSON.stringify(panneData),
  });
};

export const getMesInterventions = async () => {
  return await apiFetch("/interventions/mes-interventions");
};
