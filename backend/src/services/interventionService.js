const mongoose = require("mongoose");

const Site = require("../models/Site");
const Secteur = require("../models/Secteur");
const Intervention = require("../models/Intervention");

const STATUTS = ["a_prendre_en_charge", "affectee", "en_cours", "terminee"];

const verifierObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id) && /^[a-fA-F0-9]{24}$/.test(id);
};

const signalerPanne = async (clientId, data) => {
  const { site: siteId, titre, description } = data;

  if (
    !siteId ||
    typeof titre !== "string" ||
    !titre.trim() ||
    typeof description !== "string" ||
    !description.trim()
  ) {
    throw new Error("CHAMPS_OBLIGATOIRES");
  }

  if (!verifierObjectId(siteId)) {
    throw new Error("SITE_ID_INVALIDE");
  }

  const site = await Site.findOne({
    _id: siteId,
    client: clientId,
  });

  if (!site) {
    throw new Error("SITE_NOT_FOUND");
  }

  const secteur = await Secteur.findOne({
    _id: site.secteur,
    actif: true,
  });

  if (!secteur) {
    throw new Error("SECTEUR_INACTIF");
  }

  const intervention = await Intervention.create({
    titre: titre.trim(),
    description: description.trim(),
    client: clientId,
    site: site._id,
    secteur: secteur._id,
    localisation: site.localisation,
    statut: "a_prendre_en_charge",
    historique: [
      {
        statut: "a_prendre_en_charge",
        acteur: clientId,
        date: new Date(),
      },
    ],
  });

  return intervention;
};

const getMesInterventions = async (clientId, filtres) => {
  const { statut, secteur } = filtres;

  const query = {
    client: clientId,
  };

  if (statut) {
    if (!STATUTS.includes(statut)) {
      throw new Error("STATUT_INVALIDE");
    }

    query.statut = statut;
  }

  if (secteur) {
    if (!verifierObjectId(secteur)) {
      throw new Error("SECTEUR_ID_INVALIDE");
    }

    query.secteur = secteur;
  }

  const interventions = await Intervention.find(query)
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle")
    .populate("technicien", "nom email")
    .sort({ dateCreation: -1 });

  return interventions;
};

const getDetailIntervention = async (clientId, interventionId) => {
  if (!verifierObjectId(interventionId)) {
    throw new Error("INTERVENTION_ID_INVALIDE");
  }

  const intervention = await Intervention.findOne({
    _id: interventionId,
    client: clientId,
  })
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle")
    .populate("technicien", "nom email")
    .populate("historique.acteur", "nom email");

  if (!intervention) {
    throw new Error("INTERVENTION_NOT_FOUND");
  }

  return intervention;
};

module.exports = {
  signalerPanne,
  getMesInterventions,
  getDetailIntervention,
};
