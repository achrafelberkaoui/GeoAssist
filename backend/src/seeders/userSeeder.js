require("dotenv").config();

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

const users = [
  {
    nom: "Client GeoAssist 1",
    email: "client1@geoassist.com",
    password: "123456",
    role: "client",
  },
  {
    nom: "Client GeoAssist 2",
    email: "client2@geoassist.com",
    password: "123456",
    role: "client",
  },
  {
    nom: "Technicien GeoAssist 1",
    email: "technicien1@geoassist.com",
    password: "123456",
    role: "technicien",
    disponibilite: false,
  },
  {
    nom: "Technicien GeoAssist 2",
    email: "technicien2@geoassist.com",
    password: "123456",
    role: "technicien",
    disponibilite: false,
  },
];

const seedUsers = async () => {
  try {
    await connectDB();

    for (const userData of users) {
      const existingUser = await User.findOne({
        email: userData.email,
      });

      if (existingUser) {
        console.log(`Utilisateur déjà existant : ${userData.email}`);
        continue;
      }

      await User.create(userData);

      console.log(`Utilisateur créé : ${userData.email}`);
    }

    console.log("Seeder terminé !");
  } catch (error) {
    console.error("Erreur Seeder :", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedUsers();
