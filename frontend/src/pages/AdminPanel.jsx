import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/Card';
import { Alert } from '../components/Alert';
import { Badge } from '../components/Badge';
import { Users, LineChart, HelpCircle, Award, Megaphone, Trash2, Plus, Loader } from 'lucide-react';

export const AdminPanel = () => {
  const { token, user } = useAuth();
  
  const [stats, setStats] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Announcement form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    if (!token) return;
    try {
      // Fetch stats
      const statsRes = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const statsData = await statsRes.json();
      
      // Fetch users
      const usersRes = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const usersData = await usersRes.json();
      
      // Fetch announcements
      const annRes = await fetch('/api/announcements');
      const annData = await annRes.json();
      
      if (statsRes.ok) setStats(statsData);
      if (usersRes.ok) setUsersList(usersData);
      if (annRes.ok) setAnnouncements(annData);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  const handleCreateAnnouncement = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!title || !content) {
      setFormError('Lütfen başlık ve içerik alanlarını doldurun.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, content })
      });
      const data = await res.json();
      
      if (res.ok) {
        setFormSuccess('Duyuru başarıyla yayınlandı.');
        setTitle('');
        setContent('');
        // Reload announcements
        const annRes = await fetch('/api/announcements');
        const annData = await annRes.json();
        if (annRes.ok) setAnnouncements(annData);
      } else {
        setFormError(data.message || 'Duyuru yayınlanamadı.');
      }
    } catch (err) {
      console.error(err);
      setFormError('Sunucu bağlantı hatası.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!window.confirm('Bu duyuruyu silmek istediğinize emin misiniz?')) return;
    
    try {
      const res = await fetch(`/api/admin/announcements/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      
      if (res.ok) {
        setAnnouncements(announcements.filter(ann => ann.id !== id));
      } else {
        alert('Duyuru silinemedi.');
      }
    } catch (err) {
      console.error(err);
      alert('Sunucu bağlantı hatası.');
    }
  };

  // Guard page for non-admin users
  if (user?.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto py-12 text-center space-y-4 animate-fade-in">
        <Alert type="error" message="Erişim Engellendi! Bu sayfayı görüntülemek için yönetici (admin) yetkiniz olmalıdır." />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader className="h-10 w-10 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8 py-4 animate-fade-in font-medium">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-3xl font-display font-extrabold text-slate-800 dark:text-white">Admin Yönetim Paneli</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Sistem istatistiklerini inceleyin, kullanıcıları yönetin ve duyuruları kontrol edin.
          </p>
        </div>
      </div>

      {/* 1. Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="flex items-center space-x-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-xl">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-450 dark:text-slate-400 font-bold uppercase">Toplam Kullanıcı</span>
            <p className="text-xl font-extrabold text-slate-800 dark:text-white mt-0.5">{stats?.total_users}</p>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-3 bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 rounded-xl">
            <LineChart className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-450 dark:text-slate-400 font-bold uppercase">Toplam Simülasyon</span>
            <p className="text-xl font-extrabold text-slate-800 dark:text-white mt-0.5">{stats?.total_simulations}</p>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 rounded-xl">
            <HelpCircle className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-450 dark:text-slate-400 font-bold uppercase">Ort. Quiz Skoru</span>
            <p className="text-xl font-extrabold text-slate-800 dark:text-white mt-0.5">%{stats?.average_quiz_score}</p>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 rounded-xl">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-450 dark:text-slate-400 font-bold uppercase">Kazanılan Rozetler</span>
            <p className="text-xl font-extrabold text-slate-800 dark:text-white mt-0.5">{stats?.total_achievements}</p>
          </div>
        </Card>
      </div>

      {/* 2. Main content area */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Users list: 2 cols */}
        <div className="lg:col-span-2 space-y-6">
          <Card title="Kayıtlı Kullanıcılar">
            <div className="overflow-x-auto pt-2">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold text-xs uppercase">
                    <th className="py-3 px-4">Kullanıcı Adı</th>
                    <th className="py-3 px-4">E-Posta</th>
                    <th className="py-3 px-4">Kayıt Tarihi</th>
                    <th className="py-3 px-4 text-center">Simülasyon</th>
                    <th className="py-3 px-4 text-center">En Yüksek Quiz</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800/60 text-slate-700 dark:text-slate-350 font-medium">
                  {usersList.map((usr, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                      <td className="py-3 px-4 flex items-center space-x-2">
                        <div className="h-7 w-7 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center font-bold text-xs">
                          {usr.username.substring(0, 2).toUpperCase()}
                        </div>
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{usr.username}</span>
                        {usr.role === 'admin' && <Badge label="Admin" variant="success" className="ml-1.5" />}
                      </td>
                      <td className="py-3 px-4">{usr.email}</td>
                      <td className="py-3 px-4">
                        {new Date(usr.created_at).toLocaleDateString('tr-TR')}
                      </td>
                      <td className="py-3 px-4 text-center font-bold">{usr.simulations_count}</td>
                      <td className="py-3 px-4 text-center font-bold text-primary-600 dark:text-primary-400">
                        {usr.max_quiz_score !== null ? `%${usr.max_quiz_score}` : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Announcements section: 1 col */}
        <div className="lg:col-span-1 space-y-6">
          <Card title="Duyuru Yayınla">
            {formError && <Alert type="error" message={formError} onClose={() => setFormError('')} />}
            {formSuccess && <Alert type="success" message={formSuccess} onClose={() => setFormSuccess('')} />}

            <form onSubmit={handleCreateAnnouncement} className="space-y-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">
                  Duyuru Başlığı
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Duyuru başlığı..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200/80 bg-white/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">
                  İçerik
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Duyuru detayları..."
                  rows="4"
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200/80 bg-white/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white font-sans"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-500 transition-colors flex items-center justify-center space-x-1.5 focus:outline-none"
              >
                {submitting ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Plus className="h-4.5 w-4.5" />
                    <span>Yayınla</span>
                  </>
                )}
              </button>
            </form>
          </Card>

          <Card title="Yayındaki Duyurular">
            <div className="space-y-4 pt-2">
              {announcements.length === 0 ? (
                <p className="text-center text-slate-400 dark:text-slate-500 text-sm font-medium py-4">
                  Yayında duyuru bulunmamaktadır.
                </p>
              ) : (
                announcements.map((ann) => (
                  <div 
                    key={ann.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 relative group"
                  >
                    <button 
                      onClick={() => handleDeleteAnnouncement(ann.id)}
                      className="absolute top-3 right-3 text-slate-400 hover:text-rose-500 dark:hover:text-rose-455 transition-colors focus:outline-none"
                      title="Sil"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    
                    <div className="flex items-start space-x-2.5 pr-6">
                      <Megaphone className="h-4.5 w-4.5 text-primary-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">{ann.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed font-sans">{ann.content}</p>
                        <span className="text-[10px] text-slate-400 font-bold block mt-2">
                          {new Date(ann.created_at).toLocaleDateString('tr-TR')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default AdminPanel;
