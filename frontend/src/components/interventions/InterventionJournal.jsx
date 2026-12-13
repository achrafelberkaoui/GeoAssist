import { useEffect, useState } from "react";
import {
  MessageSquare,
  History,
  Send,
  Clock,
  User,
  CheckCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  getInterventionDetails,
  getInterventionHistorique,
  ajouterObservation,
} from "../../services/interventionService";

import "./InterventionJournal.css";

const evenements = {
  a_prendre_en_charge: {
    label: "Création de l'intervention",
    description: "L'intervention a été signalée.",
  },
  affectee: {
    label: "Prise en charge",
    description: "Un technicien a pris en charge l'intervention.",
  },
  en_cours: {
    label: "Démarrage",
    description: "Le technicien a démarré l'intervention.",
  },
  terminee: {
    label: "Clôture",
    description: "L'intervention a été terminée.",
  },
};

const formaterDate = (date) => {
  if (!date) return "Date non disponible";

  return new Date(date).toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function InterventionJournal({ interventionId }) {
  const [intervention, setIntervention] = useState(null);
  const [observations, setObservations] = useState([]);
  const [historique, setHistorique] = useState([]);

  const [texte, setTexte] = useState("");

  const [chargement, setChargement] = useState(true);
  const [envoiEnCours, setEnvoiEnCours] = useState(false);

  const [erreur, setErreur] = useState("");
  const [message, setMessage] = useState("");

  const estCloturee =
    intervention?.statutActuel === "terminee" ||
    intervention?.statut === "terminee";

  const chargerJournal = async () => {
    try {
      setErreur("");

      const [detailResponse, historiqueResponse] = await Promise.all([
        getInterventionDetails(interventionId),
        getInterventionHistorique(interventionId),
      ]);

      const detail = detailResponse.data;
      const historiqueData = historiqueResponse.data;

      setIntervention({
        ...detail,
        ...(historiqueData.intervention || {}),
      });

      setObservations(detail.notes || []);
      setHistorique(historiqueData.historique || []);
    } catch (error) {
      setErreur(
        error.message ||
          "Impossible de charger le journal de cette intervention.",
      );
    } finally {
      setChargement(false);
    }
  };

  useEffect(() => {
    chargerJournal();
  }, [interventionId]);

  const envoyerObservation = async (event) => {
    event.preventDefault();

    const texteNettoye = texte.trim();

    if (!texteNettoye) {
      setErreur("Veuillez saisir une observation.");
      return;
    }

    if (texteNettoye.length > 1000) {
      setErreur("L'observation ne doit pas dépasser 1000 caractères.");
      return;
    }

    if (estCloturee) {
      setErreur("Impossible d'ajouter une observation après la clôture.");
      return;
    }

    setEnvoiEnCours(true);
    setErreur("");
    setMessage("");

    try {
      await ajouterObservation(interventionId, texteNettoye);

      setTexte("");
      setMessage("Observation ajoutée avec succès.");

      await chargerJournal();
    } catch (error) {
      if (error.status === 409) {
        setErreur(
          error.message ||
            "Cette intervention est clôturée. Vous ne pouvez plus ajouter d'observation.",
        );

        await chargerJournal();
      } else {
        setErreur(error.message);
      }
    } finally {
      setEnvoiEnCours(false);
    }
  };

  if (chargement) {
    return (
      <div className="journal-loading">
        <RefreshCw className="journal-spin" size={20} />
        Chargement du journal...
      </div>
    );
  }

  if (!intervention) {
    return (
      <div className="journal-alert journal-error">
        <AlertCircle size={18} />
        {erreur || "Intervention introuvable."}
      </div>
    );
  }

  return (
    <div className="intervention-journal">
      <div className="journal-header">
        <div>
          <span className="journal-eyebrow">SUIVI DE L'INTERVENTION</span>

          <h2>Journal de l'intervention</h2>

          <p>Consultez les événements et les observations.</p>
        </div>

        <button
          className="journal-refresh"
          onClick={chargerJournal}
          disabled={envoiEnCours}
          title="Actualiser le journal"
        >
          <RefreshCw size={17} />
        </button>
      </div>

      {erreur && (
        <div className="journal-alert journal-error">
          <AlertCircle size={18} />
          {erreur}
        </div>
      )}

      {message && (
        <div className="journal-alert journal-success">
          <CheckCircle size={18} />
          {message}
        </div>
      )}

      <div className="journal-intervention-info">
        <div>
          <span>Intervention</span>
          <strong>{intervention.titre || "Intervention"}</strong>
        </div>

        <div>
          <span>Statut actuel</span>
          <strong>
            {intervention.statutActuel ||
              intervention.statut ||
              "Non renseigné"}
          </strong>
        </div>

        {intervention.dateCreation && (
          <div>
            <span>Date de création</span>
            <strong>{formaterDate(intervention.dateCreation)}</strong>
          </div>
        )}

        {intervention.dateCloture && (
          <div>
            <span>Date de clôture</span>
            <strong>{formaterDate(intervention.dateCloture)}</strong>
          </div>
        )}
      </div>

      <section className="journal-section">
        <div className="journal-section-title">
          <div className="journal-section-icon">
            <History size={20} />
          </div>

          <div>
            <h3>Historique</h3>
            <p>{historique.length} événement(s)</p>
          </div>
        </div>

        {historique.length > 0 ? (
          <div className="timeline">
            {historique.map((event, index) => {
              const info = evenements[event.statut] || {
                label: event.statut,
                description: "Changement de statut.",
              };

              return (
                <div
                  className="timeline-item"
                  key={`${event.statut}-${event.date}-${index}`}
                >
                  <div className="timeline-marker">
                    <CheckCircle size={17} />
                  </div>

                  <div className="timeline-content">
                    <h4>{info.label}</h4>

                    <p>{info.description}</p>

                    <div className="timeline-meta">
                      <span>
                        <User size={14} />
                        {event.acteur?.nom || "Utilisateur inconnu"}
                      </span>

                      <span>
                        <Clock size={14} />
                        {formaterDate(event.date)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="journal-empty">Aucun événement dans l'historique.</p>
        )}
      </section>

      <section className="journal-section">
        <div className="journal-section-title">
          <div className="journal-section-icon">
            <MessageSquare size={20} />
          </div>

          <div>
            <h3>Observations</h3>
            <p>{observations.length} observation(s)</p>
          </div>
        </div>

        {estCloturee ? (
          <div className="journal-closed">
            <AlertCircle size={18} />
            Cette intervention est clôturée. L'ajout d'observations est
            désactivé.
          </div>
        ) : (
          <form className="observation-form" onSubmit={envoyerObservation}>
            <label htmlFor="observation">Ajouter une observation</label>

            <textarea
              id="observation"
              value={texte}
              onChange={(event) => setTexte(event.target.value)}
              placeholder="Écrivez votre observation..."
              maxLength={1000}
              rows={4}
              disabled={envoiEnCours}
            />

            <div className="observation-form-footer">
              <span
                className={
                  texte.length === 1000
                    ? "character-count limit"
                    : "character-count"
                }
              >
                {texte.length}/1000 caractères
              </span>

              <button
                type="submit"
                className="observation-submit"
                disabled={envoiEnCours || !texte.trim() || texte.length > 1000}
              >
                {envoiEnCours ? (
                  <>
                    <RefreshCw size={16} className="journal-spin" />
                    Envoi...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Envoyer
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        <div className="observations-list">
          {observations.length > 0 ? (
            observations.map((observation, index) => (
              <article
                className="observation-card"
                key={`${observation.date}-${index}`}
              >
                <div className="observation-card-header">
                  <div className="observation-author">
                    <div className="observation-avatar">
                      <User size={16} />
                    </div>

                    <strong>
                      {observation.auteur?.nom || "Utilisateur inconnu"}
                    </strong>

                    {observation.auteur?.role && (
                      <span>{observation.auteur.role}</span>
                    )}
                  </div>

                  <time>{formaterDate(observation.date)}</time>
                </div>

                <p>{observation.texte}</p>
              </article>
            ))
          ) : (
            <p className="journal-empty">
              Aucune observation pour cette intervention.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
