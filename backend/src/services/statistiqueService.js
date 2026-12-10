const mongoose = require("mongoose");
const Intervention = require("../models/Intervention");

const verifierObjectId = (id) => {
  return mongoose.Types.ObjectId.isValid(id) && /^[a-fA-F0-9]{24}$/.test(id);
};

const verifierPeriode = (dateDebut, dateFin) => {
  if (!dateDebut || !dateFin) {
    throw new Error("DATES_OBLIGATOIRES");
  }

  const debut = new Date(dateDebut);
  const fin = new Date(dateFin);

  if (Number.isNaN(debut.getTime()) || Number.isNaN(fin.getTime())) {
    throw new Error("DATES_INVALIDES");
  }

  if (debut >= fin) {
    throw new Error("PERIODE_INVALIDE");
  }

  return { debut, fin };
};

const getStatistiquesParSecteur = async (clientId, dateDebut, dateFin) => {
  if (!verifierObjectId(clientId)) {
    throw new Error("CLIENT_ID_INVALIDE");
  }

  const periode = verifierPeriode(dateDebut, dateFin);

  const filtreDates = {
    $gte: periode.debut,
    $lte: periode.fin,
  };

  const statistiques = await Intervention.aggregate([
    {
      $match: {
        client: new mongoose.Types.ObjectId(clientId),
        dateCreation: filtreDates,
      },
    },

    {
      $group: {
        _id: "$secteur",

        totalInterventions: {
          $sum: 1,
        },

        interventionsTerminees: {
          $sum: {
            $cond: [{ $eq: ["$statut", "terminee"] }, 1, 0],
          },
        },

        tempsMoyenResolutionHeures: {
          $avg: {
            $cond: [
              {
                $and: [
                  { $eq: ["$statut", "terminee"] },
                  { $ne: ["$dateCloture", null] },
                ],
              },
              {
                $divide: [
                  {
                    $subtract: ["$dateCloture", "$dateCreation"],
                  },
                  3600000,
                ],
              },
              null,
            ],
          },
        },
      },
    },

    {
      $lookup: {
        from: "secteurs",
        localField: "_id",
        foreignField: "_id",
        as: "secteur",
      },
    },

    {
      $unwind: "$secteur",
    },

    {
      $project: {
        _id: 0,

        secteur: {
          id: "$secteur._id",
          code: "$secteur.code",
          libelle: "$secteur.libelle",
          actif: "$secteur.actif",
        },

        totalInterventions: 1,
        interventionsTerminees: 1,

        tempsMoyenResolutionHeures: {
          $round: [
            {
              $ifNull: ["$tempsMoyenResolutionHeures", 0],
            },
            2,
          ],
        },
      },
    },

    {
      $sort: {
        totalInterventions: -1,
      },
    },
  ]);

  const totalInterventions = statistiques.reduce(
    (total, item) => total + item.totalInterventions,
    0,
  );

  const totalTerminees = statistiques.reduce(
    (total, item) => total + item.interventionsTerminees,
    0,
  );

  return {
    periode: {
      dateDebut: periode.debut,
      dateFin,
    },

    resume: {
      totalInterventions,
      totalTerminees,
      nombreSecteurs: statistiques.length,
    },

    statistiques,
  };
};

module.exports = {
  getStatistiquesParSecteur,
};
