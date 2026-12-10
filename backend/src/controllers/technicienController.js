const technicienService = require("../services/technicienService");

const enregistrerPosition = async (req, res) => {
  try {
    const resultat = await technicienService.enregistrerMaPosition(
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
    const resultat = await technicienService.modifierDisponibilite(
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
    const resultat = await technicienService.getMonProfil(req.user.id);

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

const {
  rechercherInterventionsProches,
  prendreEnChargeIntervention,
} = require("../services/technicienService");

const rechercherProches = async (req, res) => {
  try {
    const resultat = await rechercherInterventionsProches(
      req.user.id,
      req.query.rayon,
    );

    return res.status(200).json({
      message: "Interventions proches recuperees avec succes",
      data: resultat,
    });
  } catch (error) {
    if (error.message === "RAYON_INVALIDE") {
      return res.status(400).json({
        message: "Le rayon doit etre entre 0.1 et 50 km",
      });
    }

    if (error.message === "TECHNICIEN_NOT_FOUND") {
      return res.status(404).json({
        message: "Technicien introuvable",
      });
    }

    if (error.message === "TECHNICIEN_INDISPONIBLE") {
      return res.status(403).json({
        message: "Vous devez etre disponible pour rechercher des interventions",
      });
    }

    if (error.message === "POSITION_NON_ENREGISTREE") {
      return res.status(400).json({
        message: "Vous devez enregistrer votre position avant la recherche",
      });
    }

    if (error.message === "MISSION_ACTIVE_EXISTANTE") {
      return res.status(409).json({
        message: "Vous avez deja un mission active",
      });
    }

    console.error("Erreur rechercherProches :", error);

    return res.status(500).json({
      message: "Erreur serveur, la recherche",
    });
  }
};

const prendreEnCharge = async (req, res) => {
  try {
    const resultat = await prendreEnChargeIntervention(
      req.user.id,
      req.params.id,
      req.body.rayon,
    );

    return res.status(200).json({
      message: "Intervention prise en charge avec succes",
      data: resultat,
    });
  } catch (error) {
    if (error.message === "RAYON_INVALIDE") {
      return res.status(400).json({
        message: "Le rayon doit etre compris entre 0.1 et 50 km",
      });
    }

    if (error.message === "INTERVENTION_ID_INVALIDE") {
      return res.status(400).json({
        message: "Identifiant intervention invalide",
      });
    }

    if (error.message === "TECHNICIEN_NOT_FOUND") {
      return res.status(404).json({
        message: "Technicien introuvable",
      });
    }

    if (error.message === "TECHNICIEN_INDISPONIBLE") {
      return res.status(403).json({
        message: "Vous devez etre disponible pour prendre une intervention",
      });
    }

    if (error.message === "POSITION_NON_ENREGISTREE") {
      return res.status(400).json({
        message:
          "Vous devez enregistrer votre position avant la prise en charge",
      });
    }

    if (
      error.message === "MISSION_ACTIVE_EXISTANTE" ||
      error.message === "TECHNICIEN_DEJA_RESERVE"
    ) {
      return res.status(409).json({
        message:
          "Vous avez deja une mission active ou une prise en charge en cours",
      });
    }

    if (
      error.message === "INTERVENTION_INDISPONIBLE_OU_HORS_RAYON" ||
      error.message === "INTERVENTION_DEJA_AFFECTEE"
    ) {
      return res.status(409).json({
        message:
          "Cette intervention n'est plus disponible ou se trouve hors de votre rayon",
      });
    }

    console.error("Erreur prendreEnCharge :", error);

    return res.status(500).json({
      message: "Erreur serveur lors de la prise en charge",
    });
  }
};

const consulterMesMissions = async (req, res) => {
  try {
    const result = await technicienService.getMesMissions(req.user.id);

    return res.status(200).json({
      message: "Missions recuperees avec succes",
      data: result,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Erreur lors de la recuperation des missions",
    });
  }
};

const demarrerMaMission = async (req, res) => {
  try {
    const intervention = await technicienService.demarrerMission(
      req.user.id,
      req.params.id,
    );

    return res.status(200).json({
      message: "Mission demarree avec succes",
      data: intervention,
    });
  } catch (error) {
    if (error.message === "MISSION_NOT_FOUND") {
      return res.status(404).json({
        message: "Mission introuvable ou non affectee a ce technicien",
      });
    }

    if (error.message === "TRANSITION_STATUT_INVALIDE") {
      return res.status(409).json({
        message: "Impossible de demarrer cette mission avec son statut actuel",
      });
    }

    return res.status(500).json({
      message: "Erreur lors du demarrage de la mission",
    });
  }
};

const terminerMaMission = async (req, res) => {
  try {
    const intervention = await technicienService.terminerMission(
      req.user.id,
      req.params.id,
    );

    return res.status(200).json({
      message: "Mission terminee avec succes",
      data: intervention,
    });
  } catch (error) {
    if (error.message === "MISSION_NOT_FOUND") {
      return res.status(404).json({
        message: "Mission introuvable ou non affectee a ce technicien",
      });
    }

    if (error.message === "TRANSITION_STATUT_INVALIDE") {
      return res.status(409).json({
        message: "Impossible de terminer une mission qui n'est pas en cours",
      });
    }

    return res.status(500).json({
      message: "Erreur lors de la cloture de la mission",
    });
  }
};

module.exports = {
  enregistrerPosition,
  modifierMaDisponibilite,
  consulterMonProfil,
  rechercherProches,
  prendreEnCharge,
  consulterMesMissions,
  demarrerMaMission,
  terminerMaMission,
};
