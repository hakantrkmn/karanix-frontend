# Karanix Frontend

Dashboard haritada aktif olan operasyonların rotaları, yolcuları ve heartbeat gönderen araçlar gözüküyor. Tek bir operasyona bakılmak istenirse operationsdan seçilebilir. Araçların rotaları geçmiş heartbeatler ile gösteriliyor. Buna dair bir şey söylenmediği için bu şekilde bıraktım.
Proje mobil responsive. operasyon başlatmak için dev sekmesi ekledim.
## Kurulum

```bash
npm install
```

## Ortam Değişkenleri

Proje kök dizininde `.env.local` dosyası oluşturun:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key_here
NEXT_PUBLIC_API_URL=http://localhost:3001
```

## Çalıştırma

```bash
npm run dev
```

Uygulama `http://localhost:3000` adresinde çalışacaktır.

## Özellikler

### Dashboard (`/dashboard`)
- Canlı harita ile araç ve yolcu konumları
- Aktif operasyon istatistikleri
- Kenar çubuğu ile hızlı navigasyon

### Operasyon Listesi (`/dashboard/operations`)
- Bugün/Yarın/Tümü filtreleme
- Operasyon durumları ve check-in istatistikleri
- Operasyon detay sayfasına yönlendirme

### Operasyon Detayı (`/dashboard/operations/[id]`)
- **Manifest:** Yolcu listesi, pickup noktaları, check-in durumları
- **Harita:** 
  - Mavi marker'lar: Yolcu pickup noktaları
  - Kırmızı marker: Araç konumu (gerçek zamanlı güncellenir)
- Check-in butonları ile yolcu kaydı

### Bildirimler (`/dashboard/notifications`)
- Operasyon uyarıları
- Check-in oranı düşük uyarıları

### Giriş (`/login`)
- Username/Password ile giriş
- JWT token tabanlı yetkilendirme

## Kullanılan API Endpoints

- `GET /api/operations?date=YYYY-MM-DD&status=active|planned` - Operasyon listesi
- `GET /api/operations/:id` - Operasyon detayı
- `POST /api/pax/:id/checkin` - Check-in işlemi
- `GET /api/vehicles/:id/history` - Araç geçmişi
- `GET /api/locations` - Lokasyon listesi
- `GET /api/notifications` - Bildirimler
- `POST /api/auth/login` - Giriş

## WebSocket Events

Frontend, Socket.IO ile gerçek zamanlı güncellemeleri alır:

- `vehicles` - Global araç konum güncellemeleri
- `vehicle:{vehicleId}:position` - Belirli aracın konumu
- `operation:{operationId}` - Operasyon güncellemeleri
- `operation:{operationId}:vehicle_position` - Operasyona özel araç konumu

## Test Senaryoları

### 1. Harita ve Araç Takibi
1. Dashboard'a gidin
2. Haritada araç ikonunun göründüğünü kontrol edin
3. Araç konumunun gerçek zamanlı güncellendiğini doğrulayın

### 2. Check-in İşlemi
1. Operasyon listesinden bir operasyon seçin
2. Manifest'te bir yolcu için "Check-in" butonuna tıklayın
3. Yolcu statüsünün "checked_in" olarak değiştiğini kontrol edin
4. Check-in sayacının arttığını doğrulayın

### 3. Operasyon Filtreleme
1. Operasyon listesinde "Today", "Tomorrow", "All" filtrelerini test edin
2. Her filtrede doğru operasyonların gösterildiğini kontrol edin

### 4. Pickup Noktaları
1. Operasyon detay sayfasında haritayı kontrol edin
2. Mavi marker'ların yolcu pickup noktalarını gösterdiğini doğrulayın

## Sorun Giderme

### Google Maps Yüklenmiyor
- `.env.local` dosyasında `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` değişkenini kontrol edin
- Google Cloud Console'da "Maps JavaScript API" servisinin etkin olduğunu kontrol edin
- Tarayıcı konsolunda hata mesajlarını kontrol edin

### WebSocket Bağlantı Hatası
- Backend servisinin çalıştığından emin olun
- `.env.local` dosyasında `NEXT_PUBLIC_API_URL` değişkenini kontrol edin

### API İstekleri Başarısız
- Login sayfasından giriş yaptığınızdan emin olun
- Tarayıcı localStorage'ında `token` değerinin olduğunu kontrol edin

### Araç Konumu Güncellenmiyor
- WebSocket bağlantısının aktif olduğunu kontrol edin (tarayıcı konsolunda)
- Operasyon detay sayfasında doğru operasyon ID'sinin kullanıldığını kontrol edin
