import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/Card';
import { Alert } from '../components/Alert';
import { Badge } from '../components/Badge';
import { 
  Play, 
  Trash2, 
  Layers, 
  Loader, 
  Calendar, 
  Plus, 
  Check, 
  ChevronRight 
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from 'recharts';

export const History = () => {
  const { token } = useAuth();
  
  const [simulations, setSimulations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Comparative state
  const [selectedIds, setSelectedIds] = useState([]);
  const navigate = useNavigate();

  const fetchSimulations = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/simulations', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setSimulations(data);
      } else {
        setError(data.message || 'Geçmiş yüklenemedi.');
      }
    } catch (err) {
      console.error(err);
      setError('Sunucu bağlantı hatası.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSimulations();
  }, [token]);

  const handleDelete = async (id) => {
    if (!window.confirm('Bu analizi kalıcı olarak silmek istediğinize emin misiniz?')) return;
    
    setError('');
    setSuccess('');
    try {
      const res = await fetch(`/api/simulations/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (res.ok) {
        setSuccess('Analiz başarıyla silindi.');
        setSimulations(simulations.filter(s => s.id !== id));
        setSelectedIds(selectedIds.filter(x => x !== id));
      } else {
        setError(data.message || 'Silme işlemi başarısız.');
      }
    } catch (err) {
      console.error(err);
      setError('Sunucu bağlantı hatası.');
    }
  };

  const handleLoad = (sim) => {
    // Load simulation into simulation page via router state
    navigate('/simulation', { state: { loadSimulation: sim } });
  };

  const handleSelectId = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(x => x !== id));
    } else {
      // Limit comparison to 3 simulations max
      if (selectedIds.length >= 3) {
        alert('En fazla 3 analizi karşılaştırabilirsiniz.');
        return;
      }
      setSelectedIds([...selectedIds, id]);
    }
  };

  const selectedSims = simulations.filter(s => selectedIds.includes(s.id));

  // Prepare chart data for compared simulations
  const comparisonChartData = selectedSims.map(sim => ({
    name: sim.name,
    'Bütçe (TL)': sim.budget,
    'Fiyat X (TL)': sim.product_x_price,
    'Fiyat Y (TL)': sim.product_y_price
  }));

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
          <h1 className="text-3xl font-display font-extrabold text-slate-800 dark:text-white">Geçmiş Analizlerim</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Kaydettiğiniz tüm simülasyonları listeleyin, tekrar yükleyin veya 3 analize kadar karşılaştırın.
          </p>
        </div>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}
      {success && <Alert type="success" message={success} onClose={() => setSuccess('')} />}

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left: Saved list (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <Card title="Kayıtlı Analiz Verileri">
            {simulations.length === 0 ? (
              <div className="text-center py-12 text-slate-400 dark:text-slate-500 font-medium space-y-2">
                <p>Kayıtlı bir analizinize rastlanmadı.</p>
                <button 
                  onClick={() => navigate('/simulation')}
                  className="px-4 py-2 bg-primary-600 text-white rounded-xl font-bold hover:bg-primary-500 transition-colors"
                >
                  İlk Analizi Yapın
                </button>
              </div>
            ) : (
              <div className="space-y-3 pt-2">
                {simulations.map((sim) => {
                  const isChecked = selectedIds.includes(sim.id);
                  return (
                    <div 
                      key={sim.id}
                      className={`flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-2xl border transition-all duration-300 ${
                        isChecked 
                          ? 'border-primary-500 bg-primary-50/10 dark:bg-primary-950/10'
                          : 'border-slate-200 hover:border-slate-350 dark:border-slate-800/80 dark:hover:border-slate-700/80 bg-white/40 dark:bg-slate-900/10'
                      }`}
                    >
                      <div className="flex items-center space-x-3.5 flex-grow pr-4">
                        {/* Selector checkbox */}
                        <button
                          onClick={() => handleSelectId(sim.id)}
                          className={`h-5 w-5 rounded-lg border flex items-center justify-center transition-all ${
                            isChecked
                              ? 'bg-primary-500 border-primary-500 text-white shadow-sm'
                              : 'border-slate-300 hover:border-slate-400 dark:border-slate-700'
                          }`}
                          title="Karşılaştırmaya Ekle"
                        >
                          {isChecked && <Check className="h-3.5 w-3.5" />}
                        </button>

                        <div className="overflow-hidden space-y-1">
                          <h4 className="font-bold text-slate-800 dark:text-slate-200 truncate">{sim.name}</h4>
                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 font-semibold font-sans">
                            <span className="flex items-center">
                              <Calendar className="h-3 w-3 mr-1" />
                              {new Date(sim.created_at).toLocaleDateString('tr-TR')}
                            </span>
                            <span>Bütçe: {sim.budget.toLocaleString('tr-TR')} TL</span>
                            <span>Px: {sim.product_x_price} TL</span>
                            <span>Py: {sim.product_y_price} TL</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 mt-4 sm:mt-0 self-end sm:self-center flex-shrink-0">
                        {/* Load in simulator */}
                        <button
                          onClick={() => handleLoad(sim)}
                          className="flex items-center space-x-1 px-3 py-2 rounded-xl text-xs font-bold bg-primary-50 text-primary-700 hover:bg-primary-100 dark:bg-primary-950/20 dark:text-primary-400 dark:hover:bg-primary-950/30 transition-colors focus:outline-none"
                          title="Simülatörde Yükle"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          <span>Yükle</span>
                        </button>
                        
                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(sim.id)}
                          className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors focus:outline-none"
                          title="Sil"
                        >
                          <Trash2 className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>

        {/* Right: Comparative Dashboard (1 col) */}
        <div className="lg:col-span-1">
          <Card 
            title="Analiz Karşılaştırma Modülü"
            subtitle="Soldaki listeden en fazla 3 analizi seçerek yan yana karşılaştırabilirsiniz."
          >
            {selectedIds.length < 2 ? (
              <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-sm font-medium">
                Lütfen karşılaştırmak için en az 2 analiz seçin.
              </div>
            ) : (
              <div className="space-y-6 pt-2">
                {/* Parameter Comparison Grid */}
                <div className="space-y-4">
                  {selectedSims.map((sim, i) => (
                    <div 
                      key={sim.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/10 space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate pr-2">
                          {sim.name}
                        </span>
                        <Badge label={`Senaryo ${String.fromCharCode(65 + i)}`} variant="primary" />
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2 text-xs font-semibold font-sans pt-1">
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">Bütçe</p>
                          <p className="text-slate-800 dark:text-slate-200 mt-0.5">{sim.budget.toLocaleString('tr-TR')} TL</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">Fiyat X</p>
                          <p className="text-slate-800 dark:text-slate-200 mt-0.5">{sim.product_x_price} TL</p>
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">Fiyat Y</p>
                          <p className="text-slate-800 dark:text-slate-200 mt-0.5">{sim.product_y_price} TL</p>
                        </div>
                      </div>
                      
                      {sim.result && sim.result.xOptimal && (
                        <div className="border-t border-slate-200/50 dark:border-slate-800/60 pt-2 grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold font-sans">Optimal Sepet:</span>
                            <p className="font-bold text-slate-850 dark:text-slate-200 mt-0.5">({sim.result.xOptimal} X, {sim.result.yOptimal} Y)</p>
                          </div>
                          <div>
                            <span className="text-[10px] text-slate-400 font-bold font-sans">Max Fayda (U*):</span>
                            <p className="font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">{sim.result.maxUtility}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Comparative Recharts Chart */}
                <div className="h-60 w-full border border-slate-100 dark:border-slate-800/80 rounded-xl p-2 bg-slate-50/30 dark:bg-slate-900/10">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={comparisonChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800/80" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                          borderColor: '#e2e8f0',
                          borderRadius: '10px',
                          fontSize: '11px',
                        }}
                      />
                      <Legend iconSize={10} wrapperStyle={{ fontSize: '10px', pt: 10 }} />
                      <Bar dataKey="Bütçe (TL)" fill="#0ea5e9" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
export default History;
