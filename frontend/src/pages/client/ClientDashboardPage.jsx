import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Building2,
  ClipboardList,
  CheckCircle2,
  Clock3,
  Plus,
  ArrowUpRight,
  BarChart3,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import { useAuth } from "../../context/AuthContext";

import { getMesSites } from "../../services/siteService";
import { getMesInterventions } from "../../services/interventionService";

const ClientDashboardPage = () => {
  const { user } = useAuth();

  const [statistiques, setStatistiques] = useState({
    sites: 0,
    interventions: 0,
    terminees: 0,
    enAttente: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const chargerDonnees = async () => {
      try {
        setLoading(true);

        const [sitesResponse, interventionsResponse] = await Promise.all([
          getMesSites(),
          getMesInterventions(),
        ]);

        const sites = sitesResponse.data || [];
        const interventions = interventionsResponse.data || [];

        const terminees = interventions.filter(
          (intervention) => intervention.statut === "terminee",
        ).length;

        const enAttente = interventions.filter(
          (intervention) => intervention.statut === "a_prendre_en_charge",
        ).length;

        setStatistiques({
          sites: sites.length,
          interventions: interventions.length,
          terminees,
          enAttente,
        });
      } catch (error) {
        console.error("Erreur chargement dashboard client :", error);
      } finally {
        setLoading(false);
      }
    };

    chargerDonnees();
  }, []);

  return (
    <div>
      <PageHeader
        title="Tableau de bord"
        description="Suivez vos sites et vos interventions."
      />

      <section className="welcome-card">
        <div>
          <span className="welcome-label">BIENVENUE SUR GEOASSIST</span>

          <h2>Bonjour {user?.nom || "Client"} 👋</h2>

          <p>
            Gérez vos sites, signalez vos pannes et suivez vos interventions
            depuis un seul espace.
          </p>

          <Link to="/client/interventions/nouvelle" className="primary-button">
            <Plus size={18} />
            Signaler une panne
          </Link>
        </div>

        <div className="welcome-decoration">
          <Building2 size={82} />
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          title="Mes sites"
          value={loading ? "..." : statistiques.sites}
          description="Nombre de sites enregistrés"
          icon={Building2}
        />

        <StatCard
          title="Interventions"
          value={loading ? "..." : statistiques.interventions}
          description="Total de mes signalements"
          icon={ClipboardList}
        />

        <StatCard
          title="Terminées"
          value={loading ? "..." : statistiques.terminees}
          description="Interventions clôturées"
          icon={CheckCircle2}
        />

        <StatCard
          title="En attente"
          value={loading ? "..." : statistiques.enAttente}
          description="À prendre en charge"
          icon={Clock3}
        />
      </section>

      <section className="dashboard-bottom">
        <div className="content-card">
          <div className="section-heading">
            <div>
              <h3>Mes interventions</h3>
              <p>Suivez l'évolution de vos signalements.</p>
            </div>

            <Link to="/client/interventions" className="text-link">
              Voir tout <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="empty-state">
            <div className="empty-icon">
              <ClipboardList size={28} />
            </div>

            <h4>Consultez vos interventions</h4>

            <p>Retrouvez le détail et le suivi de tous vos signalements.</p>
          </div>
        </div>

        <div className="content-card quick-actions">
          <h3>Actions rapides</h3>

          <Link to="/client/sites" className="quick-action">
            <div className="quick-action-icon">
              <Building2 size={20} />
            </div>

            <div>
              <strong>Gérer mes sites</strong>
              <span>Consulter et modifier mes sites</span>
            </div>

            <ArrowUpRight size={17} />
          </Link>

          <Link to="/client/interventions/nouvelle" className="quick-action">
            <div className="quick-action-icon">
              <Plus size={20} />
            </div>

            <div>
              <strong>Signaler une panne</strong>
              <span>Créer une nouvelle intervention</span>
            </div>

            <ArrowUpRight size={17} />
          </Link>

          <Link to="/client/statistiques" className="quick-action">
            <div className="quick-action-icon">
              <BarChart3 size={20} />
            </div>

            <div>
              <strong>Statistiques par secteur</strong>
              <span>Analyser les délais de résolution</span>
            </div>

            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default ClientDashboardPage;
