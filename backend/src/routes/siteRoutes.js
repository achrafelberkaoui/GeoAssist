const express = require("express");
const router = express.Router();

const { getMySites, createSite, updateSite } = require("../controllers/siteController");

const {
  protegerRoute,
  autoriserRole,
} = require("../middlewares/authMiddleware");

router.get("/mes-sites", protegerRoute, autoriserRole("client"), getMySites);
router.post("/", protegerRoute, autoriserRole("client"), createSite);
router.patch("/:id", protegerRoute, autoriserRole("client"), updateSite);

module.exports = router;
