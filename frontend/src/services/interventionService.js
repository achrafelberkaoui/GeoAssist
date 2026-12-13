import { apiFetch } from "./api";

export const signalerPanne = async (panneData) => {
  return await apiFetch("/interventions", {
    method: "POST",
    body: JSON.stringify(panneData),
  });
};

export const getMesInterventions = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.statut) {
    params.append("statut", filters.statut);
  }

  if (filters.secteur) {
    params.append("secteur", filters.secteur);
  }

  const query = params.toString();

  return await apiFetch(
    `/interventions/mes-interventions${query ? `?${query}` : ""}`,
  );
};

export const getInterventionById = async (id) => {
  return await apiFetch(`/interventions/${id}`);
};

export const getInterventionDetails = async (id) => {
  return await apiFetch(`/interventions/${id}`);
};

export const getInterventionHistorique = async (id) => {
  return await apiFetch(`/interventions/${id}/historique`);
};

export const ajouterObservation = async (id, texte) => {
  return await apiFetch(`/interventions/${id}/observations`, {
    method: "POST",
    body: JSON.stringify({ texte }),
  });
};
