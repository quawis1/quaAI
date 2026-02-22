# Haber Doğruluk Analizi

Bir haberin doğruluğunu birden fazla yapay zeka ile ölçen web uygulaması. Hepsi **tamamen ücretsiz** (kredi kartı gerekmez). Haber metnini girdiğinizde **internetten arama yapılır**, arama sonuçları modellere verilir ve haber bu sonuçlara göre doğrulanır. Model isimleri gösterilmez.

## Özellikler

- **İnternet doğrulama:** Haber metninden otomatik arama yapılır (Serper API); sonuçlar yapay zekalara gönderilir, haber bu sonuçlarla karşılaştırılarak puanlanır.
- **Metin girişi:** Haber metnini doğrudan yapıştırın.
- **Doğruluk yüzdesi:** Haber, internet arama sonuçlarına göre tek bir doğruluk yüzdesiyle değerlendirilir.
- **Not:** Serper API anahtarı yoksa arama yapılmaz; modeller sadece kendi bilgileriyle değerlendirir.

## Kurulum

1. Bağımlılıkları yükleyin:
   ```bash
   npm install
   ```

2. API anahtarlarını ayarlayın (hepsi ücretsiz, kredi kartı yok):
   - `.env.example` dosyasını `.env.local` olarak kopyalayın.
   - Aşağıdaki anahtarları alıp `.env.local` içine yazın:
     - **Serper (internet doğrulama, ücretsiz kota):** [serper.dev](https://serper.dev) → `SERPER_API_KEY`
     - **Groq:** [console.groq.com/keys](https://console.groq.com/keys) → `GROQ_API_KEY`

3. Geliştirme sunucusunu başlatın:
   ```bash
   npm run dev
   ```

4. Tarayıcıda [http://localhost:3000](http://localhost:3000) adresine gidin.

## Kullanım

- "Haber metni" alanına haberi yapıştırın.
- "Doğruluğu kontrol et" butonuna tıklayın.
- **Doğruluk yüzdesi** ve genel doğruluk görüntülenir.

## Sorun giderme

| Hata | Ne yapmalı? |
|------|-------------|
| **Metin girin (görsel desteklenmez)** | Bu modeller sadece metin kabul eder. Haber metnini yazın. |
| **API anahtarı tanımlı değil** | İlgili serviste hesap açıp API key oluşturun, `.env.local` içine ekleyin. |

`.env.local` içinde boşluk veya tırnak olmamalı. Örnek: `GROQ_API_KEY=gsk_...`

## Teknolojiler

- **Next.js 14** (App Router), **React 18**, **Tailwind CSS**
- İki ücretsiz metin modeli (isimler uygulama arayüzünde gösterilmez)
