'use client';

import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  ShoppingCart, RefreshCw, Plus, Download, Search,
  TrendingUp, TrendingDown, Minus, AlertTriangle,
  ChevronDown, ChevronUp, ExternalLink, Trash2,
  Check, Package, Loader2, Star, X, Info,
} from 'lucide-react';
import { fmt, fmtDate, BENEFIT_BY_CAT, DEMO_PRODUCTS } from '@/lib/data';
import { exportToExcel } from '@/lib/export';

// ── localStorage helpers ─────────────────────────────────────────────────────
const STORAGE_KEY = 'pricetracker_v1';

function loadProducts() {
  if (typeof window === 'undefined') return DEMO_PRODUCTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : DEMO_PRODUCTS;
  } catch { return DEMO_PRODUCTS; }
}

function saveProducts(products) {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(products)); } catch {}
}

// ── Sub-components ────────────────────────────────────────────────────────────

function PriceChangeBadge({ current, previous }) {
  if (!previous || previous === current)
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-zinc-800 text-zinc-500">
        <Minus size={11} /> 0%
      </span>
    );
  const diff = current - previous;
  const pct = ((diff / previous) * 100).toFixed(1);
  if (diff < 0)
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400">
        <TrendingDown size={11} /> {pct}%
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/15 text-red-400">
      <TrendingUp size={11} /> +{pct}%
    </span>
  );
}

function ComplianceBadge({ price, vendorCount }) {
  if (price <= 3000) return null;
  const ok = vendorCount >= 3;
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold ${ok ? 'bg-sky-500/15 text-sky-400' : 'bg-amber-500/15 text-amber-400'}`}>
      {ok ? <Check size={11} /> : <AlertTriangle size={11} />}
      {ok ? `${vendorCount}/3 Händler` : `${vendorCount}/3 – fehlt!`}
    </span>
  );
}

function VendorDrawer({ vendors, open, onToggle, price, fallback }) {
  const showDrawer = price > 3000 || (vendors && vendors.length > 1);
  if (!showDrawer) return null;

  return (
    <div className="mt-2">
      <button onClick={onToggle}
        className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 transition">
        {open ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        {open ? 'Händler ausblenden' : `Händlervergleich (${vendors?.length || 0})`}
      </button>
      {open && (
        <div className="mt-2 space-y-1 animate-fade-in">
          {fallback && (
            <p className="text-xs text-amber-400/80 flex items-center gap-1 mb-1.5">
              <Info size={11} /> Kein API-Key – Such-Links zum manuellen Klick
            </p>
          )}
          {(vendors || []).map((v, i) => (
            <a key={i} href={v.link} target="_blank" rel="noreferrer"
              className={`flex justify-between items-center text-xs px-3 py-2 rounded-lg transition hover:opacity-80 group ${
                i === 0 && v.live ? 'bg-emerald-500/10 border border-emerald-500/20' : 'bg-zinc-800/70'
              }`}>
              <span className="text-zinc-300 flex items-center gap-1.5 truncate max-w-[160px]">
                {i === 0 && v.live && <Star size={10} className="text-emerald-400 flex-shrink-0" />}
                {v.shop}
                {!v.live && <span className="text-zinc-600">(Suche)</span>}
              </span>
              <span className={`flex-shrink-0 flex items-center gap-1 ${i === 0 && v.live ? 'text-emerald-400 font-bold' : 'text-zinc-400'}`}>
                {v.price ? fmt(v.price) : '→ Shop'}
                <ExternalLink size={10} className="opacity-50 group-hover:opacity-100" />
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Live-Search Suggestions ───────────────────────────────────────────────────
function SearchSuggestions({ query, onPick }) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!query || query.length < 2) { setResults([]); return; }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/suggest?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results || []);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [query]);

  if (query.length < 2) return null;

  return (
    <div className="absolute z-50 left-0 right-0 top-full mt-1 bg-zinc-800 border border-zinc-700 rounded-xl shadow-2xl overflow-hidden animate-fade-in">
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-4 text-zinc-400 text-sm">
          <Loader2 size={14} className="animate-spin" /> Suche …
        </div>
      ) : results.length === 0 ? (
        <div className="py-4 px-4 text-center">
          <p className="text-sm text-zinc-400">Kein Treffer für „{query}"</p>
          <p className="text-xs text-zinc-600 mt-1">Trotzdem hinzufügen – Google Shopping findet es.</p>
        </div>
      ) : (
        <div className="max-h-72 overflow-y-auto divide-y divide-zinc-700/50">
          {results.map((r, i) => (
            <button key={i} onMouseDown={() => onPick(r)}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-zinc-700/60 transition text-left">
              <div className="w-9 h-9 rounded-lg bg-zinc-700 flex items-center justify-center flex-shrink-0 text-zinc-500">
                <Package size={16} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-zinc-200 truncate">{r.name}</p>
                <p className="text-xs text-zinc-500">{r.cat}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-sm font-bold text-emerald-400">~{fmt(r.estPrice)}</p>
                <p className="text-xs text-zinc-600">Richtwert</p>
              </div>
            </button>
          ))}
        </div>
      )}
      <div className="px-4 py-2 bg-zinc-900/60 text-xs text-zinc-600 flex items-center gap-1">
        <Search size={10} /> Preise via Google Shopping nach Hinzufügen
      </div>
    </div>
  );
}

// ── Add Product Modal ─────────────────────────────────────────────────────────
function AddModal({ onClose, onAdd }) {
  const [tab, setTab] = useState('search');
  const [query, setQuery] = useState('');
  const [url, setUrl] = useState('');
  const [qty, setQty] = useState(1);
  const [cc, setCC] = useState('');
  const [picked, setPicked] = useState(null);
  const [showSug, setShowSug] = useState(true);
  const inputRef = useRef();

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handlePick = (p) => {
    setPicked(p);
    setQuery(p.name);
    setShowSug(false);
  };

  const canSubmit = query.trim().length > 0 || url.trim().length > 0;

  const handleSubmit = () => {
    const cat = picked?.cat || 'Zubehör';
    const productName = picked?.name || query.trim() || 'Neues Produkt';
    onAdd({
      id: Date.now(),
      name: productName,
      qty: Math.max(1, qty),
      netPrice: picked?.estPrice || 0,
      previousPrice: picked?.estPrice || 0,
      costCenter: cc.trim(),
      benefit: BENEFIT_BY_CAT[cat] || 'Wird nach Preisrecherche automatisch befüllt.',
      lastUpdated: new Date().toISOString().split('T')[0],
      thumbnail: null,
      vendors: [],
      pricesLoaded: false,
      customLink: url.trim() || null,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}>
      <div
        className="bg-zinc-900 border border-zinc-700/80 rounded-2xl shadow-2xl w-full max-w-lg animate-fade-in"
        onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-zinc-800">
          <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-400">
              <Plus size={16} />
            </span>
            Produkt hinzufügen
          </h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-300 transition p-1">
            <X size={18} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Tabs */}
          <div className="flex gap-1 bg-zinc-800 p-1 rounded-xl">
            {[['search', 'Name suchen'], ['link', 'Link einfügen']].map(([v, l]) => (
              <button key={v} onClick={() => setTab(v)}
                className={`flex-1 py-1.5 text-sm font-medium rounded-lg transition ${tab === v ? 'bg-zinc-700 text-zinc-100 shadow-sm' : 'text-zinc-400 hover:text-zinc-300'}`}>
                {l}
              </button>
            ))}
          </div>

          {tab === 'search' ? (
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1.5">
                Produktname oder Beschreibung
              </label>
              <div className="relative">
                <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => { setQuery(e.target.value); setPicked(null); setShowSug(true); }}
                  onFocus={() => setShowSug(true)}
                  onBlur={() => setTimeout(() => setShowSug(false), 200)}
                  placeholder='z.B. "Sony Alpha 7 IV" oder "MacBook Pro 16"'
                  className="w-full pl-10 pr-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-200 placeholder-zinc-500 text-sm outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/20 transition"
                />
                {showSug && (
                  <SearchSuggestions query={query} onPick={handlePick} />
                )}
              </div>
              {picked && (
                <div className="mt-2.5 flex items-start gap-2.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2.5 animate-fade-in">
                  <Check size={14} className="text-emerald-400 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-emerald-300">{picked.name}</p>
                    <p className="text-xs text-zinc-400 mt-0.5">{picked.cat} · Richtwert {fmt(picked.estPrice)} · Preis wird via Google Shopping aktualisiert</p>
                  </div>
                </div>
              )}
              {!picked && (
                <p className="mt-1.5 text-xs text-zinc-600">
                  Tippe mind. 2 Zeichen für Vorschläge. Google Shopping findet auch unbekannte Produkte.
                </p>
              )}
            </div>
          ) : (
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1.5">
                Produkt-URL (Shop oder Vergleichsportal)
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://www.alternate.de/... oder https://www.amazon.de/dp/..."
                className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-200 placeholder-zinc-500 text-sm outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/20 transition"
              />
              {url && (
                <div className="mt-2.5">
                  <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1.5">
                    Produktname (aus URL)
                  </label>
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="z.B. Sony Alpha 7 IV"
                    className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-200 placeholder-zinc-500 text-sm outline-none focus:border-sky-500/50 transition"
                  />
                </div>
              )}
              <p className="mt-1.5 text-xs text-zinc-600">
                Alternate, Cyberport, NBB, Mindfactory, Amazon, MediaMarkt, Geizhals, idealo …
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1.5">Menge</label>
              <input
                type="number" min={1} value={qty}
                onChange={(e) => setQty(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-200 text-sm outline-none focus:border-sky-500/50 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 uppercase tracking-wide mb-1.5">Kostenstelle</label>
              <input
                type="text" value={cc}
                onChange={(e) => setCC(e.target.value)}
                placeholder="z.B. IT-Equipment"
                className="w-full px-3 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-200 placeholder-zinc-500 text-sm outline-none focus:border-sky-500/50 transition"
              />
            </div>
          </div>

          <button
            onClick={handleSubmit} disabled={!canSubmit}
            className={`w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition ${
              canSubmit
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20'
                : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
            }`}>
            <Plus size={16} /> Hinzufügen & Preise via Google Shopping suchen
          </button>

          <p className="text-center text-xs text-zinc-700">
            Nach dem Hinzufügen auf „Preise aktualisieren" klicken
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Loading skeleton row ──────────────────────────────────────────────────────
function SkeletonRow() {
  return (
    <tr className="border-b border-zinc-800/60">
      {[12, 48, 8, 16, 16, 16, 12, 12, 8].map((w, i) => (
        <td key={i} className="px-4 py-4">
          <div className={`shimmer h-4 w-${w} rounded`} style={{ width: `${w * 4}px` }} />
        </td>
      ))}
    </tr>
  );
}

// ── Main App ─────────────────────────────────────────────────────────────────
export default function PriceTrackerPage() {
  const [products, setProducts] = useState([]);
  const [mounted, setMounted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [filter, setFilter] = useState('');
  const [openVendors, setOpenVendors] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [loadingIds, setLoadingIds] = useState([]);
  const [sortField, setSortField] = useState(null);
  const [sortDir, setSortDir] = useState('asc');
  const [apiStatus, setApiStatus] = useState(null); // 'ok' | 'fallback' | null
  const [notification, setNotification] = useState(null);

  // Load from localStorage on mount
  useEffect(() => {
    setProducts(loadProducts());
    setMounted(true);
  }, []);

  // Persist to localStorage whenever products change
  useEffect(() => {
    if (mounted) saveProducts(products);
  }, [products, mounted]);

  const notify = (msg, type = 'info') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // ── Fetch price for a single product via /api/scrape ───────────────────────
  const fetchPrice = useCallback(async (product) => {
    setLoadingIds((prev) => [...prev, product.id]);
    try {
      const res = await fetch('/api/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productName: product.name }),
      });
      const data = await res.json();

      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== product.id) return p;
          return {
            ...p,
            previousPrice: data.success ? p.netPrice : p.previousPrice,
            netPrice:      data.success && data.netPrice ? data.netPrice : p.netPrice,
            thumbnail:     data.thumbnail || p.thumbnail,
            vendors:       data.vendors?.length ? data.vendors : p.vendors,
            pricesLoaded:  true,
            lastUpdated:   new Date().toISOString().split('T')[0],
            fallback:      data.fallback || false,
          };
        })
      );
      setApiStatus(data.fallback ? 'fallback' : 'ok');
    } catch (err) {
      console.error(err);
      notify('Fehler beim Laden von ' + product.name, 'error');
    } finally {
      setLoadingIds((prev) => prev.filter((id) => id !== product.id));
    }
  }, []);

  // ── Refresh all products ───────────────────────────────────────────────────
  const refreshAll = useCallback(async () => {
    if (refreshing || products.length === 0) return;
    setRefreshing(true);
    notify(`Aktualisiere ${products.length} Produkte via Google Shopping …`, 'info');
    await Promise.allSettled(products.map((p) => fetchPrice(p)));
    setRefreshing(false);
    notify('Alle Preise aktualisiert ✓', 'success');
  }, [products, refreshing, fetchPrice]);

  const toggleVendors = (id) =>
    setOpenVendors((prev) => ({ ...prev, [id]: !prev[id] }));

  const removeProduct = (id) => {
    setProducts((prev) => prev.filter((p) => p.id !== id));
    notify('Produkt entfernt', 'info');
  };

  const addProduct = useCallback((product) => {
    setProducts((prev) => [...prev, product]);
    // Auto-fetch price after adding
    setTimeout(() => fetchPrice(product), 300);
  }, [fetchPrice]);

  const handleSort = (field) => {
    if (sortField === field) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortField(field); setSortDir('asc'); }
  };

  const filteredProducts = useMemo(() => {
    let list = products;
    if (filter) {
      const q = filter.toLowerCase();
      list = list.filter(
        (p) => p.name.toLowerCase().includes(q) || (p.costCenter || '').toLowerCase().includes(q)
      );
    }
    if (sortField) {
      list = [...list].sort((a, b) => {
        let va = a[sortField], vb = b[sortField];
        if (typeof va === 'string') { va = va.toLowerCase(); vb = vb.toLowerCase(); }
        return sortDir === 'asc' ? (va < vb ? -1 : va > vb ? 1 : 0) : (va > vb ? -1 : va < vb ? 1 : 0);
      });
    }
    return list;
  }, [products, filter, sortField, sortDir]);

  const totalNet = products.reduce((s, p) => s + (p.netPrice || 0) * p.qty, 0);
  const totalUnits = products.reduce((s, p) => s + p.qty, 0);
  const complianceItems = products.filter((p) => p.netPrice > 3000);
  const complianceOk = complianceItems.every(
    (p) => (p.vendors || []).filter((v) => v.live).length >= 3
  );

  const SortTh = ({ field, label, align = 'left' }) => (
    <th
      onClick={() => handleSort(field)}
      className={`px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider cursor-pointer hover:text-zinc-300 transition select-none text-${align}`}>
      <span className={`inline-flex items-center gap-1 ${align === 'right' ? 'justify-end w-full' : ''}`}>
        {label}
        {sortField === field
          ? (sortDir === 'asc' ? <ChevronUp size={12} className="text-sky-400" /> : <ChevronDown size={12} className="text-sky-400" />)
          : <ChevronDown size={12} className="text-zinc-700" />}
      </span>
    </th>
  );

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* ── Toast notification ── */}
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl text-sm font-medium shadow-xl animate-fade-in flex items-center gap-2 ${
          notification.type === 'success' ? 'bg-emerald-900/90 border border-emerald-700 text-emerald-200' :
          notification.type === 'error'   ? 'bg-red-900/90 border border-red-700 text-red-200' :
          'bg-zinc-800 border border-zinc-700 text-zinc-200'
        }`}>
          {notification.type === 'success' && <Check size={14} />}
          {notification.type === 'error'   && <AlertTriangle size={14} />}
          {notification.msg}
        </div>
      )}

      {/* ── API Status Banner ── */}
      {apiStatus === 'fallback' && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 px-5 py-2 text-xs text-amber-400 flex items-center gap-2">
          <Info size={13} />
          Kein SerpAPI-Key – Such-Links aktiv (kein automatischer Preis-Pull).
          Trage <code className="font-mono bg-zinc-800 px-1 rounded">SERPAPI_API_KEY</code> in
          <code className="font-mono bg-zinc-800 px-1 rounded">.env.local</code> ein.
          Kostenlos unter <a href="https://serpapi.com" target="_blank" rel="noreferrer" className="underline">serpapi.com</a>
        </div>
      )}

      {/* ── Header ── */}
      <header className="sticky top-0 z-40 bg-zinc-900/90 backdrop-blur-xl border-b border-zinc-800">
        <div className="max-w-screen-xl mx-auto px-5 py-3.5 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-blue-700 flex items-center justify-center shadow-lg shadow-sky-500/20 flex-shrink-0">
              <ShoppingCart size={17} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-zinc-100 leading-tight">PriceTracker</h1>
              <p className="text-xs text-zinc-500">Einkaufs-Dashboard · Google Shopping</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={refreshAll} disabled={refreshing || products.length === 0}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
                refreshing || products.length === 0
                  ? 'bg-zinc-800 text-zinc-500 cursor-wait'
                  : 'bg-sky-600 hover:bg-sky-500 text-white shadow-md shadow-sky-600/20'
              }`}>
              <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} />
              {refreshing ? 'Aktualisiere …' : 'Preise aktualisieren'}
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-medium transition shadow-md shadow-emerald-600/20">
              <Plus size={14} /> Produkt
            </button>
            <button
              onClick={() => exportToExcel(products).catch(() => notify('Export fehlgeschlagen', 'error'))}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 rounded-xl text-sm font-medium transition">
              <Download size={14} /> Excel
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-screen-xl mx-auto px-5 py-6 space-y-5">

        {/* ── KPI Cards ── */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: 'Produkte',
              value: products.length,
              sub: `${totalUnits} Einheiten gesamt`,
            },
            {
              label: 'Gesamtwert (Netto)',
              value: fmt(totalNet),
              sub: 'Summe aller Positionen',
            },
            {
              label: 'Compliance',
              value: complianceItems.length > 0
                ? (complianceOk ? '✓ OK' : '⚠ Prüfen')
                : '– Keine >3k€',
              sub: `${complianceItems.length} Artikel über 3.000 € netto`,
              color: complianceItems.length > 0
                ? (complianceOk ? 'text-emerald-400' : 'text-amber-400')
                : 'text-zinc-600',
            },
            {
              label: 'Letztes Update',
              value: products.length
                ? fmtDate(products.reduce((a, b) => (a.lastUpdated > b.lastUpdated ? a : b)).lastUpdated)
                : '—',
              sub: 'Aktuellster Datensatz',
            },
          ].map((c, i) => (
            <div key={i} className="bg-zinc-900/70 border border-zinc-800 rounded-2xl p-4">
              <p className="text-xs text-zinc-500 uppercase tracking-wider font-semibold">{c.label}</p>
              <p className={`text-2xl font-bold mt-1 ${c.color || 'text-zinc-100'}`}>{c.value}</p>
              <p className="text-xs text-zinc-600 mt-0.5">{c.sub}</p>
            </div>
          ))}
        </div>

        {/* ── Filter ── */}
        <div className="relative">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text" value={filter} onChange={(e) => setFilter(e.target.value)}
            placeholder="Produkte oder Kostenstellen filtern …"
            className="w-full pl-11 pr-4 py-3 bg-zinc-900/70 border border-zinc-800 rounded-2xl text-zinc-200 placeholder-zinc-500 text-sm outline-none focus:border-sky-500/30 focus:ring-1 focus:ring-sky-500/20 transition"
          />
        </div>

        {/* ── Table ── */}
        <div className="bg-zinc-900/70 border border-zinc-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-800">
                  <th className="w-14 px-4 py-3" />
                  <SortTh field="name"      label="Produkt"    />
                  <th className="text-center px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Menge</th>
                  <SortTh field="netPrice"  label="Netto"      align="right" />
                  <th className="text-right px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Gesamt</th>
                  <SortTh field="costCenter" label="Kostenstelle" align="center" />
                  <th className="text-center px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Preisändg.</th>
                  <th className="text-center px-4 py-3 text-xs font-semibold text-zinc-500 uppercase tracking-wider">Update</th>
                  <th className="w-12 px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredProducts.map((p) => {
                  const isLoading = loadingIds.includes(p.id);
                  const liveVendors = (p.vendors || []).filter((v) => v.live);

                  return (
                    <tr key={p.id} className={`group transition-colors ${isLoading ? 'opacity-60' : 'hover:bg-zinc-800/25'}`}>
                      {/* Thumbnail */}
                      <td className="px-4 py-4">
                        {isLoading ? (
                          <div className="w-12 h-12 rounded-xl shimmer" />
                        ) : p.thumbnail ? (
                          <img
                            src={p.thumbnail} alt={p.name}
                            className="w-12 h-12 rounded-xl object-contain bg-zinc-800 border border-zinc-700/50"
                            onError={(e) => { e.target.style.display = 'none'; }}
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-zinc-800 border border-zinc-700/50 flex items-center justify-center text-zinc-600">
                            <Package size={18} />
                          </div>
                        )}
                      </td>

                      {/* Product info */}
                      <td className="px-4 py-4 max-w-sm">
                        {isLoading ? (
                          <div className="space-y-2">
                            <div className="shimmer h-4 w-48 rounded" />
                            <div className="shimmer h-3 w-64 rounded" />
                          </div>
                        ) : (
                          <>
                            <p className="font-semibold text-zinc-100 text-sm">{p.name}</p>
                            <p className="text-xs text-zinc-500 mt-0.5 line-clamp-2 leading-relaxed">{p.benefit}</p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2">
                              {liveVendors[0] ? (
                                <a href={liveVendors[0].link} target="_blank" rel="noreferrer"
                                  className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-0.5 transition">
                                  <ExternalLink size={10} /> {liveVendors[0].shop}
                                </a>
                              ) : (p.vendors || [])[0] ? (
                                <a href={p.vendors[0].link} target="_blank" rel="noreferrer"
                                  className="text-xs text-zinc-500 hover:text-zinc-300 flex items-center gap-0.5 transition">
                                  <ExternalLink size={10} /> {p.vendors[0].shop}
                                </a>
                              ) : null}
                              <ComplianceBadge
                                price={p.netPrice}
                                vendorCount={liveVendors.length}
                              />
                            </div>
                            <VendorDrawer
                              vendors={p.vendors}
                              open={openVendors[p.id]}
                              onToggle={() => toggleVendors(p.id)}
                              price={p.netPrice}
                              fallback={p.fallback}
                            />
                          </>
                        )}
                      </td>

                      {/* Qty */}
                      <td className="text-center px-4 py-4">
                        <span className="inline-flex items-center justify-center w-8 h-8 bg-zinc-800 border border-zinc-700/50 rounded-lg text-sm font-medium text-zinc-300">
                          {p.qty}
                        </span>
                      </td>

                      {/* Net price */}
                      <td className="text-right px-4 py-4">
                        {isLoading
                          ? <div className="shimmer h-4 w-20 rounded ml-auto" />
                          : <span className="font-semibold text-zinc-200 text-sm">{p.netPrice ? fmt(p.netPrice) : '—'}</span>}
                      </td>

                      {/* Total */}
                      <td className="text-right px-4 py-4">
                        <span className="font-bold text-zinc-100 text-sm">
                          {p.netPrice ? fmt(p.netPrice * p.qty) : '—'}
                        </span>
                      </td>

                      {/* Cost center */}
                      <td className="text-center px-4 py-4">
                        <span className="inline-block px-2.5 py-1 bg-zinc-800 border border-zinc-700/50 rounded-lg text-xs text-zinc-400 font-medium">
                          {p.costCenter || '—'}
                        </span>
                      </td>

                      {/* Price change */}
                      <td className="text-center px-4 py-4">
                        <PriceChangeBadge current={p.netPrice} previous={p.previousPrice} />
                      </td>

                      {/* Date */}
                      <td className="text-center px-4 py-4">
                        <span className="text-xs text-zinc-500">{fmtDate(p.lastUpdated)}</span>
                      </td>

                      {/* Delete */}
                      <td className="text-center px-4 py-4">
                        <button
                          onClick={() => removeProduct(p.id)}
                          className="p-2 text-zinc-700 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition opacity-0 group-hover:opacity-100">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}

                {filteredProducts.length === 0 && !refreshing && (
                  <tr>
                    <td colSpan={9} className="py-20 text-center">
                      <Package size={40} className="mx-auto mb-3 text-zinc-800" />
                      <p className="text-sm text-zinc-600">Keine Produkte gefunden</p>
                      <button onClick={() => setShowModal(true)}
                        className="mt-3 text-xs text-sky-400 hover:text-sky-300 transition">
                        + Erstes Produkt hinzufügen
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table footer */}
          <div className="border-t border-zinc-800 px-5 py-3 flex justify-between items-center bg-zinc-900/40">
            <span className="text-xs text-zinc-600">
              {filteredProducts.length} / {products.length} Positionen
              {loadingIds.length > 0 && (
                <span className="ml-2 text-sky-400 flex items-center gap-1 inline-flex">
                  <Loader2 size={10} className="animate-spin" />
                  {loadingIds.length} werden geladen …
                </span>
              )}
            </span>
            <span className="text-sm font-bold text-zinc-200">
              Netto gesamt: {fmt(totalNet)}
            </span>
          </div>
        </div>

        {/* ── Compliance note ── */}
        <div className="bg-sky-500/5 border border-sky-500/15 rounded-2xl p-4">
          <p className="text-sm font-semibold text-sky-300 flex items-center gap-2 mb-1">
            <AlertTriangle size={14} /> Compliance: 3-Händler-Pflicht ab 3.000 € netto
          </p>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Artikel über 3.000 € Netto-Einzelpreis erfordern mindestens 3 Händlerangebote.
            Die App recherchiert automatisch via Google Shopping und listet die günstigsten Angebote
            mit direkten Shop-Links auf. Das Badge wechselt auf grün sobald 3 Händler gefunden wurden.
          </p>
        </div>

        <footer className="text-center py-4 text-xs text-zinc-800">
          PriceTracker · Preise via Google Shopping (SerpAPI) · Daten lokal gespeichert
        </footer>
      </main>

      {showModal && <AddModal onClose={() => setShowModal(false)} onAdd={addProduct} />}
    </div>
  );
}
