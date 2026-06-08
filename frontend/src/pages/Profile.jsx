import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Alert } from '../components/Alert';
import { Card } from '../components/Card';
import { Badge } from '../components/Badge';
import { User, Mail, Calendar, KeyRound, Award, BookOpen, Clock, Loader } from 'lucide-react';

export const Profile = () => {
  const { token, changePassword, getProfile } = useAuth();
  
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // Password form states
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState('');
  const [submittingPassword, setSubmittingPassword] = useState(false);

  const fetchUserProfile = async () => {
    try {
      const data = await getProfile();
      setProfileData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess('');

    if (newPassword !== confirmPassword) {
      setPwError('Yeni şifreler uyuşmuyor.');
      return;
    }

    if (newPassword.length < 6) {
      setPwError('Yeni şifre en az 6 karakter olmalıdır.');
      return;
    }

    setSubmittingPassword(true);
    try {
      await changePassword(oldPassword, newPassword);
      setPwSuccess('Şifreniz başarıyla güncellendi.');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPwError(err.message || 'Şifre güncellenirken bir hata oluştu.');
    } finally {
      setSubmittingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader className="h-10 w-10 text-primary-600 animate-spin" />
      </div>
    );
  }

  // Define all possible achievements and map them to checked states
  const allAchievements = [
    {
      name: 'İlk Analiz',
      desc: 'İlk tüketim simülasyonunu başarıyla kaydettiğinde kazanılır.',
      icon: '📈'
    },
    {
      name: '10 Analiz Tamamlandı',
      desc: '10 veya daha fazla simülasyon kaydettiğinde kazanılır.',
      icon: '🚀'
    },
    {
      name: 'Mikro İktisat Uzmanı',
      desc: 'Mikro iktisat quizinden %80 veya üzeri skor aldığında kazanılır.',
      icon: '🎓'
    },
    {
      name: 'Bütçe Ustası',
      desc: '10.000 TL ve üzeri bütçeli bir simülasyon kaydettiğinde kazanılır.',
      icon: '💰'
    }
  ];

  const earnedBadgeNames = profileData?.achievements?.map(a => a.achievement_name) || [];

  return (
    <div className="space-y-8 py-4 animate-fade-in">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-3xl font-display font-extrabold text-slate-800 dark:text-white">Profilim</h1>
          <p className="text-slate-500 dark:text-slate-400 font-medium">
            Kullanıcı bilgilerini inceleyin, rozetlerinizi takip edin ve şifrenizi güncelleyin.
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left Column: Info & Password */}
        <div className="md:col-span-1 space-y-6">
          <Card title="Kullanıcı Bilgileri" className="shadow-lg">
            <div className="space-y-4 pt-2">
              <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-300">
                <User className="h-5 w-5 text-primary-500 flex-shrink-0" />
                <div className="overflow-hidden">
                  <p className="text-xs text-slate-400 font-bold uppercase">Kullanıcı Adı</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{profileData?.user?.username}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-300">
                <Mail className="h-5 w-5 text-primary-500 flex-shrink-0" />
                <div className="overflow-hidden">
                  <p className="text-xs text-slate-400 font-bold uppercase">E-Posta Adresi</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{profileData?.user?.email}</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-300">
                <Calendar className="h-5 w-5 text-primary-500 flex-shrink-0" />
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase">Kayıt Tarihi</p>
                  <p className="font-semibold text-slate-800 dark:text-slate-200">
                    {new Date(profileData?.user?.created_at).toLocaleDateString('tr-TR')}
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <Badge 
                  label={profileData?.user?.role === 'admin' ? 'Yönetici (Admin)' : 'Öğrenci / Üye'} 
                  variant={profileData?.user?.role === 'admin' ? 'success' : 'primary'}
                />
              </div>
            </div>
          </Card>

          <Card title="Şifre Değiştir" className="shadow-lg">
            {pwError && <Alert type="error" message={pwError} onClose={() => setPwError('')} />}
            {pwSuccess && <Alert type="success" message={pwSuccess} onClose={() => setPwSuccess('')} />}
            
            <form onSubmit={handlePasswordChange} className="space-y-4 pt-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">
                  Mevcut Şifre
                </label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200/80 bg-white/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">
                  Yeni Şifre
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200/80 bg-white/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">
                  Yeni Şifre Tekrar
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200/80 bg-white/50 text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:border-slate-800 dark:bg-slate-900/50 dark:text-white"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submittingPassword}
                className="w-full py-2.5 rounded-xl bg-slate-800 text-white font-bold hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 transition-colors flex items-center justify-center space-x-1.5 focus:outline-none"
              >
                {submittingPassword ? (
                  <Loader className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <KeyRound className="h-4 w-4" />
                    <span>Şifreyi Güncelle</span>
                  </>
                )}
              </button>
            </form>
          </Card>
        </div>

        {/* Right Column: Achievements & Quiz History */}
        <div className="md:col-span-2 space-y-6">
          {/* Achievements Section */}
          <Card title="Kazanılan Başarı Rozetleri">
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              {allAchievements.map((badge, idx) => {
                const isEarned = earnedBadgeNames.includes(badge.name);
                const earnedAtObj = profileData?.achievements?.find(a => a.achievement_name === badge.name);

                return (
                  <div 
                    key={idx}
                    className={`flex items-start space-x-4 p-4 rounded-2xl border transition-all duration-300 ${
                      isEarned 
                        ? 'bg-gradient-to-br from-amber-500/5 to-orange-500/5 border-amber-300/60 dark:border-amber-700/40 shadow-sm'
                        : 'bg-slate-100/50 border-slate-200 dark:bg-slate-900/20 dark:border-slate-800/80 opacity-55'
                    }`}
                  >
                    <div className={`h-12 w-12 rounded-xl flex items-center justify-center text-2xl shadow-sm ${
                      isEarned ? 'bg-amber-100 dark:bg-amber-950/40' : 'bg-slate-200 dark:bg-slate-800'
                    }`}>
                      {badge.icon}
                    </div>

                    <div className="flex-grow space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-slate-800 dark:text-slate-200">{badge.name}</span>
                        {isEarned ? (
                          <Badge label="Açıldı" variant="achievement" />
                        ) : (
                          <span className="text-xs font-semibold text-slate-400">Kilitli</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                        {badge.desc}
                      </p>
                      {isEarned && earnedAtObj && (
                        <p className="text-[10px] text-amber-600 dark:text-amber-400 font-bold flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {new Date(earnedAtObj.earned_at).toLocaleDateString('tr-TR')} tarihinde kazanıldı
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Quiz Results Section */}
          <Card title="Quiz Geçmişi">
            {profileData?.quiz_results?.length === 0 ? (
              <div className="text-center py-8 text-slate-400 dark:text-slate-500 font-medium">
                Henüz quiz çözülmemiş. Eğitim modülünü tamamlayıp quize katılabilirsiniz.
              </div>
            ) : (
              <div className="overflow-x-auto pt-2">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold text-xs uppercase">
                      <th className="py-3 px-4">Tarih</th>
                      <th className="py-3 px-4">Doğru / Toplam</th>
                      <th className="py-3 px-4">Başarı Skoru</th>
                      <th className="py-3 px-4">Durum</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-slate-800/60 text-slate-700 dark:text-slate-300 font-medium">
                    {profileData?.quiz_results?.map((res, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                        <td className="py-3 px-4">
                          {new Date(res.created_at).toLocaleDateString('tr-TR')} - {new Date(res.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="py-3 px-4">
                          {res.correct_answers} / {res.total_questions}
                        </td>
                        <td className="py-3 px-4 font-bold text-slate-800 dark:text-slate-200">
                          %{res.score}
                        </td>
                        <td className="py-3 px-4">
                          <Badge 
                            label={res.score >= 80 ? 'Üstün Başarı' : res.score >= 50 ? 'Başarılı' : 'Geliştirilmeli'} 
                            variant={res.score >= 80 ? 'success' : res.score >= 50 ? 'info' : 'warning'}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
export default Profile;
