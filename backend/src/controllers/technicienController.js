const {
  enregistrerMaPosition,
  modifierDisponibilite,
  getMonProfil,
} = require("../services/technicienService");

const enregistrerPosition = async (req, res) => {
  try {
    const resultat = await enregistrerMaPosition(
      req.user.id,
      req.body.position,
    );

    return res.status(200).json({
      message: "Position enregistre avec succes",
      data: resultat,
    });
  } catch (error) {
    if (error.message === "POSITION_INVALIDE") {
      return res.status(400).json({
        message: "Les coordonnes GPS sont invalides",
      });
    }

    if (error.message === "TECHNICIEN_ID_INVALIDE") {
      return res.status(400).json({
        message: "Identifiant technicien invalide",
      });
    }

    if (error.message === "TECHNICIEN_NOT_FOUND") {
      return res.status(404).json({
        message: "Technicien introuvable",
      });
    }

    console.error("Erreur enregistrerPosition :", error);

    return res.status(500).json({
      message: "Erreur serveur, enregistrement de position",
    });
  }
};

const modifierMaDisponibilite = async (req, res) => {
  try {
    const resultat = await modifierDisponibilite(
      req.user.id,
      req.body.disponibilite,
    );

    return res.status(200).json({
      message: resultat.disponibilite
        ? "Vous etes maintenant disponible"
        : "Vous etes maintenant indisponible",
      data: resultat,
    });
  } catch (error) {
    if (error.message === "DISPONIBILITE_INVALIDE") {
      return res.status(400).json({
        message: "La disponibilite (true ou false)",
      });
    }

    if (error.message === "TECHNICIEN_ID_INVALIDE") {
      return res.status(400).json({
        message: "Identifiant technicien invalide",
      });
    }

    if (error.message === "TECHNICIEN_NOT_FOUND") {
      return res.status(404).json({
        message: "Technicien introuvable",
      });
    }

    console.error("Erreur modifierMaDisponibilite :", error);

    return res.status(500).json({
      message: "Erreur serveur, modification de la disponibilite",
    });
  }
};

const consulterMonProfil = async (req, res) => {
  try {
    const resultat = await getMonProfil(req.user.id);

    return res.status(200).json({
      message: "Profil technicien recupere avec succes",
      data: resultat,
    });
  } catch (error) {
    if (error.message === "TECHNICIEN_ID_INVALIDE") {
      return res.status(400).json({
        message: "Identifiant technicien invalide",
      });
    }

    if (error.message === "TECHNICIEN_NOT_FOUND") {
      return res.status(404).json({
        message: "Technicien introuvable",
      });
    }

    console.error("Erreur consulterMonProfil :", error);

    return res.status(500).json({
      message: "Erreur serveur, recuperation du profil",
    });
  }
};

module.exports = {
  enregistrerPosition,
  modifierMaDisponibilite,
  consulterMonProfil,
};
