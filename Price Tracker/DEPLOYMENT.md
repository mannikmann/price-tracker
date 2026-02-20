# PriceTracker – Deployment-Anleitung

## Schritt 1: SerpAPI-Key holen (kostenlos, 2 Minuten)

1. Gehe zu **https://serpapi.com** → kostenlos registrieren
2. Im Dashboard: **API Key** kopieren
3. Free-Tier: **100 Suchen/Monat kostenlos** (reicht für Tests und kleine Teams)

---

## Schritt 2: Code auf GitHub hochladen (kein Terminal nötig)

1. Gehe zu **https://github.com** → Neues Repository erstellen (z.B. `price-tracker`)
2. Klick auf **"Add file" → "Upload files"**
3. Den gesamten `Price Tracker`-Ordner per **Drag & Drop** hochladen
4. Klick auf **"Commit changes"**

---

## Schritt 3: Auf Vercel deployen

1. Gehe zu **https://vercel.com** → kostenlos mit GitHub anmelden
2. Klick auf **"Add New Project"** → dein `price-tracker` Repository auswählen
3. Vercel erkennt Next.js automatisch → **"Deploy"** klicken
4. Nach ~1 Minute: deine App läuft unter `https://price-tracker-xxx.vercel.app`

---

## Schritt 4: API-Key in Vercel eintragen

1. In deinem Vercel-Projekt: **Settings → Environment Variables**
2. Name: `SERPAPI_API_KEY`
3. Value: dein kopiierter API-Key
4. Klick **Save** → Vercel baut automatisch neu

---

## Was die App dann kann

- **Produkt eingeben** → Live-Suche aus 40+ Produkten
- **"Preise aktualisieren"** → Google Shopping findet den günstigsten Preis, egal wo das Produkt verfügbar ist
- **Produktbild** wird automatisch von Google Shopping gezogen
- **Direkter Link** zum günstigsten Shop
- **Compliance** (>3.000€): 3 Händler werden automatisch verglichen
- **Excel-Export** als .xlsx
- **Daten persistent** im Browser-LocalStorage gespeichert

---

## Ohne API-Key (Fallback-Modus)

Die App funktioniert auch ohne Key – dann erscheinen Such-Links zu:
- Google Shopping
- Geizhals
- idealo
- Amazon
- Alternate

Der Nutzer klickt selbst durch und trägt den Preis manuell ein.

---

## Lokaler Test (optional, braucht Node.js)

```bash
cd "Price Tracker"
npm install
cp .env.example .env.local
# SERPAPI_API_KEY in .env.local eintragen
npm run dev
# → http://localhost:3000
```
