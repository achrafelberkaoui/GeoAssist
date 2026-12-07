const mongoose = require("mongoose");
const geoPointSchema = require("./GeoPoint");

const noteSchema = new mongoose.Schema(
  {
    texte: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 1000,
    },

    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true },
);

const historiqueSchema = new mongoose.Schema(
  {
    statut: {
      type: String,
      enum: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"],
      required: true,
    },

    acteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true },
);

const interventionSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: true,
    },

    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Secteur",
      required: true,
    },

    technicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    localisation: {
      type: geoPointSchema,
      required: true,
    },

    statut: {
      type: String,
      enum: ["a_prendre_en_charge", "affectee", "en_cours", "terminee"],
      default: "a_prendre_en_charge",
    },

    dateCreation: {
      type: Date,
      default: Date.now,
    },

    dateCloture: {
      type: Date,
      default: null,
    },

    notes: {
      type: [noteSchema],
      default: [],
    },

    historique: {
      type: [historiqueSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  },
);

interventionSchema.index({
  localisation: "2dsphere",
});

module.exports = mongoose.model("Intervention", interventionSchema);
