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

const getDetailIntervention = async (userId, interventionId, role) => {
  if (!verifierObjectId(interventionId)) {
    throw new Error("INTERVENTION_ID_INVALIDE");
  }
  const filtreAutorisation =
    role === "client" ? { client: userId } : { technicien: userId };
  console.log(filtreAutorisation);

  const intervention = await Intervention.findOne({
    _id: interventionId,
    ...filtreAutorisation,
  })
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle")
    .populate("technicien", "nom email")
    .populate("historique.acteur", "nom email role");

  if (!intervention) {
    throw new Error("INTERVENTION_NOT_FOUND");
  }

  return intervention;
};

const ajouterObservation = async (interventionId, userId, role, contenu) => {
  if (typeof contenu !== "string" || !contenu.trim()) {
    throw new Error("NOTE_VIDE");
  }

  const texte = contenu.trim();

  if (texte.length > 1000) {
    throw new Error("NOTE_TROP_LONGUE");
  }

  if (!/^[a-fA-F0-9]{24}$/.test(interventionId)) {
    throw new Error("INTERVENTION_ID_INVALIDE");
  }

  let filtreAutorisation;

  if (role === "client") {
    filtreAutorisation = { client: userId };
  } else if (role === "technicien") {
    filtreAutorisation = { technicien: userId };
  } else {
    throw new Error("ACCES_INTERDIT");
  }

  const intervention = await Intervention.findOneAndUpdate(
    {
      _id: new mongoose.Types.ObjectId(interventionId),
      ...filtreAutorisation,
      statut: { $ne: "terminee" },
    },
    {
      $push: {
        notes: {
          texte: texte,
          auteur: userId,
          date: new Date(),
        },
      },
    },
    {
      new: true,
      runValidators: true,
    },
  ).populate("notes.auteur", "nom role");

  if (intervention) {
    return intervention;
  }

  const interventionExistante = await Intervention.findById(interventionId);

  if (!interventionExistante) {
    throw new Error("INTERVENTION_NOT_FOUND");
  }

  if (interventionExistante.statut === "terminee") {
    throw new Error("INTERVENTION_CLOTUREE");
  }

  const autorise =
    (role === "client" &&
      interventionExistante.client.toString() === userId.toString()) ||
    (role === "technicien" &&
      interventionExistante.technicien?.toString() === userId.toString());

  if (!autorise) {
    throw new Error("ACCES_INTERDIT");
  }

  throw new Error("AJOUT_OBSERVATION_IMPOSSIBLE");
};

const consulterHistorique = async (interventionId, userId, role) => {
  if (!verifierObjectId(interventionId)) {
    throw new Error("INTERVENTION_ID_INVALIDE");
  }

  const intervention = await Intervention.findById(interventionId).populate(
    "historique.acteur",
    "nom email role",
  );

  if (!intervention) {
    throw new Error("INTERVENTION_NOT_FOUND");
  }

  const clientAutorise =
    role === "client" && intervention.client.toString() === userId.toString();

  const technicienAutorise =
    role === "technicien" &&
    intervention.technicien &&
    intervention.technicien.toString() === userId.toString();

  if (!clientAutorise && !technicienAutorise) {
    throw new Error("ACCES_INTERDIT");
  }

  const historique = intervention.historique
    .slice()
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  return {
    intervention: {
      id: intervention._id,
      titre: intervention.titre,
      statutActuel: intervention.statut,
      dateCreation: intervention.createdAt,
      dateCloture: intervention.dateCloture,
    },
    total: historique.length,
    historique,
  };
};

module.exports = {
  signalerPanne,
  getMesInterventions,
  getDetailIntervention,
  ajouterObservation,
  consulterHistorique,
};
