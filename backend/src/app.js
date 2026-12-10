const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/authRoutes");
const secteurRoutes = require("./routes/secteurRoutes");
const siteRoutes = require("./routes/siteRoutes");
const interventionRoutes = require("./routes/interventionRoutes");
const technicienRoutes = require("./routes/technicienRoutes");
const statistiqueRoutes = require("./routes/statistiqueRoutes");
const app = express();
app.use(cors());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.json({
    message: "Bienvenue sur l'API GeoAssist",
  });
});
app.use("/api/auth", authRoutes);
app.use("/api/secteurs", secteurRoutes);
app.use("/api/sites", siteRoutes);
app.use("/api/interventions", interventionRoutes);
app.use("/api/techniciens", technicienRoutes);
app.use("/api/statistiques", statistiqueRoutes);

module.exports = app;
