import { useEffect, useState } from "react";
import {
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Clock,
  ShieldCheck,
} from "lucide-react";

import {
  getMonProfil,
  modifierMaDisponibilite,
} from "../../services/technicienService";

import "./TechnicienDisponibilitePage.css";

const TechnicienDisponibilitePage = () => {
  const [disponibilite, setDisponibilite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchProfil = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMonProfil();

        setDisponibilite(response.data.disponibilite);
      } catch (err) {
        setError(err.message || "Impossible de récupérer votre disponibilité.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfil();
  }, []);

  const changerDisponibilite = async () => {
    if (disponibilite === null || saving) return;

    const nouvelleDisponibilite = !disponibilite;

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await modifierMaDisponibilite(nouvelleDisponibilite);

      setDisponibilite(response.data.disponibilite);

      setSuccess(
        response.message ||
          (nouvelleDisponibilite
            ? "Vous êtes maintenant disponible."
            : "Vous êtes maintenant indisponible."),
      );
    } catch (err) {
      setError(err.message || "Impossible de modifier votre disponibilité.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="disponibilite-loading">
        <RefreshCw className="spin" size={22} />
        <p>Chargement de votre disponibilité...</p>
      </div>
    );
  }

  return (
    <div className="technicien-disponibilite-page">
      <div className="disponibilite-header">
        <h1>Ma disponibilité</h1>
        <p>
          Gérez votre disponibilité pour recevoir de nouvelles interventions.
        </p>
      </div>

      {error && (
        <div className="disponibilite-alert error">
          <AlertTriangle size={19} />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="disponibilite-alert success">
          <CheckCircle size={19} />
          <p>{success}</p>
        </div>
      )}

      <div className="disponibilite-card">
        <div className="disponibilite-card-header">
          <div className="disponibilite-icon">
            <ShieldCheck size={25} />
          </div>

          <div>
            <h2>État actuel</h2>
            <p>Votre statut de disponibilité</p>
          </div>
        </div>

        <div
          className={`disponibilite-status ${
            disponibilite ? "available" : "unavailable"
          }`}
        >
          <span className="status-indicator"></span>

          {disponibilite ? "Disponible" : "Indisponible"}
        </div>

        <p className="disponibilite-description">
          {disponibilite
            ? "Vous pouvez rechercher et prendre en charge de nouvelles interventions."
            : "Vous ne pouvez pas rechercher ni prendre en charge de nouvelles interventions."}
        </p>

        <div className="disponibilite-switch-container">
          <div>
            <strong>Modifier ma disponibilité</strong>
            <p>
              {disponibilite
                ? "Désactivez votre disponibilité si vous ne pouvez plus recevoir de missions."
                : "Activez votre disponibilité pour rechercher de nouvelles interventions."}
            </p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={disponibilite}
            aria-label="Modifier ma disponibilité"
            className={`disponibilite-switch ${disponibilite ? "active" : ""}`}
            onClick={changerDisponibilite}
            disabled={saving}
          >
            <span></span>
          </button>
        </div>

        {saving && (
          <div className="disponibilite-saving">
            <RefreshCw className="spin" size={16} />
            Modification en cours...
          </div>
        )}
      </div>

      <div className="mission-information">
        <div className="mission-information-icon">
          <Clock size={22} />
        </div>

        <div>
          <h3>Concernant vos missions en cours</h3>

          <p>
            Passer en mode indisponible ne supprime pas et n'annule pas une
            mission qui vous a déjà été affectée. Vous pouvez continuer à gérer
            vos missions actives.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TechnicienDisponibilitePage;
