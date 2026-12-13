import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider, useAuth } from "../context/AuthContext";

import ProtectedRoute from "./ProtectedRoute";
import AppLayout from "../components/layout/AppLayout";

import LoginPage from "../pages/auth/LoginPage";
import ClientDashboardPage from "../pages/client/ClientDashboardPage";
import TechnicienDashboardPage from "../pages/technicien/TechnicienDashboardPage";

import PlaceholderPage from "../pages/errors/PlaceholderPage";
import NotFoundPage from "../pages/errors/NotFoundPage";
import MesSitesPage from "../pages/client/MesSitesPage";
import NouveauSitePage from "../pages/client/NouveauSitePage";
import ModifierSitePage from "../pages/client/ModifierSitePage";
import SignalerPannePage from "../pages/client/SignalerPannePage";
import MesSignalementsPage from "../pages/client/MesSignalementsPage";
import DetailInterventionPage from "../pages/client/DetailInterventionPage";
import TechnicienPositionPage from "../pages/technicien/TechnicienPositionPage";
import TechnicienDisponibilitePage from "../pages/technicien/TechnicienDisponibilitePage";
import DisponibiliteGuard from "../components/technicien/DisponibiliteGuard";
import InterventionsProchesPage from "../pages/technicien/InterventionsProchesPage";
import MesMissionsPage from "../pages/technicien/MesMissionsPage";
import InterventionJournalPage from "../pages/InterventionJournalPage";
const RootRedirect = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loader"></div>
        <p>Chargement de GeoAssist...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return (
    <Navigate to={user.role === "client" ? "/client" : "/technicien"} replace />
  );
};

const AppContent = () => {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />

      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute allowedRoles={["client"]} />}>
        <Route path="/client" element={<AppLayout />}>
          <Route index element={<ClientDashboardPage />} />

          <Route path="sites" element={<MesSitesPage />} />
          <Route path="sites/nouveau" element={<NouveauSitePage />} />
          <Route path="sites/:id/modifier" element={<ModifierSitePage />} />
          <Route path="interventions" element={<MesSignalementsPage />} />
          <Route
            path="interventions/:id"
            element={<DetailInterventionPage />}
          />

          <Route
            path="interventions/nouvelle"
            element={<SignalerPannePage />}
          />
          <Route
            path="interventions/:id/journal"
            element={<InterventionJournalPage />}
          />

          <Route
            path="statistiques"
            element={
              <PlaceholderPage
                title="Statistiques"
                description="Consultez vos indicateurs par secteur."
              />
            }
          />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={["technicien"]} />}>
        <Route path="/technicien" element={<AppLayout />}>
          <Route index element={<TechnicienDashboardPage />} />

          <Route path="position" element={<TechnicienPositionPage />} />
          <Route
            path="disponibilite"
            element={<TechnicienDisponibilitePage />}
          />
          <Route
            path="proches"
            element={
              <DisponibiliteGuard>
                <InterventionsProchesPage />
              </DisponibiliteGuard>
            }
          />

          <Route path="missions" element={<MesMissionsPage />} />
          <Route
            path="interventions/:id/journal"
            element={<InterventionJournalPage />}
          />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

const AppRoutes = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default AppRoutes;