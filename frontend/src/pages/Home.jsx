import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LineChart, BookOpen, HelpCircle, Award, ArrowRight, TrendingUp, Sparkles, FileText, CheckCircle2 } from 'lucide-react';

export const Home = () => {
  const { user } = useAuth();

  const features = [
    {
      title: 'Tüketici Tercihi Simülatörü',
      desc: 'Bütçe kısıtı altında optimal tüketim kombinasyonlarını ve bütçe doğrusunu anında hesaplayıp grafikleştirin.',
      icon: LineChart,
      color: 'text-sky-500 bg-sky-50 dark:bg-sky-950/30'
    },
    {
      title: 'Zengin Eğitim Modülü',
      desc: 'Bütçe kısıtları, tüketici dengesi, gelir ve ikame etkileri gibi temel mikro iktisat konularını görsel olarak öğrenin.',
      icon: BookOpen,
      color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30'
    },
    {
      title: 'İnteraktif İktisat Quizi',
      desc: 'Mikro iktisat bilginizi 10 soruluk test ile sınayın, puanınızı kaydedin ve başarı seviyenizi takip edin.',
      icon: HelpCircle,
      color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/30'
    },
    {
      title: 'Rozet ve Başarı Sistemi',
      desc: 'Platformdaki aktivitelerinize göre başarı rozetleri (İlk Analiz, Bütçe Ustası vb.) kazanın ve profilinizde sergileyin.',
      icon: Award,
      color: 'text-purple-500 bg-purple-50 dark:bg-purple-950/30'
    }
  ];

  return (
    <div className="space-y-12 py-4 max-w-6xl mx-auto animate-fade-in">
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-slate-900 via-slate-800 to-primary-950 p-8 md:p-16 text-white shadow-2xl">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0284c710_1px,transparent_1px),linear-gradient(to_bottom,#0284c710_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]" />
        
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-primary-500/15 border border-primary-500/30 text-primary-300 text-xs font-semibold uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Mikro İktisat Eğitim & Analiz Platformu</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-display font-extrabold tracking-tight leading-tight">
            Bütçe Kısıtı Altında <br />
            <span className="bg-gradient-to-r from-primary-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
              Optimal Kararlar Alın
            </span>
          </h1>

          <p className="text-lg text-slate-300 font-medium leading-relaxed max-w-2xl">
            Tüketici tercihlerini, bütçe kısıtlarını, optimal denge sepetlerini ve enflasyon etkilerini gelişmiş grafikler ve senaryo karşılaştırmaları ile interaktif şekilde analiz edin.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            {user ? (
              <Link 
                to="/simulation" 
                className="flex items-center justify-center space-x-2 px-6 py-3.5 rounded-2xl bg-primary-600 hover:bg-primary-500 font-bold shadow-lg shadow-primary-500/25 transition-all duration-300 hover:-translate-y-0.5"
              >
                <span>Simülatöre Git</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link 
                  to="/register" 
                  className="flex items-center justify-center space-x-2 px-6 py-3.5 rounded-2xl bg-primary-600 hover:bg-primary-500 font-bold shadow-lg shadow-primary-500/25 transition-all duration-300 hover:-translate-y-0.5"
                >
                  <span>Hemen Başla</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link 
                  to="/login" 
                  className="flex items-center justify-center px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/10 font-bold transition-all duration-300 hover:-translate-y-0.5"
                >
                  Giriş Yap
                </Link>
              </>
            )}
            <Link 
              to="/education" 
              className="flex items-center justify-center space-x-2 px-6 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700/80 font-bold transition-all duration-300 hover:-translate-y-0.5"
            >
              <span>Eğitim İçeriği</span>
            </Link>
          </div>
        </div>

        {/* Decorative Grid Graphic */}
        <div className="hidden lg:block absolute right-10 bottom-0 top-0 w-1/3 opacity-20 pointer-events-none">
          <div className="w-full h-full border-b border-l border-primary-500/30 rounded-bl-3xl flex items-end justify-start p-6">
            <div className="w-full h-4/5 border-t-2 border-r-2 border-dashed border-primary-400/50 rounded-tr-3xl relative">
              <span className="absolute -top-3 left-4 text-xs font-bold text-primary-400">Optimal Denge Noktası (Teğet)</span>
              <div className="absolute right-0 top-0 h-4 w-4 rounded-full bg-emerald-500 animate-ping" />
              <div className="absolute right-0 top-0 h-4 w-4 rounded-full bg-emerald-500" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Platform Features */}
      <section className="space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-3xl font-display font-bold text-slate-800 dark:text-white">Platform Özellikleri</h2>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Akademik standartlarda tasarlanmış araçlarımızla mikro iktisat konularını çok daha kolay kavrayacaksınız.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div 
                key={idx} 
                className="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className={`p-3 rounded-xl w-fit ${feat.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{feat.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Microeconomics Concept Overview */}
      <section className="grid md:grid-cols-2 gap-8 items-center bg-slate-100/40 dark:bg-slate-900/20 rounded-3xl p-8 md:p-12 border border-slate-200/50 dark:border-slate-800/40">
        <div className="space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-sky-500/10 text-sky-700 dark:text-sky-400 text-xs font-bold">
            <TrendingUp className="h-3.5 w-3.5" />
            <span>İktisat Notları</span>
          </div>

          <h2 className="text-3xl font-display font-bold text-slate-800 dark:text-white">
            Bütçe Kısıtı & Tüketici Dengesi Nedir?
          </h2>

          <p className="text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            Mikro iktisatta tüketici teorisi, bireylerin kıt kaynakları (bütçe) ile faydalarını nasıl maksimize ettiklerini inceler. Tüketici, mal fiyatları ve geliri tarafından sınırlanan bütçe doğrusu üzerindeki en yüksek farksızlık (fayda) eğrisine ulaşmaya çalışır.
          </p>

          <ul className="space-y-3">
            {[
              'Bütçe doğrusunun eğimi, iki malın göreli fiyat oranını (-Px/Py) gösterir.',
              'Optimal tüketim sepetinde, farksızlık eğrisi bütçe doğrusuna teğet olur.',
              'Bu noktada tüketicinin öznel ikame oranı (MRS), piyasadaki objektif fiyat oranına eşittir.',
              'Gelir arttığında bütçe doğrusu paralel olarak dışarıya kayar.'
            ].map((text, idx) => (
              <li key={idx} className="flex items-start space-x-2.5 text-sm text-slate-600 dark:text-slate-400 font-medium">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>{text}</span>
              </li>
            ))}
          </ul>

          <div className="pt-2">
            <Link 
              to="/education" 
              className="inline-flex items-center space-x-1.5 font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 transition-colors"
            >
              <span>Ders içeriklerini okumaya başla</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="relative h-64 md:h-96 rounded-2xl bg-gradient-to-br from-primary-500/10 to-indigo-500/15 border border-primary-500/20 flex items-center justify-center overflow-hidden">
          {/* Conceptual Graph Display */}
          <div className="w-4/5 h-4/5 flex flex-col justify-between p-4 border-l border-b border-slate-400 dark:border-slate-700 relative">
            {/* Y axis label */}
            <span className="absolute -left-6 top-0 text-xs font-bold text-slate-400">Y Malı</span>
            {/* X axis label */}
            <span className="absolute right-0 -bottom-6 text-xs font-bold text-slate-400">X Malı</span>
            
            {/* Budget Line */}
            <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-sky-500 origin-bottom-left rotate-[320deg] w-[130%]" />
            
            {/* Indifference Curve */}
            <svg className="absolute inset-0 w-full h-full overflow-visible" xmlns="http://www.w3.org/2000/svg">
              <path 
                d="M 10,20 Q 80,120 180,170" 
                fill="none" 
                stroke="#f59e0b" 
                strokeWidth="2.5" 
                className="opacity-70"
              />
              <path 
                d="M 30,35 Q 110,135 210,185" 
                fill="none" 
                stroke="#10b981" 
                strokeWidth="3.5" 
                strokeDasharray="4 2"
              />
              {/* Optimal Point */}
              <circle cx="106" cy="132" r="5" fill="#ef4444" />
            </svg>
            
            <div className="absolute left-[118px] top-[110px] text-xs font-bold text-rose-500">
              Optimal Sepet <br/>
              (MRS = Px/Py)
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
export default Home;
