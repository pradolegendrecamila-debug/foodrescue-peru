import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Star, Heart, MapPin, Clock } from 'lucide-react';
import { Pack, Business } from '@/lib/db';
import { formatCurrency, format12hTime, calculateDistance } from '@/lib/business-rules';
import SelloDescuento from '@/components/ui/SelloDescuento';

interface TicketCardProps {
  pack: Pack;
  business: Business;
  isFavorite: boolean;
  onToggleFavorite: (e: React.MouseEvent) => void;
  userCoords: { lat: number; lng: number } | null;
}

export default function TicketCard({
  pack,
  business,
  isFavorite,
  onToggleFavorite,
  userCoords,
}: TicketCardProps) {
  const dist = userCoords 
    ? calculateDistance(userCoords.lat, userCoords.lng, business.lat, business.lng)
    : null;

  const showUrgencia = pack.stock_actual > 0 && pack.stock_actual <= 3;
  const isAgotado = pack.stock_actual === 0;

  return (
    <Link href={`/pack/${pack.id}`} className="block focus:outline-none group">
      <div 
        className="relative bg-fr-blanco border border-fr-kraft rounded-[14px] overflow-hidden transition-fr shadow-[0_2px_12px_rgba(14,59,38,0.04)] group-hover:shadow-[0_4px_16px_rgba(14,59,38,0.08)] group-hover:-translate-y-0.5 flex flex-col mb-4"
        style={{ contentVisibility: 'auto' }}
      >
        {/* Photo Container (16:9) */}
        <div className="relative aspect-[16/9] w-full bg-fr-kraft overflow-hidden">
          <Image
            src={pack.foto_url}
            alt={pack.nombre}
            fill
            className={`object-cover transition-fr group-hover:scale-105 ${isAgotado ? 'grayscale brightness-75' : ''}`}
            sizes="(max-width: 430px) 100vw, 430px"
          />
          
          {/* Favorite button */}
          <button
            onClick={onToggleFavorite}
            className="absolute top-3 left-3 w-9 h-9 flex items-center justify-center bg-fr-blanco/90 hover:bg-fr-blanco rounded-full shadow-sm transition-fr z-10 active:scale-95"
            aria-label={isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"}
          >
            <Heart 
              className={`w-5 h-5 transition-fr ${isFavorite ? 'fill-fr-rojo stroke-fr-rojo' : 'stroke-fr-carbon hover:stroke-fr-rojo'}`} 
            />
          </button>

          {/* Sello de Descuento rotated overlay on upper right */}
          <div className="absolute top-4 right-2 z-10">
            <SelloDescuento descuento={pack.descuento_pct} />
          </div>

          {/* Agotado Overlay */}
          {isAgotado && (
            <div className="absolute inset-0 bg-fr-carbon/40 flex items-center justify-center">
              <span className="bg-fr-rojo text-fr-crema font-display px-4 py-2 rounded-lg text-lg transform -rotate-3 border-2 border-fr-crema shadow-md">
                ¡AGOTADO!
              </span>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-4 flex-1 flex flex-col">
          {/* Business Row */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="relative w-6 h-6 rounded-full overflow-hidden border border-fr-kraft bg-fr-crema">
                <Image
                  src={business.logo_url}
                  alt={business.nombre}
                  fill
                  className="object-cover"
                  sizes="24px"
                />
              </div>
              <span className="font-semibold text-sm text-fr-carbon truncate max-w-[150px]">
                {business.nombre}
              </span>
            </div>
            
            {/* Rating */}
            <div className="flex items-center gap-1 bg-fr-crema px-2 py-0.5 rounded-full border border-fr-kraft">
              <Star className="w-3.5 h-3.5 fill-fr-oro stroke-fr-oro" />
              <span className="font-util text-xs font-bold text-fr-carbon">{business.rating_promedio.toFixed(1)}</span>
            </div>
          </div>

          {/* Pack Title */}
          <h3 className="font-display text-lg text-fr-verde-hondo leading-tight mb-2 group-hover:text-fr-verde transition-fr">
            {pack.nombre}
          </h3>

          {/* Details metadata */}
          <div className="space-y-1.5 mb-3 text-sm text-fr-gris">
            {/* Hour window */}
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-fr-verde" />
              <span>Recoge hoy {format12hTime(pack.recojo_inicio)} – {format12hTime(pack.recojo_fin)}</span>
            </div>

            {/* Location & distance */}
            <div className="flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-fr-verde" />
              <span className="truncate">
                {dist !== null ? `A ${dist} km · ` : ''}{business.distrito}
              </span>
            </div>

            {/* Urgencia stock label */}
            {showUrgencia && (
              <div className="flex items-center gap-1.5 text-fr-naranja font-semibold font-util text-xs animate-pulse-slow">
                <span className="text-sm">●</span>
                <span>Quedan {pack.stock_actual} bolsas</span>
              </div>
            )}
          </div>

          {/* Pricing Row */}
          <div className="mt-auto pt-3 border-t border-fr-kraft flex items-baseline gap-2.5">
            <span className="text-fr-gris line-through text-sm font-medium">
              {formatCurrency(pack.precio_original)}
            </span>
            <span className="text-fr-verde font-display text-2xl font-bold">
              {formatCurrency(pack.precio_rescate)}
            </span>
          </div>
        </div>

        {/* Decorative ticket cutout edge at bottom */}
        <div className="ticket-cutout-bottom" />
      </div>
    </Link>
  );
}
