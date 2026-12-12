import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  Building2,
  MapPin,
  Plus,
  RefreshCw,
} from "lucide-react";

import { getMesSites } from "../../services/siteService";
import SiteLocationMap from "../../components/maps/SiteLocationMap";
import "./MesSitesPage.css";

const MesSitesPage = () => {
  const navigate = useNavigate();

  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSite, setSelectedSite] = useState(null);

  const fetchSites = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMesSites();

      setSites(response.data || []);
    } catch (error) {
      setError(error.message || "Impossible de récupérer vos sites.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSites();
  }, []);

  const handleAddSite = () => {
    navigate("/client/sites/nouveau");
  };

  if (loading) {
    return (
      <div className="sites-loading">
        <div className="sites-spinner"></div>
        <p>Chargement de vos sites...</p>
      </div>
    );
  }
  return (
    <div className="mes-sites-page">
      <div className="sites-header">
        <div>
          <h1>Mes sites</h1>
          <p>Consultez et gérez les établissements de votre entreprise.</p>
        </div>

        <button className="add-site-button" onClick={handleAddSite}>
          <Plus size={18} />
          Ajouter un site
        </button>
      </div>

      {error && (
        <div className="sites-error">
          <p>{error}</p>

          <button onClick={fetchSites}>
            <RefreshCw size={16} />
            Réessayer
          </button>
        </div>
      )}

      {!error && sites.length === 0 && (
        <div className="sites-empty">
          <div className="empty-icon">
            <Building2 size={36} />
          </div>

          <h2>Aucun site pour le moment</h2>

          <p>
            Vous n'avez pas encore ajouté d'établissement. Commencez par créer
            votre premier site.
          </p>

          <button className="add-site-button" onClick={handleAddSite}>
            <Plus size={18} />
            Ajouter mon premier site
          </button>
        </div>
      )}

      {!error && sites.length > 0 && (
        <>
          <div className="sites-count">
            <span>
              {sites.length} site{sites.length > 1 ? "s" : ""}
            </span>
          </div>

          <div className="sites-grid">
            {sites.map((site) => (
              <article className="site-card" key={site._id || site.id}>
                <div className="site-card-top">
                  <div className="site-icon">
                    <Building2 size={23} />
                  </div>

                  <span className="site-sector-badge">
                    {site.secteur?.libelle || "Sans secteur"}
                  </span>
                </div>

                <div className="site-card-content">
                  <h3>{site.nom}</h3>

                  <div className="site-info">
                    <MapPin size={17} />
                    <span>{site.adresse || "Adresse non renseignée"}</span>
                  </div>
                </div>

                <div className="site-secondary-actions">
                  <button
                    className="site-action-button"
                    onClick={() => setSelectedSite(site)}
                  >
                    <MapPin size={16} />
                    Voir sur la carte
                  </button>

                  <button
                    className="site-action-button"
                    onClick={() =>
                      navigate(`/client/sites/${site._id}/modifier`)
                    }
                  >
                    <Building2 size={16} />
                    Modifier
                  </button>
                </div>

                <button
                  className="report-fault-button"
                  onClick={() =>
                    navigate("/client/interventions/nouvelle", {
                      state: { siteId: site._id },
                    })
                  }
                >
                  <AlertTriangle size={17} />
                  Signaler une panne
                </button>
              </article>
            ))}
          </div>
        </>
      )}
      {selectedSite && (
        <div className="map-modal-overlay">
          <div className="map-modal">
            <div className="map-modal-header">
              <h2>{selectedSite.nom}</h2>

              <button onClick={() => setSelectedSite(null)}>✕</button>
            </div>

            <p>{selectedSite.adresse}</p>

            <SiteLocationMap site={selectedSite} />
          </div>
        </div>
      )}
    </div>
  );
};

export default MesSitesPage;
