const siteService = require("../services/siteService");

const getMySites = async (req, res) => {
  try {
    const clientId = req.user.id;

    const sites = await siteService.getMySites(clientId);

    return res.status(200).json({
      message: "Vos sites recuperes avec succes",
      total: sites.length,
      data: sites,
    });
  } catch (error) {
    console.error("Erreur getMySites :", error);

    return res.status(500).json({
      message: "Erreur serveur, recuperation des sites",
    });
  }
};

module.exports = {
  getMySites,
};
