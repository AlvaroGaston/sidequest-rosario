import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { AdminLayout } from "./components/AdminLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { HomePage } from "./pages/HomePage";
import { QuestsPage } from "./pages/QuestsPage";
import { QuestDetailPage } from "./pages/QuestDetailPage";
import { PlacesPage } from "./pages/PlacesPage";
import { PlaceDetailPage } from "./pages/PlaceDetailPage";
import { RewardsPage } from "./pages/RewardsPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ProfilePage } from "./pages/ProfilePage";
import { AdminPage } from "./pages/admin/AdminPage";
import { QuestFormPage } from "./pages/admin/QuestFormPage";
import { AdminPlacesPage } from "./pages/admin/AdminPlacesPage";
import { PlaceFormPage } from "./pages/admin/PlaceFormPage";
import { AdminRewardsPage } from "./pages/admin/AdminRewardsPage";
import { RewardFormPage } from "./pages/admin/RewardFormPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";
import { NotFoundPage } from "./pages/NotFoundPage";

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {/* Públicas */}
          <Route index element={<HomePage />} />
          <Route path="quests" element={<QuestsPage />} />
          <Route path="quests/:id" element={<QuestDetailPage />} />
          <Route path="lugares" element={<PlacesPage />} />
          <Route path="lugares/:id" element={<PlaceDetailPage />} />
          <Route path="logros" element={<RewardsPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />

          {/* Requiere sesión */}
          <Route
            path="perfil"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* Requiere rol admin: todo lo que cuelga de /admin */}
          <Route
            path="admin"
            element={
              <ProtectedRoute role="admin">
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminPage />} />
            <Route path="quests/new" element={<QuestFormPage />} />
            <Route path="quests/:id/edit" element={<QuestFormPage />} />
            <Route path="lugares" element={<AdminPlacesPage />} />
            <Route path="lugares/new" element={<PlaceFormPage />} />
            <Route path="lugares/:id/edit" element={<PlaceFormPage />} />
            <Route path="logros" element={<AdminRewardsPage />} />
            <Route path="logros/new" element={<RewardFormPage />} />
            <Route path="logros/:id/edit" element={<RewardFormPage />} />
            <Route path="usuarios" element={<AdminUsersPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
