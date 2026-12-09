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

module.exports = {
  enregistrerMaPosition,
  modifierDisponibilite,
  getMonProfil,
};
