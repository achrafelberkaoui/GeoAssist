const Site = require("../models/Site");

const getMySites = async (clientId) => {
  const sites = await Site.find({
    client: clientId,
  })
    .populate("secteur", "code libelle")
    .sort({ createdAt: -1 });

  return sites;
};

module.exports = {
  getMySites,
};
