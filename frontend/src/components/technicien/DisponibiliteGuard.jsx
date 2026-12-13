import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, RefreshCw } from "lucide-react";

import { getMonProfil } from "../../services/technicienService";

const DisponibiliteGuard = ({ children }) => {
  const [disponible, setDisponible] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const verifierDisponibilite = async () => {
      try {
        const response = await getMonProfil();
        setDisponible(response.data.disponibilite);
      } catch (err) {
        setError(err.message || "Impossible de vérifier votre disponibilité.");
      } finally {
        setLoading(false);
      }
    };

    verifierDisponibilite();
  }, []);

  if (loading) {
    return (
      <div className="disponibilite-loading">
        <RefreshCw className="spin" size={22} />
        Vérification de votre disponibilité...
      </div>
    );
  }

  if (error) {
    return <div className="disponibilite-alert error">{error}</div>;
  }

  if (!disponible) {
    return (
      <div className="disponibilite-alert error">
        <AlertTriangle size={22} />

        <div>
          <strong>Vous êtes actuellement indisponible.</strong>
          <p>
            Vous devez activer votre disponibilité pour rechercher de nouvelles
            interventions.
          </p>

          <Link to="/technicien/disponibilite">Modifier ma disponibilité</Link>
        </div>
      </div>
    );
  }

  return children;
};

export default DisponibiliteGuard;
