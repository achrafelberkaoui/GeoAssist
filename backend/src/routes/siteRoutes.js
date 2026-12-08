const express = require("express");
const router = express.Router();

const { getMySites } = require("../controllers/siteController");

const {
  protegerRoute,
  autoriserRole,
} = require("../middlewares/authMiddleware");

router.get("/mes-sites", protegerRoute, autoriserRole("client"), getMySites);

module.exports = router;
