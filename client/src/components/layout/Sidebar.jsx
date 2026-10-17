
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

import {
  Building2,
  Users,
  FileText,
  BarChart3,
  Send,
  History,
  Shield,
  FolderGit2,
  X,
  Layers,
  Globe,
  ChevronRight,
} from 'lucide-react';

export default function Sidebar({ isOpen, setIsOpen }) {
  const { user } = useAuth();

  const menuConfig = {
    SUPER_ADMIN: [
      {
        name: 'Dashboard',
        path: '/super-admin/dashboard',
        icon: Shield,
      },
      {
        name: 'Centers',
        path: '/super-admin/centers',
        icon: Building2,
      },
      {
        name: 'Users',
        path: '/super-admin/users',
        icon: Users,
      },
      {
        name: 'Global Organizations',
        path: '/super-admin/global-orgs',
        icon: FolderGit2,
      },
      {
        name: 'Global Services',
        path: '/super-admin/global-services',
        icon: FileText,
      },
      // {
      //   name: 'Audit Logs',
      //   path: '/super-admin/audit-logs',
      //   icon: FileText,
      // },
    ],

    SUPER_MANAGER: [
      {
        name: 'Global Dashboard',
        path: '/super-manager/dashboard',
        icon: BarChart3,
      },
      {
        name: 'Global Organizations',
        path: '/super-manager/global-organizations',
        icon: Building2,
      },
      {
        name: 'Center Ranking',
        path: '/super-manager/centers',
        icon: Globe,
      },
    ],

    ADMIN: [
      {
        name: 'Dashboard',
        path: '/admin/dashboard',
        icon: Shield,
      },
      {
        name: 'Local Organizations',
        path: '/admin/organizations',
        icon: FolderGit2,
      },
      {
        name: 'Local Services',
        path: '/admin/services',
        icon: FileText,
      },
      {
        name: 'Manage Staff',
        path: '/admin/staff',
        icon: Users,
      },
    ],

    CENTER_ADMIN: [
      {
        name: 'Dashboard',
        path: '/admin/dashboard',
        icon: Shield,
      },
      {
        name: 'Local Organizations',
        path: '/admin/organizations',
        icon: FolderGit2,
      },
      {
        name: 'Local Services',
        path: '/admin/services',
        icon: FileText,
      },
      {
        name: 'Manage Staff',
        path: '/admin/staff',
        icon: Users,
      },
    ],

    MANAGER: [
      {
        name: 'Center Dashboard',
        path: '/manager/dashboard',
        icon: BarChart3,
      },
      {
        name: 'Organization Breakdown',
        path: '/manager/organizations',
        icon: Building2,
      },
      {
        name: 'Service Breakdown',
        path: '/manager/services',
        icon: Layers,
      },
      {
        name: 'Staff Performance',
        path: '/manager/staff',
        icon: Users,
      },
    ],

    STAFF: [
      {
        name: 'Dashboard',
        path: '/staff/dashboard',
        icon: BarChart3,
      },
      {
        name: 'Submit Report',
        path: '/staff/submit',
        icon: Send,
      },
      {
        name: 'My History',
        path: '/staff/history',
        icon: History,
      },
    ],
  };

  const navItems = menuConfig[user?.role] || [];

  return (
    <>
      {/* =========================================
          MOBILE BACKDROP
      ========================================== */}
      {isOpen && (
        <div
          className="
            fixed inset-0
            bg-slate-900/50
            dark:bg-black/60
            z-40
            lg:hidden
          "
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* =========================================
          SIDEBAR
      ========================================== */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          w-[280px] sm:w-64

          bg-slate-900
          text-slate-300

          flex flex-col

          transform transition-transform duration-300 ease-in-out

          ${isOpen ? 'translate-x-0' : '-translate-x-full'}

          lg:sticky
          lg:top-0
          lg:h-screen
          lg:translate-x-0
          lg:shrink-0
        `}
      >
        {/* =========================================
            BRAND
        ========================================== */}
        <div
          className="
            h-16
            shrink-0
            flex
            items-center
            justify-between
            px-5 sm:px-6

            bg-slate-950
            border-b border-slate-800
          "
        >
          <div className="flex items-center gap-3 min-w-0">
            {/* Logo */}
            <div
              className="
                w-9 h-9
                rounded-lg
                bg-blue-600
                flex
                items-center
                justify-center
                shrink-0
              "
            >
              <Building2 className="w-5 h-5 text-white" />
            </div>

            {/* Brand text */}
            <div className="min-w-0">
              <p className="text-base font-bold text-white truncate">
                Addis Mesob
              </p>

              <p className="text-[10px] text-slate-400 uppercase tracking-wider truncate">
                Reporting System
              </p>
            </div>
          </div>

          {/* Mobile close */}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            className="
              lg:hidden
              p-2
              rounded-lg
              text-slate-400
              hover:text-white
              hover:bg-slate-800
              transition
            "
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* =========================================
            NAVIGATION
        ========================================== */}
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          <p
            className="
              px-3
              mb-3
              text-[10px]
              font-semibold
              uppercase
              tracking-wider
              text-slate-500
            "
          >
            Main Menu
          </p>

          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) => `
                    group
                    flex
                    items-center
                    gap-3
                    px-3
                    py-2.5
                    rounded-lg
                    text-sm
                    font-medium
                    transition-all
                    duration-150

                    ${
                      isActive
                        ? `
                          bg-blue-600
                          text-white
                          shadow-sm
                        `
                        : `
                          text-slate-400
                          hover:bg-slate-800
                          hover:text-slate-100
                        `
                    }
                  `}
                >
                  {({ isActive }) => (
                    <>
                      <Icon className="w-[18px] h-[18px] shrink-0" />

                      <span className="flex-1 truncate">
                        {item.name}
                      </span>

                      <ChevronRight
                        className={`
                          w-4 h-4
                          shrink-0
                          transition-opacity

                          ${
                            isActive
                              ? 'opacity-100'
                              : 'opacity-0 group-hover:opacity-50'
                          }
                        `}
                      />
                    </>
                  )}
                </NavLink>
              );
            })}
          </div>
        </nav>

        {/* =========================================
            BOTTOM USER INFORMATION
        ========================================== */}
        <div
          className="
            shrink-0
            border-t
            border-slate-800
            p-4
          "
        >
          <div
            className="
              rounded-lg
              bg-slate-800/70
              px-3
              py-3
            "
          >
            <p className="text-xs text-slate-400 mb-1">
              Signed in as
            </p>

            <p className="text-sm font-medium text-white truncate">
              {user?.fullName ||
                user?.username ||
                user?.email ||
                'User'}
            </p>

            <p className="text-[11px] text-slate-400 mt-1 uppercase">
              {user?.role?.replaceAll('_', ' ') || 'USER'}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

 