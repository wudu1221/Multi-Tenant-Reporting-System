import { useState } from 'react';
import { Outlet } from 'react-router-dom';

import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-dvh overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Main application area */}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {/* Navbar */}
        <Navbar
          onMenuClick={() => setSidebarOpen(true)}
        />

        {/* Independently scrolling workspace */}
        <main
          className="
            min-h-0
            min-w-0
            flex-1
            overflow-y-auto
            overflow-x-hidden
            p-3
            sm:p-4
            lg:p-6
            xl:p-8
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

        {/* Full-width footer: outside the padded main */}
        <Footer />
      </div>
    </div>
  );
}
