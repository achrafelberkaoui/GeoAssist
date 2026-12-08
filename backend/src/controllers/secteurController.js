const secteurService = require("../services/secteurService");

const getActiveSecteurs = async (req, res) => {
  try {
    const secteurs = await secteurService.getActiveSecteurs();

    return res.status(200).json({
      message: "Secteurs actifs recupere avec succes",
      data: secteurs,
    });
  } catch (error) {
    console.error("Erreur getActiveSecteurs :", error);

    return res.status(500).json({
      message: "Erreur serveur recuperation des secteurs",
    });
  }
};

module.exports = {
  getActiveSecteurs,
};
