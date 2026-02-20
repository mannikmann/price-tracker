// ─────────────────────────────────────────────────────────────────
// app/api/suggest/route.js
// Schnelle Produktvorschläge für das Suchfeld (keine API nötig)
// ─────────────────────────────────────────────────────────────────

import { NextResponse } from 'next/server';
import { PRODUCT_DB } from '@/lib/data';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q')?.toLowerCase()?.trim() || '';

  if (q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  const results = PRODUCT_DB
    .filter((p) =>
      p.name.toLowerCase().includes(q) ||
      p.cat.toLowerCase().includes(q)
    )
    .slice(0, 8)
    .map((p) => ({
      name:     p.name,
      cat:      p.cat,
      estPrice: p.estPrice,
    }));

  return NextResponse.json({ results });
}
