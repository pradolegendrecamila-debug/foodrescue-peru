'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Search, Sliders, X, ArrowRight, Trash2, CheckSquare, Square } from 'lucide-react';
import { db, Pack, Business } from '@/lib/db';
import { calculateDistance, formatCurrency } from '@/lib/business-rules';
import { useAppStore } from '@/lib/store';
import TicketCard from '@/components/packs/TicketCard';
import { track } from '@/lib/analytics';

const CATEGORIAS_GRID = [
  { label: 'Panadería', img: '/img/pack-panaderia.webp' },
  { label: 'Cafetería', img: '/img/pack-cafeteria.webp' },
  { label: 'Menú del día', img: '/img/pack-menu.webp' },
  { label: 'Supermercado', img: '/img/pack-supermercado.webp' },
  { label: 'Postres', img: '/img/pack-pasteleria.webp' },
  { label: 'Frutas', img: '/img/pack-jugueria.webp' },
  { label: 'Sorpresa', img: '/img/pack-sorpresa.webp' },
  { label: 'Todo', img: '/img/pack-sorpresa.webp' }
];

export default function BuscarPage() {
  const router = useRouter();
  const userLocation = useAppStore(state => state.userLocation);
  const currentUser = useAppStore(state => state.currentUser);

  const [query, setQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  
  // Recent searches (local state, load from localStorage)
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  // Filters State
  const [filterDistancia, setFilterDistancia] = useState(5);
  const [filterPrecioMax, setFilterPrecioMax] = useState(40);
  const [filterHora, setFilterHora] = useState<'Todos' | 'Mañana' | 'Tarde' | 'Noche'>('Todos');
  const [filterCategorias, setFilterCategorias] = useState<string[]>([]);
  const [filterSoloStock, setFilterSoloStock] = useState(false);

  // Search results
  const [results, setResults] = useState<Pack[]>([]);
  const [searched, setSearched] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Load recent searches
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('fr_recent_searches');
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    }
    // Auto focus search field
    if (searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, []);

  const saveRecentSearch = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const filtered = recentSearches.filter(s => s.toLowerCase() !== trimmed.toLowerCase());
    const updated = [trimmed, ...filtered].slice(0, 5); // Max 5 items
    setRecentSearches(updated);
    localStorage.setItem('fr_recent_searches', JSON.stringify(updated));
  };

  const handleClearRecent = (text: string) => {
    const updated = recentSearches.filter(s => s !== text);
    setRecentSearches(updated);
    localStorage.setItem('fr_recent_searches', JSON.stringify(updated));
  };

  // Perform search query match
  const executeSearch = () => {
    if (query.trim().length < 3) {
      setResults([]);
      setSearched(false);
      return;
    }

    const allPacks = db.packs.getAll();
    const businesses = db.businesses.getAll();

    const filtered = allPacks.filter(pack => {
      const biz = businesses.find(b => b.id === pack.business_id);
      if (!biz) return false;

      // 1. Text match (pack name, business name, category)
      const q = query.toLowerCase();
      const matchesText = 
        pack.nombre.toLowerCase().includes(q) ||
        biz.nombre.toLowerCase().includes(q) ||
        pack.categoria.toLowerCase().includes(q);
      
      if (!matchesText) return false;

      // 2. Distance filter
      if (userLocation) {
        const dist = calculateDistance(userLocation.lat, userLocation.lng, biz.lat, biz.lng);
        if (dist > filterDistancia) return false;
      }

      // 3. Price filter
      if (pack.precio_rescate > filterPrecioMax) return false;

      // 4. Stock filter
      if (filterSoloStock && pack.stock_actual <= 0) return false;

      // 5. Category checkboxes filter
      if (filterCategorias.length > 0) {
        if (!filterCategorias.includes(pack.categoria)) return false;
      }

      // 6. Hour window filter
      // Mañana: recojo_fin before 12:00
      // Tarde: recojo_fin between 12:00 and 18:00
      // Noche: recojo_fin after 18:00
      if (filterHora !== 'Todos') {
        const [finH] = pack.recojo_fin.split(':').map(Number);
        if (filterHora === 'Mañana' && finH >= 12) return false;
        if (filterHora === 'Tarde' && (finH < 12 || finH >= 18)) return false;
        if (filterHora === 'Noche' && finH < 18) return false;
      }

      return true;
    });

    setResults(filtered);
    setSearched(true);
    saveRecentSearch(query);
    track('search_query', { query, results_count: filtered.length });
  };

  // Run live results search when query changes >= 3 chars
  useEffect(() => {
    executeSearch();
  }, [query, filterDistancia, filterPrecioMax, filterHora, filterCategorias, filterSoloStock]);

  const handleCategoryClick = (category: string) => {
    if (category === 'Todo') {
      setQuery('');
      setFilterCategorias([]);
    } else {
      setFilterCategorias([category]);
      setQuery(category);
    }
    track('filter_category_selected', { category });
  };

  const handleClearFilters = () => {
    setFilterDistancia(5);
    setFilterPrecioMax(40);
    setFilterHora('Todos');
    setFilterCategorias([]);
    setFilterSoloStock(false);
  };

  const allBiz = db.businesses.getAll();
  const allFavs = currentUser ? db.favorites.getByUser(currentUser.id).map(f => f.business_id) : [];

  return (
    <main className="flex-1 flex flex-col bg-fr-crema relative p-5 select-none">
      
      {/* Header Search Field */}
      <div className="flex gap-2 items-center mb-5">
        <div className="relative flex-1">
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Busca comida, local o antojo..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-fr-blanco border border-fr-kraft rounded-full h-12 pl-11 pr-10 text-sm text-fr-carbon focus:outline-none focus:border-fr-verde transition-fr"
          />
          <Search className="w-5 h-5 text-fr-gris absolute left-4 top-3.5" />
          
          {query && (
            <button
              onClick={() => { setQuery(''); setResults([]); setSearched(false); }}
              className="absolute right-3.5 top-3.5 text-fr-gris hover:text-fr-carbon"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Filters Button */}
        <button
          onClick={() => setShowFilters(true)}
          className="w-12 h-12 flex items-center justify-center bg-fr-blanco rounded-full border border-fr-kraft text-fr-verde hover:bg-fr-crema transition-fr cursor-pointer"
          aria-label="Filtros"
        >
          <Sliders className="w-5 h-5" />
        </button>
      </div>

      {/* Main Body */}
      {!searched ? (
        // DEFAULT STATE (Recent searches & Grid categories)
        <div className="space-y-6 flex-grow">
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div>
              <h3 className="font-display text-sm font-bold text-fr-verde-hondo mb-2.5 flex justify-between items-center">
                <span>Búsquedas recientes</span>
                <Trash2 
                  className="w-4 h-4 text-fr-gris hover:text-fr-rojo cursor-pointer" 
                  onClick={() => { setRecentSearches([]); localStorage.removeItem('fr_recent_searches'); }}
                />
              </h3>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((s, idx) => (
                  <div key={idx} className="flex items-center gap-1.5 bg-fr-blanco border border-fr-kraft rounded-full px-3 py-1 text-xs text-fr-carbon hover:bg-fr-crema transition-fr">
                    <span className="cursor-pointer" onClick={() => setQuery(s)}>{s}</span>
                    <button onClick={() => handleClearRecent(s)} className="text-fr-gris hover:text-fr-carbon">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Categories Grid (2x4) */}
          <div>
            <h3 className="font-display text-sm font-bold text-fr-verde-hondo mb-3">
              Categorías
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {CATEGORIAS_GRID.map((cat, idx) => (
                <button
                  key={idx}
                  onClick={() => handleCategoryClick(cat.label)}
                  className="relative h-20 rounded-xl overflow-hidden border border-fr-kraft text-left p-3.5 group select-none cursor-pointer"
                >
                  {/* Photo background al 30% */}
                  <Image
                    src={cat.img}
                    alt={cat.label}
                    fill
                    className="object-cover opacity-30 group-hover:scale-105 transition-fr"
                    sizes="200px"
                  />
                  <div className="relative z-10 flex flex-col justify-between h-full">
                    <span className="font-display text-sm font-extrabold text-fr-carbon group-hover:text-fr-verde transition-fr">
                      {cat.label}
                    </span>
                    <ArrowRight className="w-4 h-4 text-fr-gris group-hover:text-fr-verde group-hover:translate-x-1 transition-fr self-end" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        // RESULTS STATE
        <div className="flex-grow">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs text-fr-gris uppercase font-semibold tracking-wider font-util">
              Encontrados: {results.length} packs
            </span>
          </div>

          {results.length > 0 ? (
            <div className="space-y-4">
              {results.map((pack) => {
                const biz = allBiz.find(b => b.id === pack.business_id);
                if (!biz) return null;
                return (
                  <TicketCard
                    key={pack.id}
                    pack={pack}
                    business={biz}
                    isFavorite={allFavs.includes(biz.id)}
                    onToggleFavorite={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (currentUser) {
                        if (allFavs.includes(biz.id)) {
                          db.favorites.delete(currentUser.id, biz.id);
                        } else {
                          db.favorites.create({
                            id: `fav-${Math.random().toString(36).substr(2, 9)}`,
                            user_id: currentUser.id,
                            business_id: biz.id
                          });
                        }
                        executeSearch();
                      }
                    }}
                    userCoords={userLocation}
                  />
                );
              })}
            </div>
          ) : (
            // No Results empty view
            <div className="flex flex-col items-center justify-center py-12 text-center select-none">
              <div className="relative w-40 h-40 mb-4 opacity-70">
                <Image
                  src="/img/empty-packs.png"
                  alt="No hay resultados"
                  fill
                  className="object-contain"
                />
              </div>
              <h4 className="font-display text-base font-bold text-fr-verde-hondo mb-2">
                No encontramos &quot;{query}&quot;
              </h4>
              <p className="text-fr-gris text-xs px-6 leading-relaxed mb-6">
                Prueba con otro término o revisa los packs cercanos.
              </p>
              <button
                onClick={() => { setQuery(''); setResults([]); setSearched(false); handleClearFilters(); }}
                className="bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema font-bold px-5 py-2.5 rounded-xl text-sm transition-fr shadow"
              >
                Ver todos los packs
              </button>
            </div>
          )}
        </div>
      )}

      {/* Slide up Filters Bottom Sheet */}
      {showFilters && (
        <div className="fixed inset-0 bg-fr-carbon/40 backdrop-blur-sm z-50 flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-fr-blanco rounded-t-[20px] p-6 max-h-[85vh] overflow-y-auto animate-slideUp border-t border-fr-kraft flex flex-col justify-between">
            <div>
              {/* Header */}
              <div className="flex justify-between items-center pb-4 border-b border-fr-kraft mb-5">
                <h3 className="font-display text-base font-bold text-fr-verde-hondo">Filtros de búsqueda</h3>
                <button
                  onClick={() => setShowFilters(false)}
                  className="w-8 h-8 rounded-full bg-fr-crema flex items-center justify-center text-fr-carbon hover:bg-fr-kraft transition-fr"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Distancia Slider (1-10 km) */}
              <div className="mb-6">
                <div className="flex justify-between mb-1.5">
                  <label className="text-sm font-bold text-fr-carbon">Distancia máxima</label>
                  <span className="font-util text-xs text-fr-verde font-semibold">{filterDistancia} km</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={filterDistancia}
                  onChange={(e) => setFilterDistancia(parseInt(e.target.value))}
                  className="w-full accent-fr-verde h-1.5 bg-fr-crema rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Precio Max Slider (S/ 5 - S/ 40) */}
              <div className="mb-6">
                <div className="flex justify-between mb-1.5">
                  <label className="text-sm font-bold text-fr-carbon">Precio máximo</label>
                  <span className="font-util text-xs text-fr-verde font-semibold">{formatCurrency(filterPrecioMax)}</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="40"
                  value={filterPrecioMax}
                  onChange={(e) => setFilterPrecioMax(parseInt(e.target.value))}
                  className="w-full accent-fr-verde h-1.5 bg-fr-crema rounded-lg appearance-none cursor-pointer"
                />
              </div>

              {/* Hora Recojo chips */}
              <div className="mb-6">
                <label className="text-sm font-bold text-fr-carbon block mb-2">Horario de recojo</label>
                <div className="flex gap-2">
                  {['Todos', 'Mañana', 'Tarde', 'Noche'].map((h) => (
                    <button
                      key={h}
                      type="button"
                      onClick={() => setFilterHora(h as any)}
                      className={`flex-1 py-2 rounded-xl text-xs font-semibold border border-fr-kraft transition-fr ${
                        filterHora === h ? 'bg-fr-verde text-fr-crema border-fr-verde' : 'bg-fr-blanco text-fr-carbon hover:bg-fr-crema'
                      }`}
                    >
                      {h}
                    </button>
                  ))}
                </div>
              </div>

              {/* Categorías Checkboxes */}
              <div className="mb-6">
                <label className="text-sm font-bold text-fr-carbon block mb-2.5">Categorías</label>
                <div className="grid grid-cols-2 gap-2.5">
                  {['Panadería', 'Cafetería', 'Menú del día', 'Supermercado', 'Postres', 'Frutas'].map((cat) => {
                    const checked = filterCategorias.includes(cat);
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          if (checked) {
                            setFilterCategorias(filterCategorias.filter(c => c !== cat));
                          } else {
                            setFilterCategorias([...filterCategorias, cat]);
                          }
                        }}
                        className="flex items-center gap-2 text-sm text-fr-carbon text-left select-none"
                      >
                        {checked ? (
                          <CheckSquare className="w-5 h-5 text-fr-verde fill-fr-verde/10" />
                        ) : (
                          <Square className="w-5 h-5 text-fr-gris" />
                        )}
                        <span>{cat}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Solo con Stock toggle switch */}
              <div className="flex justify-between items-center mb-6 pt-2 border-t border-fr-kraft">
                <label className="text-sm font-bold text-fr-carbon">Solo con stock disponible</label>
                <input
                  type="checkbox"
                  checked={filterSoloStock}
                  onChange={(e) => setFilterSoloStock(e.target.checked)}
                  className="w-5 h-5 accent-fr-verde cursor-pointer"
                />
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center gap-4 pt-4 border-t border-fr-kraft mt-4">
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-fr-gris hover:text-fr-carbon font-semibold text-sm py-2 cursor-pointer"
              >
                Limpiar todo
              </button>
              
              <button
                type="button"
                onClick={() => { setShowFilters(false); executeSearch(); }}
                className="flex-1 bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-xl h-11 transition-fr shadow flex items-center justify-center cursor-pointer"
              >
                Ver {results.length} packs
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
