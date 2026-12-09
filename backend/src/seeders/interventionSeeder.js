const mongoose = require("mongoose");
require("dotenv").config();

const User = require("../models/User");
const Secteur = require("../models/Secteur");
const Site = require("../models/Site");
const Intervention = require("../models/Intervention");

const seedInterventionsTest = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB connecté");

    // 1. Nettoyer les anciennes données de test
    const clientEmail = "client.test@geoassist.com";
    const technicienEmail = "technicien.test@geoassist.com";

    const ancienClient = await User.findOne({ email: clientEmail });
    const ancienTechnicien = await User.findOne({ email: technicienEmail });

    if (ancienClient) {
      await Intervention.deleteMany({ client: ancienClient._id });
      await Site.deleteMany({ client: ancienClient._id });
      await User.deleteOne({ _id: ancienClient._id });
    }

    if (ancienTechnicien) {
      await Intervention.deleteMany({ technicien: ancienTechnicien._id });
      await User.deleteOne({ _id: ancienTechnicien._id });
    }

    await Secteur.deleteOne({ code: "TEST-GEO" });

    // 2. Créer le client
    const client = await User.create({
      nom: "Client Test",
      email: clientEmail,
      password: "123456",
      role: "client",
    });

    // 3. Créer le technicien disponible
    // Coordonnées : longitude, latitude
    const positionTechnicien = {
      type: "Point",
      coordinates: [-7.5898, 33.5731],
    };

    const technicien = await User.create({
      nom: "Technicien Test",
      email: technicienEmail,
      password: "123456",
      role: "technicien",
      disponibilite: true,
      position: positionTechnicien,
      positionUpdatedAt: new Date(),
      missionActive: false,
    });

    // 4. Créer un secteur actif
    const secteur = await Secteur.create({
      code: "TEST-GEO",
      libelle: "Secteur Test Casablanca",
      actif: true,
    });

    // 5. Créer des sites autour du technicien
    const sitesData = [
      {
        nom: "Site proche 1",
        adresse: "Centre-ville Casablanca",
        localisation: {
          type: "Point",
          coordinates: [-7.5905, 33.574],
        },
      },
      {
        nom: "Site proche 2",
        adresse: "Quartier Maarif Casablanca",
        localisation: {
          type: "Point",
          coordinates: [-7.63, 33.585],
        },
      },
      {
        nom: "Site proche 3",
        adresse: "Quartier Gauthier Casablanca",
        localisation: {
          type: "Point",
          coordinates: [-7.61, 33.58],
        },
      },
      {
        nom: "Site proche 4",
        adresse: "Quartier Anfa Casablanca",
        localisation: {
          type: "Point",
          coordinates: [-7.65, 33.59],
        },
      },
      {
        nom: "Site éloigné",
        adresse: "Site éloigné de test",
        localisation: {
          type: "Point",
          coordinates: [-7.8, 33.7],
        },
      },
    ];

    const sites = await Site.insertMany(
      sitesData.map((site) => ({
        ...site,
        client: client._id,
        secteur: secteur._id,
      })),
    );

    // 6. Créer les interventions
    const interventionsData = sites.map((site, index) => ({
      titre: `Panne de test ${index + 1}`,
      description: `Description de la panne de test ${index + 1}`,
      client: client._id,
      site: site._id,
      secteur: secteur._id,
      technicien: null,
      localisation: site.localisation,
      statut: "a_prendre_en_charge",
    }));

    await Intervention.insertMany(interventionsData);

    console.log("Données de test créées avec succès !");
    console.log("----------------------------------");
    console.log("Client :", clientEmail);
    console.log("Mot de passe : 123456");
    console.log("Technicien :", technicienEmail);
    console.log("Mot de passe : 123456");
    console.log("Interventions créées :", interventionsData.length);
    console.log("----------------------------------");
  } catch (error) {
    console.error("Erreur seeder :", error);
  } finally {
    await mongoose.disconnect();
  }
};

seedInterventionsTest();
