import React from "react";
import { Menu } from "lucide-react";
import { APP_CONFIG } from "@/config";

interface NavbarProps {
  onMenuClick: () => void;
  showMenuButton?: boolean;
}

const Navbar: React.FC<NavbarProps> = ({
  onMenuClick,
  showMenuButton = true,
}) => {
  return (
    <nav className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40">
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left side */}
          <div className="flex items-center gap-3">
            {showMenuButton && (
              <button
                onClick={onMenuClick}
                className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                aria-label="Toggle menu"
              >
                <Menu className="w-6 h-6" />
              </button>
            )}

            {/* Logo */}
            <div className="flex items-center gap-2">
              <img
                src="/src/assets/logo.svg"
                alt={APP_CONFIG.APP_NAME}
                className="h-8 w-auto"
              />
              <span className="text-xl font-bold text-primary dark:text-white hidden sm:inline">
                {APP_CONFIG.APP_NAME}
              </span>
            </div>
          </div>

          {/* Right side - placeholder */}
          <div className="flex items-center gap-2"></div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
