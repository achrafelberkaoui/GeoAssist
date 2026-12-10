const express = require("express");
const router = express.Router();

const {
  protegerRoute,
  autoriserRole,
} = require("../middlewares/authMiddleware");

const {
  enregistrerPosition,
  modifierMaDisponibilite,
  consulterMonProfil,
  rechercherProches,
  prendreEnCharge,
  terminerMaMission,
  demarrerMaMission,
  consulterMesMissions,
} = require("../controllers/technicienController");

router.use(protegerRoute, autoriserRole("technicien"));
router.patch("/me/position", enregistrerPosition);
router.patch("/me/disponibilite", modifierMaDisponibilite);
router.get("/mon-profil", consulterMonProfil);
router.get("/proches", rechercherProches);
router.patch("/interventions/:id/prendre-en-charge", prendreEnCharge);
router.get("/mes-missions", consulterMesMissions);
router.patch("/missions/:id/demarrer", demarrerMaMission);
router.patch("/missions/:id/terminer", terminerMaMission);

module.exports = router;
