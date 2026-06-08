import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Menu, LogIn, LogOut, User } from 'lucide-react';

export const Navbar = ({ toggleSidebar }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <nav className="sticky top-0 z-40 w-full glass-card border-b border-slate-200/50 dark:border-slate-800/40 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        {/* Mobile menu trigger */}
        <button 
          onClick={toggleSidebar}
          className="lg:hidden p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60 focus:outline-none"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link to="/" className="flex items-center space-x-2">
          <span className="text-xl">📈</span>
          <span className="font-display font-extrabold text-base md:text-lg bg-gradient-to-r from-primary-600 to-sky-500 bg-clip-text text-transparent dark:from-primary-400 dark:to-sky-300">
            Bütçe & Tercih
          </span>
        </Link>
      </div>

      <div className="flex items-center space-x-2 md:space-x-3">
        {/* Dark/Light mode toggle */}
        <button 
          onClick={toggleTheme}
          className="p-2.5 rounded-xl text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60 transition-colors focus:outline-none"
          title={theme === 'dark' ? 'Açık Temaya Geç' : 'Koyu Temaya Geç'}
        >
          {theme === 'dark' ? <Sun className="h-5 w-5 text-amber-400 animate-spin-slow" /> : <Moon className="h-5 w-5 text-slate-700" />}
        </button>

        {user ? (
          <div className="flex items-center space-x-2 md:space-x-4 pl-2 border-l border-slate-200 dark:border-slate-800">
            {/* User Profile Info */}
            <Link 
              to="/profile" 
              className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors group"
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-primary-500 to-sky-400 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                {user.username.substring(0, 2).toUpperCase()}
              </div>
              <span className="hidden md:inline font-medium text-sm text-slate-700 dark:text-slate-300 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                {user.username}
              </span>
            </Link>

            {/* Logout Button */}
            <button 
              onClick={logout}
              className="p-2.5 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors focus:outline-none"
              title="Çıkış Yap"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        ) : (
          <div className="flex items-center space-x-1 md:space-x-2 pl-2 border-l border-slate-200 dark:border-slate-800">
            <Link 
              to="/login"
              className="flex items-center space-x-1.5 px-3.5 py-2 text-xs md:text-sm font-semibold text-slate-700 hover:text-primary-600 dark:text-slate-300 dark:hover:text-primary-400 transition-colors"
            >
              <LogIn className="h-4 w-4" />
              <span>Giriş</span>
            </Link>
            <Link 
              to="/register"
              className="flex items-center space-x-1.5 px-4 py-2 rounded-xl text-xs md:text-sm font-semibold bg-primary-600 text-white hover:bg-primary-500 shadow-sm shadow-primary-500/10 hover:shadow-primary-500/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300"
            >
              <span>Kayıt Ol</span>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};
export default Navbar;
