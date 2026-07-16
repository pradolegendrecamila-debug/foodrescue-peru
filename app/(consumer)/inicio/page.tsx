'use client';

import React, { useState, useEffect, useTransition } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ChevronDown, Bell, Search, Map, List, BellRing, Info, X } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { db, Pack, Business } from '@/lib/db';
import { isPackActive, calculateDistance, formatCurrency } from '@/lib/business-rules';
import TicketCard from '@/components/packs/TicketCard';
import CustomMap from '@/components/mapa/CustomMap';
import { track } from '@/lib/analytics';

export default function ConsumerInicioPage() {
  const router = useRouter();
  
  // App store states
  const currentUser = useAppStore(state => state.currentUser);
  const district = useAppStore(state => state.district);
  const setDistrict = useAppStore(state => state.setDistrict);
  const userLocation = useAppStore(state => state.userLocation);
  const setUserLocation = useAppStore(state => state.setUserLocation);
  
  const searchFilters = useAppStore(state => state.searchFilters);
  const updateFilters = useAppStore(state => state.updateFilters);
  const resetFilters = useAppStore(state => state.resetFilters);

  // Component states
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [showDistrictSelector, setShowDistrictSelector] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedMapPack, setSelectedMapPack] = useState<Pack | null>(null);
  
  // Loading state simulation
  const [initialLoading, setInitialLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  // Load and seed checks
  const [packs, setPacks] = useState<Pack[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [welcomeCoupon, setWelcomeCoupon] = useState<any | null>(null);
  const [welcomeCouponTimeStr, setWelcomeCouponTimeStr] = useState('');

  const loadData = () => {
    if (!currentUser) return;
    
    // Get all packs from DB
    const allPacks = db.packs.getAll();
    // Filter active packs based on business logic
    const activePacks = allPacks.filter(isPackActive);
    setPacks(activePacks);

    // Get businesses
    setBusinesses(db.businesses.getAll());

    // Get user favorites
    const userFavs = db.favorites.getByUser(currentUser.id).map(f => f.business_id);
    setFavorites(userFavs);

    // Check welcome coupon
    const welcome = db.coupons.getAll().find(
      c => c.user_id === currentUser.id && c.tipo === 'bienvenida' && !c.usado
    );
    setWelcomeCoupon(welcome || null);
  };

  useEffect(() => {
    loadData();
    const timer = setTimeout(() => setInitialLoading(false), 800); // Shimmer skeleton delay
    return () => clearTimeout(timer);
  }, [currentUser]);

  // Update Welcome Coupon Countdown (RN-02: 72 hours)
  useEffect(() => {
    if (!welcomeCoupon) return;

    const updateTimer = () => {
      const remaining = new Date(welcomeCoupon.vence_en).getTime() - Date.now();
      if (remaining <= 0) {
        setWelcomeCoupon(null);
        setWelcomeCouponTimeStr('');
        return;
      }
      const totalHours = Math.floor(remaining / 3600000);
      const mins = Math.floor((remaining % 3600000) / 60000);
      setWelcomeCouponTimeStr(`${totalHours}:${mins.toString().padStart(2, '0')} h`);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 60000);
    return () => clearInterval(interval);
  }, [welcomeCoupon]);

  const handleToggleFavorite = (businessId: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!currentUser) return;

    if (favorites.includes(businessId)) {
      db.favorites.delete(currentUser.id, businessId);
      track('pack_favorite_removed', { business_id: businessId });
      alert('Negocio eliminado de favoritos');
    } else {
      db.favorites.create({
        id: `fav-${Math.random().toString(36).substr(2, 9)}`,
        user_id: currentUser.id,
        business_id: businessId
      });
      track('pack_favorite_added', { business_id: businessId });
      alert('¡Guardado en favoritos!');
    }
    loadData();
  };

  // Filter Logic
  const getFilteredPacks = () => {
    return packs.filter(pack => {
      const biz = businesses.find(b => b.id === pack.business_id);
      if (!biz) return false;

      // 1. Text Query
      if (searchFilters.query) {
        const queryClean = searchFilters.query.toLowerCase();
        const matchesQuery = 
          pack.nombre.toLowerCase().includes(queryClean) ||
          biz.nombre.toLowerCase().includes(queryClean) ||
          pack.categoria.toLowerCase().includes(queryClean);
        if (!matchesQuery) return false;
      }

      // 2. Category Chip Filter
      if (searchFilters.categoria !== 'Todos') {
        if (pack.categoria.toLowerCase() !== searchFilters.categoria.toLowerCase()) {
          return false;
        }
      }

      // 3. Distance Filter
      if (userLocation) {
        const dist = calculateDistance(userLocation.lat, userLocation.lng, biz.lat, biz.lng);
        if (dist > searchFilters.distancia) {
          return false;
        }
      }

      // 4. Max Price Filter
      if (pack.precio_rescate > searchFilters.precioMax) {
        return false;
      }

      // 5. Stock availability
      if (searchFilters.soloStock && pack.stock_actual <= 0) {
        return false;
      }

      return true;
    });
  };

  // "Se acaban pronto" carrusel items
  // Window start in less than 2 hours
  const getEndingSoonPacks = () => {
    return packs.filter(pack => {
      const [startH, startM] = pack.recojo_inicio.split(':').map(Number);
      const startToday = new Date();
      startToday.setHours(startH, startM, 0, 0);
      const remainingMs = startToday.getTime() - Date.now();
      const twoHoursInMs = 2 * 60 * 60 * 1000;
      
      // Starts within 2 hours or window already active but ending today
      return pack.stock_actual > 0 && remainingMs <= twoHoursInMs;
    });
  };

  const filteredPacksList = getFilteredPacks();
  const endingSoonPacks = getEndingSoonPacks();

  // District manual coordination update
  const handleSelectDistrict = (dist: string) => {
    setDistrict(dist);
    setShowDistrictSelector(false);
    
    // GPS mock coordinators update
    let coords = { lat: -8.1116, lng: -79.0288 };
    if (dist === 'Víctor Larco') coords = { lat: -8.1206, lng: -79.0407 };
    else if (dist === 'La Esperanza') coords = { lat: -8.0790, lng: -79.0490 };
    else if (dist === 'El Porvenir') coords = { lat: -8.0830, lng: -79.0150 };
    else if (dist === 'Huanchaco') coords = { lat: -8.0770, lng: -79.1170 };
    
    setUserLocation(coords);
    track('location_granted', { method: 'homepage_manual_district', district: dist });
    loadData();
  };

  const CATEGORIES = ['Todos', 'Panadería', 'Cafetería', 'Menú del día', 'Supermercado', 'Postres', 'Frutas'];

  return (
    <main className="flex-grow flex flex-col bg-fr-crema relative">
      
      {/* Sticky Header with Search */}
      <header className="sticky top-0 z-30 bg-fr-crema/90 backdrop-blur-md border-b border-fr-kraft/40 px-5 pt-3 pb-3 flex flex-col gap-3">
        {/* District Selector & Bell */}
        <div className="flex justify-between items-center">
          <button 
            onClick={() => setShowDistrictSelector(!showDistrictSelector)}
            className="flex items-center gap-1 font-semibold text-fr-carbon hover:text-fr-verde transition-fr cursor-pointer"
          >
            <span className="text-xs text-fr-gris font-normal mr-1">Rescatando en</span>
            <span className="text-sm font-bold">{district}</span>
            <ChevronDown className="w-4 h-4 text-fr-verde" />
          </button>

          {/* Bell Icon Notification Indicator */}
          <button 
            onClick={() => setShowNotifications(true)}
            className="w-9 h-9 flex items-center justify-center bg-fr-blanco rounded-full border border-fr-kraft text-fr-carbon relative hover:bg-fr-crema transition-fr cursor-pointer"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-fr-naranja rounded-full"></span>
          </button>
        </div>

        {/* Search Input Bar */}
        <div className="relative">
          <input
            type="text"
            placeholder="Busca un local o tipo de comida"
            value={searchFilters.query}
            onChange={(e) => {
              const val = e.target.value;
              updateFilters({ query: val });
              if (val.length >= 3) {
                track('search_query', { query: val });
              }
            }}
            className="w-full bg-fr-blanco border border-fr-kraft rounded-full h-11 pl-11 pr-4 text-sm text-fr-carbon focus:outline-none focus:border-fr-verde transition-fr"
          />
          <Search className="w-5 h-5 text-fr-gris absolute left-4 top-3" />
        </div>
      </header>

      {/* District Dropdown Overlay */}
      {showDistrictSelector && (
        <div className="absolute top-14 left-5 right-5 bg-fr-blanco border border-fr-kraft rounded-xl p-3 shadow-lg z-50 flex flex-col gap-1.5 animate-fadeIn">
          {['Trujillo Centro', 'Víctor Larco', 'La Esperanza', 'El Porvenir', 'Huanchaco'].map((d) => (
            <button
              key={d}
              onClick={() => handleSelectDistrict(d)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition-fr ${
                district === d ? 'bg-fr-verde text-fr-crema' : 'text-fr-carbon hover:bg-fr-crema'
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      )}

      {/* Welcome Coupon Card Banner */}
      {welcomeCoupon && (
        <div className="px-5 mt-4">
          <button
            onClick={() => {
              // Apply welcome filter: S/ 15 minimum
              updateFilters({ precioMax: 40, soloStock: true });
              alert('Filtros ajustados para packs aplicables para tu cupón (S/ 15 a más)');
            }}
            className="w-full flex items-center justify-between p-4 bg-fr-blanco border-2 border-dashed border-fr-verde rounded-xl relative select-none hover:bg-fr-crema/40 transition-fr text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-fr-verde/10 rounded-full flex items-center justify-center text-fr-verde">
                <Info className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs text-fr-gris uppercase tracking-wider font-semibold">Cupón de bienvenida</h4>
                <p className="text-sm font-bold text-fr-verde-hondo">Tienes S/ 15.00 de regalo</p>
              </div>
            </div>
            <span className="font-util text-xs text-fr-naranja font-bold px-2 py-1 bg-fr-naranja/10 rounded">
              Vence en {welcomeCouponTimeStr}
            </span>
          </button>
        </div>
      )}

      {/* Categories Horizontal scroll */}
      <div className="px-5 mt-4 overflow-x-auto flex gap-2 no-scrollbar">
        {CATEGORIES.map((cat) => {
          const isActive = searchFilters.categoria === cat;
          return (
            <button
              key={cat}
              onClick={() => {
                updateFilters({ categoria: cat });
                track('filter_category_selected', { category: cat });
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-fr border border-fr-kraft ${
                isActive ? 'bg-fr-verde text-fr-crema border-fr-verde' : 'bg-fr-blanco text-fr-carbon hover:bg-fr-crema'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Active Packs Content Area */}
      {initialLoading ? (
        // Shimmer Card Skeleton List
        <div className="p-5 space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="animate-pulse bg-fr-blanco border border-fr-kraft rounded-2xl h-72 flex flex-col overflow-hidden">
              <div className="h-44 bg-fr-kraft/40" />
              <div className="p-4 flex-grow flex flex-col gap-2">
                <div className="h-4 bg-fr-kraft/60 w-1/3 rounded" />
                <div className="h-6 bg-fr-kraft/60 w-3/4 rounded" />
                <div className="h-4 bg-fr-kraft/60 w-1/2 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : viewMode === 'map' ? (
        // MAP VIEW (MapLibre GL full screen height)
        <div className="flex-1 min-h-[450px] relative mt-4">
          <CustomMap
            packs={filteredPacksList}
            businesses={businesses}
            center={userLocation || { lat: -8.1116, lng: -79.0288 }}
            onSelectPack={(pack) => {
              setSelectedMapPack(pack);
              track('pack_view', { pack_id: pack.id, source: 'map_pin' });
            }}
          />

          {/* Bottom sheet map card indicator */}
          {selectedMapPack && (() => {
            const biz = businesses.find(b => b.id === selectedMapPack.business_id);
            if (!biz) return null;
            return (
              <div className="absolute bottom-4 left-4 right-4 bg-fr-blanco border border-fr-kraft p-4 rounded-2xl shadow-xl z-50 animate-slideUp">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-fr-verde bg-fr-verde/10 px-2 py-0.5 rounded">
                    {biz.nombre}
                  </span>
                  <button 
                    onClick={() => setSelectedMapPack(null)}
                    className="text-fr-gris hover:text-fr-carbon"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <h4 className="font-display text-base font-bold text-fr-verde-hondo mb-1">{selectedMapPack.nombre}</h4>
                <div className="flex items-baseline gap-2 mt-2.5">
                  <span className="text-fr-gris line-through text-xs">{formatCurrency(selectedMapPack.precio_original)}</span>
                  <span className="text-fr-verde font-display text-lg font-bold">{formatCurrency(selectedMapPack.precio_rescate)}</span>
                </div>
                <button
                  onClick={() => router.push(`/pack/${selectedMapPack.id}`)}
                  className="w-full bg-fr-verde text-fr-crema font-bold rounded-xl py-2 mt-3 text-sm flex items-center justify-center hover:bg-fr-verde-hondo transition-fr"
                >
                  Ver Ficha Pack
                </button>
              </div>
            );
          })()}
        </div>
      ) : (
        // LIST VIEW (Default B2C content)
        <div className="flex-grow">
          
          {/* 1. "Se acaban pronto" carrusel list */}
          {endingSoonPacks.length > 0 && !searchFilters.query && (
            <div className="mt-5">
              <div className="px-5 flex items-center justify-between mb-3">
                <h3 className="font-display text-base font-bold text-fr-verde-hondo">
                  Se acaban pronto
                </h3>
                <span className="bg-fr-naranja/10 text-fr-naranja font-util text-xs font-bold px-2 py-0.5 rounded-full">
                  {endingSoonPacks.length} packs
                </span>
              </div>
              
              <div className="overflow-x-auto flex gap-4 px-5 pb-2 no-scrollbar">
                {endingSoonPacks.map((pack) => {
                  const biz = businesses.find(b => b.id === pack.business_id);
                  if (!biz) return null;
                  return (
                    <div key={pack.id} className="w-[280px] flex-shrink-0">
                      <TicketCard
                        pack={pack}
                        business={biz}
                        isFavorite={favorites.includes(biz.id)}
                        onToggleFavorite={(e) => handleToggleFavorite(biz.id, e)}
                        userCoords={userLocation}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 2. "Cerca de ti" vertical list */}
          <div className="px-5 mt-5 pb-6">
            <h3 className="font-display text-base font-bold text-fr-verde-hondo mb-4">
              Cerca de ti
            </h3>

            {filteredPacksList.length > 0 ? (
              <div className="space-y-4">
                {filteredPacksList.map((pack) => {
                  const biz = businesses.find(b => b.id === pack.business_id);
                  if (!biz) return null;
                  return (
                    <TicketCard
                      key={pack.id}
                      pack={pack}
                      business={biz}
                      isFavorite={favorites.includes(biz.id)}
                      onToggleFavorite={(e) => handleToggleFavorite(biz.id, e)}
                      userCoords={userLocation}
                    />
                  );
                })}
              </div>
            ) : (
              // Empty State view
              <div className="flex flex-col items-center justify-center py-12 text-center select-none">
                <div className="relative w-40 h-40 mb-4 opacity-70">
                  <Image
                    src="/img/empty-packs.png"
                    alt="No hay packs"
                    fill
                    className="object-contain"
                  />
                </div>
                <h4 className="font-display text-base font-bold text-fr-verde-hondo mb-2">
                  Por ahora no hay packs cerca
                </h4>
                <p className="text-fr-gris text-xs px-6 leading-relaxed mb-6">
                  Los negocios publican sus packs entre las 4 y 7 p. m. Activa los avisos y te contamos apenas salga uno.
                </p>
                <button
                  onClick={() => alert('Avisos activados con éxito')}
                  className="bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema font-bold px-5 py-2.5 rounded-xl text-sm transition-fr shadow"
                >
                  Activar avisos
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Toggle view button */}
      <button
        onClick={() => {
          const mode = viewMode === 'list' ? 'map' : 'list';
          setViewMode(mode);
          track('toggle_view_mode', { mode });
        }}
        className="fixed bottom-20 right-4 bg-fr-blanco text-fr-verde border border-fr-kraft font-semibold px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 z-40 transition-fr active:scale-95 cursor-pointer hover:bg-fr-crema"
      >
        {viewMode === 'list' ? (
          <>
            <Map className="w-4.5 h-4.5" />
            <span className="text-xs font-bold uppercase tracking-wider">Ver Mapa</span>
          </>
        ) : (
          <>
            <List className="w-4.5 h-4.5" />
            <span className="text-xs font-bold uppercase tracking-wider">Ver Lista</span>
          </>
        )}
      </button>

      {/* Push notifications dialog list overlay */}
      {showNotifications && (
        <div className="fixed inset-0 bg-fr-carbon/30 backdrop-blur-sm z-50 flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-fr-blanco rounded-t-[20px] p-6 max-h-[80vh] overflow-y-auto animate-slideUp border-t border-fr-kraft">
            <div className="flex justify-between items-center pb-4 border-b border-fr-kraft mb-4">
              <h3 className="font-display text-base font-bold text-fr-verde-hondo flex items-center gap-2">
                <BellRing className="w-5 h-5 text-fr-verde animate-bounce" />
                Notificaciones Push
              </h3>
              <button 
                onClick={() => setShowNotifications(false)}
                className="w-8 h-8 rounded-full bg-fr-crema flex items-center justify-center text-fr-carbon hover:bg-fr-kraft transition-fr"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Notification messages list */}
            <div className="space-y-3.5">
              {[
                { title: 'Nuevo pack cerca 🥖', body: 'Panadería San José publicó 4 bolsas a S/ 6. Recojo 7:00 – 9:00 p. m.', date: 'Hace 5 min' },
                { title: 'Tus S/ 15 vencen mañana ⏰', body: 'Úsalos en cualquier pack antes de que se venzan.', date: 'Hace 1 hora' },
                { title: '¡Rescataste 1.2 kg! 🎉', body: 'Ganaste 10 FoodCoins. Gracias por no dejar que se bote.', date: 'Hace 2 días' },
                { title: 'Ganaste S/ 10 🎁', body: 'Luis hizo su primera compra con tu código.', date: 'Hace 3 días' }
              ].map((n, i) => (
                <div key={i} className="p-3.5 bg-fr-crema rounded-xl border border-fr-kraft space-y-1 hover:border-fr-verde transition-fr cursor-pointer">
                  <div className="flex justify-between items-start">
                    <h5 className="text-xs font-bold text-fr-carbon">{n.title}</h5>
                    <span className="text-[10px] text-fr-gris font-medium uppercase font-util">{n.date}</span>
                  </div>
                  <p className="text-xs text-fr-gris leading-relaxed">{n.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
