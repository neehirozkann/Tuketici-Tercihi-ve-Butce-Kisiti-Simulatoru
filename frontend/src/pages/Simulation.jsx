import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/Card';
import { Alert } from '../components/Alert';
import { Badge } from '../components/Badge';
import { 
  calculateOptimalCobbDouglas, 
  generateBudgetLinePoints, 
  generateIndifferenceCurvePoints, 
  generateFeasibleBundles, 
  calculateRealIncomeChange, 
  calculateSavingsPlan, 
  generateCommentary, 
  generateComparisonCommentary 
} from '../utils/economics';
import { exportSimulationToPDF } from '../utils/pdfGenerator';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  ComposedChart, 
  ReferenceDot 
} from 'recharts';
import { 
  Play, 
  FileText, 
  Save, 
  TrendingUp, 
  Scale, 
  Target, 
  RefreshCw, 
  Info, 
  ChevronRight, 
  Loader 
} from 'lucide-react';

export const Simulation = () => {
  const { token, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Selected tab for simulator sub-features
  const [activeSubTab, setActiveSubTab] = useState('single');

  // 1. Single Simulation Form States
  const [simName, setSimName] = useState('Analiz Raporu');
  const [budget, setBudget] = useState(1000);
  const [priceX, setPriceX] = useState(20);
  const [priceY, setPriceY] = useState(10);
  const [alpha, setAlpha] = useState(0.5);
  const [beta, setBeta] = useState(0.5);

  // Calculations state
  const [calculations, setCalculations] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [feasibleBundles, setFeasibleBundles] = useState([]);
  const [commentaryList, setCommentaryList] = useState([]);

  // Save states
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  // 2. Scenario Comparison Form States
  const [scenarios, setScenarios] = useState({
    A: { name: 'Senaryo A', budget: 1000, px: 20, py: 10, alpha: 0.5, beta: 0.5 },
    B: { name: 'Senaryo B', budget: 1500, px: 20, py: 10, alpha: 0.5, beta: 0.5 },
    C: { name: 'Senaryo C', budget: 1000, px: 10, py: 10, alpha: 0.5, beta: 0.5 },
  });
  const [comparisonResults, setComparisonResults] = useState(null);
  const [comparisonChartData, setComparisonChartData] = useState([]);
  const [comparisonComments, setComparisonComments] = useState([]);

  // 3. Income & Inflation Analysis States
  const [incomeGrowthRate, setIncomeGrowthRate] = useState(25);
  const [inflationRate, setInflationRate] = useState(15);
  const [inflationResults, setInflationResults] = useState(null);
  const [inflationChartData, setInflationChartData] = useState([]);

  // 4. Target Product Goal Tracker States
  const [targetProductPrice, setTargetProductPrice] = useState(3000);
  const [monthlySavingsAmount, setMonthlySavingsAmount] = useState(300);
  const [savingsPlanResults, setSavingsPlanResults] = useState(null);

  // Load state if navigated from history page
  useEffect(() => {
    if (location.state && location.state.loadSimulation) {
      const loaded = location.state.loadSimulation;
      setSimName(loaded.name);
      setBudget(loaded.budget);
      setPriceX(loaded.product_x_price);
      setPriceY(loaded.product_y_price);
      setAlpha(loaded.alpha);
      setBeta(loaded.beta);
      // Clean up navigation state so refreshing won't re-trigger
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  // Trigger calculations whenever single simulation inputs change
  useEffect(() => {
    handleRunSingleCalculations();
  }, [budget, priceX, priceY, alpha, beta]);

  // Run calculations for Single Simulation tab
  const handleRunSingleCalculations = () => {
    const results = calculateOptimalCobbDouglas(budget, priceX, priceY, alpha, beta);
    if (!results) return;

    setCalculations(results);

    // Generate Chart coordinates
    const budgetPoints = generateBudgetLinePoints(budget, priceX, priceY);
    const indifPoints = generateIndifferenceCurvePoints(results.maxUtility, alpha, beta, results.maxX);

    // Merge points for composed chart
    const mergedPoints = [];
    const maxSteps = Math.max(budgetPoints.length, indifPoints.length);

    for (let i = 0; i < maxSteps; i++) {
      const bPt = budgetPoints[i] || {};
      const iPt = indifPoints[i] || {};
      
      // Calculate a aligned coordinate mapping
      const x = bPt.x !== undefined ? bPt.x : iPt.x;
      
      mergedPoints.push({
        x: x,
        budgetLineY: bPt.budgetLineY !== undefined ? bPt.budgetLineY : null,
        // Aligned indifference coordinate calculation
        indifferenceY: results.maxUtility > 0 && x > 0 
          ? Math.pow(results.maxUtility / Math.pow(x, alpha), 1 / beta) 
          : null
      });
    }

    // Sort by X ascending to draw lines properly
    mergedPoints.sort((a, b) => a.x - b.x);

    // Cap d3 plotting values to avoid giant vertical lines at small X
    const plotData = mergedPoints.map(pt => ({
      ...pt,
      indifferenceY: pt.indifferenceY > results.maxY * 1.5 ? null : pt.indifferenceY
    }));

    setChartData(plotData);

    // Generate table bundles
    const bundles = generateFeasibleBundles(budget, priceX, priceY);
    setFeasibleBundles(bundles);

    // Generate comments
    const comments = generateCommentary(budget, priceX, priceY, alpha, beta, results);
    setCommentaryList(comments);
  };

  // Run Scenario Comparison
  useEffect(() => {
    handleRunComparisonCalculations();
  }, [scenarios]);

  const handleRunComparisonCalculations = () => {
    const resultsA = calculateOptimalCobbDouglas(scenarios.A.budget, scenarios.A.px, scenarios.A.py, scenarios.A.alpha, scenarios.A.beta);
    const resultsB = calculateOptimalCobbDouglas(scenarios.B.budget, scenarios.B.px, scenarios.B.py, scenarios.B.alpha, scenarios.B.beta);
    const resultsC = calculateOptimalCobbDouglas(scenarios.C.budget, scenarios.C.px, scenarios.C.py, scenarios.C.alpha, scenarios.C.beta);

    if (!resultsA || !resultsB || !resultsC) return;

    setComparisonResults({
      A: resultsA,
      B: resultsB,
      C: resultsC
    });

    // Multi Budget lines chart mapping
    const steps = 30;
    const maxBudget = Math.max(scenarios.A.budget, scenarios.B.budget, scenarios.C.budget);
    const minPx = Math.min(scenarios.A.px, scenarios.B.px, scenarios.C.px);
    const maxXCoord = maxBudget / minPx;

    const compPoints = [];
    for (let i = 0; i <= steps; i++) {
      const x = (maxXCoord / steps) * i;
      
      const yA = (scenarios.A.budget / scenarios.A.py) - (scenarios.A.px / scenarios.A.py) * x;
      const yB = (scenarios.B.budget / scenarios.B.py) - (scenarios.B.px / scenarios.B.py) * x;
      const yC = (scenarios.C.budget / scenarios.C.py) - (scenarios.C.px / scenarios.C.py) * x;

      compPoints.push({
        x: Math.round(x * 100) / 100,
        yA: Math.max(0, Math.round(yA * 100) / 100),
        yB: Math.max(0, Math.round(yB * 100) / 100),
        yC: Math.max(0, Math.round(yC * 100) / 100)
      });
    }

    setComparisonChartData(compPoints);

    // Get scenarios array for comments
    const sArray = [
      { name: scenarios.A.name, budget: scenarios.A.budget, product_x_price: scenarios.A.px, product_y_price: scenarios.A.py },
      { name: scenarios.B.name, budget: scenarios.B.budget, product_x_price: scenarios.B.px, product_y_price: scenarios.B.py },
      { name: scenarios.C.name, budget: scenarios.C.budget, product_x_price: scenarios.C.px, product_y_price: scenarios.C.py },
    ];
    const compComments = generateComparisonCommentary(sArray);
    setComparisonComments(compComments);
  };

  // Run Income & Inflation Analysis
  useEffect(() => {
    handleRunInflationCalculations();
  }, [incomeGrowthRate, inflationRate, budget, priceX, priceY]);

  const handleRunInflationCalculations = () => {
    const change = calculateRealIncomeChange(incomeGrowthRate, inflationRate);
    setInflationResults(change);

    // Generate Nominal vs Real Budget lines
    // Nominal income is budget * (1 + growth/100)
    // Nominal prices is px * (1 + inflation/100)
    // Real income takes nominal budget and divides by price level index (1 + inflation/100)
    
    const currentI = parseFloat(budget);
    const currentPx = parseFloat(priceX);
    const currentPy = parseFloat(priceY);

    const growthFactor = 1 + (incomeGrowthRate / 100);
    const inflationFactor = 1 + (inflationRate / 100);

    const nominalI = currentI * growthFactor;
    const nominalPx = currentPx * inflationFactor;
    const nominalPy = currentPy * inflationFactor;

    // Real values (inflation-adjusted nominal parameters)
    const realI = nominalI / inflationFactor; // Which mathematically simplifies back to (currentI * growthFactor) / inflationFactor
    const realPx = currentPx; // Real prices remain at base levels to compare with real income
    const realPy = currentPy;

    const steps = 30;
    // Max coordinates
    const maxOriginalX = currentI / currentPx;
    const maxNominalX = nominalI / nominalPx; // Note this is equal to currentI * growth / (currentPx * inflation)
    const maxX = Math.max(maxOriginalX, maxNominalX) * 1.2;

    const chartPoints = [];
    for (let i = 0; i <= steps; i++) {
      const x = (maxX / steps) * i;
      
      const yOriginal = (currentI / currentPy) - (currentPx / currentPy) * x;
      const yNominal = (nominalI / nominalPy) - (nominalPx / nominalPy) * x;
      const yReal = (realI / realPy) - (realPx / realPy) * x;

      chartPoints.push({
        x: Math.round(x * 100) / 100,
        yBaslangic: Math.max(0, Math.round(yOriginal * 100) / 100),
        yNominal: Math.max(0, Math.round(yNominal * 100) / 100),
        yReel: Math.max(0, Math.round(yReal * 100) / 100)
      });
    }

    setInflationChartData(chartPoints);
  };

  // Run Savings Goal Tracker Plan
  useEffect(() => {
    handleRunSavingsCalculations();
  }, [targetProductPrice, monthlySavingsAmount]);

  const handleRunSavingsCalculations = () => {
    const plan = calculateSavingsPlan(targetProductPrice, monthlySavingsAmount);
    setSavingsPlanResults(plan);
  };

  // Save Simulation to DB
  const handleSaveSimulation = async () => {
    if (!token) {
      setSaveError('Analizi kaydetmek için lütfen giriş yapın.');
      return;
    }

    setSaveError('');
    setSaveSuccess('');
    setSaving(true);

    try {
      const res = await fetch('/api/simulations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: simName,
          budget: budget,
          product_x_price: priceX,
          product_y_price: priceY,
          alpha: alpha,
          beta: beta,
          result: calculations // Save optimal result payload
        })
      });
      const data = await res.json();

      if (res.ok) {
        setSaveSuccess('Analiz başarıyla veritabanına kaydedildi!');
        if (data.new_achievements && data.new_achievements.length > 0) {
          alert(`🏆 Yeni Rozet Kazanıldı: ${data.new_achievements.join(', ')}`);
        }
      } else {
        setSaveError(data.message || 'Analiz kaydedilemedi.');
      }
    } catch (err) {
      console.error(err);
      setSaveError('Sunucu bağlantı hatası.');
    } finally {
      setSaving(false);
    }
  };

  // Download PDF Report
  const handleDownloadPDF = () => {
    const pdfData = {
      name: simName,
      budget: budget,
      px: priceX,
      py: priceY,
      alpha: alpha,
      beta: beta,
      optimalData: calculations,
      commentary: commentaryList,
      savingsPlan: activeSubTab === 'target' ? {
        productPrice: targetProductPrice,
        monthlySavings: monthlySavingsAmount,
        monthsRequired: savingsPlanResults?.monthsRequired
      } : null,
      inflationData: activeSubTab === 'inflation' ? {
        incomeGrowthRate: incomeGrowthRate,
        inflationRate: inflationRate,
        realIncomePercentChange: inflationResults?.realIncomePercentChange,
        purchasingPowerChange: inflationResults?.purchasingPowerChange
      } : null
    };

    exportSimulationToPDF(pdfData);
  };

  return (
    <div className="space-y-8 py-4 animate-fade-in font-medium">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-3xl font-display font-extrabold text-slate-800 dark:text-white">Ekonomik Analiz Simülatörü</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Bütçe doğrularını, optimal denge sepetlerini, senaryoları ve enflasyon etkilerini hesaplayıp karşılaştırın.
          </p>
        </div>
        
        {/* API Action buttons */}
        <div className="flex items-center space-x-2 mt-4 md:mt-0">
          <button
            onClick={handleDownloadPDF}
            className="flex items-center space-x-1.5 px-4.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold transition-colors focus:outline-none"
            title="Mevcut Raporu PDF Olarak İndir"
          >
            <FileText className="h-4.5 w-4.5 text-primary-500" />
            <span>PDF Rapor İndir</span>
          </button>

          <button
            onClick={handleSaveSimulation}
            disabled={saving}
            className="flex items-center space-x-1.5 px-4.5 py-2.5 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-500 disabled:bg-slate-300 disabled:shadow-none shadow-md shadow-primary-500/10 transition-all focus:outline-none"
            title="Analizi Veritabanına Kaydet"
          >
            {saving ? <Loader className="h-4.5 w-4.5 animate-spin" /> : <Save className="h-4.5 w-4.5" />}
            <span>Kaydet</span>
          </button>
        </div>
      </div>

      {saveError && <Alert type="error" message={saveError} onClose={() => setSaveError('')} />}
      {saveSuccess && <Alert type="success" message={saveSuccess} onClose={() => setSaveSuccess('')} />}

      {/* Main Grid: Parameters Form (1 col) and results (2 cols) */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Form Inputs Panel: 1 col */}
        <div className="lg:col-span-1 space-y-6">
          <Card title="Girdi Parametreleri">
            <div className="space-y-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider">
                  Analiz Başlığı (İsim)
                </label>
                <input
                  type="text"
                  value={simName}
                  onChange={(e) => setSimName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200/80 bg-white/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider">
                  Toplam Bütçe (Gelir - I)
                </label>
                <input
                  type="number"
                  min="1"
                  value={budget}
                  onChange={(e) => setBudget(Math.max(1, parseFloat(e.target.value) || 1))}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200/80 bg-white/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-455 dark:text-slate-400 uppercase tracking-wider">
                    X Fiyatı (Px)
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={priceX}
                    onChange={(e) => setPriceX(Math.max(0.1, parseFloat(e.target.value) || 0.1))}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200/80 bg-white/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-455 dark:text-slate-400 uppercase tracking-wider">
                    Y Fiyatı (Py)
                  </label>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={priceY}
                    onChange={(e) => setPriceY(Math.max(0.1, parseFloat(e.target.value) || 0.1))}
                    className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-200/80 bg-white/50 text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-100/60 dark:bg-slate-800/40 rounded-2xl space-y-3">
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center space-x-1">
                  <Info className="h-4 w-4 text-primary-500" />
                  <span>Akademik Detay (Cobb-Douglas)</span>
                </span>
                
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal font-sans">
                  Fayda fonksiyonu: U(X,Y) = X^alfa • Y^beta. Katsayılar tüketicinin X ve Y mallarına verdiği göreli ağırlığı belirler.
                </p>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                      Alfa katsayısı
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      max="1"
                      step="0.05"
                      value={alpha}
                      onChange={(e) => setAlpha(Math.min(1, Math.max(0.01, parseFloat(e.target.value) || 0.01)))}
                      className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200/80 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                      Beta katsayısı
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      max="1"
                      step="0.05"
                      value={beta}
                      onChange={(e) => setBeta(Math.min(1, Math.max(0.01, parseFloat(e.target.value) || 0.01)))}
                      className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200/80 bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Results Panels: 2 cols */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Sub Tab Navigation bar */}
          <div className="flex border-b border-slate-200 dark:border-slate-800 space-x-4">
            <button
              onClick={() => setActiveSubTab('single')}
              className={`pb-2.5 text-sm font-bold border-b-2 transition-all ${
                activeSubTab === 'single'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Tekil Simülasyon
            </button>
            <button
              onClick={() => setActiveSubTab('comparison')}
              className={`pb-2.5 text-sm font-bold border-b-2 transition-all ${
                activeSubTab === 'comparison'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Senaryo Karşılaştırma (3 Senaryo)
            </button>
            <button
              onClick={() => setActiveSubTab('inflation')}
              className={`pb-2.5 text-sm font-bold border-b-2 transition-all ${
                activeSubTab === 'inflation'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Gelir & Enflasyon Analizi
            </button>
            <button
              onClick={() => setActiveSubTab('target')}
              className={`pb-2.5 text-sm font-bold border-b-2 transition-all ${
                activeSubTab === 'target'
                  ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              Hedef Ürün Modülü
            </button>
          </div>

          {/* Sub Tab: Single Simulation */}
          {activeSubTab === 'single' && calculations && (
            <div className="space-y-6 animate-fade-in">
              {/* Metrics blocks */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-sans">Optimal X Miktarı (X*)</span>
                  <p className="text-xl font-extrabold text-slate-850 dark:text-white mt-1">{calculations.xOptimal} adet</p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-sans">Optimal Y Miktarı (Y*)</span>
                  <p className="text-xl font-extrabold text-slate-850 dark:text-white mt-1">{calculations.yOptimal} adet</p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-sans">Max Fayda (U*)</span>
                  <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{calculations.maxUtility}</p>
                </div>
                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 text-center">
                  <span className="text-[10px] text-slate-400 font-bold uppercase font-sans">Maks X / Y Olanakları</span>
                  <p className="text-sm font-extrabold text-slate-800 dark:text-slate-200 mt-2">{calculations.maxX} / {calculations.maxY} ad.</p>
                </div>
              </div>

              {/* Chart visualization */}
              <Card title="Bütçe Kısıtı ve Tüketici Dengesi Grafiği">
                <div className="h-80 w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800/80" />
                      <XAxis 
                        dataKey="x" 
                        type="number" 
                        domain={[0, 'auto']} 
                        stroke="#94a3b8" 
                        fontSize={10} 
                        name="X Miktarı"
                        tickLine={false}
                      />
                      <YAxis 
                        type="number" 
                        domain={[0, calculations.maxY * 1.3]} 
                        stroke="#94a3b8" 
                        fontSize={10} 
                        name="Y Miktarı"
                        tickLine={false}
                        axisLine={false}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                          borderColor: '#e2e8f0',
                          borderRadius: '10px',
                          fontSize: '11px',
                        }}
                      />
                      <Legend iconSize={10} wrapperStyle={{ fontSize: '10px', pt: 10 }} />
                      <Line 
                        dataKey="budgetLineY" 
                        stroke="#0ea5e9" 
                        strokeWidth={3} 
                        dot={false} 
                        name="Bütçe Doğrusu" 
                      />
                      <Line 
                        dataKey="indifferenceY" 
                        stroke="#10b981" 
                        strokeWidth={2} 
                        strokeDasharray="4 4" 
                        dot={false} 
                        name="Farksızlık Eğrisi (U*)" 
                      />
                      <ReferenceDot 
                        x={calculations.xOptimal} 
                        y={calculations.yOptimal} 
                        r={5.5} 
                        fill="#ef4444" 
                        stroke="none" 
                        label={{ 
                          value: `Denge (${calculations.xOptimal}, ${calculations.yOptimal})`, 
                          position: 'top', 
                          fill: '#ef4444', 
                          fontSize: 10,
                          fontWeight: 'bold' 
                        }} 
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {/* Automated commentary */}
              <Card title="Otomatik Ekonomik Değerlendirme">
                <div className="space-y-3 pt-1">
                  {commentaryList.map((comm, idx) => (
                    <div key={idx} className="flex items-start space-x-3 text-xs leading-relaxed text-slate-650 dark:text-slate-350">
                      <span className="h-2 w-2 rounded-full bg-primary-500 mt-1.5 flex-shrink-0" />
                      <p>{comm}</p>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Feasible combinations table */}
              <Card title="Uygun Tüketim Sepetleri Tablosu" subtitle="Bütçenizin tamamını veya büyük bir kısmını harcadığınız uygun sepet kombinasyonları.">
                <div className="overflow-y-auto max-h-60 pt-2">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase">
                        <th className="py-2 px-3">X Miktarı</th>
                        <th className="py-2 px-3">Y Miktarı</th>
                        <th className="py-2 px-3 text-right">Toplam Harcama</th>
                        <th className="py-2 px-3 text-right">Artan Bütçe</th>
                        <th className="py-2 px-3 text-right">Harcama Yüzdesi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-600 dark:text-slate-400 font-sans">
                      {feasibleBundles.map((b, i) => (
                        <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                          <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">{b.x}</td>
                          <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-200">{b.y}</td>
                          <td className="py-2.5 px-3 text-right">{b.cost} TL</td>
                          <td className="py-2.5 px-3 text-right">{b.remaining} TL</td>
                          <td className="py-2.5 px-3 text-right font-bold text-primary-650 dark:text-primary-400">%{b.percentageSpent}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {/* Sub Tab: Scenario Comparison */}
          {activeSubTab === 'comparison' && (
            <div className="space-y-6 animate-fade-in">
              <Card title="Karşılaştırılacak Senaryoları Düzenleyin">
                <div className="grid md:grid-cols-3 gap-6 pt-2 text-xs">
                  {/* Scenario A form */}
                  <div className="space-y-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/40">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
                      <span className="font-bold text-slate-805 dark:text-slate-100">Senaryo A</span>
                      <Badge label="Girdiler" variant="primary" />
                    </div>
                    <div className="space-y-2">
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase">Bütçe (I)</label>
                        <input
                          type="number"
                          value={scenarios.A.budget}
                          onChange={(e) => setScenarios({
                            ...scenarios,
                            A: { ...scenarios.A, budget: Math.max(1, parseFloat(e.target.value) || 1) }
                          })}
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase">Px</label>
                          <input
                            type="number"
                            value={scenarios.A.px}
                            onChange={(e) => setScenarios({
                              ...scenarios,
                              A: { ...scenarios.A, px: Math.max(0.1, parseFloat(e.target.value) || 0.1) }
                            })}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase">Py</label>
                          <input
                            type="number"
                            value={scenarios.A.py}
                            onChange={(e) => setScenarios({
                              ...scenarios,
                              A: { ...scenarios.A, py: Math.max(0.1, parseFloat(e.target.value) || 0.1) }
                            })}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Scenario B form */}
                  <div className="space-y-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/40">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
                      <span className="font-bold text-slate-805 dark:text-slate-100">Senaryo B</span>
                      <Badge label="Gelir Artışı" variant="info" />
                    </div>
                    <div className="space-y-2">
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase">Bütçe (I)</label>
                        <input
                          type="number"
                          value={scenarios.B.budget}
                          onChange={(e) => setScenarios({
                            ...scenarios,
                            B: { ...scenarios.B, budget: Math.max(1, parseFloat(e.target.value) || 1) }
                          })}
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase">Px</label>
                          <input
                            type="number"
                            value={scenarios.B.px}
                            onChange={(e) => setScenarios({
                              ...scenarios,
                              B: { ...scenarios.B, px: Math.max(0.1, parseFloat(e.target.value) || 0.1) }
                            })}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase">Py</label>
                          <input
                            type="number"
                            value={scenarios.B.py}
                            onChange={(e) => setScenarios({
                              ...scenarios,
                              B: { ...scenarios.B, py: Math.max(0.1, parseFloat(e.target.value) || 0.1) }
                            })}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Scenario C form */}
                  <div className="space-y-3 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/40">
                    <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-1.5">
                      <span className="font-bold text-slate-805 dark:text-slate-100">Senaryo C</span>
                      <Badge label="X Fiyat Düşüşü" variant="success" />
                    </div>
                    <div className="space-y-2">
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold uppercase">Bütçe (I)</label>
                        <input
                          type="number"
                          value={scenarios.C.budget}
                          onChange={(e) => setScenarios({
                            ...scenarios,
                            C: { ...scenarios.C, budget: Math.max(1, parseFloat(e.target.value) || 1) }
                          })}
                          className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase">Px</label>
                          <input
                            type="number"
                            value={scenarios.C.px}
                            onChange={(e) => setScenarios({
                              ...scenarios,
                              C: { ...scenarios.C, px: Math.max(0.1, parseFloat(e.target.value) || 0.1) }
                            })}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold uppercase">Py</label>
                          <input
                            type="number"
                            value={scenarios.C.py}
                            onChange={(e) => setScenarios({
                              ...scenarios,
                              C: { ...scenarios.C, py: Math.max(0.1, parseFloat(e.target.value) || 0.1) }
                            })}
                            className="w-full px-2 py-1.5 rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Side-by-side Table */}
              {comparisonResults && (
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Result Table */}
                  <Card title="Metrik Karşılaştırma Tablosu">
                    <div className="overflow-x-auto pt-2">
                      <table className="w-full border-collapse text-left text-xs font-semibold">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase">
                            <th className="py-2">Metrik</th>
                            <th className="py-2 text-center text-primary-600 dark:text-primary-400">Sen. A</th>
                            <th className="py-2 text-center text-indigo-650 dark:text-indigo-400">Sen. B</th>
                            <th className="py-2 text-center text-emerald-650 dark:text-emerald-400">Sen. C</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-650 dark:text-slate-400 font-sans">
                          <tr>
                            <td className="py-2.5">Girdi Bütçe</td>
                            <td className="py-2.5 text-center">{scenarios.A.budget} TL</td>
                            <td className="py-2.5 text-center">{scenarios.B.budget} TL</td>
                            <td className="py-2.5 text-center">{scenarios.C.budget} TL</td>
                          </tr>
                          <tr>
                            <td className="py-2.5">Fiyatlar (Px / Py)</td>
                            <td className="py-2.5 text-center">{scenarios.A.px} / {scenarios.A.py} TL</td>
                            <td className="py-2.5 text-center">{scenarios.B.px} / {scenarios.B.py} TL</td>
                            <td className="py-2.5 text-center">{scenarios.C.px} / {scenarios.C.py} TL</td>
                          </tr>
                          <tr className="font-bold text-slate-800 dark:text-slate-200">
                            <td className="py-2.5">Optimal X Sepeti (X*)</td>
                            <td className="py-2.5 text-center">{comparisonResults.A.xOptimal}</td>
                            <td className="py-2.5 text-center">{comparisonResults.B.xOptimal}</td>
                            <td className="py-2.5 text-center">{comparisonResults.C.xOptimal}</td>
                          </tr>
                          <tr className="font-bold text-slate-800 dark:text-slate-200">
                            <td className="py-2.5">Optimal Y Sepeti (Y*)</td>
                            <td className="py-2.5 text-center">{comparisonResults.A.yOptimal}</td>
                            <td className="py-2.5 text-center">{comparisonResults.B.yOptimal}</td>
                            <td className="py-2.5 text-center">{comparisonResults.C.yOptimal}</td>
                          </tr>
                          <tr>
                            <td className="py-2.5">Maks. X Alınabilir</td>
                            <td className="py-2.5 text-center">{comparisonResults.A.maxX}</td>
                            <td className="py-2.5 text-center">{comparisonResults.B.maxX}</td>
                            <td className="py-2.5 text-center">{comparisonResults.C.maxX}</td>
                          </tr>
                          <tr>
                            <td className="py-2.5">Maks. Y Alınabilir</td>
                            <td className="py-2.5 text-center">{comparisonResults.A.maxY}</td>
                            <td className="py-2.5 text-center">{comparisonResults.B.maxY}</td>
                            <td className="py-2.5 text-center">{comparisonResults.C.maxY}</td>
                          </tr>
                          <tr className="font-bold text-emerald-600 dark:text-emerald-400">
                            <td className="py-2.5">Max Toplam Fayda (U*)</td>
                            <td className="py-2.5 text-center">{comparisonResults.A.maxUtility}</td>
                            <td className="py-2.5 text-center">{comparisonResults.B.maxUtility}</td>
                            <td className="py-2.5 text-center">{comparisonResults.C.maxUtility}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </Card>

                  {/* Scenario graph overlay */}
                  <Card title="Karşılaştırmalı Bütçe Doğruları Grafiği">
                    <div className="h-64 w-full pt-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={comparisonChartData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800/80" />
                          <XAxis dataKey="x" type="number" stroke="#94a3b8" fontSize={9} tickLine={false} />
                          <YAxis type="number" stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                              borderColor: '#e2e8f0',
                              borderRadius: '10px',
                              fontSize: '11px',
                            }}
                          />
                          <Legend iconSize={10} wrapperStyle={{ fontSize: '10px', pt: 10 }} />
                          <Line dataKey="yA" stroke="#0ea5e9" strokeWidth={2.5} dot={false} name="Senaryo A" />
                          <Line dataKey="yB" stroke="#6366f1" strokeWidth={2.5} dot={false} name="Senaryo B" />
                          <Line dataKey="yC" stroke="#10b981" strokeWidth={2.5} dot={false} name="Senaryo C" />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>
                </div>
              )}

              {/* Comparison comments */}
              <Card title="Senaryo Analiz Değerlendirmeleri">
                <div className="space-y-3 pt-1">
                  {comparisonComments.map((comm, idx) => (
                    <div key={idx} className="flex items-start space-x-3 text-xs leading-relaxed text-slate-650 dark:text-slate-350">
                      <span className="h-2 w-2 rounded-full bg-indigo-500 mt-1.5 flex-shrink-0" />
                      <p>{comm}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {/* Sub Tab: Income & Inflation */}
          {activeSubTab === 'inflation' && inflationResults && (
            <div className="space-y-6 animate-fade-in">
              <Card title="Gelir ve Enflasyon Parametreleri">
                <div className="grid sm:grid-cols-2 gap-6 pt-2 text-xs">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider">
                      Nominal Gelir Artış Oranı (%)
                    </label>
                    <input
                      type="number"
                      value={incomeGrowthRate}
                      onChange={(e) => setIncomeGrowthRate(parseFloat(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider">
                      Enflasyon Oranı (Mal Fiyatı Artışı) (%)
                    </label>
                    <input
                      type="number"
                      value={inflationRate}
                      onChange={(e) => setInflationRate(parseFloat(e.target.value) || 0)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </Card>

              {/* Results cards */}
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 text-center">
                  <span className="text-xs text-slate-400 font-bold uppercase font-sans">Hesaplanan Reel Gelir Değişimi</span>
                  <p className={`text-2xl font-extrabold mt-1.5 ${
                    inflationResults.isPositive ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                  }`}>
                    {inflationResults.realIncomePercentChange >= 0 ? '+' : ''}
                    {inflationResults.realIncomePercentChange}%
                  </p>
                  <p className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold mt-1">
                    {inflationResults.isPositive 
                      ? 'Tebrikler, satın alma gücünüz nominal artış sayesinde enflasyonu aşmıştır.' 
                      : 'Satın alma gücünüz enflasyona bağlı olarak reel olarak gerilemiştir.'}
                  </p>
                </div>

                <div className="p-5 bg-slate-50 dark:bg-slate-900/40 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 text-center">
                  <span className="text-xs text-slate-400 font-bold uppercase font-sans">Satın Alma Gücü Endeks Kaybı</span>
                  <p className="text-2xl font-extrabold text-rose-500 mt-1.5">
                    {inflationResults.purchasingPowerChange}%
                  </p>
                  <p className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold mt-1">
                    Mal fiyatlarının yükselmesi nedeniyle 1 TL bazındaki genel harcama gücü kaybı oranı.
                  </p>
                </div>
              </div>

              {/* Inflation chart */}
              <Card title="Enflasyon Öncesi vs. Sonrası Bütçe Doğruları">
                <div className="h-72 w-full pt-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={inflationChartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" className="dark:stroke-slate-800/80" />
                      <XAxis dataKey="x" type="number" stroke="#94a3b8" fontSize={9} tickLine={false} />
                      <YAxis type="number" stroke="#94a3b8" fontSize={9} tickLine={false} axisLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                          borderColor: '#e2e8f0',
                          borderRadius: '10px',
                          fontSize: '11px',
                        }}
                      />
                      <Legend iconSize={10} wrapperStyle={{ fontSize: '10px', pt: 10 }} />
                      <Line dataKey="yBaslangic" stroke="#0ea5e9" strokeWidth={2} dot={false} name="Başlangıç Durumu" />
                      <Line dataKey="yNominal" stroke="#6366f1" strokeWidth={2.5} dot={false} name="Nominal Durum (Artış Sonrası)" />
                      <Line dataKey="yReel" stroke="#f43f5e" strokeWidth={2} strokeDasharray="4 4" dot={false} name="Reel Durum (Enflasyondan Arındırılmış)" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          )}

          {/* Sub Tab: Target Product savings */}
          {activeSubTab === 'target' && savingsPlanResults && (
            <div className="space-y-6 animate-fade-in">
              <Card title="Hedef Tasarruf Planı Oluşturun">
                <div className="grid sm:grid-cols-2 gap-6 pt-2 text-xs">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider">
                      Hedef Ürün / Hizmet Fiyatı (TL)
                    </label>
                    <input
                      type="number"
                      value={targetProductPrice}
                      onChange={(e) => setTargetProductPrice(Math.max(1, parseFloat(e.target.value) || 1))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider">
                      Aylık Ayrılacak Tasarruf Miktarı (TL)
                    </label>
                    <input
                      type="number"
                      value={monthlySavingsAmount}
                      onChange={(e) => setMonthlySavingsAmount(Math.max(1, parseFloat(e.target.value) || 1))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </Card>

              {/* Target info card */}
              <div className="p-5 bg-gradient-to-r from-sky-500/10 to-indigo-500/10 rounded-2xl border border-sky-500/20 text-center space-y-1">
                <span className="text-xs text-sky-700 dark:text-sky-450 font-bold uppercase font-sans">Hedefe Ulaşma Süresi</span>
                <p className="text-3xl font-extrabold text-slate-800 dark:text-white mt-1">
                  {savingsPlanResults.monthsRequired} Ay
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold max-w-sm mx-auto">
                  Tasarruf planınıza sadık kaldığınızda hedefinize {savingsPlanResults.monthsRequired} ay sonra ulaşabileceksiniz.
                </p>
              </div>

              {/* Month by month progress table */}
              <Card title="Aylık Tasarruf Çizelgesi Planı">
                <div className="overflow-y-auto max-h-60 pt-2">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase">
                        <th className="py-2 px-3">Ay</th>
                        <th className="py-2 px-3 text-right">Biriken Toplam Tutar</th>
                        <th className="py-2 px-3 text-right">Kalan Hedef Tutarı</th>
                        <th className="py-2 px-3 text-right">İlerleme Oranı</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-650 dark:text-slate-400 font-sans">
                      {savingsPlanResults.savingsPlan.map((step) => (
                        <tr key={step.month} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                          <td className="py-2 px-3 font-bold text-slate-800 dark:text-slate-200">{step.month}. Ay</td>
                          <td className="py-2 px-3 text-right">{step.savedAmount} TL</td>
                          <td className="py-2 px-3 text-right">{step.remainingAmount} TL</td>
                          <td className="py-2 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400">%{step.progress}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
export default Simulation;
