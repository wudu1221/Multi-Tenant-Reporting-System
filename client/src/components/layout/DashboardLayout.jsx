import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function DashboardLayout() {
  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Sticky Sidebar Container */}
      <aside className="w-64 h-screen sticky top-0 shrink-0 border-r border-slate-200 bg-white overflow-y-auto">
        <Sidebar />
      </aside>

      {/* Main Content Area (Scrollable) */}
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}