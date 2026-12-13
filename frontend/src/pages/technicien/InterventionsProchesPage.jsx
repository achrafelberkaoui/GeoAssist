import { useEffect, useState } from "react";
import {
  MapPin,
  Search,
  RefreshCw,
  Navigation,
  Clock,
  CheckCircle,
  AlertCircle,
  Briefcase,
} from "lucide-react";

import {
  getMonProfil,
  rechercherInterventionsProches,
  prendreEnChargeIntervention,
} from "../../services/technicienService";

import InterventionsMap from "../../components/technicien/InterventionsMap";

import "./InterventionsProchesPage.css";

export default function InterventionsProchesPage() {
  const [rayon, setRayon] = useState(5);
  const [profil, setProfil] = useState(null);
  const [interventions, setInterventions] = useState([]);

  const [chargementProfil, setChargementProfil] = useState(true);
  const [rechercheEnCours, setRechercheEnCours] = useState(false);
  const [interventionEnCours, setInterventionEnCours] = useState(null);

  const [message, setMessage] = useState("");
  const [erreur, setErreur] = useState("");

  const chargerProfil = async () => {
    try {
      const response = await getMonProfil();
      setProfil(response.data);
      return response.data;
    } catch (error) {
      setErreur(error.message);
      return null;
    } finally {
      setChargementProfil(false);
    }
  };

  useEffect(() => {
    chargerProfil();
  }, []);

  const rechercher = async () => {
    setErreur("");
    setMessage("");

    if (!profil?.disponibilite) {
      setErreur(
        "Vous devez activer votre disponibilité avant de rechercher des interventions.",
      );
      return;
    }

    if (!profil?.position) {
      setErreur(
        "Vous devez enregistrer votre position avant de rechercher des interventions.",
      );
      return;
    }

    setRechercheEnCours(true);

    try {
      const response = await rechercherInterventionsProches(rayon);

      const resultat = response.data;

      setInterventions(resultat.interventions || []);

      if (resultat.interventions?.length === 0) {
        setMessage("Aucune intervention disponible dans ce rayon.");
      }
    } catch (error) {
      setInterventions([]);
      setErreur(error.message);
    } finally {
      setRechercheEnCours(false);
    }
  };

  const prendreEnCharge = async (intervention) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment prendre en charge l'intervention "${intervention.titre}" ?`,
    );

    if (!confirmation) return;

    setInterventionEnCours(intervention._id);
    setErreur("");
    setMessage("");

    try {
      const response = await prendreEnChargeIntervention(
        intervention._id,
        rayon,
      );

      setMessage(
        response.message || "Intervention prise en charge avec succès.",
      );

      await chargerProfil();

      setInterventions((previous) =>
        previous.filter((item) => item._id !== intervention._id),
      );

      setMessage(
        "Intervention prise en charge avec succès. Retrouvez-la dans Mes missions.",
      );
    } catch (error) {
      if (error.status === 409) {
        setErreur(
          error.message ||
            "Cette intervention n'est plus disponible. Un autre technicien l'a peut-être prise en charge.",
        );

        try {
          const response = await rechercherInterventionsProches(rayon);
          setInterventions(response.data.interventions || []);
        } catch (refreshError) {
          setInterventions([]);
        }
      } else {
        setErreur(error.message);
      }
    } finally {
      setInterventionEnCours(null);
    }
  };

  if (chargementProfil) {
    return <div className="proches-loading">Chargement de votre profil...</div>;
  }

  const positionTechnicien = profil?.position || null;

  return (
    <div className="proches-page">
      <div className="proches-header">
        <div>
          <span className="proches-eyebrow">ESPACE TECHNICIEN</span>

          <h1>Interventions proches</h1>

          <p>
            Recherchez les interventions disponibles autour de votre position.
          </p>
        </div>

        <div className="proches-header-icon">
          <Navigation size={28} />
        </div>
      </div>

      <div className="proches-status">
        <div className="status-item">
          <span className="status-label">Disponibilité</span>

          <span
            className={
              profil?.disponibilite
                ? "status-value status-success"
                : "status-value status-danger"
            }
          >
            {profil?.disponibilite ? "Disponible" : "Indisponible"}
          </span>
        </div>

        <div className="status-item">
          <span className="status-label">Position</span>

          <span
            className={
              profil?.position
                ? "status-value status-success"
                : "status-value status-danger"
            }
          >
            {profil?.position ? "Enregistrée" : "Non enregistrée"}
          </span>
        </div>

        <div className="status-item">
          <span className="status-label">Missions actives</span>

          <span className="status-value">{profil?.missionsActives ?? 0}</span>
        </div>
      </div>

      {!profil?.disponibilite && (
        <div className="proches-alert">
          <AlertCircle size={20} />

          <div>
            <strong>Vous êtes indisponible.</strong>
            <p>
              Activez votre disponibilité pour rechercher des interventions.
            </p>
            <a href="/technicien/disponibilite">Gérer ma disponibilité</a>
          </div>
        </div>
      )}

      {!profil?.position && (
        <div className="proches-alert">
          <MapPin size={20} />

          <div>
            <strong>Votre position n'est pas enregistrée.</strong>
            <p>
              Enregistrez votre position pour trouver les interventions proches.
            </p>
            <a href="/technicien/position">Enregistrer ma position</a>
          </div>
        </div>
      )}

      {profil?.missionsActives > 0 && (
        <div className="proches-alert">
          <Briefcase size={20} />

          <div>
            <strong>Vous avez déjà une mission active.</strong>
            <p>Terminez votre mission actuelle avant d'en prendre une autre.</p>
            <a href="/technicien/mes-missions">Consulter mes missions</a>
          </div>
        </div>
      )}

      <section className="proches-search-card">
        <div className="section-heading">
          <div className="section-icon">
            <Search size={21} />
          </div>

          <div>
            <h2>Paramètres de recherche</h2>
            <p>Choisissez le rayon de recherche.</p>
          </div>
        </div>

        <div className="rayon-control">
          <div className="rayon-label">
            <label htmlFor="rayon">Rayon de recherche</label>

            <strong>{rayon.toFixed(1)} km</strong>
          </div>

          <input
            id="rayon"
            type="range"
            min="0.1"
            max="50"
            step="0.1"
            value={rayon}
            onChange={(event) => setRayon(Number(event.target.value))}
          />

          <div className="rayon-limits">
            <span>0,1 km</span>
            <span>50 km</span>
          </div>
        </div>

        <button
          className="search-button"
          onClick={rechercher}
          disabled={
            rechercheEnCours ||
            !profil?.disponibilite ||
            !profil?.position ||
            profil?.missionsActives > 0
          }
        >
          {rechercheEnCours ? (
            <>
              <RefreshCw size={18} className="spin" />
              Recherche en cours...
            </>
          ) : (
            <>
              <Search size={18} />
              Rechercher les interventions
            </>
          )}
        </button>
      </section>

      {erreur && (
        <div className="proches-message error-message">
          <AlertCircle size={19} />
          <span>{erreur}</span>
        </div>
      )}

      {message && (
        <div className="proches-message success-message">
          <CheckCircle size={19} />
          <span>{message}</span>
        </div>
      )}

      <section className="proches-results">
        <div className="results-heading">
          <div>
            <h2>Résultats de recherche</h2>
            <p>Les cinq interventions les plus proches de vous.</p>
          </div>

          <span className="results-count">
            {interventions.length} résultat(s)
          </span>
        </div>

        {interventions.length > 0 && (
          <>
            <div className="interventions-list">
              {interventions.map((intervention) => (
                <article className="intervention-card" key={intervention._id}>
                  <div className="intervention-card-top">
                    <div className="intervention-title">
                      <h3>{intervention.titre}</h3>
                      <span className="available-badge">Disponible</span>
                    </div>

                    <div className="distance-badge">
                      <MapPin size={15} />
                      {intervention.distanceKm} km
                    </div>
                  </div>

                  <p className="intervention-description">
                    {intervention.description}
                  </p>

                  <div className="intervention-details">
                    <div>
                      <MapPin size={16} />
                      <span>
                        <strong>Site :</strong>{" "}
                        {intervention.site?.nom || "Non renseigné"}
                      </span>
                    </div>

                    <div>
                      <Briefcase size={16} />
                      <span>
                        <strong>Secteur :</strong>{" "}
                        {intervention.secteur?.libelle || "Non renseigné"}
                      </span>
                    </div>

                    <div>
                      <Clock size={16} />
                      <span>
                        <strong>Créée le :</strong>{" "}
                        {intervention.dateCreation
                          ? new Date(
                              intervention.dateCreation,
                            ).toLocaleDateString("fr-FR")
                          : "Non renseignée"}
                      </span>
                    </div>
                  </div>

                  <button
                    className="take-button"
                    onClick={() => prendreEnCharge(intervention)}
                    disabled={interventionEnCours !== null}
                  >
                    {interventionEnCours === intervention._id ? (
                      <>
                        <RefreshCw size={17} className="spin" />
                        Prise en charge...
                      </>
                    ) : (
                      <>
                        <CheckCircle size={17} />
                        Prendre en charge
                      </>
                    )}
                  </button>
                </article>
              ))}
            </div>

            <div className="map-section">
              <div className="results-heading">
                <div>
                  <h2>Carte des interventions</h2>
                  <p>
                    Visualisez votre position et les interventions disponibles.
                  </p>
                </div>
              </div>

              <InterventionsMap
                positionTechnicien={positionTechnicien}
                interventions={interventions}
              />
            </div>
          </>
        )}

        {interventions.length === 0 && !rechercheEnCours && (
          <div className="empty-results">
            <div className="empty-icon">
              <MapPin size={30} />
            </div>

            <h3>Aucune intervention à afficher</h3>

            <p>
              Lancez une recherche pour trouver les interventions disponibles
              dans votre rayon.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
