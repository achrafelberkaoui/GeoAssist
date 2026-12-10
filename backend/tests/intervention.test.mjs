import { beforeAll, afterAll, beforeEach, describe, it, expect } from "vitest";

import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

const User = require("../src/models/User");
const Secteur = require("../src/models/Secteur");
const Site = require("../src/models/Site");
const Intervention = require("../src/models/Intervention");

const {
  ajouterObservation,
  consulterHistorique,
} = require("../src/services/interventionService");

const {
  getStatistiquesParSecteur,
} = require("../src/services/statistiqueService");

let mongoServer;

let client;
let autreClient;
let technicien;
let secteur;
let site;
let intervention;

const creerIntervention = async (options = {}) => {
  const dateCreation =
    options.dateCreation || new Date("2026-06-10T10:00:00.000Z");

  return Intervention.create({
    titre: options.titre || "Panne de climatisation",
    description: "La climatisation ne fonctionne plus.",
    client: options.client || client._id,
    site: options.site || site._id,
    secteur: options.secteur || secteur._id,
    technicien: options.technicien || null,
    localisation: {
      type: "Point",
      coordinates: [-7.5898, 33.5731],
    },
    statut: options.statut || "a_prendre_en_charge",
    dateCreation,
    dateCloture: options.dateCloture || null,
    historique: [
      {
        statut: "a_prendre_en_charge",
        acteur: options.client || client._id,
        date: dateCreation,
      },
    ],
  });
};

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();

  await mongoose.connect(mongoServer.getUri());
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Secteur.deleteMany({}),
    Site.deleteMany({}),
    Intervention.deleteMany({}),
  ]);

  client = await User.create({
    nom: "Client Test",
    email: "client@test.com",
    password: "123456",
    role: "client",
  });

  autreClient = await User.create({
    nom: "Autre Client",
    email: "autre@test.com",
    password: "123456",
    role: "client",
  });

  technicien = await User.create({
    nom: "Technicien Test",
    email: "technicien@test.com",
    password: "123456",
    role: "technicien",
    disponibilite: true,
  });

  secteur = await Secteur.create({
    code: "CASA",
    libelle: "Casablanca",
    actif: true,
  });

  site = await Site.create({
    nom: "Site Test",
    adresse: "Maarif, Casablanca",
    client: client._id,
    secteur: secteur._id,
    localisation: {
      type: "Point",
      coordinates: [-7.5898, 33.5731],
    },
  });

  intervention = await creerIntervention();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe("Tests des interventions GeoAssist", () => {
  it("doit permettre au client d'ajouter une observation", async () => {
    const resultat = await ajouterObservation(
      intervention._id.toString(),
      client._id.toString(),
      "client",
      "Le problème est toujours présent.",
    );

    expect(resultat.notes).toHaveLength(1);
    expect(resultat.notes[0].texte).toBe("Le problème est toujours présent.");
    expect(resultat.notes[0].auteur._id.toString()).toBe(client._id.toString());
  });

  it("doit refuser une observation apres la cloture", async () => {
    await Intervention.updateOne(
      { _id: intervention._id },
      { $set: { statut: "terminee" } },
    );

    await expect(
      ajouterObservation(
        intervention._id.toString(),
        client._id.toString(),
        "client",
        "Nouvelle observation",
      ),
    ).rejects.toThrow("INTERVENTION_CLOTUREE");
  });

  it("doit refuser l'historique a un autre client", async () => {
    await expect(
      consulterHistorique(
        intervention._id.toString(),
        autreClient._id.toString(),
        "client",
      ),
    ).rejects.toThrow("ACCES_INTERDIT");
  });

  it("doit calculer les statistiques uniquement pour le client connecte", async () => {
    await creerIntervention({
      titre: "Intervention terminee",
      statut: "terminee",
      dateCreation: new Date("2026-06-11T10:00:00.000Z"),
      dateCloture: new Date("2026-06-11T12:00:00.000Z"),
      technicien: technicien._id,
    });

    await creerIntervention({
      titre: "Intervention autre client",
      client: autreClient._id,
      dateCreation: new Date("2026-06-12T10:00:00.000Z"),
    });

    const resultat = await getStatistiquesParSecteur(
      client._id.toString(),
      "2026-01-01",
      "2026-12-31",
    );

    expect(resultat.resume.totalInterventions).toBe(2);
    expect(resultat.resume.totalTerminees).toBe(1);
    expect(resultat.statistiques).toHaveLength(1);
    expect(resultat.statistiques[0].tempsMoyenResolutionHeures).toBe(2);
  });
});
