const Secteur = require("../models/Secteur");

const getActiveSecteurs = async () => {
  const secteurs = await Secteur.find({
    actif: true,
  }).sort({ libelle: 1 });

  return secteurs;
};

module.exports = {
  getActiveSecteurs,
};
