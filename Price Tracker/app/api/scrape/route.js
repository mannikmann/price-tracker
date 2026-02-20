// ─────────────────────────────────────────────────────────────────
// app/api/scrape/route.js
// SerpAPI Google Shopping – sucht Preise für ein Produkt
// wie ein Mensch es auf Google tun würde
// ─────────────────────────────────────────────────────────────────

import { NextResponse } from 'next/server';
import { buildSearchLinks } from '@/lib/data';

export const maxDuration = 30; // Vercel Pro: bis 300s; Hobby: 10s

export async function POST(request) {
  const { productName } = await request.json();

  if (!productName?.trim()) {
    return NextResponse.json({ error: 'Produktname fehlt' }, { status: 400 });
  }

  const apiKey = process.env.SERPAPI_API_KEY;

  // ── Kein API-Key: Fallback auf Such-Links ────────────────────────
  if (!apiKey || apiKey === 'dein_api_key_hier_eintragen') {
    return NextResponse.json({
      success: false,
      fallback: true,
      message: 'Kein SerpAPI-Key konfiguriert – Such-Links als Fallback.',
      vendors: buildSearchLinks(productName),
      netPrice: null,
      thumbnail: null,
    });
  }

  // ── SerpAPI Google Shopping ──────────────────────────────────────
  try {
    const params = new URLSearchParams({
      engine: 'google_shopping',
      q: productName,
      gl: 'de',         // Deutschland
      hl: 'de',         // Deutsch
      api_key: apiKey,
      num: '20',        // Mehr Ergebnisse = mehr Händler
    });

    const res = await fetch(`https://serpapi.com/search.json?${params}`, {
      next: { revalidate: 0 }, // Kein Caching – immer frische Preise
    });

    if (!res.ok) {
      throw new Error(`SerpAPI HTTP ${res.status}`);
    }

    const data = await res.json();

    // Fehlerbehandlung SerpAPI-Antwort
    if (data.error) {
      throw new Error(data.error);
    }

    const results = data.shopping_results || [];

    if (results.length === 0) {
      // Produkt nicht gefunden – Fallback
      return NextResponse.json({
        success: false,
        fallback: true,
        message: `Kein Google Shopping Ergebnis für „${productName}".`,
        vendors: buildSearchLinks(productName),
        netPrice: null,
        thumbnail: null,
      });
    }

    // Preise extrahieren & sortieren
    const vendors = results
      .filter((r) => r.extracted_price && r.extracted_price > 0)
      .map((r) => ({
        shop:      r.source || 'Unbekannt',
        price:     r.extracted_price,
        link:      r.link || r.product_link || '#',
        thumbnail: r.thumbnail || null,
        title:     r.title || productName,
        live:      true,
      }))
      .sort((a, b) => a.price - b.price)
      .slice(0, 8); // Max 8 Händler anzeigen

    if (vendors.length === 0) {
      return NextResponse.json({
        success: false,
        fallback: true,
        message: 'Keine Preise gefunden – nur Such-Links verfügbar.',
        vendors: buildSearchLinks(productName),
        netPrice: null,
        thumbnail: null,
      });
    }

    const cheapest = vendors[0];

    return NextResponse.json({
      success: true,
      fallback: false,
      netPrice:  cheapest.price,
      thumbnail: cheapest.thumbnail,
      vendors,
      queriedAt: new Date().toISOString(),
    });

  } catch (err) {
    console.error('[scrape] Fehler:', err.message);
    return NextResponse.json({
      success: false,
      fallback: true,
      error:   err.message,
      message: 'API-Fehler – Such-Links als Fallback.',
      vendors: buildSearchLinks(productName),
      netPrice: null,
      thumbnail: null,
    });
  }
}
