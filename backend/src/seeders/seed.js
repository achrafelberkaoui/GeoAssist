require("dotenv").config();

const mongoose = require("mongoose");

const User = require("../models/User");
const Secteur = require("../models/Secteur");
const Site = require("../models/Site");
const Intervention = require("../models/Intervention");

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB connecte");

    // 1. Nettoyer les anciennes donnees
    await Intervention.deleteMany({});
    await Site.deleteMany({});
    await Secteur.deleteMany({});
    await User.deleteMany({});

    console.log("Anciennes donnees supprimees");

    // 2. Creer les utilisateurs
    const users = await User.create([
      {
        nom: "Client Casa",
        email: "client1@geoassist.com",
        password: "123456",
        role: "client",
      },
      {
        nom: "Client Rabat",
        email: "client2@geoassist.com",
        password: "123456",
        role: "client",
      },
      {
        nom: "Technicien 1",
        email: "technicien1@geoassist.com",
        password: "123456",
        role: "technicien",
        disponibilite: true,
      },
      {
        nom: "Technicien 2",
        email: "technicien2@geoassist.com",
        password: "123456",
        role: "technicien",
        disponibilite: true,
      },
    ]);

    const [client1, client2, tech1, tech2] = users;

    console.log("4 utilisateurs crees");

    // 3. Creer les secteurs
    const secteurs = await Secteur.create([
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
        actif: false,
      },
    ]);

    const [casa, rabat, tanger] = secteurs;

    console.log("3 secteurs crees");

    // 4. Creer les sites
    const sites = await Site.create([
      {
        nom: "Site Casa Maarif",
        adresse: "Maarif, Casablanca",
        client: client1._id,
        secteur: casa._id,
        localisation: {
          type: "Point",
          coordinates: [-7.5898, 33.5731],
        },
      },
      {
        nom: "Site Casa Centre",
        adresse: "Centre-ville, Casablanca",
        client: client1._id,
        secteur: casa._id,
        localisation: {
          type: "Point",
          coordinates: [-7.6114, 33.5892],
        },
      },
      {
        nom: "Site Casa Ain Diab",
        adresse: "Ain Diab, Casablanca",
        client: client1._id,
        secteur: casa._id,
        localisation: {
          type: "Point",
          coordinates: [-7.6725, 33.5902],
        },
      },
      {
        nom: "Site Rabat Agdal",
        adresse: "Agdal, Rabat",
        client: client2._id,
        secteur: rabat._id,
        localisation: {
          type: "Point",
          coordinates: [-6.8498, 33.9904],
        },
      },
      {
        nom: "Site Rabat Centre",
        adresse: "Centre-ville, Rabat",
        client: client2._id,
        secteur: rabat._id,
        localisation: {
          type: "Point",
          coordinates: [-6.8326, 34.0209],
        },
      },
      {
        nom: "Site Tanger Centre",
        adresse: "Centre-ville, Tanger",
        client: client2._id,
        secteur: tanger._id,
        localisation: {
          type: "Point",
          coordinates: [-5.813, 35.7673],
        },
      },
    ]);

    console.log("6 sites crees");

    // 5. Dates des interventions
    const maintenant = new Date();

    const dateIlYADesJours = (jours) => {
      const date = new Date(maintenant);
      date.setDate(date.getDate() - jours);
      return date;
    };

    // 6. Creer les interventions
    const interventionsData = [
      {
        titre: "Panne de climatisation",
        description: "La climatisation ne fonctionne plus.",
        client: client1._id,
        site: sites[0]._id,
        secteur: casa._id,
        technicien: null,
        statut: "a_prendre_en_charge",
        dateCreation: dateIlYADesJours(1),
        historique: [],
      },
      {
        titre: "Probleme electrique",
        description: "Coupure electrique dans le local.",
        client: client1._id,
        site: sites[1]._id,
        secteur: casa._id,
        technicien: tech1._id,
        statut: "en_cours",
        dateCreation: dateIlYADesJours(3),
        historique: [],
      },
      {
        titre: "Fuite d'eau",
        description: "Une fuite est detectee dans les sanitaires.",
        client: client1._id,
        site: sites[2]._id,
        secteur: casa._id,
        technicien: null,
        statut: "a_prendre_en_charge",
        dateCreation: dateIlYADesJours(2),
        historique: [],
      },
      {
        titre: "Probleme reseau",
        description: "Le reseau informatique est indisponible.",
        client: client2._id,
        site: sites[3]._id,
        secteur: rabat._id,
        technicien: null,
        statut: "a_prendre_en_charge",
        dateCreation: dateIlYADesJours(1),
        historique: [],
      },
      {
        titre: "Panne de serveur",
        description: "Le serveur ne demarre plus.",
        client: client2._id,
        site: sites[4]._id,
        secteur: rabat._id,
        technicien: tech2._id,
        statut: "affectee",
        dateCreation: dateIlYADesJours(4),
        historique: [],
      },
      {
        titre: "Probleme de chauffage",
        description: "Le chauffage ne fonctionne pas.",
        client: client2._id,
        site: sites[5]._id,
        secteur: tanger._id,
        technicien: null,
        statut: "a_prendre_en_charge",
        dateCreation: dateIlYADesJours(2),
        historique: [],
      },
      {
        titre: "Panne de lumiere",
        description: "Plusieurs lampes sont defectueuses.",
        client: client1._id,
        site: sites[0]._id,
        secteur: casa._id,
        technicien: tech1._id,
        statut: "terminee",
        dateCreation: dateIlYADesJours(10),
        dateCloture: dateIlYADesJours(9),
        historique: [],
      },
      {
        titre: "Probleme de porte",
        description: "La porte automatique est bloquee.",
        client: client1._id,
        site: sites[1]._id,
        secteur: casa._id,
        technicien: tech2._id,
        statut: "terminee",
        dateCreation: dateIlYADesJours(8),
        dateCloture: dateIlYADesJours(7),
        historique: [],
      },
      {
        titre: "Panne de camera",
        description: "La camera de surveillance ne fonctionne pas.",
        client: client2._id,
        site: sites[3]._id,
        secteur: rabat._id,
        technicien: tech2._id,
        statut: "terminee",
        dateCreation: dateIlYADesJours(6),
        dateCloture: dateIlYADesJours(5),
        historique: [],
      },
      {
        titre: "Probleme de connexion",
        description: "Connexion internet instable.",
        client: client2._id,
        site: sites[4]._id,
        secteur: rabat._id,
        technicien: null,
        statut: "a_prendre_en_charge",
        dateCreation: dateIlYADesJours(1),
        historique: [],
      },
    ];

    const interventions = interventionsData.map((item) => {
      const historique = [
        {
          statut: "a_prendre_en_charge",
          acteur: item.client,
          date: item.dateCreation,
        },
      ];

      if (item.technicien) {
        historique.push({
          statut: "affectee",
          acteur: item.technicien,
          date: new Date(item.dateCreation.getTime() + 30 * 60 * 1000),
        });
      }

      if (item.statut === "en_cours") {
        historique.push({
          statut: "en_cours",
          acteur: item.technicien,
          date: new Date(item.dateCreation.getTime() + 60 * 60 * 1000),
        });
      }

      if (item.statut === "terminee") {
        historique.push({
          statut: "en_cours",
          acteur: item.technicien,
          date: new Date(item.dateCreation.getTime() + 60 * 60 * 1000),
        });

        historique.push({
          statut: "terminee",
          acteur: item.technicien,
          date: item.dateCloture,
        });
      }

      return {
        ...item,
        localisation: sites.find(
          (site) => site._id.toString() === item.site.toString(),
        ).localisation,
        historique,
      };
    });

    await Intervention.create(interventions);

    // 7. Synchroniser les missions actives des techniciens
    await User.updateOne({ _id: tech1._id }, { $set: { missionActive: true } });

    await User.updateOne({ _id: tech2._id }, { $set: { missionActive: true } });

    console.log("10 interventions creees");
    console.log("Seeder execute avec succes");
  } catch (error) {
    console.error("Erreur seeder :", error);
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
