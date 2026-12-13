const interventionService = require("../services/interventionService");

const signalerPanne = async (req, res) => {
  try {
    const intervention = await interventionService.signalerPanne(
      req.user.id,
      req.body,
    );

    return res.status(201).json({
      message: "Votre panne a signale avec succes",
      data: intervention,
    });
  } catch (error) {
    if (
      error.message === "CHAMPS_OBLIGATOIRES" ||
      error.message === "SITE_ID_INVALIDE"
    ) {
      return res.status(400).json({
        message: "Veuillez verifier les informations envoyees",
      });
    }

    if (error.message === "SITE_NOT_FOUND") {
      return res.status(404).json({
        message: "Site introuvable",
      });
    }

    if (error.message === "SECTEUR_INACTIF") {
      return res.status(400).json({
        message: "Le secteur est inactif",
      });
    }

    console.error("Erreur signalerPanne :", error);

    return res.status(500).json({
      message: "Erreur serveur, signalement de la panne",
    });
  }
};

const getMesInterventions = async (req, res) => {
  try {
    const interventions = await interventionService.getMesInterventions(
      req.user.id,
      req.query,
    );

    return res.status(200).json({
      message: "Vos interventions recuperes avec succes",
      total: interventions.length,
      data: interventions,
    });
  } catch (error) {
    if (
      error.message === "STATUT_INVALIDE" ||
      error.message === "SECTEUR_ID_INVALIDE"
    ) {
      return res.status(400).json({
        message: "Filtre invalide",
      });
    }

    console.error("Erreur getMesInterventions :", error);

    return res.status(500).json({
      message: "Erreur serveur, recuperation des interventions",
    });
  }
};

const getDetailIntervention = async (req, res) => {
  try {
    const intervention = await interventionService.getDetailIntervention(
      req.user.id,
      req.params.id,
      req.user.role
    );

    return res.status(200).json({
      message: "Detail de l'intervention recupere avec succes",
      data: intervention,
    });
  } catch (error) {
    if (error.message === "INTERVENTION_ID_INVALIDE") {
      return res.status(400).json({
        message: "Identifiant de l'intervention invalide",
      });
    }

    if (error.message === "INTERVENTION_NOT_FOUND") {
      return res.status(404).json({
        message: "Intervention introuvable",
      });
    }

    console.error("Erreur getDetailIntervention :", error);

    return res.status(500).json({
      message: "Erreur serveur, recuperation du detail",
    });
  }
};

const ajouterObservation = async (req, res) => {
  try {
    const intervention = await interventionService.ajouterObservation(
      req.params.id,
      req.user.id,
      req.user.role,
      req.body.texte,
    );

    return res.status(201).json({
      message: "Observation ajoutee avec succes",
      data: intervention,
    });
  } catch (error) {
    if (
      error.message === "NOTE_VIDE" ||
      error.message === "NOTE_TROP_LONGUE" ||
      error.message === "INTERVENTION_ID_INVALIDE"
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    if (error.message === "INTERVENTION_NOT_FOUND") {
      return res.status(404).json({
        message: "Intervention introuvable",
      });
    }

    if (error.message === "ACCES_INTERDIT") {
      return res.status(403).json({
        message: "Vous n'etes pas autorise a ajouter une observation",
      });
    }

    if (error.message === "INTERVENTION_CLOTUREE") {
      return res.status(409).json({
        message: "Impossible d'ajouter une observation apres la cloture",
      });
    }

    return res.status(500).json({
      message: "Erreur lors de l'ajout de l'observation",
    });
  }
};

const consulterHistorique = async (req, res) => {
  try {
    const result = await interventionService.consulterHistorique(
      req.params.id,
      req.user.id,
      req.user.role,
    );

    return res.status(200).json({
      message: "Historique recupere avec succes",
      data: result,
    });
  } catch (error) {
    if (error.message === "INTERVENTION_ID_INVALIDE") {
      return res.status(400).json({
        message: "Identifiant intervention invalide",
      });
    }

    if (error.message === "INTERVENTION_NOT_FOUND") {
      return res.status(404).json({
        message: "Intervention introuvable",
      });
    }

    if (error.message === "ACCES_INTERDIT") {
      return res.status(403).json({
        message: "Vous ne participez pas a cette intervention",
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Erreur lors de la recuperation de l'historique",
    });
  }
};

module.exports = {
  signalerPanne,
  getMesInterventions,
  getDetailIntervention,
  ajouterObservation,
  consulterHistorique,
};
