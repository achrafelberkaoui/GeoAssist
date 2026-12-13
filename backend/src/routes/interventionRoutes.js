const express = require("express");

const router = express.Router();

const {
  protegerRoute,
  autoriserRole,
} = require("../middlewares/authMiddleware");

const {
  signalerPanne,
  getMesInterventions,
  getDetailIntervention,
  ajouterObservation,
  consulterHistorique,
} = require("../controllers/interventionController");

router.post("/", protegerRoute, autoriserRole("client"), signalerPanne);
router.get(
  "/mes-interventions",
  protegerRoute,
  autoriserRole("client"),
  getMesInterventions,
);
router.get(
  "/:id",
  protegerRoute,
  autoriserRole("client", "technicien"),
  getDetailIntervention,
);
router.post(
  "/:id/observations",
  protegerRoute,
  autoriserRole("client", "technicien"),
  ajouterObservation,
);
router.get(
  "/:id/historique",
  protegerRoute,
  autoriserRole("client", "technicien"),
  consulterHistorique,
);

module.exports = router;
