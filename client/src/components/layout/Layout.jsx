
import { useState } from 'react';
import { Outlet } from 'react-router-dom';

import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex">
      {/* =========================================
          SIDEBAR
          Always dark blue regardless of theme
      ========================================== */}
      <Sidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* =========================================
          MAIN APPLICATION AREA
      ========================================== */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* =========================================
            NAVBAR
            Always dark blue regardless of theme
        ========================================== */}
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
        />

        {/* =========================================
            PAGE CONTENT / WORKSPACE

            Light theme:
              bg-slate-100

            Dark theme:
              bg-slate-950
        ========================================== */}
        <main
          className="
            flex-1
            min-w-0

            p-3
            sm:p-4
            lg:p-6
            xl:p-8

            overflow-x-hidden

            bg-slate-100
            dark:bg-slate-950

            text-slate-900
            dark:text-slate-100

            transition-colors
            duration-200
          "
        >
          <Outlet />
        </main>

        {/* =========================================
            FOOTER
            Always blue gradient regardless of theme
        ========================================== */}
        <Footer />
      </div>
    </div>
  );
}
