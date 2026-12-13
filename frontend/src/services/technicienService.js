import { apiFetch } from "./api";

export const getMonProfil = async () => {
  return await apiFetch("/techniciens/mon-profil");
};

export const updateMaPosition = async (position) => {
  return await apiFetch("/techniciens/me/position", {
    method: "PATCH",
    body: JSON.stringify({
      position: {
        type: "Point",
        coordinates: [position.longitude, position.latitude],
      },
    }),
  });
};

export const modifierMaDisponibilite = async (disponibilite) => {
  return await apiFetch("/techniciens/me/disponibilite", {
    method: "PATCH",
    body: JSON.stringify({ disponibilite }),
  });
};

export const rechercherInterventionsProches = async (rayon) => {
  return await apiFetch(
    `/techniciens/proches?rayon=${encodeURIComponent(rayon)}`
  );
};

export const prendreEnChargeIntervention = async (id, rayon) => {
  return await apiFetch(
    `/techniciens/interventions/${id}/prendre-en-charge`,
    {
      method: "PATCH",
      body: JSON.stringify({ rayon }),
    }
  );
};
export const getMesMissions = async () => {
  return await apiFetch("/techniciens/mes-missions");
};

export const demarrerMaMission = async (id) => {
  return await apiFetch(
    `/techniciens/missions/${id}/demarrer`,
    {
      method: "PATCH",
    }
  );
};

export const terminerMaMission = async (id) => {
  return await apiFetch(
    `/techniciens/missions/${id}/terminer`,
    {
      method: "PATCH",
    }
  );
};