const express = require("express");
const router = express.Router();

const { getActiveSecteurs } = require("../controllers/secteurController");

const {
  protegerRoute,
  autoriserRole,
} = require("../middlewares/authMiddleware");

router.get(
  "/actifs",
  protegerRoute,
  autoriserRole("client"),
  getActiveSecteurs,
);

module.exports = router;
