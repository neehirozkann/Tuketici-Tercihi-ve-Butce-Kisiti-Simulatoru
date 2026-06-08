import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/Alert';
import { LogIn, User, Lock, ArrowRight, Loader } from 'lucide-react';

export const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loadingSubmit, setLoadingSubmit] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Lütfen kullanıcı adı ve şifrenizi girin.');
      return;
    }
    
    setError('');
    setLoadingSubmit(true);
    
    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Giriş yapılamadı. Kullanıcı adı veya şifre hatalı.');
    } finally {
      setLoadingSubmit(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-8 animate-fade-in">
      <div className="w-full max-w-md glass-card rounded-3xl p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 text-primary-600 dark:bg-primary-950/40 dark:text-primary-400">
            <LogIn className="h-6 w-6" />
          </div>
          <h2 className="text-3xl font-display font-extrabold text-slate-800 dark:text-white">Giriş Yap</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
            Platforma giriş yaparak analizlerinizi kaydetmeye başlayın.
          </p>
        </div>

        {error && <Alert type="error" message={error} onClose={() => setError('')} />}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Kullanıcı Adı
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <User className="h-5 w-5" />
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="kullanici_adi"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200/80 bg-white/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white dark:placeholder-slate-500 dark:focus:ring-primary-500/20 transition-all duration-300"
                required
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Şifre
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Lock className="h-5 w-5" />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200/80 bg-white/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white dark:placeholder-slate-500 dark:focus:ring-primary-500/20 transition-all duration-300"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loadingSubmit}
            className="w-full flex items-center justify-center space-x-2 py-3.5 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-500 shadow-md shadow-primary-500/10 hover:shadow-primary-500/20 hover:-translate-y-0.5 active:translate-y-0 disabled:translate-y-0 disabled:bg-slate-400 dark:disabled:bg-slate-800 disabled:shadow-none transition-all duration-300"
          >
            {loadingSubmit ? (
              <Loader className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <span>Giriş Yap</span>
                <ArrowRight className="h-5 w-5" />
              </>
            )}
          </button>
        </form>

        <div className="pt-2 text-center text-sm text-slate-500 dark:text-slate-400">
          <span>Hesabınız yok mu? </span>
          <Link 
            to="/register" 
            className="font-bold text-primary-600 dark:text-primary-400 hover:text-primary-750 transition-colors"
          >
            Kayıt Olun
          </Link>
        </div>
      </div>
    </div>
  );
};
export default Login;
