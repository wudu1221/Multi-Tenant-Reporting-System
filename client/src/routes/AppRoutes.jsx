import { Routes, Route, Navigate } from 'react-router-dom';
import Login from '../pages/auth/Login';
import ProtectedRoute from './ProtectedRoute';
import Layout from '../components/layout/Layout';

// Staff Pages
import SubmitReport from '../pages/staff/SubmitReport';
import StaffHistory from '../pages/staff/StaffHistory';
import StaffDashboard from '../pages/staff/StaffDashboard';

// Super Admin Pages
import SuperAdminDashboard from '../pages/super-admin/SuperAdminDashboard';
import GlobalOrgsPage from '../pages/super-admin/GlobalOrgsPage';
import GlobalServicesPage from '../pages/super-admin/GlobalServicesPage';
import UsersPage from '../pages/super-admin/UsersPage';
import CentersPage from '../pages/super-admin/CentersPage';
import AuditLogs from '../pages/super-admin/AuditLogsPage';

// Center Admin Pages
import CenterAdminDashboard from '../pages/admin/CenterAdminDashboard';
import OrganizationsPage from '../pages/admin/OrganizationsPage';
import ServicesPage from '../pages/admin/ServicesPage';
import StaffPage from '../pages/admin/StaffPage';

// Manager Pages
import ManagerDashboardPage from '../pages/manager/ManagerDashboardPage';
import ManagerDetailedDashboardPage from '../pages/manager/ManagerDetailedDashboardPage';

// Super Manager Pages
import SuperManagerDashboardPage from '../pages/super-manager/SuperManagerDashboardPage';
import SuperManagerDetailedDashboardPage from '../pages/super-manager/SuperManagerDetailedDashboardPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Authenticated Layout Shell */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          
          {/* Staff Routes */}
          <Route element={<ProtectedRoute allowedRoles={['STAFF']} />}>
            <Route path="/staff/dashboard" element={<StaffDashboard />} />
            <Route path="/staff/submit" element={<SubmitReport />} />
            <Route path="/staff/history" element={<StaffHistory />} />
          </Route>

          {/* Manager Routes */}
          {/* <Route element={<ProtectedRoute allowedRoles={['MANAGER']} />}>
            <Route path="/manager/dashboard" element={<ManagerDashboardPage />} />
            <Route path="/manager/services" element={<ManagerDetailedDashboardPage initialTab="organizations" />} />
            <Route path="/manager/staff" element={<ManagerDetailedDashboardPage initialTab="staff" />} />
            <Route path="/manager/reports" element={<ManagerDashboardPage />} />
          </Route> */}
 {/* <Route element={<ProtectedRoute allowedRoles={['MANAGER']} />}>
  <Route path="/manager/dashboard" element={<ManagerDashboardPage />} />
  <Route path="/manager/detailed" element={<ManagerDetailedDashboardPage initialTab="organizations" />} />
  <Route path="/manager/services" element={<ManagerDetailedDashboardPage initialTab="organizations" />} />
  <Route path="/manager/staff" element={<ManagerDetailedDashboardPage initialTab="staff" />} />
  <Route path="/manager/reports" element={<ManagerDashboardPage />} />
</Route> */}
 <Route element={<ProtectedRoute allowedRoles={['MANAGER']} />}>
  {/* Overview / Main Dashboard */}
  <Route path="/manager/dashboard" element={<ManagerDashboardPage />} />
  <Route path="/manager/detailed" element={<ManagerDetailedDashboardPage initialTab="organizations" />} />
  {/* Service Breakdown Page */}
  <Route 
    path="/manager/services" 
    element={<ManagerDetailedDashboardPage initialTab="services" />} 
  />

  {/* Staff Performance Page */}
  <Route 
    path="/manager/staff" 
    element={<ManagerDetailedDashboardPage initialTab="staff" />} 
  />

  {/* Organization Drill-Down Page */}
  <Route 
    path="/manager/organizations" 
    element={<ManagerDetailedDashboardPage initialTab="organizations" />} 
  />

  {/* Exports & Reports Page */}
  <Route path="/manager/reports" element={<ManagerDashboardPage />} />
</Route>

{/* Super Manager Routes */}
<Route element={<ProtectedRoute allowedRoles={['SUPER_MANAGER']} />}>
  {/* Overview / Main Dashboard */}
  <Route 
    path="/super-manager/dashboard" 
    element={<SuperManagerDashboardPage />} 
  />

  {/* Global Organizations Breakdown Page */}
  <Route 
    path="/super-manager/global-organizations" 
    element={<SuperManagerDetailedDashboardPage initialTab="global-organizations" />} 
  />

  {/* Cross-Center Performance Ranking Page */}
  <Route 
    path="/super-manager/centers" 
    element={<SuperManagerDetailedDashboardPage initialTab="centers" />} 
  />

  {/* Specific Center Detailed View */}
  <Route 
    path="/super-manager/centers/:centerId" 
    element={<SuperManagerDetailedDashboardPage initialTab="centers" />} 
  />

  {/* System-Wide Exports & Analytics Reports Page */}
  <Route 
    path="/super-manager/reports" 
    element={<SuperManagerDashboardPage />} 
  />
</Route>

          {/* Super Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['SUPER_ADMIN']} />}>
            <Route path="/super-admin/dashboard" element={<SuperAdminDashboard />} />
            <Route path="/super-admin/global-orgs" element={<GlobalOrgsPage />} />
            <Route path="/super-admin/global-services" element={<GlobalServicesPage />} />
            <Route path="/super-admin/users" element={<UsersPage />} />
            <Route path="/super-admin/centers" element={<CentersPage />} />
            <Route path="/super-admin/audit-logs" element={<AuditLogs />} /> 
          </Route>

          {/* Center Admin Routes */}
          <Route element={<ProtectedRoute allowedRoles={['CENTER_ADMIN', 'ADMIN']} />}>
            <Route path="/admin/dashboard" element={<CenterAdminDashboard />} />
            <Route path="/admin/organizations" element={<OrganizationsPage />} />
            <Route path="/admin/services" element={<ServicesPage />} />
            <Route path="/admin/staff" element={<StaffPage />} />
          </Route>

        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}