import { useEffect, useState } from "react";
import {
  Briefcase,
  MapPin,
  CalendarDays,
  Play,
  CheckCircle,
  RefreshCw,
  AlertCircle,
  ClipboardList,
  History,
} from "lucide-react";

import {
  getMesMissions,
  demarrerMaMission,
  terminerMaMission,
} from "../../services/technicienService";

import "./MesMissionsPage.css";
import { Link } from "react-router-dom";

const statuts = [
  { value: "toutes", label: "Toutes" },
  { value: "affectee", label: "Affectées" },
  { value: "en_cours", label: "En cours" },
  { value: "terminee", label: "Terminées" },
];

const statutLabels = {
  affectee: "Affectée",
  en_cours: "En cours",
  terminee: "Terminée",
};

const formatDate = (date) => {
  if (!date) return "Non renseignée";

  return new Date(date).toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function MesMissionsPage() {
  const [missions, setMissions] = useState([]);
  const [filtre, setFiltre] = useState("toutes");

  const [chargement, setChargement] = useState(true);
  const [missionEnCours, setMissionEnCours] = useState(null);

  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const chargerMissions = async () => {
    try {
      const response = await getMesMissions();

      setMissions(response.data.missions || []);
      setErreur("");
    } catch (error) {
      setErreur(error.message || "Impossible de charger vos missions.");
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerMissions();
  }, []);

  const demarrer = async (mission) => {
    setMissionEnCours(mission._id);
    setErreur("");
    setMessage("");

    try {
      const response = await demarrerMaMission(mission._id);

      setMessage(response.message || "Mission démarrée avec succès.");

      await chargerMissions();
    } catch (error) {
      if (error.status === 409) {
        setErreur(
          error.message ||
            "Impossible de démarrer cette mission : son statut a changé.",
        );

        await chargerMissions();
      } else {
        setErreur(error.message);
      }
    } finally {
      setMissionEnCours(null);
    }
  };

  const terminer = async (mission) => {
    const confirmation = window.confirm(
      `Voulez-vous vraiment terminer la mission "${mission.titre}" ?`,
    );

    if (!confirmation) return;

    setMissionEnCours(mission._id);
    setErreur("");
    setMessage("");

    try {
      const response = await terminerMaMission(mission._id);

      setMessage(response.message || "Mission terminée avec succès.");

      await chargerMissions();
    } catch (error) {
      if (error.status === 409) {
        setErreur(
          error.message ||
            "Impossible de terminer cette mission : son statut a changé.",
        );

        await chargerMissions();
      } else {
        setErreur(error.message);
      }
    } finally {
      setMissionEnCours(null);
    }
  };

  const missionsFiltrees =
    filtre === "toutes"
      ? missions
      : missions.filter((mission) => mission.statut === filtre);

  const compterMissions = (statut) => {
    if (statut === "toutes") return missions.length;

    return missions.filter((mission) => mission.statut === statut).length;
  };

  if (chargement) {
    return (
      <div className="missions-loading">
        <RefreshCw className="spin" size={22} />
        Chargement de vos missions...
      </div>
    );
  }

  return (
    <div className="missions-page">
      <div className="missions-header">
        <div>
          <span className="missions-eyebrow">ESPACE TECHNICIEN</span>

          <h1>Mes missions</h1>

          <p>Consultez vos missions et suivez leur avancement.</p>
        </div>

        <div className="missions-header-icon">
          <Briefcase size={28} />
        </div>
      </div>

      <div className="missions-stats">
        <div className="mission-stat">
          <span>Total des missions</span>
          <strong>{missions.length}</strong>
        </div>

        <div className="mission-stat">
          <span>Affectées</span>
          <strong>{compterMissions("affectee")}</strong>
        </div>

        <div className="mission-stat">
          <span>En cours</span>
          <strong>{compterMissions("en_cours")}</strong>
        </div>

        <div className="mission-stat">
          <span>Terminées</span>
          <strong>{compterMissions("terminee")}</strong>
        </div>
      </div>

      <div className="missions-filters">
        {statuts.map((statut) => (
          <button
            key={statut.value}
            className={
              filtre === statut.value
                ? "mission-filter active"
                : "mission-filter"
            }
            onClick={() => setFiltre(statut.value)}
          >
            {statut.label}
            <span>{compterMissions(statut.value)}</span>
          </button>
        ))}
      </div>

      {erreur && (
        <div className="missions-alert error">
          <AlertCircle size={19} />
          <span>{erreur}</span>
        </div>
      )}

      {message && (
        <div className="missions-alert success">
          <CheckCircle size={19} />
          <span>{message}</span>
        </div>
      )}

      <div className="missions-list-header">
        <div>
          <h2>
            {filtre === "toutes"
              ? "Toutes mes missions"
              : `Missions ${statuts
                  .find((item) => item.value === filtre)
                  ?.label.toLowerCase()}`}
          </h2>

          <p>{missionsFiltrees.length} mission(s) affichée(s)</p>
        </div>

        <button
          className="missions-refresh"
          onClick={chargerMissions}
          disabled={missionEnCours !== null}
        >
          <RefreshCw size={16} />
          Actualiser
        </button>
      </div>

      {missionsFiltrees.length > 0 ? (
        <div className="missions-grid">
          {missionsFiltrees.map((mission) => (
            <article className="mission-card" key={mission._id}>
              <div className="mission-card-header">
                <div className="mission-title-icon">
                  <ClipboardList size={21} />
                </div>

                <span className={`mission-status ${mission.statut}`}>
                  {statutLabels[mission.statut] || mission.statut}
                </span>
              </div>

              <h3>{mission.titre}</h3>

              <p className="mission-description">
                {mission.description || "Aucune description disponible."}
              </p>

              <div className="mission-info">
                <div>
                  <MapPin size={17} />

                  <span>
                    <strong>Site</strong>
                    {mission.site?.nom || "Non renseigné"}
                  </span>
                </div>

                <div>
                  <MapPin size={17} />

                  <span>
                    <strong>Adresse</strong>
                    {mission.site?.adresse || "Non renseignée"}
                  </span>
                </div>

                <div>
                  <Briefcase size={17} />

                  <span>
                    <strong>Secteur</strong>
                    {mission.secteur?.libelle || "Non renseigné"}
                  </span>
                </div>

                <div>
                  <CalendarDays size={17} />

                  <span>
                    <strong>Date de création</strong>
                    {formatDate(mission.dateCreation)}
                  </span>
                </div>

                {mission.dateCloture && (
                  <div className="mission-closing-date">
                    <CheckCircle size={17} />

                    <span>
                      <strong>Date de clôture</strong>
                      {formatDate(mission.dateCloture)}
                    </span>
                  </div>
                )}
                <Link
                  to={`/technicien/interventions/${mission._id}/journal`}
                  className="mission-journal-link"
                >
                  <History size={17} />
                  Consulter le journal
                </Link>
              </div>

              <div className="mission-actions">
                {mission.statut === "affectee" && (
                  <button
                    className="mission-start-button"
                    onClick={() => demarrer(mission)}
                    disabled={missionEnCours !== null}
                  >
                    {missionEnCours === mission._id ? (
                      <>
                        <RefreshCw size={17} className="spin" />
                        Démarrage...
                      </>
                    ) : (
                      <>
                        <Play size={17} />
                        Démarrer
                      </>
                    )}
                  </button>
                )}

                {mission.statut === "en_cours" && (
                  <button
                    className="mission-finish-button"
                    onClick={() => terminer(mission)}
                    disabled={missionEnCours !== null}
                  >
                    {missionEnCours === mission._id ? (
                      <>
                        <RefreshCw size={17} className="spin" />
                        Terminaison...
                      </>
                    ) : (
                      <>
                        <CheckCircle size={17} />
                        Terminer
                      </>
                    )}
                  </button>
                )}

                {mission.statut === "terminee" && (
                  <div className="mission-finished-label">
                    <CheckCircle size={17} />
                    Mission terminée
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="missions-empty">
          <div className="missions-empty-icon">
            <Briefcase size={30} />
          </div>

          <h3>Aucune mission trouvée</h3>

          <p>
            {filtre === "toutes"
              ? "Vous n'avez pas encore de mission."
              : "Aucune mission ne correspond à ce statut."}
          </p>
        </div>
      )}
    </div>
  );
}
