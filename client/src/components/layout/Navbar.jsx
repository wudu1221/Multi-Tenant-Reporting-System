
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

import ChangePasswordModal from '../modals/ChangePasswordModal';

import {
  Menu,
  LogOut,
  User,
  KeyRound,
  Sun,
  Moon,
  Monitor,
  Check,
  ChevronDown,
} from 'lucide-react';

export default function Navbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { theme, changeTheme } = useTheme();

  const [isPasswordModalOpen, setIsPasswordModalOpen] =
    useState(false);

  const [isThemeMenuOpen, setIsThemeMenuOpen] =
    useState(false);

  const displayName =
    user?.fullName ||
    user?.username ||
    user?.email ||
    'User';

  const displayRole =
    user?.role?.replaceAll('_', ' ') || 'USER';

  // =========================================
  // THEME OPTIONS
  // =========================================

  const themeOptions = [
    {
      value: 'light',
      label: 'Light',
      icon: Sun,
    },
    {
      value: 'dark',
      label: 'Dark',
      icon: Moon,
    },
    {
      value: 'system',
      label: 'System',
      icon: Monitor,
    },
  ];

  const currentTheme =
    themeOptions.find(
      (option) => option.value === theme
    ) || themeOptions[2];

  const CurrentThemeIcon = currentTheme.icon;

  return (
    <>
      {/* =========================================
          NAVBAR
      ========================================== */}
      <header
        className="
          sticky top-0 z-30
          h-16 shrink-0

          bg-slate-950
          border-b border-slate-800

          text-white
        "
      >
        <div
          className="
            h-full
            px-3 sm:px-4 lg:px-6 xl:px-8
            flex items-center justify-between
            gap-3
          "
        >
          {/* =========================================
              LEFT SIDE
          ========================================== */}
          <div className="flex items-center gap-3 min-w-0">

            {/* Mobile menu */}
            <button
              type="button"
              onClick={onMenuClick}
              className="
                lg:hidden
                p-2
                rounded-lg

                text-slate-300
                hover:bg-slate-800
                hover:text-white

                focus:outline-none
                focus:ring-2
                focus:ring-blue-500

                transition
              "
              aria-label="Open sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Page / portal title */}
            <div className="min-w-0">

              {/* Desktop / tablet */}
              <h2
                className="
                  hidden sm:block
                  text-sm lg:text-base
                  font-semibold
                  text-white
                  truncate
                "
              >
                Government Services Portal
              </h2>

              {/* Mobile */}
              <p
                className="
                  sm:hidden
                  text-sm
                  font-semibold
                  text-white
                  truncate
                "
              >
                Addis Mesob
              </p>

            </div>
          </div>

          {/* =========================================
              RIGHT SIDE
          ========================================== */}
          <div className="flex items-center gap-1.5 sm:gap-2">

            {/* =====================================
                THEME SELECTOR
            ====================================== */}
            <div className="relative">

              <button
                type="button"
                onClick={() =>
                  setIsThemeMenuOpen((prev) => !prev)
                }
                className="
                  flex items-center gap-1.5
                  p-2 sm:px-2.5 sm:py-2
                  rounded-lg

                  text-slate-300
                  hover:text-blue-400
                  hover:bg-slate-800

                  focus:outline-none
                  focus:ring-2
                  focus:ring-blue-500

                  transition
                "
                title={`Theme: ${currentTheme.label}`}
                aria-label="Choose theme"
                aria-expanded={isThemeMenuOpen}
              >
                <CurrentThemeIcon className="w-5 h-5" />

                {/* Hidden on small screens */}
                <span className="hidden md:inline text-xs font-medium">
                  {currentTheme.label}
                </span>

                <ChevronDown
                  className="
                    hidden md:block
                    w-3.5 h-3.5
                  "
                />
              </button>

              {/* =====================================
                  THEME DROPDOWN
              ====================================== */}

              {isThemeMenuOpen && (
                <>
                  {/* Invisible overlay */}
                  <button
                    type="button"
                    className="
                      fixed
                      inset-0
                      z-40
                      cursor-default
                    "
                    onClick={() =>
                      setIsThemeMenuOpen(false)
                    }
                    aria-label="Close theme menu"
                  />

                  <div
                    className="
                      absolute
                      right-0
                      mt-2
                      z-50

                      w-40

                      rounded-xl
                      border
                      border-slate-200
                      bg-white

                      shadow-lg
                      shadow-slate-900/10

                      dark:border-slate-700
                      dark:bg-slate-900
                      dark:shadow-black/30

                      overflow-hidden
                    "
                  >
                    <div className="p-1.5">

                      {themeOptions.map((option) => {
                        const Icon = option.icon;

                        const isSelected =
                          theme === option.value;

                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() => {
                              changeTheme(option.value);
                              setIsThemeMenuOpen(false);
                            }}
                            className={`
                              w-full
                              flex
                              items-center
                              gap-3
                              px-3
                              py-2.5
                              rounded-lg
                              text-sm
                              transition

                              ${
                                isSelected
                                  ? `
                                    bg-blue-50
                                    text-blue-600

                                    dark:bg-blue-950/60
                                    dark:text-blue-400
                                  `
                                  : `
                                    text-slate-700
                                    hover:bg-slate-100

                                    dark:text-slate-300
                                    dark:hover:bg-slate-800
                                  `
                              }
                            `}
                          >
                            <Icon className="w-4 h-4 shrink-0" />

                            <span className="flex-1 text-left">
                              {option.label}
                            </span>

                            {isSelected && (
                              <Check className="w-4 h-4 shrink-0" />
                            )}
                          </button>
                        );
                      })}

                    </div>
                  </div>
                </>
              )}
            </div>

            {/* =====================================
                CHANGE PASSWORD
            ====================================== */}
            <button
              type="button"
              onClick={() =>
                setIsPasswordModalOpen(true)
              }
              className="
                p-2
                rounded-lg

                text-slate-300
                hover:text-blue-400
                hover:bg-slate-800

                focus:outline-none
                focus:ring-2
                focus:ring-blue-500

                transition
              "
              title="Change Password"
              aria-label="Change password"
            >
              <KeyRound className="w-5 h-5" />
            </button>

            {/* =====================================
                USER INFORMATION
            ====================================== */}
            <div
              className="
                hidden sm:flex
                items-center
                gap-2

                pl-2 sm:pl-3
                ml-1

                border-l
                border-slate-700
              "
            >

              {/* Name + Role */}
              <div
                className="
                  text-right
                  min-w-0
                  max-w-[180px]
                  lg:max-w-[240px]
                "
              >

                <p
                  className="
                    text-sm
                    font-medium
                    text-white
                    truncate
                  "
                >
                  {displayName}
                </p>

                <p
                  className="
                    text-[11px]
                    text-slate-400
                    uppercase
                    truncate
                  "
                >
                  {displayRole}
                </p>

              </div>

              {/* User Avatar */}
              <div
                className="
                  w-9
                  h-9
                  shrink-0
                  rounded-full

                  bg-blue-500/10
                  border
                  border-blue-400/30

                  flex
                  items-center
                  justify-center

                  text-blue-400
                "
              >
                <User className="w-5 h-5" />
              </div>

            </div>

            {/* =====================================
                MOBILE USER ICON
            ====================================== */}
            <div
              className="
                sm:hidden
                w-9
                h-9
                shrink-0
                rounded-full

                bg-blue-500/10
                border
                border-blue-400/30

                flex
                items-center
                justify-center

                text-blue-400
              "
            >
              <User className="w-5 h-5" />
            </div>

            {/* =====================================
                LOGOUT
            ====================================== */}
            <button
              type="button"
              onClick={logout}
              className="
                p-2
                rounded-lg

                text-slate-300
                hover:text-red-400
                hover:bg-red-500/10

                focus:outline-none
                focus:ring-2
                focus:ring-red-500

                transition
              "
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>

          </div>
        </div>
      </header>

      {/* =========================================
          CHANGE PASSWORD MODAL
      ========================================== */}
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() =>
          setIsPasswordModalOpen(false)
        }
      />
    </>
  );
}

