const Site = require("../models/Site");
const Secteur = require("../models/Secteur");
const Intervention = require("../models/Intervention");
const mongoose = require("mongoose");

const verifierLocalisation = (localisation) => {
  if (!localisation || localisation.type !== "Point") {
    throw new Error("LOCALISATION_INVALIDE");
  }

  const coordinates = localisation.coordinates;

  if (!Array.isArray(coordinates) || coordinates.length !== 2) {
    throw new Error("LOCALISATION_INVALIDE");
  }

  const [longitude, latitude] = coordinates;

  if (
    !Number.isFinite(longitude) ||
    !Number.isFinite(latitude) ||
    longitude < -180 ||
    longitude > 180 ||
    latitude < -90 ||
    latitude > 90
  ) {
    throw new Error("LOCALISATION_INVALIDE");
  }
};

const createSite = async (clientId, data) => {
  const { nom, adresse, secteur, localisation } = data;

  if (!nom?.trim() || !adresse?.trim() || !secteur || !localisation) {
    throw new Error("CHAMPS_OBLIGATOIRES");
  }

  verifierLocalisation(localisation);

  const verifierObjectId = (id) => {
    return mongoose.Types.ObjectId.isValid(id) && /^[a-fA-F0-9]{24}$/.test(id);
  };

  if (!verifierObjectId(data.secteur)) {
    throw new Error("SECTEUR_ID_INVALID");
  }

  const secteurExiste = await Secteur.findOne({
    _id: secteur,
    actif: true,
  });

  if (!secteurExiste) {
    throw new Error("SECTEUR_INACTIF_OU_INTROUVABLE");
  }

  const site = await Site.create({
    nom,
    adresse,
    client: clientId,
    secteur,
    localisation,
  });

  return site;
};

const getMySites = async (clientId) => {
  const sites = await Site.find({
    client: clientId,
  })
    .populate("secteur", "code libelle")
    .sort({ createdAt: -1 });
  const sitesAvecStatus = await Promise.all(
    sites.map(async (site) => {
      const nbrIntervention = await Intervention.countDocuments({
        site: site._id,
      });
      return {
        ...site.toObject(),
        geoModifiable: nbrIntervention === 0,
      };
    }),
  );
  return sitesAvecStatus;
};

const updateSite = async (clientId, siteId, data) => {
  const site = await Site.findOne({
    _id: siteId,
    client: clientId,
  });

  if (!site) {
    throw new Error("SITE_NOT_FOUND");
  }

  const premiereIntervention = await Intervention.exists({
    site: siteId,
  });

  const { nom, adresse, secteur, localisation } = data;

  if (nom !== undefined) {
    if (typeof nom !== "string" || !nom.trim()) {
      throw new Error("NOM_INVALIDE");
    }
    site.nom = nom.trim();
  }

  if (adresse !== undefined) {
    if (typeof adresse !== "string" || !adresse.trim()) {
      throw new Error("ADRESSE_INVALIDE");
    }
    site.adresse = adresse.trim();
  }

  if (
    premiereIntervention &&
    (secteur !== undefined || localisation !== undefined)
  ) {
    throw new Error("SITE_GEO_BLOQUE");
  }

  if (secteur !== undefined) {
    const secteurExiste = await Secteur.findOne({
      _id: secteur,
      actif: true,
    });

    if (!secteurExiste) {
      throw new Error("SECTEUR_INACTIF_OU_INTROUVABLE");
    }

    site.secteur = secteur;
  }

  if (localisation !== undefined) {
    verifierLocalisation(localisation);
    site.localisation = localisation;
  }

  await site.save();

  return site;
};

module.exports = {
  createSite,
  getMySites,
  updateSite,
};
