# Admin Panel Használati Útmutató

## 🔐 Admin Bejelentkezés

**Email**: dailyatti.jns@gmail.com  
**Jelszó**: 100milioEURO.

### Bejelentkezési Lépések:
1. Menj a weboldalra
2. Kattints a "Login" gombra
3. Add meg az email címed és jelszavad
4. Bejelentkezés után az "Admin" menüpont megjelenik a navigációban

## 🎵 Admin Panel Funkciók

### 1. Zene Feltöltése (Upload Music)

Az admin panelben 3 fül található:
- **Upload Music** - Új zenék feltöltése
- **Manage Tracks** - Feltöltött zenék kezelése
- **Manage Users** - Felhasználók és előfizetések megtekintése

#### Zene Feltöltési Folyamat:

1. **Track Title** (Szám címe)
   - Add meg a zene címét
   - Pl.: "Ave Maria", "Healing Prayer", "Morning Motivation"

2. **Artist** (Előadó)
   - Add meg az előadó nevét
   - Pl.: "Anna & Josef", "Sacred Choir", stb.

3. **Category** (Kategória)
   - Válassz a 3 kategória közül:
     - **Keresztény Zene** (Christian Music)
     - **Ápoló Zene** (Caregiver Music) - 24 órás ápolóknak
     - **Motivációs Zene** (Motivational Music)

4. **Description** (Leírás) - Opcionális
   - Rövid leírás a zenéről
   - Pl.: "Peaceful melody for meditation and prayer"

5. **Audio File** (Hangfájl) - KÖTELEZŐ
   - Kattints a "Choose File" gombra
   - Válaszd ki a zenefájlt (MP3, WAV, stb.)
   - Maximum méret: ~50MB

6. **Cover Image** (Borítókép) - Opcionális
   - Kattints a "Choose File" gombra
   - Válaszd ki a képet (JPG, PNG)
   - Ajánlott méret: 1000x1000px vagy nagyobb
   - Ha nem töltesz fel képet, alapértelmezett kép jelenik meg

7. **Upload** gomb
   - Kattints a gombra a feltöltés indításához
   - Várj, amíg a feltöltés befejeződik
   - Sikeres feltöltés után megjelenik: "Music uploaded successfully"

### 2. Zenék Kezelése (Manage Tracks)

- Láthatod az összes feltöltött zenét
- Minden zenénél látható:
  - Borítókép
  - Cím
  - Előadó
  - Kategória
  - Törlés gomb (piros kuka ikon)

#### Zene Törlése:
1. Kattints a piros kuka ikonra
2. Erősítsd meg a törlést
3. A zene és a hozzá tartozó fájlok törlődnek

### 3. Felhasználók Kezelése (Manage Users)

- Láthatod az összes regisztrált felhasználót
- Minden felhasználónál látható:
  - Customer ID (Stripe azonosító)
  - User ID (Supabase azonosító)
  - Előfizetés státusza (active, trialing, canceled, stb.)
  - Létrehozás dátuma

## 📊 Adatbázis Struktúra

### Tracks Tábla
- **id**: Egyedi azonosító
- **title**: Zene címe
- **artist**: Előadó neve
- **category**: Kategória (Keresztény/Ápoló/Motivációs)
- **genre**: Műfaj (ugyanaz mint a kategória)
- **description**: Leírás
- **audio_url**: Hangfájl URL
- **cover_image_url**: Borítókép URL
- **created_at**: Létrehozás időpontja

## 🎨 Támogatott Fájlformátumok

### Hangfájlok:
- MP3 (ajánlott)
- WAV
- M4A
- OGG
- FLAC

### Képfájlok:
- JPG/JPEG (ajánlott)
- PNG
- WebP

## ⚠️ Fontos Tudnivalók

1. **Feltöltési Idő**
   - Nagy fájlok feltöltése több percet is igénybe vehet
   - Ne zárd be a böngészőt feltöltés közben!

2. **Fájlméretek**
   - Hangfájlok: max ~50MB
   - Képek: max ~5MB

3. **Borítóképek**
   - Mindig tölts fel borítóképet a zenékhez
   - Így szebb lesz az oldal megjelenése
   - Ajánlott méret: négyzet alakú (1:1 arány)

4. **Kategóriák**
   - Minden zene pontosan 1 kategóriába tartozik
   - Válaszd ki a legmegfelelőbb kategóriát

5. **Törlés**
   - A törlés végleges és visszavonhatatlan!
   - A fájlok is törlődnek a szerverről

## 🔧 Hibaelhárítás

### "Error uploading music"
- Ellenőrizd az internetkapcsolatot
- Győződj meg róla, hogy a fájlok nem túl nagyok
- Próbáld újra

### Nem látom az Admin menüpontot
- Ellenőrizd, hogy be vagy-e jelentkezve
- Ellenőrizd, hogy a helyes email címmel jelentkeztél be (dailyatti.jns@gmail.com)
- Frissítsd az oldalt (F5)

### A feltöltött zene nem jelenik meg
- Várj néhány másodpercet
- Frissítsd az oldalt
- Ellenőrizd a "Manage Tracks" fülön

### A kép nem jelenik meg
- Ellenőrizd, hogy a kép formátuma támogatott-e
- Próbálj kisebb méretű képet feltölteni
- Használj JPG vagy PNG formátumot

## 📱 Mobil Használat

Az admin panel mobilon is használható:
- Minden funkció elérhető
- Fájlok feltöltése működik
- Érintéssel működik a törlés

## 🎯 Tippek

1. **Minőségi Hangfájlok**
   - Használj jó minőségű MP3-at (320kbps vagy magasabb)
   - Ellenőrizd a hangerőt feltöltés előtt

2. **Szép Borítóképek**
   - Használj professzionális képeket
   - Kerüld a túl sötét vagy túl világos képeket
   - Négyzet alakú képek a legjobbak

3. **Leírások**
   - Írj rövid, de informatív leírásokat
   - Segít a felhasználóknak megérteni a zene hangulatát

4. **Kategorizálás**
   - Légy következetes a kategóriák használatában
   - Keresztény zene = vallásos tartalom
   - Ápoló zene = nyugtató, gyógyító
   - Motivációs zene = energikus, inspiráló

## 📞 Támogatás

Ha bármilyen problémád van:
1. Ellenőrizd ezt az útmutatót
2. Nézd meg a böngésző konzolt (F12)
3. Ellenőrizd a Supabase Dashboard-ot: https://supabase.com/dashboard/project/gbnhptcfczxzvdketfem

---

**Utolsó frissítés**: 2025. október 3.  
**Verzió**: 1.0
