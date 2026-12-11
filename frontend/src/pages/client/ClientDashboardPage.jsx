import { Link } from "react-router-dom";
import {
  Building2,
  ClipboardList,
  CheckCircle2,
  Clock3,
  Plus,
  ArrowUpRight,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import { useAuth } from "../../context/AuthContext";

const ClientDashboardPage = () => {
  const { user } = useAuth();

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
          value="—"
          description="Nombre de sites enregistrés"
          icon={Building2}
        />

        <StatCard
          title="Interventions"
          value="—"
          description="Total de mes signalements"
          icon={ClipboardList}
        />

        <StatCard
          title="Terminées"
          value="—"
          description="Interventions clôturées"
          icon={CheckCircle2}
        />

        <StatCard
          title="En attente"
          value="—"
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

            <h4>Aucune donnée chargée</h4>
            <p>
              Vos interventions apparaîtront ici après la connexion avec le
              backend.
            </p>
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
        </div>
      </section>
    </div>
  );
};

export default ClientDashboardPage;
