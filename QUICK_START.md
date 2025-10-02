# SwipeEdit - Snabbstartsguide

## 🚀 Kom igång på 5 minuter

### 1. Installera Dependencies

```bash
# Installera frontend dependencies
npm install

# Installera backend dependencies
cd server
npm install
cd ..
```

### 2. Konfigurera Miljövariabler

#### Frontend (.env)
```bash
cp .env.example .env
```

Standardinställningarna fungerar för utveckling. Ändra inget om du inte behöver.

#### Backend (server/.env)
```bash
cp server/.env.example server/.env
```

**Viktig ändring:**
Öppna `server/.env` och ändra JWT_SECRET till något unikt:
```env
JWT_SECRET=din-hemliga-nyckel-här-använd-något-starkt
```

### 3. Starta Applikationen

Öppna **två terminals**:

#### Terminal 1 - Backend
```bash
cd server
npm run dev
```

Du ska se:
```
✅ Database initialized
✅ Post scheduler started
🚀 Server running on port 3001
```

#### Terminal 2 - Frontend
```bash
npm run dev
```

Frontend startar på: http://localhost:5173

### 4. Skapa ett Konto

1. Gå till http://localhost:5173
2. Klicka "Registrera"
3. Fyll i dina uppgifter
4. Du är nu inloggad!

## 📱 Anslut Instagram (valfritt)

### Snabb version:
1. **Uppgradera till Business**: Instagram app → Inställningar → Byt till professionellt konto
2. **Skapa Facebook App**: https://developers.facebook.com/ → Create App
3. **Lägg till Instagram API**: I din app → Add Product → Instagram Graph API
4. **Konfigurera OAuth**:
   - Lägg till redirect URI: `http://localhost:3001/api/social/instagram/callback`
   - Kopiera App ID och App Secret till `server/.env`
5. **Anslut i SwipeEdit**: Inställningar → Sociala konton → Anslut Instagram

### Detaljerad guide:
Se [INSTAGRAM_SETUP.md](./INSTAGRAM_SETUP.md) för komplett guide.

## 🎨 Vad kan du göra nu?

### Utan sociala medier-konton:
- ✅ Skapa och redigera projekt
- ✅ Använda mallar
- ✅ Designa innehåll
- ✅ Schemalägga inlägg (sparas lokalt)
- ✅ Se kalendervy

### Med anslutet Instagram-konto:
- ✅ Publicera inlägg direkt till Instagram
- ✅ Schemalägg inlägg för automatisk publicering
- ✅ Se grundläggande statistik
- ✅ Hantera flera inlägg samtidigt

## 🔧 Felsökning

### Backend startar inte
```bash
# Kontrollera att port 3001 är ledig
# Windows:
netstat -ano | findstr :3001

# Om upptagen, ändra PORT i server/.env
```

### Frontend visar fel
```bash
# Kontrollera att backend körs först
# Verifiera att VITE_API_URL pekar på rätt port (3001)
```

### Databas-fel
```bash
# Radera databasen och starta om
rm -rf server/data
cd server
npm run dev
```

### Kan inte ansluta Instagram
- Se [INSTAGRAM_SETUP.md](./INSTAGRAM_SETUP.md)
- Kontrollera att redirect URI matchar exakt
- Verifiera att du har Business-konto

## 📚 Nästa Steg

1. **Utforska applikationen**
   - Testa olika vyer och funktioner
   - Skapa projekt och mallar

2. **Anslut social media** (valfritt)
   - Börja med Instagram
   - Lägg till fler plattformar efter behov

3. **Skapa innehåll**
   - Designa i editorn
   - Schemalägg inlägg
   - Publicera!

4. **Läs dokumentationen**
   - [README.md](./README.md) - Fullständig guide
   - [INSTAGRAM_SETUP.md](./INSTAGRAM_SETUP.md) - Instagram-specifikt
   - [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md) - Teknisk översikt

## 💡 Tips

- **Gästläge**: Du kan använda appen utan att skapa konto (begränsad funktionalitet)
- **Auto-save**: Projekt sparas automatiskt
- **Keyboard shortcuts**: Använd Ctrl+S för att spara manuellt
- **Preview**: Alla vyer har preview-läge

## 🆘 Behöver hjälp?

1. Kolla [README.md](./README.md) för detaljerad dokumentation
2. Sök i [INSTAGRAM_SETUP.md](./INSTAGRAM_SETUP.md) för Instagram-problem
3. Kontrollera backend-logs för felmeddelanden
4. Öppna ett issue på GitHub

**Lycka till med SwipeEdit! 🎉**