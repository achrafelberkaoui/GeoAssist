import { Link } from "react-router-dom";
import {
  MapPin,
  Search,
  Wrench,
  CheckCircle2,
  ArrowUpRight,
  Navigation,
} from "lucide-react";

import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import { useAuth } from "../../context/AuthContext";

const TechnicienDashboardPage = () => {
  const { user } = useAuth();

  return (
    <div>
      <PageHeader
        title="Tableau de bord"
        description="Gérez votre activité et vos missions techniques."
      />

      <section className="welcome-card technician-welcome">
        <div>
          <span className="welcome-label">ESPACE TECHNICIEN</span>

          <h2>Bonjour {user?.nom || "Technicien"} 👋</h2>

          <p>
            Consultez les interventions à proximité et suivez vos missions sur
            le terrain.
          </p>

          <Link to="/technicien/proches" className="primary-button">
            <Search size={18} />
            Rechercher des interventions
          </Link>
        </div>

        <div className="welcome-decoration">
          <Wrench size={82} />
        </div>
      </section>

      <section className="stats-grid">
        <StatCard
          title="Mes missions"
          value="—"
          description="Missions qui me sont affectées"
          icon={Wrench}
        />

        <StatCard
          title="En cours"
          value="—"
          description="Missions actuellement démarrées"
          icon={Navigation}
        />

        <StatCard
          title="Terminées"
          value="—"
          description="Missions clôturées"
          icon={CheckCircle2}
        />

        <StatCard
          title="Position"
          value="—"
          description="Dernière position enregistrée"
          icon={MapPin}
        />
      </section>

      <section className="dashboard-bottom">
        <div className="content-card">
          <div className="section-heading">
            <div>
              <h3>Mes missions récentes</h3>
              <p>Retrouvez les interventions qui vous sont affectées.</p>
            </div>

            <Link to="/technicien/missions" className="text-link">
              Voir tout <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="empty-state">
            <div className="empty-icon">
              <Wrench size={28} />
            </div>

            <h4>Aucune donnée chargée</h4>
            <p>
              Vos missions apparaîtront ici après la connexion avec le backend.
            </p>
          </div>
        </div>

        <div className="content-card quick-actions">
          <h3>Actions rapides</h3>

          <Link to="/technicien/position" className="quick-action">
            <div className="quick-action-icon">
              <MapPin size={20} />
            </div>

            <div>
              <strong>Enregistrer ma position</strong>
              <span>Mettre à jour ma localisation</span>
            </div>

            <ArrowUpRight size={17} />
          </Link>

          <Link to="/technicien/proches" className="quick-action">
            <div className="quick-action-icon">
              <Search size={20} />
            </div>

            <div>
              <strong>Interventions proches</strong>
              <span>Rechercher les demandes disponibles</span>
            </div>

            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default TechnicienDashboardPage;
