const mongoose = require("mongoose");
const User = require("../models/User");
const Intervention = require("../models/Intervention");

const verifierObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id) && /^[a-fA-F0-9]{24}$/.test(id);
};

const verifierPosition = (position) => {
  if (
    !position ||
    position.type !== "Point" ||
    !Array.isArray(position.coordinates) ||
    position.coordinates.length !== 2
  ) {
    return false;
  }

  const [longitude, latitude] = position.coordinates;

  return (
    Number.isFinite(longitude) &&
    Number.isFinite(latitude) &&
    longitude >= -180 &&
    longitude <= 180 &&
    latitude >= -90 &&
    latitude <= 90
  );
};

const enregistrerMaPosition = async (technicienId, position) => {
  if (!verifierObjectId(technicienId)) {
    throw new Error("TECHNICIEN_ID_INVALIDE");
  }

  if (!verifierPosition(position)) {
    throw new Error("POSITION_INVALIDE");
  }

  const technicien = await User.findOne({
    _id: technicienId,
    role: "technicien",
  });

  if (!technicien) {
    throw new Error("TECHNICIEN_NOT_FOUND");
  }

  technicien.position = {
    type: "Point",
    coordinates: position.coordinates,
  };

  technicien.positionUpdatedAt = new Date();

  await technicien.save();

  return {
    position: technicien.position,
    positionUpdatedAt: technicien.positionUpdatedAt,
  };
};

const modifierDisponibilite = async (technicienId, disponibilite) => {
  if (!verifierObjectId(technicienId)) {
    throw new Error("TECHNICIEN_ID_INVALIDE");
  }

  if (typeof disponibilite !== "boolean") {
    throw new Error("DISPONIBILITE_INVALIDE");
  }

  const technicien = await User.findOne({
    _id: technicienId,
    role: "technicien",
  });

  if (!technicien) {
    throw new Error("TECHNICIEN_NOT_FOUND");
  }

  technicien.disponibilite = disponibilite;

  await technicien.save();

  return {
    disponibilite: technicien.disponibilite,
  };
};

const getMonProfil = async (technicienId) => {
  if (!verifierObjectId(technicienId)) {
    throw new Error("TECHNICIEN_ID_INVALIDE");
  }

  const technicien = await User.findOne({
    _id: technicienId,
    role: "technicien",
  }).select("nom email role disponibilite position positionUpdatedAt");

  if (!technicien) {
    throw new Error("TECHNICIEN_NOT_FOUND");
  }

  const missionsActives = await Intervention.countDocuments({
    technicien: technicienId,
    statut: { $in: ["affectee", "en_cours"] },
  });

  return {
    id: technicien._id,
    nom: technicien.nom,
    email: technicien.email,
    role: technicien.role,
    disponibilite: technicien.disponibilite,
    position: technicien.position || null,
    positionUpdatedAt: technicien.positionUpdatedAt,
    missionsActives,
  };
};

const verifierRayon = (rayon) => {
  const rayonKm = Number(rayon);

  if (
    rayon === undefined ||
    rayon === null ||
    rayon === "" ||
    !Number.isFinite(rayonKm) ||
    rayonKm < 0.1 ||
    rayonKm > 50
  ) {
    throw new Error("RAYON_INVALIDE");
  }

  return rayonKm;
};

const verifierTechnicienDisponible = async (technicienId) => {
  const technicien = await User.findOne({
    _id: technicienId,
    role: "technicien",
  });

  if (!technicien) {
    throw new Error("TECHNICIEN_NOT_FOUND");
  }

  if (!technicien.disponibilite) {
    throw new Error("TECHNICIEN_INDISPONIBLE");
  }

  if (!technicien.position) {
    throw new Error("POSITION_NON_ENREGISTREE");
  }

  const missionExistante = await Intervention.exists({
    technicien: technicienId,
    statut: { $in: ["affectee", "en_cours"] },
  });

  if (technicien.missionActive || missionExistante) {
    throw new Error("MISSION_ACTIVE_EXISTANTE");
  }

  return technicien;
};

const rechercherInterventionsProches = async (technicienId, rayon) => {
  const rayonKm = verifierRayon(rayon);

  const technicien = await verifierTechnicienDisponible(technicienId);

  const interventions = await Intervention.aggregate([
    {
      $geoNear: {
        near: technicien.position,
        key: "localisation",
        distanceField: "distanceMetres",
        maxDistance: rayonKm * 1000,
        spherical: true,
        query: {
          statut: "a_prendre_en_charge",
        },
      },
    },
    { $sort: { distanceMetres: 1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: "sites",
        localField: "site",
        foreignField: "_id",
        as: "site",
      },
    },
    { $unwind: "$site" },
    {
      $lookup: {
        from: "secteurs",
        localField: "secteur",
        foreignField: "_id",
        as: "secteur",
      },
    },
    { $unwind: "$secteur" },
    {
      $project: {
        titre: 1,
        description: 1,
        statut: 1,
        dateCreation: 1,
        localisation: 1,
        site: {
          _id: "$site._id",
          nom: "$site.nom",
          adresse: "$site.adresse",
        },
        secteur: {
          _id: "$secteur._id",
          code: "$secteur.code",
          libelle: "$secteur.libelle",
        },
        distanceKm: {
          $round: [{ $divide: ["$distanceMetres", 1000] }, 2],
        },
      },
    },
  ]);

  return {
    rayonKm,
    total: interventions.length,
    interventions,
  };
};

const prendreEnChargeIntervention = async (
  technicienId,
  interventionId,
  rayon,
) => {
  const rayonKm = verifierRayon(rayon);

  if (!verifierObjectId(interventionId)) {
    throw new Error("INTERVENTION_ID_INVALIDE");
  }

  await verifierTechnicienDisponible(technicienId);

  const technicienReserve = await User.findOneAndUpdate(
    {
      _id: technicienId,
      role: "technicien",
      disponibilite: true,
      missionActive: { $ne: true },
      position: { $exists: true, $ne: null },
    },
    {
      $set: { missionActive: true },
    },
    { new: true },
  );

  if (!technicienReserve) {
    throw new Error("TECHNICIEN_DEJA_RESERVE");
  }

  let priseEnChargeReussie = false;

  try {
    const interventionDansRayon = await Intervention.aggregate([
      {
        $geoNear: {
          near: technicienReserve.position,
          key: "localisation",
          distanceField: "distanceMetres",
          maxDistance: rayonKm * 1000,
          spherical: true,
          query: {
            _id: new mongoose.Types.ObjectId(interventionId),
            statut: "a_prendre_en_charge",
          },
        },
      },
      { $limit: 1 },
    ]);

    if (interventionDansRayon.length === 0) {
      throw new Error("INTERVENTION_INDISPONIBLE_OU_HORS_RAYON");
    }

    const intervention = await Intervention.findOneAndUpdate(
      {
        _id: interventionId,
        statut: "a_prendre_en_charge",
        technicien: null,
      },
      {
        $set: {
          statut: "affectee",
          technicien: technicienId,
        },
        $push: {
          historique: {
            statut: "affectee",
            acteur: technicienId,
            date: new Date(),
          },
        },
      },
      {
        new: true,
        runValidators: true,
      },
    )
      .populate("site", "nom adresse")
      .populate("secteur", "code libelle")
      .populate("technicien", "nom email");

    if (!intervention) {
      throw new Error("INTERVENTION_DEJA_AFFECTEE");
    }

    priseEnChargeReussie = true;

    return intervention;
  } finally {
    if (!priseEnChargeReussie) {
      await User.updateOne(
        {
          _id: technicienId,
          missionActive: true,
        },
        {
          $set: { missionActive: false },
        },
      );
    }
  }
};

const getMesMissions = async (technicienId) => {
  const missions = await Intervention.find({
    technicien: technicienId,
  })
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle")
    .sort({ updatedAt: -1 });

  return {
    total: missions.length,
    missions,
  };
};

const demarrerMission = async (technicienId, interventionId) => {
  if (!verifierObjectId(interventionId)) {
    throw new Error("INTERVENTION_ID_INVALIDE");
  }
  const intervention = await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      technicien: technicienId,
      statut: "affectee",
    },
    {
      $set: {
        statut: "en_cours",
      },
      $push: {
        historique: {
          statut: "en_cours",
          acteur: technicienId,
          date: new Date(),
        },
      },
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle");

  if (!intervention) {
    const existe = await Intervention.exists({
      _id: interventionId,
      technicien: technicienId,
    });

    if (!existe) {
      throw new Error("MISSION_NOT_FOUND");
    }

    throw new Error("TRANSITION_STATUT_INVALIDE");
  }

  return intervention;
};

const terminerMission = async (technicienId, interventionId) => {
  const intervention = await Intervention.findOneAndUpdate(
    {
      _id: interventionId,
      technicien: technicienId,
      statut: "en_cours",
    },
    {
      $set: {
        statut: "terminee",
        dateCloture: new Date(),
      },
      $push: {
        historique: {
          statut: "terminee",
          acteur: technicienId,
          date: new Date(),
        },
      },
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .populate("site", "nom adresse")
    .populate("secteur", "code libelle");

  if (!intervention) {
    const existe = await Intervention.exists({
      _id: interventionId,
      technicien: technicienId,
    });

    if (!existe) {
      throw new Error("MISSION_NOT_FOUND");
    }

    throw new Error("TRANSITION_STATUT_INVALIDE");
  }

  await User.updateOne(
    {
      _id: technicienId,
      role: "technicien",
    },
    {
      $set: {
        missionActive: false,
      },
    },
  );

  return intervention;
};

module.exports = {
  enregistrerMaPosition,
  modifierDisponibilite,
  getMonProfil,
  rechercherInterventionsProches,
  prendreEnChargeIntervention,
  getMesMissions,
  demarrerMission,
  terminerMission,
};
