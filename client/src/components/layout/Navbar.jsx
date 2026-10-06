import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

import ChangePasswordModal from '../modals/ChangePasswordModal';

import {
  Menu,
  LogOut,
  User,
  KeyRound,
} from 'lucide-react';

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();

  const [isPasswordModalOpen, setIsPasswordModalOpen] =
    useState(false);

  const displayName =
    user?.fullName ||
    user?.username ||
    user?.email ||
    'User';

  const displayRole =
    user?.role?.replaceAll('_', ' ') || 'USER';

  return (
    <>
      <header className="sticky top-0 z-30 h-16 shrink-0 bg-white border-b border-slate-200">
        <div className="h-full px-3 sm:px-4 lg:px-6 xl:px-8 flex items-center justify-between gap-3">
          {/* Left */}
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile menu */}
            <button
              type="button"
              onClick={onMenuClick}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition"
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Page/portal title */}
            <div className="min-w-0">
              <h2 className="hidden sm:block text-sm lg:text-base font-semibold text-slate-800 truncate">
                Government Services Portal
              </h2>

              <p className="sm:hidden text-sm font-semibold text-slate-800 truncate">
                Addis Mesob
              </p>
            </div>
          </div>

          {/* Right */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Change password */}
            <button
              type="button"
              onClick={() =>
                setIsPasswordModalOpen(true)
              }
              className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition"
              title="Change Password"
              aria-label="Change password"
            >
              <KeyRound className="w-5 h-5" />
            </button>

            {/* User information */}
            <div className="hidden sm:flex items-center gap-2 pl-2 sm:pl-3 ml-1 border-l border-slate-200">
              <div className="text-right min-w-0 max-w-[180px] lg:max-w-[240px]">
                <p className="text-sm font-medium text-slate-800 truncate">
                  {displayName}
                </p>

                <p className="text-[11px] text-slate-500 uppercase truncate">
                  {displayRole}
                </p>
              </div>

              <div className="w-9 h-9 shrink-0 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
                <User className="w-5 h-5" />
              </div>
            </div>

            {/* Mobile user icon */}
            <div className="sm:hidden w-9 h-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600">
              <User className="w-5 h-5" />
            </div>

            {/* Logout */}
            <button
              type="button"
              onClick={logout}
              className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() =>
          setIsPasswordModalOpen(false)
        }
      />
    </>
  );
}