import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  AlertTriangle,
  Search,
  RefreshCw,
  Eye,
  Filter,
  XCircle,
  Plus,
} from "lucide-react";

import { getMesInterventions } from "../../services/interventionService";
import { getSecteursActifs } from "../../services/secteurService";

import "./MesSignalementsPage.css";

const statuts = [
  { value: "a_prendre_en_charge", label: "À prendre en charge" },
  { value: "affectee", label: "Affectée" },
  { value: "en_cours", label: "En cours" },
  { value: "terminee", label: "Terminée" },
];

const MesSignalementsPage = () => {
  const navigate = useNavigate();

  const [interventions, setInterventions] = useState([]);
  const [secteurs, setSecteurs] = useState([]);

  const [statut, setStatut] = useState("");
  const [secteur, setSecteur] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSecteurs = async () => {
      try {
        const response = await getSecteursActifs();
        setSecteurs(response.data || []);
      } catch (err) {
        console.error("Erreur chargement secteurs :", err);
      }
    };

    fetchSecteurs();
  }, []);

  const fetchInterventions = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMesInterventions({
        statut,
        secteur,
      });

      setInterventions(response.data || []);
    } catch (err) {
      setError(err.message || "Impossible de récupérer vos signalements.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInterventions();
  }, [statut, secteur]);

  const handleResetFilters = () => {
    setStatut("");
    setSecteur("");
  };

  const handleViewDetails = (interventionId) => {
    navigate(`/client/interventions/${interventionId}`);
  };

  const getStatutLabel = (value) => {
    const found = statuts.find((item) => item.value === value);
    return found?.label || value || "Non renseigné";
  };

  const getStatutClass = (value) => {
    switch (value) {
      case "a_prendre_en_charge":
        return "status-pending";

      case "affectee":
        return "status-assigned";

      case "en_cours":
        return "status-progress";

      case "terminee":
        return "status-completed";

      default:
        return "status-default";
    }
  };

  return (
    <div className="signalements-page">
      <div className="signalements-header">
        <div>
          <h1>Mes signalements</h1>
          <p>Consultez et suivez les interventions signalées sur vos sites.</p>
        </div>

        <button
          className="add-intervention-button"
          onClick={() => navigate("/client/interventions/nouvelle")}
        >
          <Plus size={18} />
          Nouveau signalement
        </button>
      </div>

      <div className="filters-card">
        <div className="filters-title">
          <Filter size={19} />
          <h2>Filtrer les signalements</h2>
        </div>

        <div className="filters-content">
          <div className="filter-group">
            <label htmlFor="filter-statut">Statut</label>

            <select
              id="filter-statut"
              value={statut}
              onChange={(e) => setStatut(e.target.value)}
            >
              <option value="">Tous les statuts</option>

              {statuts.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="filter-secteur">Secteur</label>

            <select
              id="filter-secteur"
              value={secteur}
              onChange={(e) => setSecteur(e.target.value)}
            >
              <option value="">Tous les secteurs</option>

              {secteurs.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.libelle || item.nom}
                </option>
              ))}
            </select>
          </div>

          <button
            className="reset-filters-button"
            onClick={handleResetFilters}
            disabled={!statut && !secteur}
          >
            <XCircle size={17} />
            Réinitialiser
          </button>
        </div>
      </div>

      <div className="signalements-results-header">
        <div>
          <h2>Résultats</h2>
          {!loading && (
            <p>
              {interventions.length} signalement
              {interventions.length > 1 ? "s" : ""}
            </p>
          )}
        </div>

        <button
          className="refresh-button"
          onClick={fetchInterventions}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Actualiser
        </button>
      </div>

      {loading && (
        <div className="signalements-loading">
          <div className="signalements-spinner"></div>
          <p>Chargement des signalements...</p>
        </div>
      )}

      {!loading && error && (
        <div className="signalements-error">
          <AlertTriangle size={20} />
          <p>{error}</p>

          <button onClick={fetchInterventions}>Réessayer</button>
        </div>
      )}

      {!loading && !error && interventions.length > 0 && (
        <div className="signalements-grid">
          {interventions.map((intervention) => (
            <article className="signalement-card" key={intervention._id}>
              <div className="signalement-card-header">
                <div className="signalement-icon">
                  <AlertTriangle size={21} />
                </div>

                <span
                  className={`status-badge ${getStatutClass(
                    intervention.statut,
                  )}`}
                >
                  {getStatutLabel(intervention.statut)}
                </span>
              </div>

              <div className="signalement-card-content">
                <h3>{intervention.titre}</h3>

                <p className="signalement-description">
                  {intervention.description}
                </p>

                <div className="signalement-info">
                  <span className="info-label">Site</span>

                  <span className="info-value">
                    {intervention.site?.nom || "Site non renseigné"}
                  </span>
                </div>

                <div className="signalement-info">
                  <span className="info-label">Secteur</span>

                  <span className="info-value">
                    {intervention.secteur?.libelle || "Secteur non renseigné"}
                  </span>
                </div>
              </div>

              <button
                className="details-button"
                onClick={() => handleViewDetails(intervention._id)}
              >
                <Eye size={17} />
                Voir le détail
              </button>
            </article>
          ))}
        </div>
      )}

      {!loading && !error && interventions.length === 0 && (
        <div className="signalements-empty">
          <div className="empty-icon">
            <Search size={35} />
          </div>

          <h2>Aucun signalement trouvé</h2>

          <p>
            Aucun signalement ne correspond aux filtres sélectionnés. Essayez de
            modifier vos critères de recherche.
          </p>

          {(statut || secteur) && (
            <button className="reset-empty-button" onClick={handleResetFilters}>
              Réinitialiser les filtres
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default MesSignalementsPage;
