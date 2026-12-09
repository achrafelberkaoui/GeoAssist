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
} = require("../controllers/interventionController");

router.use(protegerRoute, autoriserRole("client"));

router.post("/", signalerPanne);

router.get("/mes-interventions", getMesInterventions);

router.get("/:id", getDetailIntervention);

module.exports = router;
