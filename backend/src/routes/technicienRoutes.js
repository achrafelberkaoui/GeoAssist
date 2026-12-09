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
} = require("../controllers/technicienController");

router.use(protegerRoute, autoriserRole("technicien"));
router.patch("/me/position", enregistrerPosition);
router.patch("/me/disponibilite", modifierMaDisponibilite);
router.get("/mon-profil", consulterMonProfil);

module.exports = router;
