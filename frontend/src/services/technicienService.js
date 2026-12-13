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
