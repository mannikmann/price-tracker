// ─────────────────────────────────────────────────────────────────
// lib/data.js – Produktdatenbank, Demo-Daten, Benefit-Texte
// ─────────────────────────────────────────────────────────────────

export const BENEFIT_BY_CAT = {
  Kamera:
    'Professionelle Bildqualität für Content-Produktion und Marketing – steigert die visuelle Unternehmenskommunikation nachhaltig.',
  Notebook:
    'Leistungsstarkes mobiles Arbeitsgerät für maximale Produktivität – zukunftssicher und zuverlässig im Dauereinsatz.',
  Monitor:
    'Ergonomisches Großdisplay reduziert Augenbelastung und steigert Effizienz durch mehr Arbeitsfläche und gestochen scharfe Darstellung.',
  Netzwerk:
    'Enterprise-Netzwerklösung für sichere, skalierbare Infrastruktur – sichert den reibungslosen Geschäftsbetrieb ab.',
  Zubehör:
    'Premium-Zubehör für ergonomisches Arbeiten – steigert Produktivität und beugt arbeitsbedingten Beschwerden vor.',
  Tablet:
    'Vielseitiges Gerät für mobile Präsentationen, digitale Notizen und kreative Arbeit – flexibel in jedem Kontext einsetzbar.',
  Drucker:
    'Zuverlässiger Bürodrucker spart durch niedrige Seitenkosten und hohe Druckgeschwindigkeit Zeit und Betriebskosten.',
  Storage:
    'Zentrales NAS-System schützt Unternehmensdaten, ermöglicht kollaboratives Arbeiten und sichert automatisch alle Endgeräte.',
  USV:
    'Unterbrechungsfreie Stromversorgung schützt kritische Hardware und Daten zuverlässig vor Stromausfällen und Spannungsschwankungen.',
  Smartphone:
    'Professionelles Smartphone für mobile Kommunikation, Dokumentation und ortsunabhängiges Arbeiten.',
  Headset:
    'Professionelles Headset für klare Kommunikation in Remote-Meetings und Konzentration durch aktive Geräuschunterdrückung.',
  Software:
    'Professionelle Software-Lizenz steigert die Teamproduktivität und sichert Compliance durch aktuelle Updates und Support.',
};

// Produktvorschlag-Datenbank (für Live-Suche im Modal)
export const PRODUCT_DB = [
  { name: 'Sony Alpha 7 IV (ILCE-7M4)',              cat: 'Kamera',     estPrice: 1899 },
  { name: 'Sony Alpha 7R V (ILCE-7RM5)',             cat: 'Kamera',     estPrice: 3399 },
  { name: 'Sony Alpha 7C II (ILCE-7CM2)',            cat: 'Kamera',     estPrice: 1799 },
  { name: 'Canon EOS R6 Mark II',                    cat: 'Kamera',     estPrice: 2099 },
  { name: 'Canon EOS R5 Mark II',                    cat: 'Kamera',     estPrice: 3299 },
  { name: 'Nikon Z6 III',                            cat: 'Kamera',     estPrice: 2499 },
  { name: 'Fujifilm X-T5',                           cat: 'Kamera',     estPrice: 1699 },
  { name: 'Apple MacBook Pro 16" M4 Pro 36GB/512GB', cat: 'Notebook',   estPrice: 2689 },
  { name: 'Apple MacBook Pro 14" M4 16GB/512GB',     cat: 'Notebook',   estPrice: 1799 },
  { name: 'Apple MacBook Air 15" M3 16GB/512GB',     cat: 'Notebook',   estPrice: 1549 },
  { name: 'Lenovo ThinkPad X1 Carbon Gen 12',        cat: 'Notebook',   estPrice: 1649 },
  { name: 'Dell XPS 15 9530',                        cat: 'Notebook',   estPrice: 1599 },
  { name: 'ASUS ROG Zephyrus G16',                   cat: 'Notebook',   estPrice: 1999 },
  { name: 'Microsoft Surface Laptop 6',              cat: 'Notebook',   estPrice: 1599 },
  { name: 'Dell UltraSharp U3423WE 34"',             cat: 'Monitor',    estPrice: 689  },
  { name: 'LG UltraFine 27UN880-B 27" 4K',           cat: 'Monitor',    estPrice: 449  },
  { name: 'Samsung Odyssey G9 49" DQHD',             cat: 'Monitor',    estPrice: 1099 },
  { name: 'Apple Studio Display 27"',                cat: 'Monitor',    estPrice: 1499 },
  { name: 'BenQ PD3220U 32" 4K',                     cat: 'Monitor',    estPrice: 599  },
  { name: 'ASUS ProArt PA32UCX-PK 32"',              cat: 'Monitor',    estPrice: 2299 },
  { name: 'Cisco Meraki MS250-48FP Switch',          cat: 'Netzwerk',   estPrice: 4250 },
  { name: 'Cisco Catalyst 9200L-48P-4G',             cat: 'Netzwerk',   estPrice: 3850 },
  { name: 'Ubiquiti UniFi USW-Pro-48-PoE',           cat: 'Netzwerk',   estPrice: 899  },
  { name: 'Ubiquiti UniFi Dream Machine Pro',        cat: 'Netzwerk',   estPrice: 399  },
  { name: 'Ergotron LX Dual Monitor Arm',            cat: 'Zubehör',    estPrice: 289  },
  { name: 'Logitech MX Master 3S',                   cat: 'Zubehör',    estPrice: 79   },
  { name: 'Logitech MX Keys S',                      cat: 'Zubehör',    estPrice: 89   },
  { name: 'Apple Magic Keyboard Touch ID',           cat: 'Zubehör',    estPrice: 109  },
  { name: 'Jabra Evolve2 85 MS Headset',             cat: 'Headset',    estPrice: 339  },
  { name: 'Jabra Evolve2 65 MS Headset',             cat: 'Headset',    estPrice: 199  },
  { name: 'Apple iPad Pro 13" M4 256GB',             cat: 'Tablet',     estPrice: 1299 },
  { name: 'Samsung Galaxy Tab S9 Ultra 256GB',       cat: 'Tablet',     estPrice: 1099 },
  { name: 'HP LaserJet Pro MFP 4102fdw',             cat: 'Drucker',    estPrice: 349  },
  { name: 'Brother MFC-L9570CDW',                    cat: 'Drucker',    estPrice: 599  },
  { name: 'Synology DS923+ NAS',                     cat: 'Storage',    estPrice: 549  },
  { name: 'QNAP TS-464 NAS',                         cat: 'Storage',    estPrice: 499  },
  { name: 'APC Smart-UPS 1500VA SMT1500I',           cat: 'USV',        estPrice: 599  },
  { name: 'Eaton 5P 1550i USV',                      cat: 'USV',        estPrice: 749  },
  { name: 'iPhone 16 Pro 256GB',                     cat: 'Smartphone', estPrice: 1199 },
  { name: 'Samsung Galaxy S25 Ultra 256GB',          cat: 'Smartphone', estPrice: 1399 },
];

// Demo-Produkte für den initialen App-Start
export const DEMO_PRODUCTS = [
  {
    id: 1,
    name: 'Sony Alpha 7 IV (ILCE-7M4)',
    qty: 1,
    netPrice: 1849.00,
    previousPrice: 1899.00,
    costCenter: 'IT-Equipment',
    benefit: BENEFIT_BY_CAT['Kamera'],
    lastUpdated: '2026-02-19',
    thumbnail: null,
    vendors: [],
    pricesLoaded: false,
  },
  {
    id: 2,
    name: 'Apple MacBook Pro 16" M4 Pro 36GB/512GB',
    qty: 2,
    netPrice: 2549.00,
    previousPrice: 2549.00,
    costCenter: 'IT-Equipment',
    benefit: BENEFIT_BY_CAT['Notebook'],
    lastUpdated: '2026-02-18',
    thumbnail: null,
    vendors: [],
    pricesLoaded: false,
  },
  {
    id: 3,
    name: 'Dell UltraSharp U3423WE 34"',
    qty: 3,
    netPrice: 649.00,
    previousPrice: 699.00,
    costCenter: 'Büroausstattung',
    benefit: BENEFIT_BY_CAT['Monitor'],
    lastUpdated: '2026-02-20',
    thumbnail: null,
    vendors: [],
    pricesLoaded: false,
  },
  {
    id: 4,
    name: 'Cisco Meraki MS250-48FP Switch',
    qty: 1,
    netPrice: 4190.00,
    previousPrice: 4350.00,
    costCenter: 'Netzwerk-Infra',
    benefit: BENEFIT_BY_CAT['Netzwerk'],
    lastUpdated: '2026-02-17',
    thumbnail: null,
    vendors: [],
    pricesLoaded: false,
  },
  {
    id: 5,
    name: 'Ergotron LX Dual Monitor Arm',
    qty: 5,
    netPrice: 269.00,
    previousPrice: 289.00,
    costCenter: 'Büroausstattung',
    benefit: BENEFIT_BY_CAT['Zubehör'],
    lastUpdated: '2026-02-20',
    thumbnail: null,
    vendors: [],
    pricesLoaded: false,
  },
];

// Hilfsfunktionen
export const fmt = (v) =>
  new Intl.NumberFormat('de-DE', { style: 'currency', currency: 'EUR' }).format(v);

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

export const encQ = (q) => encodeURIComponent(q);

// Fallback-Suchlinks (wenn kein SerpAPI Key)
export const buildSearchLinks = (productName) => [
  { shop: 'Google Shopping', link: `https://www.google.de/search?q=${encQ(productName)}&tbm=shop`, live: false },
  { shop: 'Geizhals',        link: `https://geizhals.de/?fs=${encQ(productName)}`,                  live: false },
  { shop: 'idealo',          link: `https://www.idealo.de/preisvergleich/MainSearchProductCategory.html?query=${encQ(productName)}`, live: false },
  { shop: 'Amazon',          link: `https://www.amazon.de/s?k=${encQ(productName)}`,                live: false },
  { shop: 'Alternate',       link: `https://www.alternate.de/html/search.html?query=${encQ(productName)}`, live: false },
];
