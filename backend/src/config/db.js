const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("mongoDB connecte avec success");
    console.log("Host :", mongoose.connection.host);
    console.log("Database :", mongoose.connection.name);
  } catch (error) {
    console.error("Error de connexion Avec mongoDB : ", error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
