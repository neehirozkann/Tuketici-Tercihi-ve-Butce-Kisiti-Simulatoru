import { jsPDF } from 'jspdf';

/**
 * Normalizes Turkish characters to Latin characters if standard PDF helvetica font is used,
 * preventing garbled symbols.
 */
const safeText = (text) => {
  if (!text) return '';
  const map = {
    'ğ': 'g', 'Ğ': 'G',
    'ş': 's', 'Ş': 'S',
    'ı': 'i', 'İ': 'I',
    'ö': 'o', 'Ö': 'O',
    'ü': 'u', 'Ü': 'U',
    'ç': 'c', 'Ç': 'C'
  };
  return text.replace(/[ğĞşŞıİöÖüÜçÇ]/g, (m) => map[m]);
};

export const exportSimulationToPDF = (simData) => {
  const {
    name,
    budget,
    px,
    py,
    alpha,
    beta,
    optimalData,
    commentary,
    savingsPlan,
    inflationData
  } = simData;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Color Palette
  const primaryColor = [2, 132, 199];   // Sky 600
  const secondaryColor = [71, 85, 105]; // Slate 600
  const textColor = [15, 23, 42];       // Slate 900
  const lightBg = [248, 250, 252];      // Slate 50
  const borderCol = [226, 232, 240];    // Slate 200

  // 1. Header Design
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 210, 40, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text(safeText('TUKETICI TERCIHI VE BUTCE ANALIZ RAPORU'), 15, 18);
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text(safeText(`Senaryo Adi: ${name}`), 15, 26);
  doc.text(safeText(`Tarih: ${new Date().toLocaleDateString('tr-TR')} | Durum: Optimal Denge Analizi`), 15, 32);

  // 2. Section: Input parameters
  let yPos = 55;
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(safeText('1. Analiz Girdileri'), 15, yPos);
  
  // Draw separator line
  doc.setDrawColor(...primaryColor);
  doc.setLineWidth(0.5);
  doc.line(15, yPos + 2, 195, yPos + 2);

  yPos += 10;
  // Parameters Table Grid
  doc.setFillColor(...lightBg);
  doc.rect(15, yPos, 180, 24, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...textColor);
  doc.text(safeText('Parametre'), 20, yPos + 6);
  doc.text(safeText('Deger'), 100, yPos + 6);

  doc.setDrawColor(...borderCol);
  doc.setLineWidth(0.2);
  doc.line(15, yPos + 9, 195, yPos + 9);

  doc.setFont('helvetica', 'normal');
  // Row 1
  doc.text(safeText(`Toplam Butce (I)`), 20, yPos + 14);
  doc.text(safeText(`${budget.toLocaleString('tr-TR')} TL`), 100, yPos + 14);
  
  // Row 2
  doc.text(safeText(`X Mali Birim Fiyati (Px) / Katsayisi (Alfa)`), 20, yPos + 19);
  doc.text(safeText(`${px} TL / ${alpha}`), 100, yPos + 19);

  // Row 3
  doc.text(safeText(`Y Mali Birim Fiyati (Py) / Katsayisi (Beta)`), 20, yPos + 24);
  doc.text(safeText(`${py} TL / ${beta}`), 100, yPos + 24);

  // 3. Section: Calculations and Results
  yPos += 35;
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(safeText('2. Denge ve Tuketim Analiz Sonuclari'), 15, yPos);
  
  doc.setDrawColor(...primaryColor);
  doc.setLineWidth(0.5);
  doc.line(15, yPos + 2, 195, yPos + 2);

  yPos += 10;
  doc.setFillColor(...lightBg);
  doc.rect(15, yPos, 180, 45, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...textColor);
  doc.text(safeText('Metrik'), 20, yPos + 6);
  doc.text(safeText('Hesaplanan Deger'), 120, yPos + 6);
  
  doc.setDrawColor(...borderCol);
  doc.setLineWidth(0.2);
  doc.line(15, yPos + 9, 195, yPos + 9);

  doc.setFont('helvetica', 'normal');
  doc.text(safeText('Optimal X Mali Tuketim Miktari (X*)'), 20, yPos + 14);
  doc.text(safeText(`${optimalData.xOptimal} adet (Harcama: ${optimalData.xSpend} TL)`), 120, yPos + 14);

  doc.text(safeText('Optimal Y Mali Tuketim Miktari (Y*)'), 20, yPos + 19);
  doc.text(safeText(`${optimalData.yOptimal} adet (Harcama: ${optimalData.ySpend} TL)`), 120, yPos + 19);

  doc.text(safeText('Maksimum Satin Alinabilir X / Y Miktarlari'), 20, yPos + 24);
  doc.text(safeText(`${optimalData.maxX} adet / ${optimalData.maxY} adet`), 120, yPos + 24);

  doc.text(safeText('Maksimum Fayda Seviyesi (U*)'), 20, yPos + 29);
  doc.text(safeText(`${optimalData.maxUtility}`), 120, yPos + 29);

  doc.text(safeText('Marjinal Ikame Orani (MRS)'), 20, yPos + 34);
  doc.text(safeText(`${optimalData.mrs}`), 120, yPos + 34);

  doc.text(safeText('Butce Paylasimi (X / Y)'), 20, yPos + 39);
  doc.text(safeText(`%${optimalData.xPercentage} / %${optimalData.yPercentage}`), 120, yPos + 39);

  // 4. Section: Economic Commentary
  yPos += 58;
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text(safeText('3. Otomatik Ekonomik Yorumlar'), 15, yPos);
  
  doc.setDrawColor(...primaryColor);
  doc.setLineWidth(0.5);
  doc.line(15, yPos + 2, 195, yPos + 2);

  yPos += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...textColor);

  commentary.forEach((comm) => {
    const splitText = doc.splitTextToSize(safeText(comm), 175);
    
    // Add page if position exceeds threshold
    if (yPos + splitText.length * 5 > 280) {
      doc.addPage();
      yPos = 20;
    }
    
    // Draw bullet point
    doc.setFillColor(...primaryColor);
    doc.circle(18, yPos - 1.2, 1, 'F');
    
    doc.text(splitText, 22, yPos);
    yPos += (splitText.length * 5) + 2;
  });

  // 5. Savings Plan or Inflation if exists
  if (savingsPlan) {
    if (yPos > 210) {
      doc.addPage();
      yPos = 20;
    } else {
      yPos += 5;
    }

    doc.setTextColor(...primaryColor);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(safeText('4. Hedef Urun ve Tasarruf Plani'), 15, yPos);
    
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.5);
    doc.line(15, yPos + 2, 195, yPos + 2);

    yPos += 10;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...textColor);
    
    doc.text(safeText(`Hedef Urun Fiyati: ${savingsPlan.productPrice} TL`), 15, yPos);
    doc.text(safeText(`Aylik Ayrilan Tasarruf Tutari: ${savingsPlan.monthlySavings} TL`), 15, yPos + 5);
    doc.text(safeText(`Urun Hedefine Ulasilacak Sure: ${savingsPlan.monthsRequired} ay`), 15, yPos + 10);

    yPos += 18;
  }

  if (inflationData) {
    if (yPos > 210) {
      doc.addPage();
      yPos = 20;
    } else {
      yPos += 5;
    }

    doc.setTextColor(...primaryColor);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(safeText('5. Gelir ve Enflasyon Analizi'), 15, yPos);
    
    doc.setDrawColor(...primaryColor);
    doc.setLineWidth(0.5);
    doc.line(15, yPos + 2, 195, yPos + 2);

    yPos += 10;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...textColor);
    
    doc.text(safeText(`Nominal Gelir Artis Orani: %${inflationData.incomeGrowthRate}`), 15, yPos);
    doc.text(safeText(`Enflasyon Orani (Fiyat Artisi): %${inflationData.inflationRate}`), 15, yPos + 5);
    
    const sign = inflationData.realIncomePercentChange >= 0 ? '+' : '';
    doc.text(safeText(`Hesaplanan Reel Gelir Degisimi: %${sign}${inflationData.realIncomePercentChange}`), 15, yPos + 10);
    doc.text(safeText(`Hesaplanan Satin Alma Gucu Kaybi: %${inflationData.purchasingPowerChange}`), 15, yPos + 15);
    
    yPos += 22;
  }

  // Footer page number
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(...secondaryColor);
    doc.text(safeText('Tuketici Tercihi ve Butce Analiz Platformu - Final Projesi'), 15, 287);
    doc.text(safeText(`Sayfa ${i} / ${pageCount}`), 180, 287);
  }

  // Save the PDF
  doc.save(`${name.toLowerCase().replace(/\s+/g, '_')}_analiz_raporu.pdf`);
};
