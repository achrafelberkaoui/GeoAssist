const express = require("express");
const router = express.Router();

const {
  protegerRoute,
  autoriserRole,
} = require("../middlewares/authMiddleware");

const {
  getStatistiquesParSecteur,
} = require("../controllers/statistiqueController");

router.get(
  "/secteurs",
  protegerRoute,
  autoriserRole("client"),
  getStatistiquesParSecteur,
);

module.exports = router;
