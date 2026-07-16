'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, Heart, Star, Clock, MapPin, Info, Plus, Minus, Share2 } from 'lucide-react';
import { db, Pack, Business, Review } from '@/lib/db';
import { useAppStore } from '@/lib/store';
import { formatCurrency, format12hTime, calculateDistance, IMPACT_KG_PER_PACK, IMPACT_CO2_PER_PACK } from '@/lib/business-rules';
import SelloDescuento from '@/components/ui/SelloDescuento';
import { track } from '@/lib/analytics';

export default function PackDetailPage() {
  const router = useRouter();
  const params = useParams();
  const packId = params.id as string;

  const currentUser = useAppStore(state => state.currentUser);
  const userLocation = useAppStore(state => state.userLocation);
  const addToCart = useAppStore(state => state.addToCart);

  const [pack, setPack] = useState<Pack | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [quantity, setQuantity] = useState(1);

  // Countdown timer state
  const [timeRemaining, setTimeRemaining] = useState<number>(0);
  const [isUrgent, setIsUrgent] = useState(false);

  useEffect(() => {
    if (!packId) return;

    const selectedPack = db.packs.get(packId);
    if (!selectedPack) {
      router.push('/404');
      return;
    }

    setPack(selectedPack);

    const selectedBiz = db.businesses.get(selectedPack.business_id);
    if (selectedBiz) setBusiness(selectedBiz);

    const packReviews = db.reviews.getForBusiness(selectedPack.business_id).slice(0, 3);
    setReviews(packReviews);

    if (currentUser) {
      const favs = db.favorites.getByUser(currentUser.id);
      setIsFavorite(favs.some(f => f.business_id === selectedPack.business_id));
    }

    track('pack_view', { pack_id: packId, price: selectedPack.precio_rescate });
  }, [packId, currentUser]);

  // Countdown clock timer logic
  useEffect(() => {
    if (!pack) return;

    const timer = setInterval(() => {
      const [finH, finM] = pack.recojo_fin.split(':').map(Number);
      const finTime = new Date();
      finTime.setHours(finH, finM, 0, 0);

      const diff = finTime.getTime() - Date.now();
      if (diff <= 0) {
        setTimeRemaining(0);
        setIsUrgent(false);
        clearInterval(timer);
      } else {
        setTimeRemaining(diff);
        // Under 30 minutes (30 * 60 * 1000 = 1800000 ms)
        setIsUrgent(diff < 1800000);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [pack]);

  const handleToggleFavorite = () => {
    if (!currentUser || !pack || !business) return;

    if (isFavorite) {
      db.favorites.delete(currentUser.id, business.id);
      setIsFavorite(false);
      track('pack_favorite_removed', { business_id: business.id });
    } else {
      db.favorites.create({
        id: `fav-${Math.random().toString(36).substr(2, 9)}`,
        user_id: currentUser.id,
        business_id: business.id
      });
      setIsFavorite(true);
      track('pack_favorite_added', { business_id: business.id });
    }
  };

  const handleCheckout = () => {
    if (!pack) return;
    addToCart(pack, quantity);
    track('checkout_start', { pack_id: pack.id, cantidad: quantity });
    router.push('/checkout');
  };

  if (!pack || !business) {
    return (
      <div className="flex-1 flex items-center justify-center bg-fr-crema">
        <div className="animate-pulse text-fr-verde font-semibold">Cargando pack...</div>
      </div>
    );
  }

  // Format countdown string HH:MM:SS
  const formatCountdown = (ms: number): string => {
    if (ms <= 0) return '00:00:00';
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const distance = userLocation 
    ? calculateDistance(userLocation.lat, userLocation.lng, business.lat, business.lng)
    : null;

  const ahorro = pack.precio_original - pack.precio_rescate;
  const maxQty = Math.min(pack.stock_actual, 3); // Max 3 per user B2C rule

  return (
    <div className="flex-grow flex flex-col bg-fr-crema pb-[90px] relative select-none">
      
      {/* 1. Header Gallery Photo (300px) */}
      <div className="relative h-[300px] w-full bg-fr-kraft overflow-hidden">
        <Image
          src={pack.foto_url}
          alt={pack.nombre}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-fr-carbon/60 via-transparent to-fr-carbon/30" />

        {/* Floating Action Controls */}
        <div className="absolute top-4 left-4 right-4 flex justify-between items-center z-15">
          <button
            onClick={() => router.back()}
            className="w-9 h-9 bg-fr-blanco/90 hover:bg-fr-blanco rounded-full flex items-center justify-center shadow-md transition-fr active:scale-95 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5 text-fr-carbon" />
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: `Rescata ${pack.nombre} en FoodRescue Perú`,
                    text: `¡Ahorra en ${business.nombre}! Llévate comida de calidad con un ${pack.descuento_pct}% de descuento.`,
                    url: window.location.href,
                  });
                  track('referral_shared', { pack_id: pack.id });
                } else {
                  alert('Copiado enlace al portapapeles');
                }
              }}
              className="w-9 h-9 bg-fr-blanco/90 hover:bg-fr-blanco rounded-full flex items-center justify-center shadow-md transition-fr active:scale-95 cursor-pointer"
            >
              <Share2 className="w-4.5 h-4.5 text-fr-carbon" />
            </button>

            <button
              onClick={handleToggleFavorite}
              className="w-9 h-9 bg-fr-blanco/90 hover:bg-fr-blanco rounded-full flex items-center justify-center shadow-md transition-fr active:scale-95 cursor-pointer"
            >
              <Heart className={`w-5 h-5 transition-fr ${isFavorite ? 'fill-fr-rojo stroke-fr-rojo' : 'text-fr-carbon'}`} />
            </button>
          </div>
        </div>

        {/* Large SelloDescuento rotated overlay on photo */}
        <div className="absolute bottom-5 right-4 z-20">
          <SelloDescuento descuento={pack.descuento_pct} className="scale-110" />
        </div>
      </div>

      {/* 2. Main Body Container */}
      <div className="px-5 pt-5 space-y-6">
        
        {/* Title, rating and Business Name */}
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Link 
              href={`/buscar?query=${encodeURIComponent(business.nombre)}`}
              className="text-xs font-bold uppercase tracking-wider text-fr-verde bg-fr-verde/10 px-2 py-0.5 rounded"
            >
              {business.nombre}
            </Link>
            <div className="flex items-center gap-0.5 text-xs text-fr-carbon font-bold">
              <Star className="w-3.5 h-3.5 fill-fr-oro stroke-fr-oro" />
              <span>{business.rating_promedio.toFixed(1)} ({business.total_resenas} reseñas)</span>
            </div>
          </div>

          <h1 className="font-display text-2xl font-bold text-fr-verde-hondo leading-tight">
            {pack.nombre}
          </h1>

          {/* Pricing Row */}
          <div className="flex items-center gap-3 mt-3">
            <span className="text-fr-gris line-through text-sm">
              {formatCurrency(pack.precio_original)}
            </span>
            <span className="text-fr-verde font-display text-3xl font-bold">
              {formatCurrency(pack.precio_rescate)}
            </span>
            <span className="bg-fr-kraft text-fr-carbon font-bold text-xs px-2.5 py-1 rounded-md">
              Ahorras {formatCurrency(ahorro)}
            </span>
          </div>
        </div>

        {/* Countdown urgency timer */}
        {timeRemaining > 0 && (
          <div className={`p-3.5 rounded-[12px] border border-fr-kraft flex items-center justify-between transition-fr ${
            isUrgent ? 'bg-fr-naranja/10 border-fr-naranja animate-pulse-slow' : 'bg-fr-blanco'
          }`}>
            <div className="flex items-center gap-2.5">
              <Clock className={`w-5 h-5 ${isUrgent ? 'text-fr-naranja' : 'text-fr-verde'}`} />
              <span className={`text-sm font-semibold ${isUrgent ? 'text-fr-naranja' : 'text-fr-carbon'}`}>
                {isUrgent ? '¡El pedido cierra pronto!' : 'Tiempo restante para ordenar:'}
              </span>
            </div>
            <span className={`font-util text-base font-bold ${isUrgent ? 'text-fr-naranja' : 'text-fr-carbon'}`}>
              {formatCountdown(timeRemaining)}
            </span>
          </div>
        )}

        {/* Qué puede venir description */}
        <div>
          <h3 className="text-sm font-bold text-fr-carbon uppercase tracking-wider mb-2">Qué puede venir</h3>
          <p className="text-fr-gris text-sm leading-relaxed">
            {pack.descripcion} Es una bolsa sorpresa: el contenido cambia diariamente según los excedentes disponibles del negocio al cierre. ¡Siempre te llevarás una rica sorpresa!
          </p>
        </div>

        {/* Mandatory Warning Card */}
        <div className="bg-fr-kraft/40 border border-fr-kraft rounded-[12px] p-4 flex gap-3 select-none">
          <Info className="w-5 h-5 text-fr-verde shrink-0 mt-0.5" />
          <div className="text-xs text-fr-carbon leading-relaxed">
            <strong className="font-bold">Aviso importante:</strong> Son productos del día, en buen estado y aptos para consumo. Consúmelos preferentemente hoy.
          </div>
        </div>

        {/* Recojo Map location */}
        <div>
          <h3 className="text-sm font-bold text-fr-carbon uppercase tracking-wider mb-3">Punto de recojo</h3>
          
          {/* Static map box representation */}
          <div className="relative h-40 w-full bg-fr-kraft border border-fr-kraft rounded-[12px] overflow-hidden mb-3">
            <Image
              src={`https://a.tile.openstreetmap.org/15/9380/11880.png`} // Dummy map background
              alt="Punto de recojo"
              fill
              className="object-cover opacity-60"
            />
            {/* Centered marker */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 bg-fr-verde rounded-full border-2 border-fr-crema shadow-lg flex items-center justify-center">
                <MapPin className="w-4.5 h-4.5 text-fr-crema" />
              </div>
            </div>
          </div>

          <div className="space-y-1 text-sm text-fr-carbon">
            <p className="font-semibold">{business.direccion}</p>
            <p className="text-fr-gris text-xs">{business.referencia}</p>
            <p className="text-fr-gris text-xs mt-1">
              Recojo hoy entre <strong className="text-fr-carbon font-semibold">{format12hTime(pack.recojo_inicio)}</strong> y <strong className="text-fr-carbon font-semibold">{format12hTime(pack.recojo_fin)}</strong>
            </p>
            {distance !== null && (
              <p className="text-xs text-fr-verde font-semibold mt-1">
                A {distance} km de tu ubicación
              </p>
            )}
          </div>

          {/* Google Maps link */}
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${business.lat},${business.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-fr-verde hover:text-fr-verde-hondo text-sm font-bold mt-2.5 inline-block hover:underline"
          >
            Cómo llegar (abrir en Google Maps)
          </a>
        </div>

        {/* Environmental impact badges */}
        <div className="border-t border-b border-fr-kraft py-4 select-none">
          <h3 className="text-sm font-bold text-fr-carbon uppercase tracking-wider mb-3">Tu impacto con este pack</h3>
          <div className="grid grid-cols-2 gap-3 text-center">
            <div className="p-3 bg-fr-verde/5 border border-fr-verde/15 rounded-xl">
              <span className="font-util text-lg font-bold text-fr-verde">-{IMPACT_KG_PER_PACK} kg</span>
              <p className="text-[10px] text-fr-gris uppercase mt-1">Comida rescatada</p>
            </div>
            <div className="p-3 bg-fr-verde/5 border border-fr-verde/15 rounded-xl">
              <span className="font-util text-lg font-bold text-fr-verde">-{IMPACT_CO2_PER_PACK} kg</span>
              <p className="text-[10px] text-fr-gris uppercase mt-1">CO₂ evitado</p>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="pb-6">
          <h3 className="text-sm font-bold text-fr-carbon uppercase tracking-wider mb-3">Opiniones de rescatistas</h3>
          
          {reviews.length > 0 ? (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div key={rev.id} className="border-b border-fr-kraft pb-3 last:border-b-0 space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-fr-carbon">{rev.user_nombre}</span>
                    <div className="flex gap-0.5">
                      {Array(5).fill(0).map((_, i) => (
                        <Star 
                          key={i} 
                          className={`w-3 h-3 ${i < rev.estrellas ? 'fill-fr-oro stroke-fr-oro' : 'stroke-fr-kraft'}`} 
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-fr-gris leading-relaxed">{rev.comentario}</p>
                </div>
              ))}
              
              <Link 
                href={`/buscar?query=${encodeURIComponent(business.nombre)}`} 
                className="text-xs text-fr-verde font-bold hover:underline"
              >
                Ver todas las reseñas
              </Link>
            </div>
          ) : (
            <p className="text-xs text-fr-gris italic">Aún no hay reseñas para este local. ¡Sé el primero!</p>
          )}
        </div>
      </div>

      {/* 3. Fixed Bottom Bar */}
      <div className="fixed bottom-0 w-full max-w-[430px] bg-fr-blanco border-t border-fr-kraft px-5 py-4 flex gap-4 items-center z-45 shadow-[0_-4px_16px_rgba(14,59,38,0.06)]">
        {pack.stock_actual > 0 ? (
          <>
            {/* Quantity Selector */}
            <div className="flex items-center border border-fr-kraft rounded-xl bg-fr-crema">
              <button
                disabled={quantity <= 1}
                onClick={() => setQuantity(quantity - 1)}
                className="w-10 h-10 flex items-center justify-center text-fr-carbon hover:bg-fr-kraft rounded-l-xl transition-fr disabled:opacity-40"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-util text-sm font-bold px-3 select-none text-fr-carbon">{quantity}</span>
              <button
                disabled={quantity >= maxQty}
                onClick={() => setQuantity(quantity + 1)}
                className="w-10 h-10 flex items-center justify-center text-fr-carbon hover:bg-fr-kraft rounded-r-xl transition-fr disabled:opacity-40"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            {/* CTA action button */}
            <button
              onClick={handleCheckout}
              className="flex-1 bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-xl h-[52px] transition-fr shadow-md flex items-center justify-center cursor-pointer active:scale-98"
            >
              Reservar por {formatCurrency(pack.precio_rescate * quantity)}
            </button>
          </>
        ) : (
          // Out of stock view
          <div className="w-full flex gap-3">
            <button
              disabled
              className="flex-1 bg-fr-gris text-fr-blanco font-semibold rounded-xl h-[52px] cursor-not-allowed flex items-center justify-center"
            >
              Agotado
            </button>
            <button
              onClick={() => alert('Te avisaremos si publican otra bolsa')}
              className="bg-transparent hover:bg-fr-crema border-1.5 border-fr-verde text-fr-verde font-semibold rounded-xl h-[52px] px-4 text-xs transition-fr cursor-pointer"
            >
              Avísame si publican otro
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
