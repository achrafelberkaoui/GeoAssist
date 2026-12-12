import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { AlertTriangle, ArrowLeft, CheckCircle, Send } from "lucide-react";

import { getMesSites } from "../../services/siteService";
import { signalerPanne } from "../../services/interventionService";

import "./SignalerPannePage.css";

const SignalerPannePage = () => {
  const navigate = useNavigate();

  const [sites, setSites] = useState([]);

  const [site, setSite] = useState("");
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");

  const [loadingSites, setLoadingSites] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    const fetchSites = async () => {
      try {
        setLoadingSites(true);
        setError("");

        const response = await getMesSites();

        setSites(response.data || []);
      } catch (err) {
        setError(err.message || "Impossible de récupérer vos sites.");
      } finally {
        setLoadingSites(false);
      }
    };

    fetchSites();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess(null);

    if (!site || !titre.trim() || !description.trim()) {
      setError("Veuillez remplir tous les champs obligatoires.");
      return;
    }

    try {
      setSubmitting(true);

      const panneData = {
        site,
        titre: titre.trim(),
        description: description.trim(),
      };

      const response = await signalerPanne(panneData);

      setSuccess(response.data);

      setSite("");
      setTitre("");
      setDescription("");
    } catch (err) {
      setError(err.message || "Impossible de signaler cette panne.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="report-page">
        <div className="report-success-card">
          <div className="success-icon">
            <CheckCircle size={42} />
          </div>

          <h1>Panne signalée avec succès !</h1>

          <p>Votre demande d'intervention a bien été enregistrée.</p>

          <div className="created-intervention">
            <div>
              <span>Référence</span>
              <strong>{success._id || "Intervention créée"}</strong>
            </div>

            <div>
              <span>Titre</span>
              <strong>{success.titre}</strong>
            </div>

            <div>
              <span>Statut initial</span>
              <strong className="initial-status">À prendre en charge</strong>
            </div>
          </div>

          <button
            className="report-primary-button"
            onClick={() => navigate("/client/interventions")}
          >
            Consulter mes interventions
          </button>

          <button
            className="report-secondary-button"
            onClick={() => setSuccess(null)}
          >
            Signaler une autre panne
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="report-page">
      <div className="report-header">
        <button
          className="report-back-button"
          onClick={() => navigate("/client/interventions")}
        >
          <ArrowLeft size={18} />
          Retour
        </button>

        <div className="report-title">
          <div className="report-title-icon">
            <AlertTriangle size={25} />
          </div>

          <div>
            <h1>Signaler une panne</h1>
            <p>Déclarez un problème sur l'un de vos sites.</p>
          </div>
        </div>
      </div>

      <form className="report-form" onSubmit={handleSubmit}>
        <div className="report-form-heading">
          <h2>Informations de la panne</h2>

          <p>Les champs marqués d'un * sont obligatoires.</p>
        </div>

        <div className="report-form-group">
          <label htmlFor="site">Site concerné *</label>

          {loadingSites ? (
            <div className="report-loading">Chargement de vos sites...</div>
          ) : sites.length === 0 ? (
            <div className="report-empty">
              Vous ne possédez aucun site. Veuillez créer un site avant de
              signaler une panne.
            </div>
          ) : (
            <select
              id="site"
              value={site}
              onChange={(event) => setSite(event.target.value)}
              required
            >
              <option value="">Sélectionner un site</option>

              {sites.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.nom} - {item.adresse}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="report-form-group">
          <label htmlFor="titre">Titre de la panne *</label>

          <input
            id="titre"
            type="text"
            value={titre}
            onChange={(event) => setTitre(event.target.value)}
            placeholder="Exemple : Panne électrique"
            maxLength={150}
            required
          />
        </div>

        <div className="report-form-group">
          <label htmlFor="description">Description *</label>

          <textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Décrivez précisément le problème rencontré..."
            rows={6}
            maxLength={2000}
            required
          />

          <span className="report-character-count">
            {description.length} caractères
          </span>
        </div>

        <div className="report-status-info">
          <AlertTriangle size={19} />

          <div>
            <strong>Statut initial de la demande</strong>
            <p>
              Votre intervention sera créée avec le statut « À prendre en charge
              ».
            </p>
          </div>
        </div>

        {error && <div className="report-error">{error}</div>}

        <div className="report-actions">
          <button
            type="button"
            className="report-cancel-button"
            onClick={() => navigate("/client/interventions")}
          >
            Annuler
          </button>

          <button
            type="submit"
            className="report-primary-button"
            disabled={submitting || loadingSites || sites.length === 0}
          >
            <Send size={17} />

            {submitting ? "Envoi en cours..." : "Signaler la panne"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default SignalerPannePage;
