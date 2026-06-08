import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Home, 
  LayoutDashboard, 
  LineChart, 
  History, 
  BookOpen, 
  HelpCircle, 
  User, 
  ShieldCheck, 
  X,
  LogIn,
  UserPlus
} from 'lucide-react';

export const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();

  const publicLinks = [
    { to: '/', label: 'Ana Sayfa', icon: Home },
    { to: '/education', label: 'Eğitim Modülü', icon: BookOpen },
  ];

  const authRequiredLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/simulation', label: 'Simülatör', icon: LineChart },
    { to: '/history', label: 'Geçmiş Analizler', icon: History },
    { to: '/quiz', label: 'Quiz / Test', icon: HelpCircle },
    { to: '/profile', label: 'Profilim', icon: User },
  ];

  const guestLinks = [
    { to: '/login', label: 'Giriş Yap', icon: LogIn },
    { to: '/register', label: 'Kayıt Ol', icon: UserPlus },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Admin Paneli', icon: ShieldCheck },
  ];

  const renderLink = (link) => {
    const Icon = link.icon;
    return (
      <NavLink
        key={link.to}
        to={link.to}
        onClick={onClose}
        className={({ isActive }) =>
          `flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold tracking-wide transition-all duration-300 ${
            isActive
              ? 'bg-primary-600 text-white shadow-md shadow-primary-600/10'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-100'
          }`
        }
      >
        <Icon className="h-5 w-5 flex-shrink-0" />
        <span>{link.label}</span>
      </NavLink>
    );
  };

  return (
    <>
      {/* Mobile Backdrop overlay */}
      {isOpen && (
        <div 
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-all duration-300"
        />
      )}

      {/* Sidebar Panel */}
      <aside 
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 lg:w-64 border-r border-slate-200/50 dark:border-slate-800/40 bg-white/95 dark:bg-slate-950/95 lg:bg-white/70 lg:dark:bg-slate-900/60 backdrop-blur-md p-5 flex flex-col justify-between transition-transform duration-300 transform lg:transform-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Header for Mobile Drawer */}
          <div className="flex items-center justify-between lg:hidden mb-6">
            <div className="flex items-center space-x-2">
              <span className="text-xl">📈</span>
              <span className="font-display font-extrabold text-base bg-gradient-to-r from-primary-600 to-sky-500 bg-clip-text text-transparent dark:from-primary-400 dark:to-sky-300">
                Bütçe & Tercih
              </span>
            </div>
            <button 
              onClick={onClose}
              className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60 focus:outline-none"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-6">
            {/* Title / Description */}
            <div className="hidden lg:block pb-5 border-b border-slate-200/60 dark:border-slate-800/60">
              <h2 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                MİKRO İKTİSAT SİMÜLATÖRÜ
              </h2>
            </div>

            {/* Menu Sections */}
            <div className="space-y-1">
              {publicLinks.map(renderLink)}

              {user ? (
                <>
                  {authRequiredLinks.map(renderLink)}
                  {user.role === 'admin' && adminLinks.map(renderLink)}
                </>
              ) : (
                guestLinks.map(renderLink)
              )}
            </div>
          </div>
        </div>

        {/* User Status at Bottom */}
        {user && (
          <div className="pt-4 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center space-x-3">
            <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-primary-500 to-sky-400 flex items-center justify-center text-white font-bold text-sm">
              {user.username.substring(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{user.username}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
        )}
      </aside>
    </>
  );
};
export default Sidebar;
