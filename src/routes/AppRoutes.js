import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MainLayout from '../layouts/MainLayout';
import ModuleTabs from '../layouts/ModuleTabs';
import AdminPage from '../pages/AdminPage';
import AuditLogsPage from '../pages/AuditLogsPage';
import AdminUsersPage from '../pages/AdminUsersPage';
import AgreementsPage from '../pages/AgreementsPage';
import AgreementFormPage from '../pages/AgreementFormPage';
import DashboardPage from '../pages/DashboardPage';
import DelegationsPage from '../pages/DelegationsPage';
import DocumentsPage from '../pages/DocumentsPage';
import DocumentFormPage from '../pages/DocumentFormPage';
import ForbiddenPage from '../pages/ForbiddenPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import NotFoundPage from '../pages/NotFoundPage';
import PartnersPage from '../pages/PartnersPage';
import PartnerFormPage from '../pages/PartnerFormPage';
import PartnerDetailPage from '../pages/PartnerDetailPage';
import ProjectsPage from '../pages/ProjectsPage';
import ProjectFormPage from '../pages/ProjectFormPage';
import ProjectDetailPage from '../pages/ProjectDetailPage';
import ReportsPage from '../pages/ReportsPage';
import PrivateRoute from './PrivateRoute';
import RoleRoute from './RoleRoute';
import { USER_ROLES } from '../utils/constants';

export default function AppRoutes() {
  const { isAuthenticated } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route path="/register" element={isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />} />
      <Route path="/403" element={<ForbiddenPage />} />
      <Route element={<PrivateRoute />}>
        <Route element={<RoleRoute roles={[USER_ROLES.ADMIN, USER_ROLES.STAFF]} />}>
        <Route element={<MainLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route element={<ModuleTabs moduleKey="overview" />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="reports" element={<ReportsPage />} />
          </Route>
          <Route element={<ModuleTabs moduleKey="partners" />}>
            <Route path="partners" element={<PartnersPage />} />
            <Route path="partners/new" element={<PartnerFormPage />} />
            <Route path="partners/:id/edit" element={<PartnerFormPage />} />
            <Route path="partners/:id" element={<PartnerDetailPage />} />
            <Route path="delegations" element={<DelegationsPage />} />
            <Route path="agreements" element={<AgreementsPage />} />
            <Route path="agreements/new" element={<AgreementFormPage />} />
            <Route path="agreements/:id/edit" element={<AgreementFormPage />} />
          </Route>
          <Route path="documents" element={<DocumentsPage />} />
          <Route path="documents/new" element={<DocumentFormPage />} />
          <Route path="documents/:id/edit" element={<DocumentFormPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="projects/new" element={<ProjectFormPage />} />
          <Route path="projects/:id/edit" element={<ProjectFormPage />} />
          <Route path="projects/:id" element={<ProjectDetailPage />} />
          <Route element={<RoleRoute roles={[USER_ROLES.ADMIN]} />}>
            <Route element={<ModuleTabs moduleKey="admin" />}>
              <Route path="admin" element={<AdminPage />} />
              <Route path="admin/users" element={<AdminUsersPage />} />
              <Route path="admin/audit-logs" element={<AuditLogsPage />} />
            </Route>
          </Route>
        </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
