import { useEffect, useState } from "react";
import {
  MapPin,
  Navigation,
  RefreshCw,
  Save,
  AlertTriangle,
  CheckCircle,
  Clock,
} from "lucide-react";

import {
  getMonProfil,
  updateMaPosition,
} from "../../services/technicienService";

import SiteMap from "../../components/maps/SiteMap";

import "./TechnicienPositionPage.css";

const positionParDefaut = {
  latitude: 33.5731,
  longitude: -7.5898,
};

const TechnicienPositionPage = () => {
  const [position, setPosition] = useState(null);
  const [positionUpdatedAt, setPositionUpdatedAt] = useState(null);

  const [loading, setLoading] = useState(true);
  const [geolocating, setGeolocating] = useState(false);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [manualMode, setManualMode] = useState(false);

  useEffect(() => {
    const fetchProfil = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getMonProfil();
        const profil = response.data;

        if (
          profil?.position?.coordinates &&
          profil.position.coordinates.length === 2
        ) {
          const [longitude, latitude] = profil.position.coordinates;

          setPosition({ latitude, longitude });
        }

        setPositionUpdatedAt(profil?.positionUpdatedAt || null);
      } catch (err) {
        setError(err.message || "Impossible de récupérer votre profil.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfil();
  }, []);

  const enregistrerPosition = async (nouvellePosition) => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const response = await updateMaPosition(nouvellePosition);

      setPosition(nouvellePosition);
      setPositionUpdatedAt(
        response.data?.positionUpdatedAt || new Date().toISOString(),
      );

      setSuccess("Votre position a été enregistrée avec succès.");
      setManualMode(false);
    } catch (err) {
      setError(err.message || "Impossible d'enregistrer votre position.");
    } finally {
      setSaving(false);
    }
  };

  const utiliserPositionActuelle = () => {
    setError("");
    setSuccess("");

    if (!navigator.geolocation) {
      setError(
        "La géolocalisation n'est pas prise en charge par votre navigateur. Choisissez votre position sur la carte.",
      );
      setManualMode(true);
      return;
    }

    setGeolocating(true);

    navigator.geolocation.getCurrentPosition(
      async (resultat) => {
        const nouvellePosition = {
          latitude: resultat.coords.latitude,
          longitude: resultat.coords.longitude,
        };

        setGeolocating(false);

        await enregistrerPosition(nouvellePosition);
      },
      (err) => {
        setGeolocating(false);
        setManualMode(true);

        if (err.code === 1) {
          setError(
            "Vous avez refusé l'accès à votre position. Sélectionnez votre position directement sur la carte.",
          );
        } else if (err.code === 2) {
          setError(
            "Votre position est actuellement indisponible. Vous pouvez la sélectionner sur la carte.",
          );
        } else if (err.code === 3) {
          setError(
            "La récupération de votre position a expiré. Sélectionnez-la sur la carte.",
          );
        } else {
          setError("Une erreur est survenue lors de la géolocalisation.");
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      },
    );
  };

  const enregistrerPositionManuelle = async () => {
    if (!position) {
      setError("Veuillez sélectionner une position sur la carte.");
      return;
    }

    await enregistrerPosition(position);
  };

  const formatDate = (date) => {
    if (!date) return "Aucune position enregistrée";

    return new Date(date).toLocaleString("fr-FR", {
      dateStyle: "long",
      timeStyle: "short",
    });
  };

  if (loading) {
    return (
      <div className="position-loading">
        <RefreshCw className="spin" size={22} />
        <p>Chargement de votre position...</p>
      </div>
    );
  }

  return (
    <div className="technicien-position-page">
      <div className="position-header">
        <div>
          <h1>Ma position</h1>
          <p>
            Enregistrez votre position pour rechercher les interventions proches
            de vous.
          </p>
        </div>
      </div>

      <div className="position-info-card">
        <div className="position-info-icon">
          <MapPin size={24} />
        </div>

        <div className="position-info-content">
          <h3>Dernière position enregistrée</h3>

          {position ? (
            <>
              <p>Latitude : {position.latitude.toFixed(6)}</p>
              <p>Longitude : {position.longitude.toFixed(6)}</p>
            </>
          ) : (
            <p>Aucune position enregistrée pour le moment.</p>
          )}

          <div className="position-date">
            <Clock size={15} />
            <span>{formatDate(positionUpdatedAt)}</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="position-alert position-alert-error">
          <AlertTriangle size={19} />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="position-alert position-alert-success">
          <CheckCircle size={19} />
          <p>{success}</p>
        </div>
      )}

      <div className="position-actions-card">
        <h2>Mettre à jour ma position</h2>

        <p>
          Vous pouvez récupérer automatiquement votre position ou la
          sélectionner manuellement sur la carte.
        </p>

        <button
          className="current-position-button"
          onClick={utiliserPositionActuelle}
          disabled={geolocating || saving}
        >
          {geolocating ? (
            <>
              <RefreshCw className="spin" size={18} />
              Récupération de votre position...
            </>
          ) : (
            <>
              <Navigation size={18} />
              Utiliser ma position actuelle
            </>
          )}
        </button>
      </div>

      <div className="manual-position-card">
        <div className="manual-position-header">
          <div>
            <h2>Choisir une position sur la carte</h2>
            <p>
              Cliquez sur la carte pour placer le marqueur à l'emplacement
              souhaité.
            </p>
          </div>
        </div>

        <div className="position-map-container">
          <SiteMap
            position={position || positionParDefaut}
            onPositionSelect={(nouvellePosition) => {
              setPosition(nouvellePosition);
              setManualMode(true);
              setError("");
              setSuccess("");
            }}
          />
        </div>

        {position && (
          <div className="selected-position">
            <MapPin size={17} />
            <span>
              Position sélectionnée : {position.latitude.toFixed(6)},{" "}
              {position.longitude.toFixed(6)}
            </span>
          </div>
        )}

        <button
          className="save-position-button"
          onClick={enregistrerPositionManuelle}
          disabled={!position || saving || geolocating}
        >
          {saving ? (
            <>
              <RefreshCw className="spin" size={18} />
              Enregistrement...
            </>
          ) : (
            <>
              <Save size={18} />
              Enregistrer cette position
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default TechnicienPositionPage;
