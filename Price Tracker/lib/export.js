// ─────────────────────────────────────────────────────────────────
// lib/export.js – Excel-Export via SheetJS (client-side)
// ─────────────────────────────────────────────────────────────────

export async function exportToExcel(products) {
  // Dynamischer Import damit kein SSR-Problem entsteht
  const XLSX = await import('xlsx');

  const rows = products.map((p) => {
    const best = p.vendors?.find((v) => v.live && v.price) || p.vendors?.[0] || {};
    const changePct = p.previousPrice && p.previousPrice !== p.netPrice
      ? (((p.netPrice - p.previousPrice) / p.previousPrice) * 100).toFixed(1) + '%'
      : '0%';

    return {
      'Produkt':              p.name,
      'Menge':                p.qty,
      'Netto-Preis (€)':      p.netPrice,
      'Gesamtpreis Netto (€)': +(p.netPrice * p.qty).toFixed(2),
      'Kostenstelle':         p.costCenter || '',
      'Günstigster Shop':     best.shop || '',
      'Günstigster Preis (€)': best.price || '',
      'Shop-Link':            best.link || '',
      'Preisänderung':        changePct,
      'Letztes Update':       p.lastUpdated || '',
      'Nutzen / Vorteil':     p.benefit || '',
    };
  });

  // Spaltenbreiten
  const colWidths = [
    { wch: 45 }, // Produkt
    { wch: 8  }, // Menge
    { wch: 16 }, // Netto
    { wch: 22 }, // Gesamt
    { wch: 18 }, // Kostenstelle
    { wch: 22 }, // Shop
    { wch: 20 }, // Preis
    { wch: 60 }, // Link
    { wch: 14 }, // Änderung
    { wch: 14 }, // Datum
    { wch: 80 }, // Vorteil
  ];

  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = colWidths;

  // Header fett (via Stil – SheetJS community hat begrenzte Stil-Unterstützung)
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'PriceTracker');

  const filename = `PriceTracker_${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(wb, filename);
}
