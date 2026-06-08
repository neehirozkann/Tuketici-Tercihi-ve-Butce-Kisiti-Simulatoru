import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/Card';
import { Alert } from '../components/Alert';
import { Badge } from '../components/Badge';
import { HelpCircle, Award, CheckCircle2, XCircle, ArrowRight, RotateCcw, Loader } from 'lucide-react';

export const Quiz = () => {
  const { token } = useAuth();
  
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizFinished, setQuizFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [savingResult, setSavingResult] = useState(false);
  const [error, setError] = useState('');
  const [newAchievements, setNewAchievements] = useState([]);

  const questions = [
    {
      question: 'Bütçe doğrusunun eğimi aşağıdakilerden hangisini temsil eder?',
      options: [
        'Tüketicinin toplam faydasını',
        'Malların göreli fiyat oranını (-Px/Py) ve X malının fırsat maliyetini',
        'Tüketicinin öznel ikame oranını (MRS)',
        'Gelirdeki yüzde artış oranını'
      ],
      correctAnswerIdx: 1,
      explanation: 'Bütçe doğrusunun eğimi, piyasadaki fiyat oranını (-Px/Py) gösterir ve tüketicinin X malını tüketmek için vazgeçmesi gereken Y malı miktarını (fırsat maliyetini) ifade eder.'
    },
    {
      question: 'Optimal tüketici dengesi noktası grafiksel olarak nasıl belirlenir?',
      options: [
        'Bütçe doğrusunun orijine en yakın olduğu noktada',
        'Farksızlık eğrisinin dikey ekseni kestiği noktada',
        'Bütçe doğrusu ile en yüksek farksızlık eğrisinin birbirine teğet olduğu noktada',
        'Toplam faydanın sıfır olduğu noktada'
      ],
      correctAnswerIdx: 2,
      explanation: 'Tüketici dengesi, tüketicinin bütçe kısıtını aşmadan ulaşabileceği en yüksek fayda seviyesini temsil eden farksızlık eğrisinin bütçe doğrusuna teğet olduğu noktada oluşur.'
    },
    {
      question: 'Mal fiyatları sabitken tüketicinin gelirinin (bütçesinin) artması bütçe doğrusunu nasıl etkiler?',
      options: [
        'Eğimi dikleşerek içe döner',
        'Eğimi değişmeden paralel olarak sağa (dışa) kayar',
        'Eğimi değişmeden paralel olarak sola (içe) kayar',
        'Sadece dikey eksende yukarı kayar, yatay eksende değişmez'
      ],
      correctAnswerIdx: 1,
      explanation: 'Gelirin artması, her iki maldan da daha fazla satın alma gücü verir. Fiyatlar sabit kaldığından bütçe doğrusunun eğimi (-Px/Py) değişmez ve doğru paralel olarak sağa kayar.'
    },
    {
      question: 'Y malının fiyatı sabitken X malının fiyatının düşmesi bütçe doğrusunu nasıl etkiler?',
      options: [
        'Dikey eksendeki kesişim noktası etrafında dışa doğru döner (daha yatık hale gelir)',
        'Yatay eksendeki kesişim noktası etrafında içe doğru döner (dikleşir)',
        'Paralel olarak bütçe doğrusunu tamamen dışa kaydırır',
        'Bütçe doğrusunda hiçbir değişiklik yaratmaz'
      ],
      correctAnswerIdx: 0,
      explanation: 'X malının ucuzlaması, aynı gelirle daha fazla X malı alınabileceği anlamına gelir. Bu yüzden yatay eksen kesişim noktası sağa kayarken, dikey eksen (Y) değişmez. Doğru daha yatıklaşır.'
    },
    {
      question: 'Marjinal İkame Oranı (MRS) nedir?',
      options: [
        'Tüketicinin toplam faydasının gelirine oranıdır',
        'Fayda seviyesini sabit tutmak için tüketicinin 1 birim X karşılığında vazgeçmeye istekli olduğu Y malı miktarıdır',
        'Piyasadaki malların fiyatlarının takas oranıdır',
        'Ekstra gelir elde edildiğinde tüketilen normal mal miktarıdır'
      ],
      correctAnswerIdx: 1,
      explanation: 'MRS, tüketicinin aynı farksızlık eğrisi üzerinde (aynı toplam tatmin seviyesinde) kalabilmek amacıyla, 1 birim daha X malı tüketmek için kaç birim Y malından vazgeçebileceğini gösteren öznel orandır.'
    },
    {
      question: 'Cobb-Douglas fayda fonksiyonunda U = X^0.5 • Y^0.5 olduğunda, tüketici bütçesini nasıl paylaştırır?',
      options: [
        'Bütçesinin tamamını X malına harcar',
        'Bütçesinin %75\'ini X, %25\'ini Y malına harcar',
        'Bütçesini her iki mala %50 - %50 eşit olarak paylaştırır',
        'Fiyatı yüksek olan mala daha fazla pay ayırır'
      ],
      correctAnswerIdx: 2,
      explanation: 'Cobb-Douglas fayda fonksiyonunda (X^a • Y^b) harcama payları katsayılarla orantılıdır. Katsayılar eşit (0.5 ve 0.5) olduğundan, fiyatlar ne olursa olsun bütçe eşit şekilde paylaştırılır.'
    },
    {
      question: 'Gelir arttığında talebi azalan mal türüne ne ad verilir?',
      options: [
        'Normal Mal',
        'Lüks Mal',
        'Düşük (İkincil) Mal',
        'Giffen Malı'
      ],
      correctAnswerIdx: 2,
      explanation: 'Gelir arttıkça talebi azalan, gelir etkisi negatif olan mallara "Düşük Mal" (Inferior Good) denir. Örn: toplu taşıma kullanımı, kalitesiz gıdalar.'
    },
    {
      question: 'Azalan Marjinal Fayda Yasası aşağıdakilerden hangisini açıklar?',
      options: [
        'Tüketim arttıkça toplam faydanın sürekli azaldığını',
        'Bir malın fiyatı arttıkça talebinin düştüğünü',
        'Tüketilen mal miktarı arttıkça, her ilave birimden elde edilen ek tatminin (marjinal faydanın) azaldığını',
        'Gelir arttıkça marjinal tasarruf eğiliminin azaldığını'
      ],
      correctAnswerIdx: 2,
      explanation: 'Azalan Marjinal Fayda Yasası\'na göre, bir malın tüketilen miktarı arttıkça o maldan elde edilen ilave fayda (marjinal fayda) her bir sonraki birimde düşer (Örn: susuzlukta içilen ardışık su bardakları).'
    },
    {
      question: 'İkame Etkisi (Substitution Effect) yönü hakkında hangisi doğrudur?',
      options: [
        'Her zaman negatiftir (Fiyat düşerse tüketim miktarı bu etkiyle artar)',
        'Her zaman pozitiftir',
        'Malın lüks veya normal mal olmasına göre yönü değişir',
        'Gelir etkisinden her zaman daha küçüktür'
      ],
      correctAnswerIdx: 0,
      explanation: 'İkame etkisi her zaman negatiftir. Göreli fiyatı düşen mal, diğer mala kıyasla cazip hale geldiği için fayda sabit tutulsa dahi rasyonel tüketici fiyatı düşen maldan daha fazla tüketir.'
    },
    {
      question: 'Bütçesi 120 TL, X fiyatı 10 TL, Y fiyatı 6 TL olan bir tüketici bütçesinin tamamıyla en fazla kaç adet Y malı satın alabilir?',
      options: [
        '12 adet',
        '10 adet',
        '20 adet',
        '15 adet'
      ],
      correctAnswerIdx: 2,
      explanation: 'Tüketicinin tüm gelirini Y malına harcadığı dikey kesim noktası I / Py formülüyle bulunur. 120 / 6 = 20 adet Y malı satın alınabilir.'
    }
  ];

  const handleSelectOption = (optionIdx) => {
    setSelectedAnswers({
      ...selectedAnswers,
      [currentQuestionIdx]: optionIdx
    });
  };

  const handleNext = () => {
    if (currentQuestionIdx < questions.length - 1) {
      setCurrentQuestionIdx(currentQuestionIdx + 1);
    } else {
      calculateAndSubmitScore();
    }
  };

  const calculateAndSubmitScore = async () => {
    let corrects = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctAnswerIdx) {
        corrects++;
      }
    });

    const calculatedScore = Math.round((corrects / questions.length) * 100);
    setScore(calculatedScore);
    setCorrectCount(corrects);
    setQuizFinished(true);

    if (token) {
      setSavingResult(true);
      try {
        const res = await fetch('/api/quiz', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({
            score: calculatedScore,
            correct_answers: corrects,
            total_questions: questions.length
          })
        });
        const data = await res.json();
        if (res.ok) {
          setNewAchievements(data.new_achievements || []);
        } else {
          setError(data.message || 'Skor kaydedilemedi.');
        }
      } catch (err) {
        console.error(err);
        setError('Sunucu bağlantı hatası.');
      } finally {
        setSavingResult(false);
      }
    }
  };

  const handleRestart = () => {
    setCurrentQuestionIdx(0);
    setSelectedAnswers({});
    setQuizFinished(false);
    setScore(0);
    setCorrectCount(0);
    setNewAchievements([]);
    setError('');
  };

  const currentQuestion = questions[currentQuestionIdx];
  const isAnswered = selectedAnswers[currentQuestionIdx] !== undefined;

  return (
    <div className="max-w-3xl mx-auto py-4 space-y-8 animate-fade-in font-medium">
      <div className="pb-4 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-3xl font-display font-extrabold text-slate-800 dark:text-white">Mikro İktisat Quizi</h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium">
          Tüketici tercihi teorisi bilginizi ölçün, puanınızı sisteme kaydedin ve rozet kazanın!
        </p>
      </div>

      {!quizFinished ? (
        <Card 
          title={`Soru: ${currentQuestionIdx + 1} / ${questions.length}`}
          className="shadow-lg relative overflow-hidden"
          footer={
            <div className="w-full flex items-center justify-between">
              {/* Progress bar */}
              <div className="w-1/2 bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-primary-600 h-full transition-all duration-300"
                  style={{ width: `${((currentQuestionIdx + 1) / questions.length) * 100}%` }}
                />
              </div>
              
              <button
                onClick={handleNext}
                disabled={!isAnswered}
                className="flex items-center space-x-1 px-5 py-2.5 rounded-xl bg-primary-600 text-white font-bold hover:bg-primary-500 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 transition-all duration-350 focus:outline-none"
              >
                <span>{currentQuestionIdx === questions.length - 1 ? 'Testi Bitir' : 'Sonraki'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          }
        >
          {/* Question Text */}
          <div className="my-6">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-relaxed">
              {currentQuestion.question}
            </h3>
          </div>

          {/* Options Grid */}
          <div className="space-y-3 mb-4">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedAnswers[currentQuestionIdx] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left px-5 py-4 rounded-xl border font-semibold transition-all duration-200 focus:outline-none ${
                    isSelected
                      ? 'border-primary-500 bg-primary-50/40 text-primary-800 dark:bg-primary-950/20 dark:text-primary-300 ring-2 ring-primary-500/20'
                      : 'border-slate-200 hover:border-slate-350 hover:bg-slate-50/50 dark:border-slate-800 dark:hover:bg-slate-900/10 dark:text-slate-300'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <span className={`h-6 w-6 rounded-lg flex items-center justify-center font-bold text-xs ${
                      isSelected 
                        ? 'bg-primary-500 text-white' 
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}>
                      {['A', 'B', 'C', 'D'][idx]}
                    </span>
                    <span className="text-sm leading-relaxed">{option}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </Card>
      ) : (
        /* Results View */
        <div className="space-y-6">
          <Card className="text-center py-10 shadow-xl space-y-6 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-b from-primary-500/5 to-transparent pointer-events-none" />
            
            <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-100 text-amber-500 dark:bg-amber-950/40 dark:text-amber-400 animate-pulse-slow">
              <Award className="h-10 w-10" />
            </div>

            <div className="space-y-2">
              <h2 className="text-3xl font-display font-extrabold text-slate-800 dark:text-white">Quiz Sonuçları</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">
                Test başarıyla tamamlandı. İşte performans durumunuz:
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto">
              <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/60">
                <span className="text-xs text-slate-400 font-bold uppercase">Doğru Sayısı</span>
                <p className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{correctCount} / {questions.length}</p>
              </div>
              <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/60">
                <span className="text-xs text-slate-400 font-bold uppercase">Başarı Skoru</span>
                <p className="text-2xl font-extrabold text-primary-600 dark:text-primary-400 mt-1">%{score}</p>
              </div>
            </div>

            {/* Achievement / Badge Unlocked Notification */}
            {newAchievements.length > 0 && (
              <div className="max-w-md mx-auto p-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-lg shadow-orange-500/20 border-none space-y-1">
                <h4 className="font-extrabold text-sm flex items-center justify-center">
                  🏆 YENİ BAŞARI ROZETİ KAZANILDI!
                </h4>
                <p className="text-xs font-semibold">
                  Tebrikler! Quizden %80 üzeri skor aldığınız için <strong>"{newAchievements[0]}"</strong> rozetini kazandınız!
                </p>
              </div>
            )}

            {!token && (
              <p className="text-xs text-amber-600 dark:text-amber-400 font-semibold max-w-sm mx-auto">
                ⚠️ Puanınızı kaydetmek ve başarı rozetleri kazanmak için lütfen giriş yapın veya kayıt olun.
              </p>
            )}

            {error && <Alert type="warning" message={error} className="max-w-md mx-auto" />}

            <div className="flex justify-center space-x-3 pt-2">
              <button
                onClick={handleRestart}
                className="flex items-center space-x-1 px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold transition-colors focus:outline-none"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Yeniden Başlat</span>
              </button>
            </div>
          </Card>

          {/* Detailed Question Review */}
          <div className="space-y-4">
            <h3 className="text-xl font-bold text-slate-800 dark:text-white">Soru Çözüm Analizleri</h3>
            
            {questions.map((q, idx) => {
              const selectedIdx = selectedAnswers[idx];
              const isCorrect = selectedIdx === q.correctAnswerIdx;
              
              return (
                <Card 
                  key={idx}
                  title={`Soru ${idx + 1}`}
                  className={`border-l-4 ${
                    isCorrect 
                      ? 'border-l-emerald-500 bg-emerald-50/5 dark:bg-emerald-950/5' 
                      : 'border-l-rose-500 bg-rose-50/5 dark:bg-rose-950/5'
                  }`}
                >
                  <p className="font-bold text-slate-850 dark:text-slate-100 leading-relaxed">{q.question}</p>
                  
                  <div className="mt-3 space-y-2 text-xs">
                    <div className="flex items-center space-x-1.5 font-bold">
                      {isCorrect ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          <span className="text-emerald-700 dark:text-emerald-400">Doğru Cevap Verdiniz</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="h-4 w-4 text-rose-500" />
                          <span className="text-rose-700 dark:text-rose-455">
                            Yanlış Cevap Verdiniz (Seçtiğiniz: {q.options[selectedIdx] || 'Cevapsız'})
                          </span>
                        </>
                      )}
                    </div>

                    {!isCorrect && (
                      <p className="text-slate-600 dark:text-slate-400">
                        <strong>Doğru Cevap:</strong> <span className="underline">{q.options[q.correctAnswerIdx]}</span>
                      </p>
                    )}

                    <div className="p-3 bg-slate-100/60 dark:bg-slate-800/40 rounded-xl mt-2 text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                      <strong>Açıklama:</strong> {q.explanation}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
export default Quiz;
