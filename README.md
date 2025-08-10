# Claude-Chatbot-Over-Chat-Completion-API

> 🌐 **Dil**: **Türkçe** | [English](README_EN.md)

Modern web tabanlı Claude AI chatbot uygulaması. Anthropic'in Claude API'sını kullanarak akıllı sohbet deneyimi sunar ve tüm konuşmaları MySQL veritabanında saklar.

## 🚀 Özellikler

- **Claude AI Entegrasyonu**: Anthropic'in gelişmiş Claude modeli ile doğal dil işleme
- **Chat Geçmişi**: Tüm konuşmalar MySQL veritabanında saklanır
- **Çoklu Konuşma Yönetimi**: Birden fazla chat oturumu oluşturma ve yönetme
- **Token Kullanım Takibi**: API kullanım istatistikleri ve maliyet hesaplama
- **Modern Arayüz**: Responsive ve kullanıcı dostu web arayüzü
- **Real-time Chat**: Anlık mesajlaşma deneyimi

## 📋 Gereksinimler

- **Node.js**: v20.16.0 veya üzeri
- **MySQL**: 8.0+ (yerel veya uzak sunucu)
- **Anthropic API Key**: Claude API erişimi için

## 🛠️ Kurulum

### 1. Projeyi İndirin
```bash
git clone <repository-url>
cd Claude-Chatbot-Over-Chat-Completion-API
```

### 2. Bağımlılıkları Yükleyin
```bash
npm install
```

### 3. Ortam Değişkenlerini Yapılandırın
`.env` dosyasını oluşturun ve aşağıdaki bilgileri ekleyin:
```env
# Anthropic API
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# MySQL Database
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=chatbot_db
DB_PORT=3306
```

### 4. MySQL Veritabanını Oluşturun
MySQL sunucunuzda aşağıdaki tabloları oluşturun:

#### Users Tablosu
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100),
    email VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Conversations Tablosu
```sql
CREATE TABLE conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    title VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
```

#### Messages Tablosu
```sql
CREATE TABLE messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    conversation_id INT NOT NULL,
    role ENUM('user', 'assistant') NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id)
);
```

#### Token Usage Tablosu
```sql
CREATE TABLE token_usage (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    input_tokens INT DEFAULT 0,
    output_tokens INT DEFAULT 0,
    total_cost DECIMAL(10,4) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);
```

### 5. Uygulamayı Başlatın
```bash
npm start
```

Uygulama `http://localhost:3000` adresinde çalışacaktır.

## 📁 Proje Yapısı

```
MYCLAUDEAPI/
├── db/
│   ├── chatManager.js      # Chat yönetimi fonksiyonları
│   └── mySQLis.js         # MySQL bağlantı işlemleri
├── js/
│   └── chat.js            # Frontend chat mantığı
├── node_modules/          # NPM bağımlılıkları
├── public/
│   └── icon.png          # Uygulama ikonu
├── services/
│   └── anthropicAPI.js   # Claude API entegrasyonu
├── styles/               # CSS dosyaları
├── .env                  # Ortam değişkenleri
├── .gitignore           # Git ignore kuralları
├── example.env          # Örnek ortam değişkenleri
├── index.html           # Ana HTML dosyası
├── index.js             # Ana sunucu dosyası
├── package.json         # NPM yapılandırması
└── package-lock.json    # NPM kilit dosyası
```

## 🔧 Yapılandırma

### API Ayarları
`services/anthropicAPI.js` dosyasında Claude model parametrelerini değiştirebilirsiniz:
- Model versiyonu
- Maksimum token sayısı
- Temperature değeri

### Veritabanı Ayarları
`db/mySQLis.js` dosyasında MySQL bağlantı parametrelerini özelleştirebilirsiniz.

## 💾 Veritabanı Şeması

### Tablolar
- **users**: Kullanıcı bilgileri
- **conversations**: Chat oturumları
- **messages**: Tüm mesajlar (kullanıcı ve asistan)
- **token_usage**: API kullanım istatistikleri ve maliyet takibi

### İlişkiler
- Kullanıcılar → Konuşmalar (1:N)
- Konuşmalar → Mesajlar (1:N)
- Kullanıcılar → Token Kullanımı (1:N)

## 🎯 Kullanım

1. **Yeni Konuşma**: Ana sayfada yeni chat başlatın
2. **Mesaj Gönderme**: Text alanına mesajınızı yazın ve Enter'a basın
3. **Chat Geçmişi**: Önceki konuşmalarınıza sol panelden erişin
4. **Token İstatistikleri**: Kullanım bilgilerinizi görüntüleyin

## 🔒 Güvenlik

- API anahtarları `.env` dosyasında güvenli şekilde saklanır
- Veritabanı bağlantıları parametrized query'ler kullanır
- Kullanıcı girişleri sanitize edilir

## 📊 İstatistikler

Uygulama aşağıdaki metrikleri takip eder:
- Günlük token kullanımı
- API maliyeti hesaplama
- Konuşma sayıları
- Mesaj istatistikleri

## 🚧 Geliştirme

### Development Mode
```bash
npm run dev
```

### Bağımlılıklar
- **@anthropic-ai/sdk**: Claude API entegrasyonu
- **mysql2**: MySQL veritabanı bağlantısı
- **express**: Web sunucu framework
- **cors**: Cross-origin resource sharing
- **dotenv**: Ortam değişkenleri yönetimi

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit yapın (`git commit -m 'Add amazing feature'`)
4. Branch'i push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 🆘 Sorun Giderme

### Yaygın Sorunlar

1. **API Key Hatası**: `.env` dosyasında doğru Anthropic API key'inin olduğundan emin olun
2. **Database Connection**: MySQL servisinin çalıştığından ve bağlantı bilgilerinin doğru olduğundan emin olun
3. **Port Çakışması**: 3000 portu kullanımdaysa, `index.js` dosyasından port numarasını değiştirin

### Debug
Konsol loglarını kontrol edin ve hata mesajlarını inceleyin. MySQL ve Node.js servislerinin çalıştığından emin olun.

## 📞 İletişim

Sorularınız için issue açabilir veya pull request gönderebilirsiniz.

---

**Not**: Bu uygulama eğitim amaçlı geliştirilmiştir. Üretim ortamında kullanmadan önce güvenlik testlerini yapmanız önerilir.