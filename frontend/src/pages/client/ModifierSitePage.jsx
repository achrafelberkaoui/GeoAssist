import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { ArrowLeft, Save, Lock, MapPin } from "lucide-react";

import { getMesSites, updateSite } from "../../services/siteService";
import { getSecteursActifs } from "../../services/secteurService";

import SiteMap from "../../components/maps/SiteMap";

import "./ModifierSitePage.css";

const ModifierSitePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [site, setSite] = useState(null);

  const [nom, setNom] = useState("");
  const [adresse, setAdresse] = useState("");
  const [secteur, setSecteur] = useState("");
  const [position, setPosition] = useState(null);

  const [secteurs, setSecteurs] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchSite = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMesSites();

        const currentSite = response.data?.find((item) => item._id === id);

        if (!currentSite) {
          setError("Site introuvable.");
          return;
        }

        setSite(currentSite);

        setNom(currentSite.nom || "");
        setAdresse(currentSite.adresse || "");

        setSecteur(currentSite.secteur?._id || currentSite.secteur || "");

        const coordinates = currentSite.localisation?.coordinates;

        if (coordinates?.length === 2) {
          const [longitude, latitude] = coordinates;

          setPosition({
            longitude,
            latitude,
          });
        }

        if (currentSite.geoModifiable === true) {
          const secteursResponse = await getSecteursActifs();

          setSecteurs(secteursResponse.data || []);
        }
      } catch (err) {
        setError(err.message || "Impossible de charger le site.");
      } finally {
        setLoading(false);
      }
    };

    fetchSite();
  }, [id]);
console.log("Site complet :", site);
console.log("geoModifiable :", site?.geoModifiable);
console.log("Type :", typeof site?.geoModifiable);
  const geoModifiable = site?.geoModifiable === true;
console.log(site

);
console.log(geoModifiable);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!nom.trim() || !adresse.trim()) {
      setError("Le nom et l'adresse sont obligatoires.");
      return;
    }

    if (geoModifiable) {
      if (!secteur) {
        setError("Veuillez sélectionner un secteur.");
        return;
      }

      if (!position) {
        setError("Veuillez sélectionner une position sur la carte.");
        return;
      }
    }

    try {
      setSubmitting(true);

      const siteData = {
        nom: nom.trim(),
        adresse: adresse.trim(),
      };

      if (geoModifiable) {
        siteData.secteur = secteur;

        siteData.localisation = {
          type: "Point",
          coordinates: [position.longitude, position.latitude],
        };
      }

      const response = await updateSite(id, siteData);

      setSuccess(response.message || "Site modifie avec succes.");

      navigate("/client/sites", {
        state: {
          success: response.message || "Site modifie avec succes.",
        },
      });
    } catch (err) {
      if (err.status === 409 || err.data?.error === "SITE_GEO_BLOQUE") {
        setError(
          "site deja une intervention.",
        );
      } else {
        setError(err.message || "Impossible de modifier le site.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="edit-site-loading">Chargement du site...</div>;
  }

  if (!site) {
    return (
      <div className="edit-site-container">
        <p className="edit-error">{error || "Site introuvable."}</p>

        <button onClick={() => navigate("/client/sites")}>
          Retour à mes sites
        </button>
      </div>
    );
  }

  return (
    <div className="edit-site-container">
      {/* En-tête */}
      <div className="edit-site-header">
        <button
          className="back-button"
          onClick={() => navigate("/client/sites")}
        >
          <ArrowLeft size={18} />
          Retour
        </button>

        <div>
          <h1>Modifier un site</h1>
          <p>Modifiez les informations de votre site.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="edit-site-form">
        <section className="edit-section">
          <h2>Informations générales</h2>

          <div className="form-group">
            <label htmlFor="nom">Nom du site</label>

            <input
              id="nom"
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Nom du site"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="adresse">Adresse</label>

            <input
              id="adresse"
              type="text"
              value={adresse}
              onChange={(e) => setAdresse(e.target.value)}
              placeholder="Adresse du site"
              required
            />
          </div>
        </section>

        <section className="edit-section">
          <div className="section-title">
            <h2>Secteur</h2>

            {!geoModifiable && (
              <span className="locked-label">
                <Lock size={14} />
                Verrouillé
              </span>
            )}
          </div>

          {geoModifiable ? (
            <div className="form-group">
              <label htmlFor="secteur">Sélectionner un secteur</label>

              <select
                id="secteur"
                value={secteur}
                onChange={(e) => setSecteur(e.target.value)}
                required
              >
                <option value="">Choisir un secteur</option>

                {secteurs.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.libelle || item.nom}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div className="readonly-field">
              <Lock size={16} />
              <span>{site.secteur?.libelle || "Secteur non renseigné"}</span>
            </div>
          )}
        </section>

        <section className="edit-section">
          <div className="section-title">
            <h2>Position géographique</h2>

            {!geoModifiable && (
              <span className="locked-label">
                <Lock size={14} />
                Verrouillée
              </span>
            )}
          </div>

          {geoModifiable ? (
            <>
              <p className="section-description">
                Cliquez sur la carte pour sélectionner la nouvelle position du
                site.
              </p>

              <SiteMap position={position} onPositionSelect={setPosition} />

              {position && (
                <div className="coordinates-info">
                  <MapPin size={17} />

                  <span>Latitude : {position.latitude.toFixed(6)}</span>

                  <span>Longitude : {position.longitude.toFixed(6)}</span>
                </div>
              )}
            </>
          ) : (
            <div className="readonly-field">
              <Lock size={16} />

              <span>
                La position géographique ne peut plus être modifiée après la
                première intervention.
              </span>
            </div>
          )}
        </section>

        {error && <div className="edit-error">{error}</div>}

        {success && <div className="edit-success">{success}</div>}

        <div className="edit-form-actions">
          <button
            type="button"
            className="cancel-button"
            onClick={() => navigate("/client/sites")}
          >
            Annuler
          </button>

          <button type="submit" className="save-button" disabled={submitting}>
            <Save size={17} />

            {submitting ? "Enregistrement..." : "Enregistrer les modifications"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ModifierSitePage;
