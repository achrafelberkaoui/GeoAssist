import { apiFetch } from "./api";

export const getStatistiquesParSecteur = async (dateDebut, dateFin) => {
  return await apiFetch(
    `/statistiques/secteurs?dateDebut=${encodeURIComponent(dateDebut)}&dateFin=${encodeURIComponent(dateFin)}`,
  );
};
