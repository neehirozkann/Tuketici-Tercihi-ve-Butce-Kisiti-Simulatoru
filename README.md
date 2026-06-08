# Tüketici Tercihi ve Bütçe Analiz Platformu

Bu proje, mikro iktisat derslerinde anlatılan **Bütçe Kısıtı**, **Tüketici Dengesi (Fayda Maksimizasyonu)**, **Gelir ve İkame Etkileri** ile **Enflasyon Analizi** konularını interaktif ve görsel olarak analiz etmek üzere geliştirilmiş tam kapsamlı (Full-Stack) bir web uygulamasıdır. Üniversite final projesi standartlarında, akademik ve teknik olarak eksiksiz hazırlanmıştır.

---

## 🚀 Proje Özellikleri

1. **Kullanıcı Oturum Yönetimi:** Güvenli kayıt olma, giriş yapma, şifre güncelleme ve JWT (JSON Web Token) tabanlı oturum yönetimi.
2. **Dashboard (Kontrol Paneli):** Toplam analiz istatistikleri, son yapılan analizler, ortalama bütçe ve admin duyurularını gösteren grafik özetli arayüz.
3. **Akademik Simülatör (Optimal Denge):**
   - Bütçe ($I$), X fiyatı ($P_x$), Y fiyatı ($P_y$) girdilerine göre bütçe doğrusunun çizilmesi.
   - **Cobb-Douglas Fayda Fonksiyonu** ($U = X^\alpha \cdot Y^\beta$) katsayılarına göre faydayı maksimize eden optimal tüketim sepetinin ($X^*, Y^*$) hesaplanması.
   - Recharts ile bütçe doğrusu ve bu doğruya teğet geçen optimal farksızlık (indiferans) eğrisinin görselleştirilmesi.
4. **Senaryo Karşılaştırma:** 3 farklı senaryoyu (bütçe veya fiyat değişimleri) tek grafik ve karşılaştırma tablosu üzerinde yan yana analiz etme.
5. **Gelir & Enflasyon Analizi:** Nominal gelir artışı ve enflasyon oranına göre reel gelir değişimini hesaplama ve nominal vs. reel bütçe doğrularını çizme.
6. **Hedef Ürün Modülü (Tasarruf Planı):** Belirli bir hedef ürün fiyatı ve aylık bütçeye göre hedefe kaç ayda ulaşılabileceğinin hesabı ve tasarruf çizelgesi.
7. **Eğitim Modülü:** 5 temel mikro iktisat konusunu formüller ve görsel grafiklerle açıklayan interaktif ders içeriği.
8. **Quiz Modülü:** 10 soruluk çoktan seçmeli iktisat sınavı, anında puanlama, cevap açıklamaları ve rozet entegrasyonu.
9. **Rozet ve Başarı Sistemi:** Kullanıcı aktivitelerine göre otomatik açılan 4 özel başarı rozeti (İlk Analiz, 10 Analiz, Mikro İktisat Uzmanı, Bütçe Ustası).
10. **PDF Rapor İndirme:** Simülasyon parametrelerini, optimal sonuçları ve otomatik ekonomik yorumları içeren Türkçe uyumlu PDF raporu indirme.
11. **Admin Paneli:** Yönetici rolündeki kullanıcılar için sistem genel istatistikleri, tüm kayıtlı kullanıcılar tablosu ve duyuru paylaşım/silme araçları.
12. **Koyu/Açık Tema Desteği:** Tüm sayfalarla uyumlu, göz yormayan modern tasarım sistemi.

---

## 🛠️ Teknolojiler

* **Frontend:** React, Tailwind CSS, Recharts (Grafikler), Lucide React (İkonlar), jsPDF (PDF Oluşturucu).
* **Backend:** Python Flask, Flask-CORS, Flask-JWT-Extended.
* **Veritabanı:** SQLite (İlişkisel veritabanı yapısı).

---

## 📁 Proje Klasör Yapısı

```
/ (Root Directory)
  ├── backend/
  │     ├── app.py              # Flask Ana Sunucusu (API & JWT Rotaları)
  │     ├── database.py         # SQLite Bağlantı ve Sorgu Yardımcıları
  │     ├── schema.sql          # SQL Tablo Şemaları (users, simulations, vb.)
  │     ├── requirements.txt    # Python Bağımlılıkları
  │     └── database.db         # Çalıştırıldığında otomatik oluşan SQLite DB
  ├── frontend/
  │     ├── package.json        # Node Bağımlılıkları ve Scriptler
  │     ├── vite.config.js      # Vite & Backend Proxy Yapılandırması
  │     ├── tailwind.config.js  # Tailwind CSS Yapılandırması
  │     ├── postcss.config.js   # PostCSS Yapılandırması
  │     ├── index.html          # HTML Entrypoint
  │     └── src/
  │           ├── main.jsx       # React Mount Noktası
  │           ├── index.css      # Global Stiller & Cam Efektleri
  │           ├── App.jsx        # Routing ve Tema/Oturum Sağlayıcıları
  │           ├── context/       # AuthContext ve ThemeContext
  │           ├── components/    # Navbar, Sidebar, Card, Badge, Alert
  │           ├── utils/         # economics.js (matematik) & pdfGenerator.js (PDF)
  │           └── pages/         # 10 adet uygulama sayfası
  ├── .gitignore                # Git Dışlama Kuralları
  └── README.md                 # Bu Belge
```

---

## ⚙️ Kurulum ve Çalıştırma Adımları

Uygulamayı lokal bilgisayarınızda çalıştırmak için aşağıdaki adımları sırasıyla uygulayın:

### 1. Backend Kurulumu
1. Bir terminal penceresi açın ve `backend` klasörüne gidin:
   ```bash
   cd backend
   ```
2. Python sanal ortamı (virtual environment) oluşturun ve aktif edin:
   ```bash
   # Windows için:
   python -m venv venv
   .\venv\Scripts\activate

   # macOS/Linux için:
   python3 -m venv venv
   source venv/bin/activate
   ```
3. Gerekli kütüphaneleri yükleyin:
   ```bash
   pip install -r requirements.txt
   ```
4. Flask sunucusunu başlatın:
   ```bash
   python app.py
   ```
   *Backend API varsayılan olarak `http://127.0.0.1:5000` adresinde çalışacaktır. İlk çalıştırmada `database.db` dosyası otomatik oluşturulacak ve varsayılan yönetici (admin) hesabı tanımlanacaktır.*

   > 🔑 **Varsayılan Admin Giriş Bilgileri:**
   > - **Kullanıcı Adı:** `admin`
   > - **Şifre:** `admin123`

---

### 2. Frontend Kurulumu
1. Yeni bir terminal penceresi açın ve `frontend` klasörüne gidin:
   ```bash
   cd frontend
   ```
2. Gerekli paketleri yükleyin:
   ```bash
   npm install
   ```
3. React uygulamasını geliştirici modunda başlatın:
   ```bash
   npm run dev
   ```
   *Frontend uygulaması `http://localhost:5173` adresinde çalışacaktır. Vite konfigürasyonu sayesinde backend istekleri otomatik olarak `5000` portuna yönlendirilir.*

---

## 🐙 GitHub'a Yükleme Kılavuzu

Projeyi kendi GitHub hesabınıza yüklemek için aşağıdaki adımları takip edebilirsiniz:

1. Tarayıcınızdan [GitHub](https://github.com) hesabınıza giriş yapın ve yeni bir boş repository (depo) oluşturun (Örn: `tuketici-tercihi-butce-simulatoru`). Depoyu oluştururken README veya .gitignore ekleme seçeneğini işaretlemeyin (projemizde zaten mevcuttur).
2. Projenin ana klasöründe (root dizininde) yeni bir terminal açın ve sırasıyla aşağıdaki komutları çalıştırın:

```bash
# Git deposunu başlatın
git init

# Tüm dosyaları Git takibine ekleyin (.gitignore dışındakiler)
git add .

# İlk commit'i oluşturun
git commit -m "Initial commit: Tuketici Tercihi ve Butce Analiz Platformu tamamlandi"

# Ana dalı anahtarlayın
git branch -M main

# GitHub'daki deponuzla eşleştirin (Kendi depo URL'nizi yazın)
git remote add origin https://github.com/KULLANICI_ADINIZ/DEPO_ADINIZ.git

# Dosyaları GitHub'a gönderin
git push -u origin main
```
