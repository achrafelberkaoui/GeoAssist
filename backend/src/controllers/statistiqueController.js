const statistiqueService = require("../services/statistiqueService");

const getStatistiquesParSecteur = async (req, res) => {
  try {
    const result = await statistiqueService.getStatistiquesParSecteur(
      req.user.id,
      req.query.dateDebut,
      req.query.dateFin,
    );

    return res.status(200).json({
      message: "Statistiques recuperees avec succes",
      data: result,
    });
  } catch (error) {
    if (
      error.message === "DATES_OBLIGATOIRES" ||
      error.message === "DATES_INVALIDES" ||
      error.message === "PERIODE_INVALIDE" ||
      error.message === "CLIENT_ID_INVALIDE"
    ) {
      return res.status(400).json({
        message: "Veuillez verifier la periode demandee",
      });
    }

    console.error("Erreur getStatistiquesParSecteur :", error);

    return res.status(500).json({
      message: "Erreur serveur, recuperation des statistiques",
    });
  }
};

module.exports = {
  getStatistiquesParSecteur,
};
