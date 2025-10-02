# Instagram Integration - Komplett Guide

## 📱 Krav

Instagram kräver att du har ett **Business-konto** eller **Creator-konto** för att kunna publicera via API. Personliga konton fungerar INTE för automatisk publicering.

## 🔄 Uppgradera till Business-konto

Om du har ett personligt Instagram-konto måste du först uppgradera det:

1. Öppna Instagram-appen på din mobil
2. Gå till din profil → Inställningar (⚙️)
3. Välj "Konto"
4. Välj "Byt till professionellt konto"
5. Välj "Business" eller "Skapare"
6. Följ instruktionerna för att slutföra

**OBS**: Du måste ha ett Facebook-konto och koppla det till ditt Instagram Business-konto.

## 🔗 Koppla Instagram till Facebook

1. Gå till Instagram-appen
2. Inställningar → Konto → Kopplade konton
3. Välj Facebook och logga in
4. Följ instruktionerna för att koppla kontona

## 🛠️ Skapa Facebook App

### 1. Gå till Facebook Developers

Besök: https://developers.facebook.com/

### 2. Skapa ny app

1. Klicka på "My Apps" → "Create App"
2. Välj "Business" som use case
3. Fyll i appinformation:
   - **App Name**: SwipeEdit (eller valfritt namn)
   - **App Contact Email**: Din e-post
4. Klicka "Create App"

### 3. Lägg till Instagram Graph API

1. I din app dashboard, klicka "Add Product"
2. Hitta "Instagram Graph API" och klicka "Set Up"
3. Följ guiden för grundläggande konfiguration

### 4. Konfigurera OAuth

1. Gå till Settings → Basic
2. Kopiera **App ID** och **App Secret**
3. Lägg till i `server/.env`:
   ```env
   INSTAGRAM_APP_ID=your-app-id-here
   INSTAGRAM_APP_SECRET=your-app-secret-here
   ```

4. Under "Settings → Basic", scrolla ner till "App Domains"
   - Lägg till: `localhost` (för utveckling)

5. Gå till "Products → Instagram → Basic Display" (eller "Instagram Graph API")
6. Under "Valid OAuth Redirect URIs", lägg till:
   ```
   http://localhost:3001/api/social/instagram/callback
   ```
7. Spara ändringar

### 5. Lägg till Test Users (för utveckling)

1. Gå till "Roles → Roles"
2. Under "Instagram Testers", lägg till ditt Instagram-konto
3. Öppna Instagram-appen, gå till Inställningar → Apps and Websites → Tester Invites
4. Acceptera inbjudan från din app

## 🔐 Få Access Token

### Metod 1: Via SwipeEdit-appen (Rekommenderat)

När du har konfigurerat allt:

1. Starta SwipeEdit (både frontend och backend)
2. Logga in på SwipeEdit
3. Gå till Inställningar → Sociala konton
4. Klicka "Anslut Instagram"
5. Du kommer att omdirigeras till Facebook/Instagram för att godkänna
6. Godkänn behörigheterna
7. Du omdirigeras tillbaka till SwipeEdit med anslutet konto!

### Metod 2: Manual OAuth-flow (För testning)

1. Öppna denna URL i webbläsaren (ersätt `YOUR_APP_ID`):
   ```
   https://api.instagram.com/oauth/authorize?client_id=YOUR_APP_ID&redirect_uri=http://localhost:3001/api/social/instagram/callback&scope=instagram_basic,instagram_content_publish&response_type=code&state=test
   ```

2. Logga in och godkänn
3. Du omdirigeras till callback-URL med en code i URL:en
4. Backend kommer automatiskt hantera token-exchange

## 🎯 Testa din integration

### 1. Kolla att backend körs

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

### 2. Anslut ditt Instagram-konto

Via SwipeEdit-appen:
- Gå till Inställningar → Sociala konton
- Klicka "Anslut Instagram"

### 3. Skapa och publicera ett testinlägg

1. Gå till "Foto" eller "Hem"
2. Skapa ett nytt projekt
3. Lägg till en bild (Instagram kräver minst en bild)
4. Skriv caption-text
5. Välj Instagram som plattform
6. Klicka "Publicera nu" eller "Schemalägg"

## ⚠️ Vanliga problem

### "Invalid OAuth Redirect URI"

**Problem**: Redirect URI matchar inte det du konfigurerat i Facebook App.

**Lösning**:
- Kontrollera att `http://localhost:3001/api/social/instagram/callback` finns under "Valid OAuth Redirect URIs"
- Se till att `INSTAGRAM_REDIRECT_URI` i `server/.env` matchar exakt

### "Instagram account is not a Business account"

**Problem**: Ditt Instagram-konto är inte uppgraderat till Business.

**Lösning**:
- Följ stegen ovan för att uppgradera till Business-konto
- Koppla kontot till en Facebook-sida

### "Token has expired"

**Problem**: Instagram access tokens är giltiga i 60 dagar.

**Lösning**:
- SwipeEdit hanterar automatisk token-refresh
- Om det misslyckas, koppla från och anslut igen via Inställningar

### "Cannot publish to Instagram"

**Problem**: Instagram har strikta krav för publicering via API.

**Kontrollera**:
- ✅ Bilden är mellan 320px och 1080px bred
- ✅ Bildformatet är JPG eller PNG
- ✅ Aspect ratio är mellan 4:5 och 1.91:1
- ✅ Din app har godkända permissions

## 📊 Instagram API-begränsningar

Instagram Graph API har vissa begränsningar:

- **Rate limits**: Max 200 API-anrop per timme per användare
- **Mediaformat**: Endast bilder och video (IGTV, Reels via separata endpoints)
- **Stories**: Kräver separata permissions och endpoints
- **Direktmeddelanden**: Inte tillgängligt via API
- **Kommentarer/Likes**: Begränsat för automatiserade konton

## 🔒 Säkerhet

- **Spara aldrig** access tokens i publika repositories
- **Använd miljövariabler** för alla credentials
- **Implementera token refresh** för long-lived tokens
- **Logga aldrig** tokens i console eller logs

## 🚀 Flytta till produktion

När du är redo att publicera appen:

1. **App Review**: Skicka in din app för Facebook App Review
   - Gå till "App Review" i din Facebook App
   - Begär permissions: `instagram_basic`, `instagram_content_publish`
   - Förklara hur din app ska användas

2. **Uppdatera redirect URIs** till din produktions-URL:
   ```
   https://your-domain.com/api/social/instagram/callback
   ```

3. **Uppdatera miljövariabler** i produktion:
   ```env
   INSTAGRAM_REDIRECT_URI=https://your-domain.com/api/social/instagram/callback
   CLIENT_URL=https://your-domain.com
   ```

4. **Testa grundligt** innan du går live

## 📚 Resurser

- [Instagram Graph API Docs](https://developers.facebook.com/docs/instagram-api)
- [Instagram Business Account Guide](https://help.instagram.com/502981923235522)
- [Content Publishing Guide](https://developers.facebook.com/docs/instagram-api/guides/content-publishing)

## 🆘 Behöver du hjälp?

Om du stöter på problem:

1. Kontrollera loggarna i backend (`server/`)
2. Verifiera att alla miljövariabler är korrekta
3. Testa OAuth-flödet manuellt med curl
4. Se Facebook App Dashboard för felmeddelanden

**Lycka till med din Instagram-integration! 🎉**