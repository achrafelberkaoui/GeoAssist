import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";

import {
  ArrowLeft,
  AlertTriangle,
  MapPin,
  Building2,
  User,
  Calendar,
  History,
  Clock,
} from "lucide-react";

import { getInterventionById } from "../../services/interventionService";

import "./DetailInterventionPage.css";

const getStatutLabel = (statut) => {
  const labels = {
    a_prendre_en_charge: "À prendre en charge",
    affectee: "Affectée",
    en_cours: "En cours",
    terminee: "Terminée",
  };

  return labels[statut] || statut || "Non renseigné";
};

const getStatutClass = (statut) => {
  const classes = {
    a_prendre_en_charge: "status-pending",
    affectee: "status-assigned",
    en_cours: "status-progress",
    terminee: "status-completed",
  };

  return classes[statut] || "status-default";
};

const DetailInterventionPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [intervention, setIntervention] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getInterventionById(id);

        setIntervention(response.data);
      } catch (err) {
        setError(err.message || "Impossible de récupérer le détail.");
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  if (loading) {
    return <div className="detail-loading">Chargement du signalement...</div>;
  }

  if (error || !intervention) {
    return (
      <div className="detail-page">
        <div className="detail-error">
          <AlertTriangle size={22} />
          <p>{error || "Signalement introuvable."}</p>

          <button onClick={() => navigate("/client/interventions")}>
            Retour à mes signalements
          </button>
        </div>
      </div>
    );
  }

  const historique = intervention.historique || [];

  const formatDate = (date) => {
    if (!date) return "Date non renseignée";

    return new Date(date).toLocaleString("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="detail-page">
      <div className="detail-header">
        <button
          className="detail-back-button"
          onClick={() => navigate("/client/interventions")}
        >
          <ArrowLeft size={18} />
          Retour aux signalements
        </button>

        <h1>Détail du signalement</h1>

        <p>Consultez les informations et le suivi de votre intervention.</p>
      </div>

      <div className="detail-card">
        <div className="detail-title-row">
          <div className="detail-title-icon">
            <AlertTriangle size={24} />
          </div>

          <div className="detail-title-content">
            <h2>{intervention.titre}</h2>

            <span
              className={`status-badge ${getStatutClass(intervention.statut)}`}
            >
              {getStatutLabel(intervention.statut)}
            </span>
          </div>
        </div>

        <div className="detail-description">
          <h3>Description</h3>
          <p>{intervention.description || "Aucune description."}</p>
        </div>

        <div className="detail-information-grid">
          <div className="detail-information">
            <Building2 size={19} />
            <div>
              <span>Site</span>
              <strong>{intervention.site?.nom || "Non renseigné"}</strong>
              <small>{intervention.site?.adresse || ""}</small>
            </div>
          </div>

          <div className="detail-information">
            <MapPin size={19} />
            <div>
              <span>Secteur</span>
              <strong>
                {intervention.secteur?.libelle || "Non renseigné"}
              </strong>
            </div>
          </div>

          <div className="detail-information">
            <Calendar size={19} />
            <div>
              <span>Date de création</span>
              <strong>{formatDate(intervention.dateCreation)}</strong>
            </div>
          </div>

          <div className="detail-information">
            <User size={19} />
            <div>
              <span>Technicien affecté</span>
              <strong>
                {intervention.technicien?.nom || "Pas encore affecté"}
              </strong>
            </div>
          </div>
        </div>
      </div>

      <div className="history-card">
        <div className="history-header">
          <History size={21} />
          <h2>Historique de l'intervention</h2>
        </div>

        {historique.length === 0 ? (
          <div className="history-empty">
            Aucun événement dans l'historique pour le moment.
          </div>
        ) : (
          <div className="history-list">
            {historique.map((item, index) => (
              <div className="history-item" key={item._id || index}>
                <div className="history-timeline">
                  <div className="history-dot"></div>

                  {index !== historique.length - 1 && (
                    <div className="history-line"></div>
                  )}
                </div>

                <div className="history-content">
                  <h3>{item.action || item.description || "Mise à jour"}</h3>

                  {item.description && item.action && <p>{item.description}</p>}

                  <div className="history-meta">
                    <span>
                      <User size={14} />
                      {item.acteur?.nom || "Utilisateur"}
                    </span>

                    <span>
                      <Clock size={14} />
                      {formatDate(item.date)}
                    </span>
                    <Link to={`/client/interventions/${id}/journal`}>
                      <History size={17} />
                      Consulter le journal
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailInterventionPage;
