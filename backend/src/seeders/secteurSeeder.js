require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Secteur = require("../models/Secteur");

const secteurs = [
  {
    code: "CASA",
    libelle: "Casablanca",
    actif: true,
  },
  {
    code: "RABAT",
    libelle: "Rabat",
    actif: true,
  },
  {
    code: "TANGER",
    libelle: "Tanger",
    actif: true,
  },
  {
    code: "MARRAKECH",
    libelle: "Marrakech",
    actif: true,
  },
  {
    code: "FES",
    libelle: "Fès",
    actif: true,
  },
  {
    code: "AGADIR",
    libelle: "Agadir",
    actif: false,
  },
];

const seedSecteurs = async () => {
  try {
    await connectDB();

    for (const secteurData of secteurs) {
      const existingSecteur = await Secteur.findOne({
        code: secteurData.code,
      });

      if (existingSecteur) {
        console.log(`Secteur déjà existant : ${secteurData.code}`);
        continue;
      }

      await Secteur.create(secteurData);

      console.log(`Secteur créé : ${secteurData.libelle}`);
    }

    console.log("Seeder des secteurs terminé !");
  } catch (error) {
    console.error("Erreur Seeder secteurs :", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedSecteurs();
