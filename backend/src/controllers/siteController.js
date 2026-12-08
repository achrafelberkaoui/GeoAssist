const siteService = require("../services/siteService");

const createSite = async (req, res) => {
  try {
    const clientId = req.user.id;

    const site = await siteService.createSite(clientId, req.body);

    return res.status(201).json({
      message: "Site cree avec succes",
      data: site,
    });
  } catch (error) {
    if (error.message === "CHAMPS_OBLIGATOIRES") {
      return res.status(400).json({
        message: "les champs sont obligatoires",
      });
    }

    console.log(error.message);
    if (error.message === "LOCALISATION_INVALIDE") {
      return res.status(400).json({
        message: "Coordonnees geographiques invalides",
      });
    }
    if(error.message === "SECTEUR_ID_INVALID"){
        return res.status(400).json({
            message: "identifiant de secteur invalid"
        })
    }
    if (error.message === "SECTEUR_INACTIF_OU_INTROUVABLE") {
      return res.status(400).json({
        message: "Secteur introuvable ou inactif",
      });
    }

    console.error("Erreur createSite :", error);

    return res.status(500).json({
      message: "Erreur serveur, la creation du site",
    });
  }
};

const getMySites = async (req, res) => {
  try {
    const sites = await siteService.getMySites(req.user.id);

    return res.status(200).json({
      message: "Vos sites recuperes avec succes",
      total: sites.length,
      data: sites,
    });
  } catch (error) {
    console.error("Erreur getMySites :", error);

    return res.status(500).json({
      message: "Erreur serveur",
    });
  }
};

const updateSite = async (req, res) => {
  try {
    const site = await siteService.updateSite(
      req.user.id,
      req.params.id,
      req.body,
    );

    return res.status(200).json({
      message: "Site modifie avec succes",
      data: site,
    });
  } catch (error) {
    if (error.message === "SITE_NOT_FOUND") {
      return res.status(404).json({
        message: "Site introuvable",
      });
    }

    if (error.message === "SITE_GEO_BLOQUE") {
      return res.status(409).json({
        message:
          "La position et le secteur ne peuvent plus être modifiés après la première intervention",
      });
    }

    if (error.message === "LOCALISATION_INVALIDE") {
      return res.status(400).json({
        message: "Coordonnees geographiques invalides",
      });
    }

    if (error.message === "SECTEUR_INACTIF_OU_INTROUVABLE") {
      return res.status(400).json({
        message: "Secteur introuvable ou inactif",
      });
    }

    if (
      error.message === "NOM_INVALIDE" ||
      error.message === "ADRESSE_INVALIDE"
    ) {
      return res.status(400).json({
        message: "Nom ou adresse invalide",
      });
    }

    console.error("Erreur updateSite :", error);

    return res.status(500).json({
      message: "Erreur serveur lors de la modification du site",
    });
  }
};

module.exports = {
  createSite,
  getMySites,
  updateSite,
};
