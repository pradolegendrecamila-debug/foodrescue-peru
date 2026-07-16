'use client';

import React, { useState, useEffect } from 'react';
import { QrCode, Camera, Check, X, Keyboard, AlertCircle } from 'lucide-react';
import { db, Order, User, Pack } from '@/lib/db';
import { formatCurrency } from '@/lib/business-rules';
import { track } from '@/lib/analytics';

export default function BusinessValidarPage() {
  const [manualCode, setManualCode] = useState('');
  const [validationState, setValidationState] = useState<'idle' | 'success' | 'error'>('idle');
  const [validatedOrder, setValidatedOrder] = useState<Order | null>(null);
  const [validatedPack, setValidatedPack] = useState<Pack | null>(null);
  
  // Demo simulation code shortcuts helper
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);

  useEffect(() => {
    // Load active orders that are reserved and pending pickup
    const allOrders = db.orders.getAll();
    const pending = allOrders.filter(o => o.estado === 'reservado' || o.estado === 'listo');
    setPendingOrders(pending);
  }, [validationState]);

  const handleValidateCode = (codeToVerify: string) => {
    if (!codeToVerify.trim()) return;

    // Search order by pickup code (6 digits)
    const order = db.orders.getByPickupCode(codeToVerify.trim());

    if (order && (order.estado === 'reservado' || order.estado === 'listo')) {
      // 1. Success state: Mark as recogido
      const nowStr = new Date().toISOString();
      const updatedOrder = db.orders.update(order.id, {
        estado: 'recogido',
        recogido_en: nowStr
      });

      const pack = db.packs.get(order.pack_id);
      
      setValidatedOrder(updatedOrder);
      if (pack) setValidatedPack(pack);
      setValidationState('success');
      setManualCode('');

      // Track B2B Validation Aha Moment & Revenue conversions
      track('order_validated', { order_id: order.id, code: codeToVerify });
      track('revenue_recorded', { total: order.total, comision: order.comision_plataforma });
    } else {
      // 2. Error state
      setValidationState('error');
      setManualCode('');
    }
  };

  const handleReset = () => {
    setValidationState('idle');
    setValidatedOrder(null);
    setValidatedPack(null);
  };

  return (
    <main className="flex-1 flex flex-col justify-between select-none">
      
      {/* 1. SUCCESS VIEW OVERLAY */}
      {validationState === 'success' && validatedOrder && (
        <div className="flex-1 bg-fr-verde text-fr-crema p-6 flex flex-col justify-between items-center text-center animate-fadeIn">
          <div />
          <div className="space-y-4">
            <div className="w-20 h-20 bg-fr-crema rounded-full flex items-center justify-center text-fr-verde mx-auto shadow-lg animate-bounce">
              <Check className="w-10 h-10 stroke-[3]" />
            </div>
            <h2 className="font-display text-2xl font-black">
              Pedido {validatedOrder.codigo_recojo} entregado
            </h2>
            <p className="text-sm text-fr-crema/80 max-w-xs leading-relaxed">
              El pack ha sido marcado como recogido. Se acreditaron los FoodCoins al cliente.
            </p>

            {validatedPack && (
              <div className="bg-fr-verde-hondo border border-fr-kraft/20 rounded-xl p-4 text-left max-w-xs mx-auto mt-4 space-y-1">
                <span className="text-[10px] font-bold text-fr-kraft uppercase tracking-wider block">Resumen del pedido</span>
                <h4 className="text-xs font-bold text-fr-crema truncate">{validatedPack.nombre}</h4>
                <p className="text-[11px] text-fr-kraft">Cantidad: {validatedOrder.cantidad} bolsas</p>
                <p className="text-xs font-bold text-fr-oro mt-1">Total cobrado: {formatCurrency(validatedOrder.total)}</p>
              </div>
            )}
          </div>
          
          <button
            onClick={handleReset}
            className="w-full bg-fr-crema hover:bg-fr-kraft text-fr-verde font-bold rounded-xl h-[52px] transition-fr shadow-lg cursor-pointer"
          >
            Validar otro código
          </button>
        </div>
      )}

      {/* 2. ERROR VIEW OVERLAY */}
      {validationState === 'error' && (
        <div className="flex-1 bg-fr-rojo text-fr-crema p-6 flex flex-col justify-between items-center text-center animate-fadeIn">
          <div />
          <div className="space-y-4">
            <div className="w-20 h-20 bg-fr-crema rounded-full flex items-center justify-center text-fr-rojo mx-auto shadow-lg">
              <X className="w-10 h-10 stroke-[3]" />
            </div>
            <h2 className="font-display text-2xl font-black">
              Código inválido
            </h2>
            <p className="text-sm text-fr-crema/80 max-w-xs leading-relaxed">
              Ese código no existe, ya fue usado, o el pedido fue cancelado por el usuario.
            </p>
          </div>
          
          <button
            onClick={handleReset}
            className="w-full bg-fr-crema hover:bg-fr-kraft text-fr-rojo font-bold rounded-xl h-[52px] transition-fr shadow-lg cursor-pointer"
          >
            Volver a intentar
          </button>
        </div>
      )}

      {/* 3. DEFAULT INTERACTIVE STATE (SCANNER & MANUAL ENTRY) */}
      {validationState === 'idle' && (
        <div className="flex-1 flex flex-col p-5 justify-between">
          <div className="space-y-5">
            {/* Camera scanning preview window representation */}
            <div className="relative aspect-[4/3] w-full bg-fr-carbon rounded-2xl overflow-hidden border border-fr-kraft shadow-inner flex flex-col items-center justify-center text-center text-fr-gris p-6 select-none">
              
              {/* Camera green scanning borders */}
              <div className="absolute top-6 left-6 w-8 h-8 border-t-4 border-l-4 border-fr-verde rounded-tl-lg"></div>
              <div className="absolute top-6 right-6 w-8 h-8 border-t-4 border-r-4 border-fr-verde rounded-tr-lg"></div>
              <div className="absolute bottom-6 left-6 w-8 h-8 border-b-4 border-l-4 border-fr-verde rounded-bl-lg"></div>
              <div className="absolute bottom-6 right-6 w-8 h-8 border-b-4 border-r-4 border-fr-verde rounded-br-lg"></div>

              {/* Scanning indicator animations */}
              <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-fr-verde/50 animate-pulse"></div>

              <Camera className="w-12 h-12 text-fr-gris mb-2" />
              <span className="text-xs font-bold text-fr-crema">Escanear código QR</span>
              <p className="text-[10px] text-fr-gris max-w-xs mt-1.5 leading-normal">
                Enfoca el código QR que se generó en la pantalla del cliente al confirmar su pedido.
              </p>
            </div>

            {/* Manual digit form entry */}
            <div className="space-y-3">
              <div className="flex gap-2 items-center text-fr-carbon">
                <Keyboard className="w-4 h-4 text-fr-verde" />
                <h3 className="text-xs font-bold uppercase tracking-wider">Ingreso manual</h3>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 bg-fr-blanco border border-fr-kraft rounded-xl h-11 px-3 text-sm text-center font-util font-bold tracking-widest text-fr-carbon focus:outline-none focus:border-fr-verde transition-fr"
                  placeholder="482917"
                />
                <button
                  onClick={() => handleValidateCode(manualCode)}
                  className="bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema font-bold px-4 rounded-xl text-xs transition-fr cursor-pointer"
                >
                  Validar
                </button>
              </div>
            </div>
          </div>

          {/* Pending codes demo simulator utility */}
          {pendingOrders.length > 0 && (
            <div className="bg-fr-blanco border border-fr-kraft rounded-xl p-4 mt-6">
              <div className="flex gap-2 items-center text-fr-carbon mb-2.5">
                <AlertCircle className="w-4 h-4 text-fr-verde" />
                <h4 className="text-xs font-bold uppercase tracking-wider">Códigos Demo Pendientes</h4>
              </div>
              <div className="flex flex-col gap-1.5">
                {pendingOrders.map((ord) => (
                  <button
                    key={ord.id}
                    onClick={() => {
                      setManualCode(ord.codigo_recojo);
                      handleValidateCode(ord.codigo_recojo);
                    }}
                    className="w-full flex justify-between items-center text-[11px] font-semibold text-fr-carbon hover:bg-fr-crema p-1.5 rounded transition-fr text-left"
                  >
                    <span>Código: <strong className="font-util text-fr-verde">{ord.codigo_recojo}</strong></span>
                    <span className="text-[10px] text-fr-gris">Simular Validación →</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
