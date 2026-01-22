# Kurumsal Ağ Güvenliği Projesi  
## OSINT ve İzinli Aktif Keşif Tabanlı Firewall Kural Seti Tasarımı

- Öğrenci: Salih Taşkın 
- Numara: 2420191019
- Ders: Güvenlik Duvarı Çözümleri
- Tarih: 13.12.2025
- Hedef Organizasyon: His Promosyon (hispromosyon.com)

---

## 1. Amaç ve Kapsam

Bu çalışmanın amacı, **hispromosyon.com** alan adına ait açık kaynak
(OSINT) verileri ve **kurumdan alınan izin doğrultusunda gerçekleştirilen
aktif servis keşfi (Nmap)** sonuçları kullanılarak;

- hedef organizasyonun dijital ayak izini analiz etmek,
- tespit edilen riskleri ortaya koymak,
- bu riskleri minimize edecek **çok katmanlı firewall mimarisi**
ve **erişim kontrol listesi (ACL)** tasarlamaktır.

Çalışma, **Default Deny**, **Least Privilege** ve **Zero Trust**
prensipleri esas alınarak hazırlanmıştır.

---

## 2. Kurumsal Profil ve Tehdit Yüzeyi

### 2.1 Kurumsal Profil (WHOIS Bulguları)

- Alan Adı: **hispromosyon.com**
- Oluşturulma Tarihi: **23.06.2014**
- Registrar: **IHS Telekom (Türkiye)**
- Domain Durumu: **Active (OK)**
- Name Server’lar:
  - ns1.salinus.com
  - ns2.salinus.com
- Whois Bilgileri: **GDPR Masked**
- DNSSEC: **Unsigned**

Bu bilgiler, firmanın uzun süredir faaliyet gösteren,
Türkiye merkezli ve aktif bir ticari kuruluş olduğunu göstermektedir.
Whois bilgilerinin gizlenmiş olması, sosyal mühendislik riskini azaltan
olumlu bir güvenlik göstergesidir.

DNSSEC kullanılmaması ise potansiyel bir zayıflık olarak değerlendirilmiştir.

---

## 3. OSINT ve Aktif Keşif Bulguları

### 3.1 İzinli Nmap Servis Keşfi

Hedef organizasyondan alınan izin doğrultusunda,
**www.hispromosyon.com (185.48.181.102)** adresine yönelik servis keşfi
gerçekleştirilmiştir.

**Tespit edilen açık servisler:**

| Port | Servis | Durum | Güvenlik Yorumu |
|----|------|------|----------------|
| 21 | FTP | Açık (Anon Login) | **Kritik Risk** |
| 22 | SSH | Açık | Yönetim servisi, internete açık olmamalı |
| 25 | SMTP | Açık | Mail gateway |
| 53 | DNS | Açık | Harici DNS servisi |
| 80 | HTTP | Açık | HTTPS’e yönlendirme mevcut |
| 443 | HTTPS | Açık | Web servisi |
| 110 / 995 | POP3 / POP3S | Açık | Brute-force riski |
| 143 / 993 | IMAP / IMAPS | Açık | Mail erişimi |
| 3306 | MySQL | Açık | **Çok Kritik Risk** |
| 5060 | SIP | Açık | VoIP / potansiyel saldırı yüzeyi |

---

## 4. Risk Analizi (Kritik Bulgular)

### 4.1 Tespit Edilen Başlıca Riskler

- **FTP (21) servisinde anonymous login açık** olması,
  yetkisiz dosya erişimi ve veri sızıntısı riski oluşturmaktadır.
- **MySQL (3306) servisinin internete açık olması**,
  veritabanı saldırıları ve veri ihlali açısından ciddi bir zafiyettir.
- **SSH (22) servisinin genel internete açık olması**,
  brute-force ve yetkisiz erişim riskini artırmaktadır.
- Mail servislerinin doğrudan internete açık olması,
  parola denemeleri ve kimlik avı saldırılarını kolaylaştırabilir.

Bu bulgular, mevcut yapılandırmanın
**segmentasyon ve erişim kontrolü açısından yetersiz** olduğunu göstermektedir.

---

## 5. Varsayımsal Ağ Mimarisi ve Segmentasyon

Tespit edilen servisler ve kurumsal mimari pratikler göz önünde
bulundurularak aşağıdaki yapı önerilmiştir.

### 5.1 Ağ Segmentleri

- **WAN (Untrusted Zone):** İnternet
- **DMZ:** Web ve mail gibi dışa açık servisler
- **LAN (Trusted Zone):** Kurumsal iç ağ ve kritik veriler

### 5.2 IP Segmentasyonu (Önerilen)

| Segment | IP Bloğu | Amaç |
|------|--------|------|
| WAN | Public IP | İnternet |
| DMZ | 10.0.10.0/24 | Web ve mail sunucuları |
| LAN | 192.168.50.0/24 | İç sistemler ve veritabanı |
| MGMT/VPN | 192.168.60.0/24 | Yetkili yönetim erişimi |

---

## 6. Kritik Varlık Envanteri

| Varlık | Zone | Servis | Güvenlik Seviyesi |
|------|----|------|------------------|
| Web Sunucusu | DMZ | 80 / 443 | Yüksek |
| Mail Gateway | DMZ | 25 / 465 / 587 | Orta-Yüksek |
| Mail Access | DMZ | 993 / 995 | Orta |
| Veritabanı Sunucusu | LAN | 3306 | **Kritik** |
| Yönetim Sunucusu | MGMT | 22 | Kritik |
| Kullanıcı İstemciler | LAN | 80 / 443 / 53 | Orta |

---

## 7. Firewall Kural Seti (Önerilen – Default Deny)

Aşağıdaki kurallar, tespit edilen riskleri ortadan kaldırmak
amacıyla yeniden tasarlanmıştır.

| ID | Kaynak | Hedef | Port | Aksiyon | Açıklama |
|---|-------|------|------|--------|---------|
| 1 | Internet | DMZ-Web | 443 | ALLOW | HTTPS web erişimi |
| 2 | Internet | DMZ-Web | 80 | ALLOW | HTTP → HTTPS yönlendirme |
| 3 | Internet | DMZ-Mail | 25,465,587 | ALLOW | SMTP mail trafiği |
| 4 | LAN/VPN | DMZ-Mail | 993,995 | ALLOW | Güvenli mail erişimi |
| 5 | LAN/VPN | DMZ & LAN | 22 | ALLOW | Yetkili SSH yönetimi |
| 6 | Internet | ANY | 21 | DENY | FTP kapatıldı (anon risk) |
| 7 | Internet | ANY | 3306 | DENY | MySQL public erişim engeli |
| 8 | DMZ-Web | LAN-DB | 3306 | ALLOW | Uygulama → DB erişimi |
| 9 | ANY | LAN | ANY | DENY | İç ağ izolasyonu |
| 10 | ANY | ANY | ANY | DENY | Varsayılan güvenlik kuralı |

---

## 8. Güvenlik Değerlendirmesi ve Kazanımlar

- Veritabanı ve yönetim servisleri internetten tamamen izole edilmiştir.
- DMZ – LAN ayrımı ile **lateral movement** riski minimize edilmiştir.
- FTP ve gereksiz servisler kapatılarak saldırı yüzeyi daraltılmıştır.
- Firewall kuralları **Least Privilege** ilkesine uygun hale getirilmiştir.
- Tanımsız tüm trafik **loglanarak** izlenebilirlik sağlanmıştır.

---

## 9. Sonuç

Bu projede, hispromosyon.com alan adına ait
OSINT ve izinli aktif keşif verileri kullanılarak,
mevcut riskler tespit edilmiş ve bu risklere karşı
çok katmanlı bir firewall mimarisi önerilmiştir.

Hazırlanan yapı, gizlilik, bütünlük ve erişilebilirlik
(CIA Triad) prensiplerini dengeleyerek,
kurumsal altyapının güvenliğini artırmayı hedeflemektedir.
