import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { 
  LineChart as ChartIcon, 
  HelpCircle, 
  Award, 
  Wallet, 
  Megaphone, 
  ArrowRight, 
  Clock, 
  Loader 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

export const Dashboard = () => {
  const { token, user } = useAuth();
  
  const [profileStats, setProfileStats] = useState(null);
  const [recentSims, setRecentSims] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    if (!token) return;
    try {
      // Fetch user profile statistics
      const profileRes = await fetch('/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const profileData = await profileRes.json();

      // Fetch saved simulations
      const simRes = await fetch('/api/simulations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const simData = await simRes.json();

      // Fetch announcements
      const annRes = await fetch('/api/announcements');
      const annData = await annRes.json();

      if (profileRes.ok) setProfileStats(profileData);
      if (simRes.ok) setRecentSims(simData.slice(0, 5)); // Take last 5
      if (annRes.ok) setAnnouncements(annData.slice(0, 3)); // Take last 3
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [token]);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader className="h-10 w-10 text-primary-600 animate-spin" />
      </div>
    );
  }

  // Calculate statistics metrics
  const totalSims = profileStats?.simulations_count || 0;
  const earnedBadgesCount = profileStats?.achievements?.length || 0;
  
  // Calculate average budget
  const avgBudget = recentSims.length > 0 
    ? Math.round(recentSims.reduce((acc, curr) => acc + curr.budget, 0) / recentSims.length)
    : 0;

  const lastQuizScore = profileStats?.quiz_results?.length > 0
    ? profileStats.quiz_results[0].score
    : null;

  // Prepare chart data (budgets of saved simulations)
  const chartData = [...recentSims]
    .reverse() // Display chronological order
    .map(sim => ({
      name: sim.name.length > 10 ? sim.name.substring(0, 10) + '...' : sim.name,
      'Bütçe (TL)': sim.budget,
      'Fiyat X (TL)': sim.product_x_price,
      'Fiyat Y (TL)': sim.product_y_price
    }));

  return (
    <div className="space-y-8 py-4 animate-fade-in font-medium">
      {/* Welcome Message */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-3xl font-display font-extrabold text-slate-800 dark:text-white">
            Hoş Geldin, {user?.username}!
          </h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Tüketici Tercihi ve Bütçe Kısıtı Analiz Platformu özet kontrol paneli.
          </p>
        </div>
        
        <Link 
          to="/simulation"
          className="mt-4 md:mt-0 flex items-center space-x-1.5 px-5 py-3 rounded-2xl bg-primary-600 hover:bg-primary-500 text-white font-bold shadow-lg shadow-primary-500/10 hover:shadow-primary-500/20 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300"
        >
          <span>Yeni Analiz Başlat</span>
          <ArrowRight className="h-4.5 w-4.5" />
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="flex items-center space-x-4">
          <div className="p-3 bg-sky-50 dark:bg-sky-950/20 text-sky-650 dark:text-sky-400 rounded-xl">
            <ChartIcon className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-450 dark:text-slate-400 font-bold uppercase">Toplam Analiz</span>
            <p className="text-xl font-extrabold text-slate-800 dark:text-white mt-0.5">{totalSims}</p>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-650 dark:text-emerald-400 rounded-xl">
            <Wallet className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-450 dark:text-slate-400 font-bold uppercase">Ort. Bütçe (Son)</span>
            <p className="text-xl font-extrabold text-slate-800 dark:text-white mt-0.5">
              {avgBudget.toLocaleString('tr-TR')} TL
            </p>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-650 dark:text-amber-400 rounded-xl">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-450 dark:text-slate-400 font-bold uppercase">Kazanılan Rozet</span>
            <p className="text-xl font-extrabold text-slate-800 dark:text-white mt-0.5">{earnedBadgesCount} / 4</p>
          </div>
        </Card>

        <Card className="flex items-center space-x-4">
          <div className="p-3 bg-purple-50 dark:bg-purple-950/20 text-purple-650 dark:text-purple-400 rounded-xl">
            <HelpCircle className="h-6 w-6" />
          </div>
          <div>
            <span className="text-xs text-slate-450 dark:text-slate-400 font-bold uppercase">Son Quiz Skoru</span>
            <p className="text-xl font-extrabold text-slate-800 dark:text-white mt-0.5">
              {lastQuizScore !== null ? `%${lastQuizScore}` : '-'}
            </p>
          </div>
        </Card>
      </div>

      {/* Main Grid: Graph and Recent / Announcements */}
      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Recharts graph */}
        <div className="lg:col-span-2 space-y-6">
          <Card title="Son Analizlerin Bütçe Karşılaştırması">
            {chartData.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 text-sm font-medium space-y-2">
                <span>Henüz kaydedilmiş analiz verisi bulunmamaktadır.</span>
                <Link to="/simulation" className="text-primary-600 dark:text-primary-400 font-bold hover:underline">
                  İlk simülasyonunuzu kaydedin →
                </Link>
              </div>
            ) : (
              <div className="h-72 w-full pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800/80" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                        borderColor: '#e2e8f0',
                        borderRadius: '12px',
                        fontSize: '12px',
                        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
                      }}
                      labelStyle={{ fontWeight: 'bold', color: '#1e293b' }}
                    />
                    <Bar dataKey="Bütçe (TL)" fill="#0ea5e9" radius={[4, 4, 0, 0]} barSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </Card>

          {/* Recent Simulations table */}
          <Card title="Son Kaydedilen Simülasyonlar">
            {recentSims.length === 0 ? (
              <div className="text-center py-6 text-slate-450 dark:text-slate-500 text-sm font-medium">
                Henüz kayıt bulunmamaktadır.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold text-xs uppercase">
                      <th className="py-2.5 px-4">Analiz Adı</th>
                      <th className="py-2.5 px-4 text-right">Bütçe</th>
                      <th className="py-2.5 px-4 text-center">Fiyat X / Y</th>
                      <th className="py-2.5 px-4 text-right">Tarih</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-700 dark:text-slate-350 font-medium">
                    {recentSims.map((sim) => (
                      <tr key={sim.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                        <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">
                          <Link to="/history" className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                            {sim.name}
                          </Link>
                        </td>
                        <td className="py-3 px-4 text-right">{sim.budget.toLocaleString('tr-TR')} TL</td>
                        <td className="py-3 px-4 text-center">{sim.product_x_price} TL / {sim.product_y_price} TL</td>
                        <td className="py-3 px-4 text-right text-xs text-slate-450 dark:text-slate-500">
                          {new Date(sim.created_at).toLocaleDateString('tr-TR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        {/* Right: Announcements and quick info */}
        <div className="space-y-6">
          {/* Announcements Card */}
          <Card title="Yönetici Duyuruları">
            <div className="space-y-4 pt-2">
              {announcements.length === 0 ? (
                <p className="text-center text-slate-400 dark:text-slate-500 text-sm font-medium py-4">
                  Yeni duyuru bulunmamaktadır.
                </p>
              ) : (
                announcements.map((ann) => (
                  <div 
                    key={ann.id}
                    className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 space-y-1"
                  >
                    <div className="flex items-start space-x-2">
                      <Megaphone className="h-4.5 w-4.5 text-primary-500 mt-0.5 flex-shrink-0" />
                      <div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">{ann.title}</h4>
                        <p className="text-xs text-slate-550 dark:text-slate-400 mt-1 leading-relaxed font-sans">{ann.content}</p>
                        <span className="text-[9px] text-slate-400 font-bold block mt-2">
                          {new Date(ann.created_at).toLocaleDateString('tr-TR')}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Quick study tips card */}
          <Card title="İktisat Çalışma Önerisi" className="bg-gradient-to-br from-primary-500/5 to-indigo-500/5 border-primary-500/20">
            <div className="space-y-3 pt-2">
              <div className="h-9 w-9 rounded-xl bg-primary-100 dark:bg-primary-950/40 text-primary-600 dark:text-primary-400 flex items-center justify-center text-lg">
                💡
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed font-medium">
                Tüketici dengesini çözmekte zorlanıyor musunuz? <strong>MRS = Px/Py</strong> eşitliğini hatırlayın! Farksızlık eğrisinin eğimi, bütçe doğrusunun eğimine teğet olduğu noktada her zaman eşittir. Bu akademik detayı Eğitim Modülü altında detaylıca anlattık.
              </p>
              <Link 
                to="/education" 
                className="inline-flex items-center space-x-1 text-xs font-bold text-primary-600 dark:text-primary-400 hover:text-primary-750 transition-colors"
              >
                <span>Konuları Oku</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default Dashboard;
