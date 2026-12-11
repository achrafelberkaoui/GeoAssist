import { Menu, LogOut, UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Erreur de déconnexion :", error);
    }
  };

  const roleLabel = user?.role === "client" ? "Client" : "Technicien";

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          className="menu-button"
          onClick={onMenuClick}
          aria-label="Ouvrir le menu"
        >
          <Menu size={22} />
        </button>

        <div className="breadcrumb">
          <span>GeoAssist</span>
          <span className="breadcrumb-separator">/</span>
          <strong>{roleLabel}</strong>
        </div>
      </div>

      <div className="navbar-right">
        <div className="user-info">
          <div className="user-avatar">
            <UserRound size={19} />
          </div>

          <div className="user-details">
            <strong>{user?.nom || "Utilisateur"}</strong>
            <span>{roleLabel}</span>
          </div>
        </div>

        <button
          className="logout-button"
          onClick={handleLogout}
          title="Se déconnecter"
        >
          <LogOut size={18} />
          <span>Déconnexion</span>
        </button>
      </div>
    </header>
  );
};

export default Navbar;
