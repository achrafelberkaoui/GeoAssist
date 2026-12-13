import { useState } from "react";
import { getStatistiquesParSecteur } from "../../services/statistiqueService";
import "./StatistiquesSecteursPage.css";

function StatistiquesSecteursPage() {
  const [dateDebut, setDateDebut] = useState("");
  const [dateFin, setDateFin] = useState("");
  const [resultat, setResultat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [erreur, setErreur] = useState("");

  const chargerStatistiques = async () => {
    setErreur("");
    setResultat(null);

    if (!dateDebut || !dateFin) {
      setErreur("Veuillez sélectionner les deux dates.");
      return;
    }

    if (dateDebut >= dateFin) {
      setErreur("La date de début doit être antérieure à la date de fin.");
      return;
    }

    try {
      setLoading(true);

      const response = await getStatistiquesParSecteur(dateDebut, dateFin);

      setResultat(response.data);
    } catch (error) {
      setErreur(error.message || "Impossible de charger les statistiques.");
    } finally {
      setLoading(false);
    }
  };

  const formaterDelai = (heures) => {
    if (heures === null || heures === undefined) {
      return "Non renseigné";
    }

    return `${Math.round(heures * 60)} min`;
  };

  return (
    <div className="statistiques-page">
      <div className="statistiques-header">
        <div>
          <h1>Statistiques par secteur</h1>
          <p>Consultez les indicateurs de résolution de vos interventions.</p>
        </div>
      </div>

      <section className="statistiques-filtres">
        <div className="statistique-champ">
          <label htmlFor="dateDebut">Date de début</label>
          <input
            id="dateDebut"
            type="date"
            value={dateDebut}
            onChange={(e) => setDateDebut(e.target.value)}
          />
        </div>

        <div className="statistique-champ">
          <label htmlFor="dateFin">Date de fin</label>
          <input
            id="dateFin"
            type="date"
            value={dateFin}
            onChange={(e) => setDateFin(e.target.value)}
          />
        </div>

        <button type="button" onClick={chargerStatistiques} disabled={loading}>
          {loading ? "Chargement..." : "Afficher les statistiques"}
        </button>
      </section>

      {erreur && <div className="statistiques-erreur">{erreur}</div>}

      {resultat && (
        <>
          <section className="statistiques-resume">
            <div className="statistique-card">
              <span>Total des interventions</span>
              <strong>{resultat.resume.totalInterventions}</strong>
            </div>

            <div className="statistique-card">
              <span>Interventions terminées</span>
              <strong>{resultat.resume.totalTerminees}</strong>
            </div>

            <div className="statistique-card">
              <span>Nombre de secteurs</span>
              <strong>{resultat.resume.nombreSecteurs}</strong>
            </div>
          </section>

          <section className="statistiques-table-section">
            <h2>Résultats par secteur</h2>

            {resultat.statistiques.length === 0 ? (
              <p className="statistiques-vide">
                Aucune intervention trouvée pour cette période.
              </p>
            ) : (
              <div className="statistiques-table-wrapper">
                <table className="statistiques-table">
                  <thead>
                    <tr>
                      <th>Secteur</th>
                      <th>État</th>
                      <th>Total</th>
                      <th>Terminées</th>
                      <th>Délai moyen</th>
                    </tr>
                  </thead>

                  <tbody>
                    {resultat.statistiques.map((item) => (
                      <tr key={item.secteur.id}>
                        <td>
                          <strong>{item.secteur.libelle}</strong>
                          <small>{item.secteur.code}</small>
                        </td>

                        <td>
                          <span
                            className={
                              item.secteur.actif
                                ? "secteur-actif"
                                : "secteur-inactif"
                            }
                          >
                            {item.secteur.actif ? "Actif" : "Inactif"}
                          </span>
                        </td>

                        <td>{item.totalInterventions}</td>

                        <td>{item.interventionsTerminees}</td>

                        <td>
                          {item.interventionsTerminees === 0
                            ? "Non renseigné"
                            : formaterDelai(item.tempsMoyenResolutionHeures)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default StatistiquesSecteursPage;
