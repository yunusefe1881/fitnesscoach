# Fitness Eğitmen ve Öğrenci Takip Platformu

## Proje Özeti

Fitness eğitmenleri ile öğrencileri arasındaki program yönetimini,
iletişimi ve gelişim takibini kolaylaştıran modern, duyarlı (responsive)
bir web uygulaması geliştirilecektir.

Platform iki kullanıcı rolüne sahip olacaktır: **Eğitmen** ve
**Öğrenci**. Eğitmenler öğrencilerini yönetebilecek, kişiye özel
antrenman ve beslenme programları hazırlayabilecek ve öğrencilerinin
gelişimini takip edebilecektir. Öğrenciler ise kendilerine atanan
programları görüntüleyebilecek, antrenmanlarını ve öğünlerini takip
edebilecek, ölçümlerini kaydedebilecek ve eğitmenleriyle iletişim
kurabilecektir.

## Kullanıcı Rolleri ve Temel İşlevler

### Eğitmen

-   Öğrenci ekleme, listeleme ve profillerini yönetme
-   Öğrenciye özel antrenman programları oluşturma
-   Egzersizleri set, tekrar, ağırlık, dinlenme süresi ve açıklama
    bilgileriyle tanımlama
-   Öğrenciye özel beslenme planları ve öğünler oluşturma
-   Öğrencilerin antrenman tamamlama durumlarını takip etme
-   Kilo ve vücut ölçülerindeki değişimleri inceleme
-   Gelişim grafiklerini görüntüleme
-   Öğrenci profillerine yalnızca eğitmenin görebileceği özel notlar
    ekleme
-   Öğrencilerle mesajlaşma

### Öğrenci

-   Kişisel kontrol panelini görüntüleme
-   Kendisine atanan günlük ve haftalık antrenman programlarını takip
    etme
-   Egzersizleri tamamlandı olarak işaretleme
-   Beslenme planını ve öğünleri görüntüleme, öğünleri tamamlandı olarak
    işaretleme
-   Kilo ve vücut ölçülerini kaydetme
-   Geçmiş ölçümlerini ve gelişim grafiklerini inceleme
-   Eğitmeniyle mesajlaşma

## Takip Edilecek Veriler

-   **Antrenman:** Program adı, gün, egzersiz, set, tekrar, ağırlık,
    dinlenme süresi ve açıklama
-   **Beslenme:** Öğün kategorisi, yiyecekler, miktarlar, kalori,
    protein, karbonhidrat ve yağ
-   **Vücut ölçüleri:** Kilo, bel, göğüs, kol, bacak ve kalça çevresi
-   **Gelişim:** Kilo değişimi, ölçüm geçmişi, antrenman geçmişi ve
    haftalık tamamlama oranı

## Tasarım ve Kullanıcı Deneyimi

-   Varsayılan tema koyu (Dark Mode) olacaktır.
-   Ana renkler siyah, koyu gri ve antrasit; vurgu rengi yeşil veya
    turuncu olacaktır.
-   Modern, sade ve profesyonel bir SaaS arayüzü kullanılacaktır.
-   Kartlar, grafikler, ilerleme göstergeleri ve tutarlı ikonlar tercih
    edilecektir.
-   Uygulama masaüstü, tablet ve mobil cihazlara uyumlu olacaktır.
-   Formlar, menüler, butonlar ve sayfa geçişleri işlevsel olacaktır.

## Teknik Yaklaşım ve Veri Saklama

İlk sürümde sunucu taraflı veritabanı veya SQL kullanılmayacaktır.
Veriler tarayıcıdaki **LocalStorage** aracılığıyla saklanacak ve sayfa
yenilendiğinde korunacaktır.

-   Örnek/demo veriler sağlanacaktır.
-   Ekleme, görüntüleme, güncelleme ve silme (CRUD) işlemleri
    çalışacaktır.
-   LocalStorage işlemleri arayüz bileşenlerinden ayrı bir veri erişim
    katmanında tutulacaktır.
-   İş mantığı ile arayüz kodu birbirinden ayrılacaktır.
-   Mimari, ileride MySQL veya başka bir SQL veritabanına geçişi
    kolaylaştıracak şekilde hazırlanacaktır.

> **Not:** LocalStorage yalnızca ilk prototip içindir. Gerçek kullanıcı
> hesapları, farklı cihazlar arasında veri paylaşımı ve güvenli
> mesajlaşma için ileride sunucu ve veritabanı altyapısı gerekecektir.

## Geliştirme Öncelikleri

1.  Mevcut proje klasörünü incelemek ve düzenli bir dosya yapısı
    oluşturmak
2.  Tasarım sistemini ve ortak arayüz bileşenlerini hazırlamak
3.  Eğitmen ve öğrenci arayüzlerini oluşturmak
4.  Öğrenci yönetimini geliştirmek
5.  Antrenman ve beslenme programlarını oluşturmak ve takip etmek
6.  Kilo, ölçüm ve gelişim grafiklerini eklemek
7.  Özel notlar ve mesajlaşma arayüzünü geliştirmek
8.  LocalStorage veri katmanını entegre etmek
9.  Tüm işlemleri, sayfaları ve mobil görünümü test etmek

## İleride Eklenebilecek Özellikler

-   Eğitmenin öğrenciye özel davet kodu oluşturması
-   Öğrencinin fiziksel gelişim fotoğraflarını tarih bazında eklemesi
-   Geçmiş antrenmanlarda kullanılan ağırlık, set ve tekrarların
    incelenmesi
-   SQL veritabanı ve sunucu tabanlı kullanıcı hesaplarına geçiş

## Projenin Hedefi

İlk sürümün hedefi; temel özellikleri gerçekten çalışan, verileri
tarayıcıda saklayan, modern ve mobil uyumlu bir prototip ortaya
çıkarmaktır. Kod yapısı ileride daha kapsamlı, çevrimiçi ve çok
kullanıcılı bir fitness takip platformuna dönüştürülebilecek şekilde
düzenlenmelidir.
