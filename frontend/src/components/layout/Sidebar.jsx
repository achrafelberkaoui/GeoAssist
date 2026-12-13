import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  MapPin,
  ClipboardList,
  ChartColumn,
  Search,
  Wrench,
  Navigation,
  Power,
  X,
} from "lucide-react";

const clientLinks = [
  {
    label: "Tableau de bord",
    path: "/client",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Mes sites",
    path: "/client/sites",
    icon: MapPin,
  },
  {
    label: "Mes interventions",
    path: "/client/interventions",
    icon: ClipboardList,
  },
  {
    label: "Statistiques",
    path: "/client/statistiques",
    icon: ChartColumn,
  },
];

const technicianLinks = [
  {
    label: "Tableau de bord",
    path: "/technicien",
    icon: LayoutDashboard,
    end: true,
  },
  {
    label: "Ma position",
    path: "/technicien/position",
    icon: Navigation,
  },
  {
    label: "Interventions proches",
    path: "/technicien/proches",
    icon: Search,
  },
  {
    label: "Mes missions",
    path: "/technicien/missions",
    icon: Wrench,
  },
  {
    label: "Ma Disponibilite",
    path: "/technicien/disponibilite",
    icon: Power,
  },
];

const Sidebar = ({ role, open, onClose }) => {
  const links = role === "client" ? clientLinks : technicianLinks;

  const roleLabel = role === "client" ? "Espace Client" : "Espace Technicien";

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose} />}

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <MapPin size={22} />
            </div>

            <div className="brand-text">
              <h2>GeoAssist</h2>
              <span>Interventions techniques</span>
            </div>
          </div>

          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Fermer le menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-role">
          <span className="sidebar-role-dot" />
          {roleLabel}
        </div>

        <nav className="sidebar-nav">
          <p className="nav-section-title">MENU PRINCIPAL</p>

          {links.map((link) => {
            const Icon = link.icon;

            return (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-icon">
            <MapPin size={18} />
          </div>

          <div>
            <strong>GeoAssist</strong>
            <span>Gestion de proximité</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
