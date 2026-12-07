const mongoose = require("mongoose");
const geoPointSchema = require("./GeoPoint");

const siteSchema = new mongoose.Schema(
  {
    nom: {
      type: String,
      required: true,
      trim: true,
    },

    adresse: {
      type: String,
      required: true,
      trim: true,
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Secteur",
      required: true,
    },

    localisation: {
      type: geoPointSchema,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("Site", siteSchema);
