'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, MapPin, Calendar, ClipboardCheck, Share2 } from 'lucide-react';
import { db, Order, Pack, Business } from '@/lib/db';
import { formatCurrency, format12hTime } from '@/lib/business-rules';
import { useAppStore } from '@/lib/store';
import { track } from '@/lib/analytics';

export default function OrderConfirmedPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params.id as string;

  const currentUser = useAppStore(state => state.currentUser);
  
  const [order, setOrder] = useState<Order | null>(null);
  const [pack, setPack] = useState<Pack | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [stampActive, setStampActive] = useState(false);

  useEffect(() => {
    if (!orderId) return;
    const selectedOrder = db.orders.get(orderId);
    if (!selectedOrder) {
      router.push('/inicio');
      return;
    }
    setOrder(selectedOrder);

    const selectedPack = db.packs.get(selectedOrder.pack_id);
    if (selectedPack) setPack(selectedPack);

    const selectedBiz = db.businesses.get(selectedOrder.business_id);
    if (selectedBiz) setBusiness(selectedBiz);

    // Trigger stamp animation after 300ms
    const timer = setTimeout(() => {
      setStampActive(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [orderId]);

  if (!order || !pack || !business || !currentUser) {
    return null;
  }

  // Format code with spaces, e.g. 482917 -> 4 8 2 9 1 7
  const formattedCode = order.codigo_recojo.split('').join(' ');

  const handleAddToCalendar = () => {
    const text = encodeURIComponent(`Recojo de pack FoodRescue: ${business.nombre}`);
    const dates = encodeURIComponent(`${new Date().toISOString().slice(0, 10).replace(/-/g, '')}T180000Z/${new Date().toISOString().slice(0, 10).replace(/-/g, '')}T210000Z`);
    const details = encodeURIComponent(`Código de recojo: ${order.codigo_recojo}. Dirección: ${business.direccion}`);
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${dates}&details=${details}`;
    window.open(url, '_blank');
  };

  const handleShareReferral = () => {
    if (navigator.share) {
      navigator.share({
        title: 'Te regalo S/ 10 en FoodRescue Perú',
        text: `Te regalo S/ 10 para rescatar comida en FoodRescue Perú. Usa mi código ${currentUser.codigo_referido} 👉`,
        url: window.location.origin,
      });
      track('referral_shared', { codigo: currentUser.codigo_referido });
    } else {
      navigator.clipboard.writeText(currentUser.codigo_referido);
      alert('Código copiado al portapapeles: ' + currentUser.codigo_referido);
    }
  };

  return (
    <main className="flex-1 flex flex-col bg-fr-crema p-5 select-none justify-between pb-8">
      {/* Top Header */}
      <div>
        <div className="flex items-center gap-3 mb-6">
          <Link href="/inicio" className="w-9 h-9 flex items-center justify-center bg-fr-blanco rounded-full border border-fr-kraft text-fr-carbon hover:bg-fr-kraft transition-fr">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-display text-xl font-bold text-fr-verde-hondo">
            ¡Pedido confirmado!
          </h1>
        </div>

        {/* Ticket troquelado container */}
        <div className="relative bg-fr-blanco border border-fr-kraft rounded-2xl p-5 shadow-md flex flex-col items-center text-center overflow-hidden mb-6">
          
          {/* Top troquelado cutout decoration */}
          <div className="ticket-cutout-top" />

          {/* Reserved Status Chip */}
          <span className="font-util text-xs font-bold uppercase tracking-[0.15em] bg-fr-verde/10 text-fr-verde px-3 py-1 rounded-full mb-5 mt-2">
            Reservado
          </span>

          {/* QR Code */}
          <div className="bg-fr-crema p-3 border border-fr-kraft rounded-xl mb-4 relative z-10">
            <QRCodeSVG value={order.codigo_recojo} size={150} fgColor="#0E3B26" bgColor="#FBF7EF" />
          </div>

          {/* 6 Digit Numeric Code */}
          <h2 className="font-util text-2xl font-bold text-fr-carbon tracking-[0.25em] mb-4 select-all">
            {formattedCode}
          </h2>

          {/* Dotted border line split */}
          <div className="w-full border-t-2 border-dashed border-fr-kraft my-4" />

          {/* Business & pickup metadata info */}
          <div className="space-y-1 mt-2 mb-3">
            <h4 className="font-display text-base font-bold text-fr-verde-hondo">{business.nombre}</h4>
            <p className="text-xs text-fr-gris flex items-center justify-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-fr-verde" />
              <span>{business.direccion}</span>
            </p>
            <p className="text-xs text-fr-carbon pt-1">
              Recoge hoy entre <strong className="font-semibold">{format12hTime(pack.recojo_inicio)}</strong> y <strong className="font-semibold">{format12hTime(pack.recojo_fin)}</strong>
            </p>
          </div>

          {/* Stamp animation overlay: Falls on ticket */}
          {stampActive && (
            <div className="absolute top-8 right-6 animate-stamp-fall z-25">
              <div 
                className="bg-fr-verde text-fr-crema border-2 border-fr-crema rounded px-2.5 py-0.5 text-[10px] font-extrabold uppercase font-util shadow-md select-none transform"
                style={{ borderRadius: '2px 5px 3px 6px', boxShadow: '0 0 0 2px var(--fr-verde)' }}
              >
                SALVADO
              </div>
            </div>
          )}

          {/* Bottom troquelado cutout decoration */}
          <div className="ticket-cutout-bottom" />
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${business.lat},${business.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-xl h-12 transition-fr shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <MapPin className="w-4 h-4" />
            <span>Cómo llegar</span>
          </a>

          <button
            onClick={handleAddToCalendar}
            className="w-full bg-transparent hover:bg-fr-kraft/20 border-1.5 border-fr-verde text-fr-verde font-semibold rounded-xl h-12 transition-fr flex items-center justify-center gap-2 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Agregar a mi calendario</span>
          </button>
        </div>

        {/* Referral Card widget */}
        <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 mt-6 text-center shadow-sm relative">
          <h4 className="font-display text-sm font-bold text-fr-verde-hondo mb-1">
            Invita y ganen S/ 10 cada uno
          </h4>
          <p className="text-fr-gris text-xs px-3 mb-3 leading-relaxed">
            Tu amigo recibe S/ 10 de descuento en su primera compra y tú recibes S/ 10 cuando complete su recojo.
          </p>
          <div className="flex gap-2">
            <div className="flex-1 bg-fr-crema border border-fr-kraft rounded-xl h-11 flex items-center justify-center font-util font-bold text-sm tracking-wider text-fr-carbon">
              {currentUser.codigo_referido}
            </div>
            <button
              onClick={handleShareReferral}
              className="bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold px-4 rounded-xl transition-fr flex items-center justify-center cursor-pointer shadow-sm"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Back text navigation */}
      <div className="text-center pt-6">
        <Link href="/pedidos" className="text-fr-gris hover:text-fr-carbon font-semibold text-sm">
          Ver mis pedidos
        </Link>
      </div>
    </main>
  );
}
