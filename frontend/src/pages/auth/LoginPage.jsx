import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { MapPin, Mail, Lock, LogIn } from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, user, loading } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  if (user) {
    return (
      <Navigate
        to={user.role === "client" ? "/client" : "/technicien"}
        replace
      />
    );
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Veuillez remplir tous les champs.");
      return;
    }

    try {
      setSubmitting(true);

      const currentUser = await login(formData);

      if (currentUser.role === "client") {
        navigate("/client");
      } else if (currentUser.role === "technicien") {
        navigate("/technicien");
      } else {
        setError("Le rôle de cet utilisateur n'est pas reconnu.");
      }
    } catch (error) {
      setError(error.message || "Impossible de se connecter.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-brand-panel">
        <div className="login-brand">
          <div className="brand-icon">
            <MapPin size={24} />
          </div>
          <span>GeoAssist</span>
        </div>

        <div className="login-presentation">
          <span>MAINTENANCE DE PROXIMITÉ</span>

          <h1>
            La gestion des interventions,
            <br />
            <strong>en toute simplicité.</strong>
          </h1>

          <p>
            Centralisez vos demandes, localisez les interventions et suivez leur
            progression en temps réel.
          </p>
        </div>

        <div className="login-brand-footer">
          GeoAssist — Plateforme de gestion technique
        </div>
      </div>

      <div className="login-form-panel">
        <div className="login-form-container">
          <div className="login-heading">
            <h2>Bienvenue</h2>
            <p>Connectez-vous à votre espace GeoAssist.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Adresse e-mail</label>

              <div className="input-wrapper">
                <Mail size={19} />

                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="exemple@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="password">Mot de passe</label>

              <div className="input-wrapper">
                <Lock size={19} />

                <input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Votre mot de passe"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />
              </div>
            </div>

            {error && (
              <div className="form-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={submitting}
            >
              {submitting ? (
                "Connexion en cours..."
              ) : (
                <>
                  Se connecter
                  <LogIn size={18} />
                </>
              )}
            </button>
          </form>

          <p className="login-note">
            L'accès est réservé aux comptes créés par l'administrateur de la
            plateforme.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
