/**
 * Tüketici Tercihi ve Bütçe Kısıtı Ekonomik Hesaplama ve Yorum Modülü
 */

/**
 * Cobb-Douglas Optimal Tüketici Dengesi Hesaplama
 * U(X,Y) = X^alpha * Y^beta
 * Optimal sepet:
 * X* = (alpha / (alpha + beta)) * (I / Px)
 * Y* = (beta / (alpha + beta)) * (I / Py)
 */
export const calculateOptimalCobbDouglas = (budget, px, py, alpha = 0.5, beta = 0.5) => {
  const I = parseFloat(budget);
  const Px = parseFloat(px);
  const Py = parseFloat(py);
  const a = parseFloat(alpha);
  const b = parseFloat(beta);

  if (isNaN(I) || isNaN(Px) || isNaN(Py) || I <= 0 || Px <= 0 || Py <= 0) {
    return null;
  }

  const sumCoef = a + b;
  const xStar = (a / sumCoef) * (I / Px);
  const yStar = (b / sumCoef) * (I / Py);
  const maxUtility = Math.pow(xStar, a) * Math.pow(yStar, b);

  // Spend details
  const xSpend = xStar * Px;
  const ySpend = yStar * Py;
  const totalSpend = xSpend + ySpend;

  return {
    xOptimal: round(xStar, 2),
    yOptimal: round(yStar, 2),
    xSpend: round(xSpend, 2),
    ySpend: round(ySpend, 2),
    xPercentage: round((xSpend / I) * 100, 1),
    yPercentage: round((ySpend / I) * 100, 1),
    maxUtility: round(maxUtility, 4),
    totalSpend: round(totalSpend, 2),
    maxX: round(I / Px, 2),
    maxY: round(I / Py, 2),
    mrs: round((a * yStar) / (b * xStar), 4), // Marjinal İkame Oranı MU_x / MU_y = (a*Y)/(b*X)
    priceRatio: round(Px / Py, 4)            // Fiyat oranı Px/Py
  };
};

/**
 * Bütçe Doğrusu Noktalarını Üretme
 * Px * X + Py * Y = I  => Y = (I / Py) - (Px / Py) * X
 */
export const generateBudgetLinePoints = (budget, px, py, steps = 40) => {
  const I = parseFloat(budget);
  const Px = parseFloat(px);
  const Py = parseFloat(py);

  if (I <= 0 || Px <= 0 || Py <= 0) return [];

  const maxX = I / Px;
  const points = [];

  for (let i = 0; i <= steps; i++) {
    const x = (maxX / steps) * i;
    const y = (I / Py) - (Px / Py) * x;
    points.push({
      x: round(x, 2),
      budgetLineY: round(Math.max(0, y), 2)
    });
  }

  return points;
};

/**
 * Farksızlık Eğrisi (Indifference Curve) Noktalarını Üretme
 * U = X^a * Y^b => Y = (U / X^a)^(1/b)
 */
export const generateIndifferenceCurvePoints = (utility, alpha, beta, maxX, steps = 40) => {
  const a = parseFloat(alpha);
  const b = parseFloat(beta);
  const U = parseFloat(utility);

  if (U <= 0 || a <= 0 || b <= 0) return [];

  const points = [];
  // Evade zero to prevent division by zero
  const startX = maxX * 0.05; 
  const endX = maxX * 1.5;     
  const range = endX - startX;

  for (let i = 0; i <= steps; i++) {
    const x = startX + (range / steps) * i;
    const y = Math.pow(U / Math.pow(x, a), 1 / b);
    points.push({
      x: round(x, 2),
      indifferenceY: round(y, 2)
    });
  }

  return points;
};

/**
 * Bütçe Kısıtı İçindeki Tüketim Kombinasyonlarını Hesaplama
 * Tam sayı kombinasyonları listeler.
 */
export const generateFeasibleBundles = (budget, px, py, maxResults = 100) => {
  const I = parseFloat(budget);
  const Px = parseFloat(px);
  const Py = parseFloat(py);

  if (I <= 0 || Px <= 0 || Py <= 0) return [];

  const maxX = Math.floor(I / Px);
  const maxY = Math.floor(I / Py);
  
  const bundles = [];

  // Determine steps to prevent browser freeze if budget is huge
  let stepX = 1;
  let stepY = 1;
  if (maxX > 50) stepX = Math.ceil(maxX / 30);
  if (maxY > 50) stepY = Math.ceil(maxY / 30);

  for (let x = 0; x <= maxX; x += stepX) {
    for (let y = 0; y <= maxY; y += stepY) {
      const cost = (x * Px) + (y * Py);
      if (cost <= I) {
        bundles.push({
          x: x,
          y: y,
          cost: round(cost, 2),
          remaining: round(I - cost, 2),
          percentageSpent: round((cost / I) * 100, 1)
        });
      }
    }
  }

  // Sort by percentage spent descending (closest to budget line first)
  bundles.sort((a, b) => b.percentageSpent - a.percentageSpent);
  return bundles.slice(0, maxResults);
};

/**
 * Gelir ve Enflasyon Reel Değişim Analizi
 */
export const calculateRealIncomeChange = (incomeGrowthRate, inflationRate) => {
  const growth = parseFloat(incomeGrowthRate) / 100;
  const inflation = parseFloat(inflationRate) / 100;

  // Real Income Index = (1 + growth) / (1 + inflation) - 1
  const realIncomeIndex = ((1 + growth) / (1 + inflation)) - 1;
  const realIncomePercentChange = realIncomeIndex * 100;

  // Purchasing power index change (1 / (1 + inflation))
  const purchasingPowerChange = ((1 / (1 + inflation)) - 1) * 100;

  return {
    realIncomePercentChange: round(realIncomePercentChange, 2),
    purchasingPowerChange: round(purchasingPowerChange, 2),
    isPositive: realIncomePercentChange >= 0
  };
};

/**
 * Hedef Ürün Tasarruf Planı
 */
export const calculateSavingsPlan = (productPrice, monthlySavings) => {
  const price = parseFloat(productPrice);
  const savings = parseFloat(monthlySavings);

  if (price <= 0 || savings <= 0) return null;

  const months = Math.ceil(price / savings);
  const plan = [];

  for (let i = 1; i <= months; i++) {
    const saved = Math.min(price, i * savings);
    const remaining = Math.max(0, price - saved);
    plan.push({
      month: i,
      savedAmount: round(saved, 2),
      remainingAmount: round(remaining, 2),
      progress: round((saved / price) * 100, 1)
    });
  }

  return {
    monthsRequired: months,
    savingsPlan: plan
  };
};

/**
 * Otomatik Ekonomik Yorum Motoru
 */
export const generateCommentary = (budget, px, py, alpha, beta, optimalData) => {
  const I = parseFloat(budget);
  const Px = parseFloat(px);
  const Py = parseFloat(py);
  const a = parseFloat(alpha);
  const b = parseFloat(beta);

  if (!optimalData) return [];

  const comments = [];

  // 1. Satın Alma Gücü Yorumu
  comments.push(
    `Bütçeniz (${I.toLocaleString('tr-TR')} TL) ile maksimum satın alabileceğiniz X miktarı ${optimalData.maxX} adet, maksimum Y miktarı ise ${optimalData.maxY} adettir.`
  );

  // 2. Tercih ve Dengesi Yorumu
  comments.push(
    `Cobb-Douglas fayda fonksiyonu tercihinize göre (alfa: ${a}, beta: ${b}), faydanızı maksimize eden optimal tüketim sepetiniz ${optimalData.xOptimal} adet X malı ve ${optimalData.yOptimal} adet Y malından oluşmaktadır.`
  );

  // 3. Bütçe Paylaşımı Yorumu
  comments.push(
    `Optimal dengede, bütçenizin %${optimalData.xPercentage}'sini X malına, %${optimalData.yPercentage}'sini ise Y malına harcamaktasınız.`
  );

  // 4. Göreli Fiyat ve İkame Yorumu
  if (Px > Py) {
    comments.push(
      `X malının fiyatı (${Px} TL), Y malının fiyatından (${Py} TL) daha yüksek olduğu için bütçe doğrusunun eğimi dikey eksene göre daha yatıktır. Bu durum, X malını tüketmenin marjinal fırsat maliyetini artırmaktadır.`
    );
  } else if (Px < Py) {
    comments.push(
      `X malının fiyatı (${Px} TL), Y malının fiyatından (${Py} TL) daha düşük olduğundan, X malı Y malına göre daha ulaşılabilirdir. Optimal dengede bütçe doğrusu daha diktir.`
    );
  } else {
    comments.push(
      `Her iki malın fiyatı da eşittir (${Px} TL). Tüketim miktarlarınız tamamen fayda katsayılarınız (alfa ve beta) arasındaki ilişkiye bağlı olarak belirlenmektedir.`
    );
  }

  // 5. İktisadi Denge Durumu
  comments.push(
    `Optimal noktada Farksızlık Eğrisinin eğimi (Marjinal İkame Oranı - MRS: ${optimalData.mrs}), Bütçe Doğrusunun eğimine (Göreli Fiyat Oranı: ${optimalData.priceRatio}) tam olarak eşittir. Bu, fayda maksimizasyonu için gereken teğetlik şartını sağlamaktadır.`
  );

  return comments;
};

/**
 * Karşılaştırmalı Senaryo Yorum Motoru
 */
export const generateComparisonCommentary = (scenarios) => {
  const validScenarios = scenarios.filter(s => s && s.budget);
  if (validScenarios.length < 2) return ["Karşılaştırma için en az iki senaryo gereklidir."];

  const comments = [];
  const main = validScenarios[0];
  
  for (let i = 1; i < validScenarios.length; i++) {
    const comp = validScenarios[i];
    const nameDiff = `"${comp.name}" senaryosu, "${main.name}" senaryosu ile kıyaslandığında:`;
    
    // Gelir Değişimi
    if (comp.budget > main.budget) {
      const pct = round(((comp.budget - main.budget) / main.budget) * 100, 1);
      comments.push(
        `${nameDiff} Gelir %${pct} artmıştır. Bu durum bütçe doğrusunu paralel olarak dışa (sağa) kaydırmış, her iki mal için de tüketim olanaklarını (satın alma gücünü) genişletmiştir.`
      );
    } else if (comp.budget < main.budget) {
      const pct = round(((main.budget - comp.budget) / main.budget) * 100, 1);
      comments.push(
        `${nameDiff} Gelir %${pct} azalmıştır. Bütçe doğrusu paralel olarak içe (sola) kaymış ve genel satın alma gücünüz daralmıştır.`
      );
    }

    // X Malı Fiyat Değişimi
    if (comp.product_x_price < main.product_x_price) {
      const pct = round(((main.product_x_price - comp.product_x_price) / main.product_x_price) * 100, 1);
      comments.push(
        `${nameDiff} X malı fiyatı %${pct} düşmüştür. Bütçe doğrusu X ekseni üzerinde dışa doğru dönmüştür (yatıklaşmıştır). X malı daha ulaşılabilir hale gelmiş ve reel satın alma gücünüz artmıştır.`
      );
    } else if (comp.product_x_price > main.product_x_price) {
      const pct = round(((comp.product_x_price - main.product_x_price) / main.product_x_price) * 100, 1);
      comments.push(
        `${nameDiff} X malı fiyatı %${pct} artmıştır. Bütçe doğrusu X ekseni üzerinde içe doğru dönmüştür (dikleşmiştir). X malının fırsat maliyeti yükselmiş ve X cinsinden satın alma gücü azalmıştır.`
      );
    }

    // Y Malı Fiyat Değişimi
    if (comp.product_y_price < main.product_y_price) {
      const pct = round(((main.product_y_price - comp.product_y_price) / main.product_y_price) * 100, 1);
      comments.push(
        `${nameDiff} Y malı fiyatı %${pct} düşmüştür. Bütçe doğrusu Y ekseni üzerinde dışa doğru dönmüştür. Y malı satın alma kapasiteniz artmıştır.`
      );
    } else if (comp.product_y_price > main.product_y_price) {
      const pct = round(((comp.product_y_price - main.product_y_price) / main.product_y_price) * 100, 1);
      comments.push(
        `${nameDiff} Y malı fiyatı %${pct} artmıştır. Bütçe doğrusu Y ekseni üzerinde içe doğru dönmüştür. Y malı tüketim olanakları kısıtlanmıştır.`
      );
    }
  }

  return comments;
};

// Private rounder helper
const round = (val, dec) => {
  if (isNaN(val)) return 0;
  const factor = Math.pow(10, dec);
  return Math.round(val * factor) / factor;
};
