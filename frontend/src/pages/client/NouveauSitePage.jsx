import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Save } from "lucide-react";

import { createSite } from "../../services/siteService";
import { getSecteursActifs } from "../../services/secteurService";
import SiteMap from "../../components/maps/SiteMap";

import "./NouveauSitePage.css";

const NouveauSitePage = () => {
  const navigate = useNavigate();

  const [nom, setNom] = useState("");
  const [adresse, setAdresse] = useState("");
  const [secteur, setSecteur] = useState("");

  const [position, setPosition] = useState(null);
  const [secteurs, setSecteurs] = useState([]);

  const [loadingSecteurs, setLoadingSecteurs] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchSecteurs = async () => {
      try {
        const response = await getSecteursActifs();
        setSecteurs(response.data || []);
      } catch (error) {
        setError(error.message || "Impossible de charger les secteurs actifs.");
      } finally {
        setLoadingSecteurs(false);
      }
    };

    fetchSecteurs();
  }, []);

  const handlePositionSelect = (coordinates) => {
    setPosition(coordinates);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!nom.trim() || !adresse.trim() || !secteur) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    if (!position) {
      setError("Veuillez selectionner une position sur la carte.");
      return;
    }

    try {
      setSubmitting(true);

      const siteData = {
        nom: nom.trim(),
        adresse: adresse.trim(),
        secteur,
        localisation: {
          type: "Point",
          coordinates: [position.longitude, position.latitude],
        },
      };

      const response = await createSite(siteData);

      setSuccess(response.message || "Site crEe avec succes");

      setTimeout(() => {
        navigate("/client/sites");
      }, 1200);
    } catch (error) {
      setError(error.message || "Une erreur est survenue lors de la creation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="nouveau-site-page">
      <div className="nouveau-site-header">
        <button
          type="button"
          className="back-button"
          onClick={() => navigate("/client/sites")}
        >
          <ArrowLeft size={18} />
          Retour à mes sites
        </button>

        <h1>Créer un site</h1>

        <p>Ajoutez un établissement et indiquez sa position géographique.</p>
      </div>

      <form className="site-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <h2>Informations du site</h2>

          <div className="form-group">
            <label htmlFor="nom">Nom du site *</label>

            <input
              id="nom"
              type="text"
              placeholder="Ex : Site Maarif"
              value={nom}
              onChange={(event) => setNom(event.target.value)}
              maxLength={100}
            />
          </div>

          <div className="form-group">
            <label htmlFor="adresse">Adresse *</label>

            <input
              id="adresse"
              type="text"
              placeholder="Ex : Casablanca, Maarif"
              value={adresse}
              onChange={(event) => setAdresse(event.target.value)}
              maxLength={250}
            />
          </div>

          <div className="form-group">
            <label htmlFor="secteur">Secteur *</label>

            <select
              id="secteur"
              value={secteur}
              onChange={(event) => setSecteur(event.target.value)}
              disabled={loadingSecteurs || secteurs.length === 0}
            >
              <option value="">
                {loadingSecteurs
                  ? "Chargement des secteurs..."
                  : "Sélectionner un secteur"}
              </option>

              {secteurs.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.libelle}
                </option>
              ))}
            </select>

            {!loadingSecteurs && secteurs.length === 0 && (
              <small>Aucun secteur actif disponible.</small>
            )}
          </div>
        </div>

        <div className="form-section">
          <h2>Localisation du site</h2>

          <p className="map-instruction">
            <MapPin size={17} />
            Cliquez sur la carte pour choisir la position de votre site.
          </p>

          <SiteMap
            position={position}
            onPositionSelect={handlePositionSelect}
          />

          {position && (
            <div className="coordinates-info">
              <MapPin size={18} />

              <div>
                <strong>Position sélectionnée</strong>

                <p>Latitude : {position.latitude.toFixed(6)}</p>

                <p>Longitude : {position.longitude.toFixed(6)}</p>
              </div>
            </div>
          )}

          {!position && (
            <p className="position-warning">
              Aucune position sélectionnée. Cliquez sur la carte.
            </p>
          )}
        </div>

        {error && <div className="form-message form-error">{error}</div>}

        {success && <div className="form-message form-success">{success}</div>}

        <div className="form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate("/client/sites")}
          >
            Annuler
          </button>

          <button
            type="submit"
            className="submit-site-button"
            disabled={submitting || loadingSecteurs || secteurs.length === 0}
          >
            <Save size={18} />

            {submitting ? "Création en cours..." : "Créer le site"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default NouveauSitePage;
