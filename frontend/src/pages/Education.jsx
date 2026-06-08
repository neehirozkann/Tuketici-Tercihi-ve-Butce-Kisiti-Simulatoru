import React, { useState } from 'react';
import { Card } from '../components/Card';
import { BookOpen, GraduationCap, ChevronRight, CheckCircle2, TrendingUp, AlertCircle } from 'lucide-react';

export const Education = () => {
  const [activeTab, setActiveTab] = useState('budget');

  const topics = [
    { id: 'budget', title: '1. Bütçe Kısıtı', icon: TrendingUp },
    { id: 'equilibrium', title: '2. Tüketici Dengesi', icon: GraduationCap },
    { id: 'income', title: '3. Gelir Etkisi', icon: BookOpen },
    { id: 'substitution', title: '4. İkame Etkisi', icon: BookOpen },
    { id: 'utility', title: '5. Fayda Kavramı', icon: GraduationCap }
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'budget':
        return (
          <div className="space-y-6 animate-fade-in font-medium">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Bütçe Kısıtı (Budget Constraint)</h2>
            <p className="text-slate-600 dark:text-slate-350 leading-relaxed">
              Tüketiciler, sınırsız istekleri olmasına rağmen kısıtlı bütçelere (gelire) sahiptir. Bütçe kısıtı, tüketicinin belirli bir zaman diliminde sahip olduğu gelirle satın alabileceği mal kombinasyonlarını gösteren sınır çizgisidir.
            </p>

            <div className="bg-primary-50 dark:bg-primary-950/20 border border-primary-100 dark:border-primary-900/40 p-5 rounded-2xl space-y-2">
              <h3 className="font-bold text-primary-800 dark:text-primary-300">Bütçe Denklemi:</h3>
              <p className="text-lg font-mono font-bold text-slate-800 dark:text-slate-200">
                P_x • X + P_y • Y = I
              </p>
              <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-1 font-sans">
                <li><strong>P_x:</strong> X malının birim fiyatı</li>
                <li><strong>P_y:</strong> Y malının birim fiyatı</li>
                <li><strong>X / Y:</strong> Tüketilen mal miktarları</li>
                <li><strong>I:</strong> Tüketicinin toplam nominal geliri (Bütçesi)</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Bütçe Doğrusunun Eğimi</h3>
              <p className="text-slate-600 dark:text-slate-355">
                Bütçe kısıtı grafiğe döküldüğünde dikey ekseni Y malı, yatay ekseni X malı temsil eder. Bütçe doğrusunun dikey kesişim noktası <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">I / P_y</span>, yatay kesişim noktası ise <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">I / P_x</span>'dir.
              </p>
              <p className="text-slate-600 dark:text-slate-355">
                Doğrunun eğimi ise iki malın fiyatlarının birbirine oranı olan <strong className="text-rose-500 font-mono">-P_x / P_y</strong>'dir. Bu eğim iktisatta <strong>göreli fiyat oranı</strong> veya <strong>piyasa ikame oranı</strong> olarak adlandırılır. X malından 1 birim daha fazla tüketebilmek için Y malından ne kadar vazgeçilmesi gerektiğini gösterir (fırsat maliyeti).
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Bütçe Doğrusundaki Kaymalar</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/10">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200">Gelir Değişimi:</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Mal fiyatları sabitken gelirin artması bütçe doğrusunu **paralel olarak sağa (dışa)** kaydırır. Gelirin azalması ise doğrunu sola (içe) kaydırır. Eğimi değişmez.
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/10">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200">Fiyat Değişimi:</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Örneğin, X malı fiyatının düşmesi bütçe doğrusunun yatay eksendeki noktasını sağa kaydırarak doğrunun **eğimini değiştirir (daha yatık hale getirir)**. Y malı fiyatı değişmediği için dikey kesişim noktası aynı kalır.
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'equilibrium':
        return (
          <div className="space-y-6 animate-fade-in font-medium">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Tüketici Dengesi (Consumer Equilibrium)</h2>
            <p className="text-slate-600 dark:text-slate-350 leading-relaxed">
              Tüketici dengesi, rasyonel bir tüketicinin mevcut bütçe kısıtı altında kendisine en yüksek toplam faydayı (memnuniyeti) sağlayan mal sepetini (X ve Y kombinasyonunu) seçmesidir.
            </p>

            <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/40 p-5 rounded-2xl space-y-2">
              <h3 className="font-bold text-emerald-800 dark:text-emerald-300">Denge Şartı:</h3>
              <p className="text-lg font-mono font-bold text-slate-800 dark:text-slate-200">
                MRS_x,y = MU_x / MU_y = P_x / P_y
              </p>
              <ul className="text-xs text-slate-500 dark:text-slate-400 space-y-1 font-sans">
                <li><strong>MRS:</strong> Marjinal İkame Oranı (Farksızlık eğrisinin eğimi)</li>
                <li><strong>MU_x:</strong> X malından elde edilen marjinal fayda</li>
                <li><strong>MU_y:</strong> Y malından elde edilen marjinal fayda</li>
                <li><strong>P_x / P_y:</strong> Göreli fiyat oranı (Bütçe doğrusunun eğimi)</li>
              </ul>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Geometrik Yorum</h3>
              <p className="text-slate-600 dark:text-slate-355">
                Grafiksel olarak tüketici dengesi, **bütçe doğrusu ile tüketicinin ulaşabileceği en dıştaki (en yüksek faydayı temsil eden) farksızlık eğrisinin teğet olduğu noktada** oluşur. 
              </p>
              <p className="text-slate-600 dark:text-slate-355">
                Bu teğetlik noktasında, tüketicinin kendi tercihleri doğrultusunda mallar arasında yapmaya istekli olduğu ikame oranı (MRS), piyasada malların fiyatları ile dayatılan takas oranına (göreli fiyat) tam olarak eşit olur.
              </p>
            </div>

            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/20 dark:border-amber-800/40 dark:bg-amber-950/15 flex items-start space-x-3 text-slate-650 dark:text-slate-350 text-sm">
              <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-800 dark:text-amber-400">Önemli Çıkarım:</strong> Dengede harcanan son kuruşların marjinal faydaları eşitlenmelidir: <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-slate-800 dark:text-slate-200">MU_x / P_x = MU_y / P_y</span>. Eğer bu eşitlik sağlanmazsa, rasyonel tüketici parasını faydası daha yüksek olana yönlendirerek dengesini yeniden bulur.
              </div>
            </div>
          </div>
        );

      case 'income':
        return (
          <div className="space-y-6 animate-fade-in font-medium">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Gelir Etkisi (Income Effect)</h2>
            <p className="text-slate-600 dark:text-slate-350 leading-relaxed">
              Gelir etkisi, **malların fiyatları sabitken** tüketicinin nominal gelirinin (ve dolayısıyla reel gelirinin - satın alma gücünün) değişmesi sonucu mal tüketim miktarlarında meydana gelen değişmedir.
            </p>

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Malların Sınıflandırılması</h3>
              <p className="text-slate-650 dark:text-slate-350 text-sm">
                Gelir etkisi, malların türüne göre farklı yönlerde çalışır:
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/40">
                  <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-bold mb-2">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Normal Mallar (Normal Goods)</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Tüketicinin geliri arttığında talebi de artan mallardır. Gelir etkisi **pozitiftir**. Gıda, giyim ve eğlence genellikle normal mallara örnektir.
                  </p>
                </div>

                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/40">
                  <div className="flex items-center space-x-2 text-rose-500 dark:text-rose-455 font-bold mb-2">
                    <CheckCircle2 className="h-5 w-5" />
                    <span>Düşük Mallar (Inferior Goods)</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Tüketicinin geliri arttığında talebi azalan mallardır. Gelir etkisi **negatiftir**. Tüketicinin geliri arttıkça toplu taşıma, kalitesiz gıdalar veya taklit ürünler yerine daha üst kalitedeki alternatifleri tercih etmesi bu duruma örnektir.
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Gelir-Tüketim Eğrisi (ICC)</h3>
              <p className="text-slate-600 dark:text-slate-355">
                Gelir düzeyi sürekli değiştirildiğinde elde edilen optimal tüketim noktalarının birleştirilmesiyle **Gelir-Tüketim Eğrisi** elde edilir. Bu eğriden hareketle her bir mal için gelir seviyesi ile talep arasındaki ilişkiyi gösteren **Engel Eğrisi** çizilir. Normal mallar için Engel eğrisi pozitif (yukarı) eğimlidir.
              </p>
            </div>
          </div>
        );

      case 'substitution':
        return (
          <div className="space-y-6 animate-fade-in font-medium">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">İkame Etkisi (Substitution Effect)</h2>
            <p className="text-slate-600 dark:text-slate-350 leading-relaxed">
              İkame etkisi, bir malın fiyatındaki değişimin (göreli fiyatının değişmesi), tüketicinin **reel geliri veya faydası sabit tutulmak şartıyla**, o malın tüketim miktarında yarattığı değişimdir.
            </p>

            <div className="space-y-3">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Nasıl Çalışır?</h3>
              <p className="text-slate-600 dark:text-slate-355">
                Bir malın fiyatı düştüğünde, o mal diğer mallara göre **nispeten daha ucuz** hale gelir. Rasyonel tüketici, faydasını maksimize etmek için fiyatı düşen maldan daha fazla satın alırken, göreli olarak pahalılaşan diğer maldan (ikame olarak) vazgeçer.
              </p>
              <p className="text-slate-600 dark:text-slate-355">
                İkame etkisi her zaman **negatif yönlüdür**: Fiyat düşerse tüketim miktarı ikame etkisiyle artar; fiyat artarsa tüketim miktarı ikame etkisiyle azalır.
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Hicks ve Slutsky Yaklaşımları</h3>
              <p className="text-slate-655 dark:text-slate-355 text-sm">
                Fiyat değişiminin toplam etkisini (ikame ve gelir etkileri olarak) ayrıştırmak için iki temel yaklaşım kullanılır:
              </p>
              
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200">Hicks Yaklaşımı:</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Tüketicinin **fayda seviyesini (aynı farksızlık eğrisinde)** sabit tutarak fiyat değişiminin ikame etkisini ölçer. Yeni bütçe doğrusuna paralel olan hayali bir bütçe doğrusu orijinal farksızlık eğrisine teğet olacak şekilde yerleştirilir.
                  </p>
                </div>
                <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200">Slutsky Yaklaşımı:</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Tüketicinin **başlangıçtaki mal sepetini satın alabilme gücünü** sabit tutarak ikame etkisini hesaplar. Hayali bütçe doğrusu, başlangıçtaki optimal denge noktasından geçecek şekilde konumlandırılır.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/10">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                <strong>Toplam Etki:</strong> Fiyat değişiminin toplam etkisi, **İkame Etkisi + Gelir Etkisi** toplamına eşittir. Normal mallarda her iki etki de talep artışı yönünde çalışırken, düşük mallarda gelir etkisi ikame etkisini kısmen veya tamamen törpüleyebilir (Giffen Malları).
              </p>
            </div>
          </div>
        );

      case 'utility':
        return (
          <div className="space-y-6 animate-fade-in font-medium">
            <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Fayda Kavramı (Concept of Utility)</h2>
            <p className="text-slate-600 dark:text-slate-350 leading-relaxed">
              Fayda, bir mal veya hizmetin tüketilmesi sonucunda bireyin elde ettiği **tinsel veya fiziksel tatmin ve memnuniyet seviyesidir**. İktisatta fayda analizi Kardinal (Ölçülebilir) ve Ordinal (Sıralanabilir) olmak üzere ikiye ayrılır.
            </p>

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Toplam vs. Marjinal Fayda</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/40">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200">Toplam Fayda (Total Utility - TU):</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Belirli bir zaman diliminde, bir malın tüm birimlerinin tüketilmesiyle elde edilen toplam tatmin seviyesidir. Tüketim miktarı arttıkça belirli bir noktaya (doyma noktasına) kadar artar, bu noktadan sonra azalmaya başlar.
                  </p>
                </div>
                <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/40">
                  <h4 className="font-bold text-slate-800 dark:text-slate-200">Marjinal Fayda (Marginal Utility - MU):</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Malın tüketim miktarının 1 birim artırılması sonucunda Toplam Faydada (TU) meydana gelen değişmedir (<span className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-slate-800 dark:text-slate-200">MU = dTU / dX</span>).
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 p-5 rounded-2xl space-y-2">
              <h3 className="font-bold text-amber-800 dark:text-amber-300">Azalan Marjinal Fayda Yasası (Gossen I. Kanunu):</h3>
              <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed">
                Bir malın tüketim miktarı arttıkça, tüketilen her yeni birimden elde edilen ilave tatmin (Marjinal Fayda) **giderek azalır**. Örneğin, çok susamış bir insanın içtiği ilk bardak suyun faydası çok yüksekken, beşinci bardağın marjinal faydası sıfıra yakın, hatta negatif (zararlı) olabilir.
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Cobb-Douglas Fayda Fonksiyonu</h3>
              <p className="text-slate-650 dark:text-slate-350 text-sm">
                Ordinal fayda analizinde yaygın olarak kullanılan bir diğer fonksiyon tipi Cobb-Douglas fonksiyonudur: <span className="font-mono bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-slate-800 dark:text-slate-200">U(X,Y) = X^a • Y^b</span>. Bu fonksiyon, tüketim sepetindeki mallar arasındaki tamamlayıcılık ve ikame ilişkilerini matematiksel olarak modellemeyi sağlar ve bu simülasyondaki optimal denge hesaplamalarında temel alınmıştır.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-8 py-4 max-w-5xl mx-auto animate-fade-in">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-3xl font-display font-extrabold text-slate-800 dark:text-white">Eğitim Modülü</h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium">
          Mikro iktisadın temel taşları olan tüketici davranışı, bütçe kısıtları ve piyasa dengesi konularını detaylıca inceleyin.
        </p>
      </div>

      <div className="grid md:grid-cols-4 gap-6">
        {/* Navigation Sidebar */}
        <div className="md:col-span-1 space-y-2">
          {topics.map((topic) => {
            const Icon = topic.icon;
            const isActive = activeTab === topic.id;
            return (
              <button
                key={topic.id}
                onClick={() => setActiveTab(topic.id)}
                className={`w-full flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-300 focus:outline-none ${
                  isActive
                    ? 'bg-primary-600 text-white shadow-md shadow-primary-600/10'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-850 dark:text-slate-400 dark:hover:bg-slate-800/40 dark:hover:text-slate-100'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Icon className="h-4.5 w-4.5 flex-shrink-0" />
                  <span>{topic.title}</span>
                </div>
                <ChevronRight className={`h-4 w-4 transition-transform ${isActive ? 'rotate-90' : ''}`} />
              </button>
            );
          })}
        </div>

        {/* Content Pane */}
        <div className="md:col-span-3">
          <Card className="shadow-lg border-slate-200/60 dark:border-slate-800/60">
            {renderContent()}
          </Card>
        </div>
      </div>
    </div>
  );
};
export default Education;
