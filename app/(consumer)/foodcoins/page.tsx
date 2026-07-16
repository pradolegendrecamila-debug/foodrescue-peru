'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Coins, HelpCircle, X, ChevronRight, ArrowLeft } from 'lucide-react';
import { db, FoodCoinTx } from '@/lib/db';
import { useAppStore } from '@/lib/store';
import { formatCurrency } from '@/lib/business-rules';
import { track } from '@/lib/analytics';

export default function FoodCoinsPage() {
  const router = useRouter();
  const currentUser = useAppStore(state => state.currentUser);

  const [txs, setTxs] = useState<FoodCoinTx[]>([]);
  const [showHowToEarn, setShowHowToEarn] = useState(false);

  useEffect(() => {
    if (currentUser) {
      const userTxs = db.foodcoins.getByUser(currentUser.id);
      // Sort descending by created_en
      userTxs.sort((a, b) => new Date(b.creado_en).getTime() - new Date(a.creado_en).getTime());
      setTxs(userTxs);
    }
  }, [currentUser]);

  if (!currentUser) return null;

  const totalSolesValue = currentUser.foodcoins_saldo * 0.10;

  return (
    <main className="flex-grow flex flex-col bg-fr-crema p-5 select-none relative pb-6">
      
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <button 
          onClick={() => router.back()} 
          className="w-9 h-9 flex items-center justify-center bg-fr-blanco rounded-full border border-fr-kraft text-fr-carbon hover:bg-fr-kraft transition-fr cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display text-xl font-bold text-fr-verde-hondo">Mis FoodCoins</h1>
      </div>

      {/* Oro colored Balance card */}
      <div 
        className="rounded-2xl p-5 text-fr-carbon relative flex flex-col justify-between overflow-hidden shadow-[0_4px_16px_rgba(255,194,75,0.2)] mb-5"
        style={{ backgroundColor: 'var(--fr-oro)' }}
      >
        <div className="flex justify-between items-start">
          <span className="text-xs uppercase font-extrabold tracking-wider text-fr-verde-hondo/80">Saldo disponible</span>
          <Coins className="w-6 h-6 text-fr-verde-hondo" />
        </div>

        <div className="mt-4 mb-2">
          <h2 className="font-util text-4xl font-black text-fr-verde-hondo">
            {currentUser.foodcoins_saldo}
          </h2>
          <p className="text-sm font-semibold text-fr-verde-hondo/80 mt-1">
            equivalente a {formatCurrency(totalSolesValue)}
          </p>
        </div>

        <div className="border-t border-fr-verde-hondo/20 pt-3 flex items-center justify-between text-xs text-fr-verde-hondo/80 font-bold">
          <span>35 FoodCoins vencen el 12/09/2026</span>
        </div>
      </div>

      {/* "Cómo ganar más" list trigger item */}
      <button
        onClick={() => { setShowHowToEarn(true); track('foodcoins_redeemed', { info: 'how_to_earn_modal' }); }}
        className="w-full bg-fr-blanco border border-fr-kraft rounded-2xl p-4 flex justify-between items-center shadow-sm select-none mb-6 cursor-pointer hover:bg-fr-crema transition-fr text-left"
      >
        <div className="flex items-center gap-3">
          <HelpCircle className="w-5 h-5 text-fr-verde" />
          <span className="text-sm font-bold text-fr-carbon">¿Cómo ganar más FoodCoins?</span>
        </div>
        <ChevronRight className="w-5 h-5 text-fr-gris" />
      </button>

      {/* Transactions History list */}
      <div className="flex-grow flex flex-col">
        <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider mb-4">Historial de transacciones</h3>

        {txs.length > 0 ? (
          <div className="space-y-3">
            {txs.map((tx) => {
              const isGained = tx.tipo === 'gana';
              return (
                <div key={tx.id} className="bg-fr-blanco border border-fr-kraft rounded-xl p-3.5 flex justify-between items-center gap-3">
                  <div>
                    <h4 className="text-xs font-bold text-fr-carbon leading-snug">{tx.motivo}</h4>
                    <span className="text-[10px] text-fr-gris block mt-0.5 font-util">{new Date(tx.creado_en).toLocaleDateString('es-PE')}</span>
                  </div>
                  <span className={`font-util text-sm font-bold shrink-0 ${
                    isGained ? 'text-fr-verde' : 'text-fr-rojo'
                  }`}>
                    {isGained ? `+${tx.cantidad}` : tx.cantidad}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          // Empty transaction view
          <div className="flex-grow flex flex-col items-center justify-center py-16 text-center select-none">
            <div className="relative w-36 h-36 mb-4 opacity-75">
              <Image
                src="/img/empty-foodcoins.png"
                alt="No hay transacciones"
                fill
                className="object-contain"
              />
            </div>
            <h4 className="font-display text-sm font-bold text-fr-verde-hondo">Aún no tienes FoodCoins</h4>
            <p className="text-fr-gris text-xs px-6 mt-1.5 leading-relaxed">
              Ganas FoodCoins equivalentes al 10% del total pagado en cada pack que rescates.
            </p>
          </div>
        )}
      </div>

      {/* "Cómo ganar más" bottom sheet drawer */}
      {showHowToEarn && (
        <div className="fixed inset-0 bg-fr-carbon/40 backdrop-blur-sm z-50 flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-fr-blanco rounded-t-[20px] p-6 animate-slideUp border-t border-fr-kraft space-y-5 select-none">
            <div className="flex justify-between items-center pb-3 border-b border-fr-kraft">
              <h3 className="font-display text-base font-bold text-fr-verde-hondo">Cómo ganar FoodCoins</h3>
              <button 
                onClick={() => setShowHowToEarn(false)}
                className="w-8 h-8 rounded-full bg-fr-crema flex items-center justify-center text-fr-carbon hover:bg-fr-kraft transition-fr"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="flex gap-4 items-start">
                <div className="w-8 h-8 bg-fr-verde/10 rounded-full flex items-center justify-center font-util font-bold text-xs text-fr-verde shrink-0">1</div>
                <div>
                  <h4 className="text-sm font-bold text-fr-carbon">Rescata packs (Ganas el 10%)</h4>
                  <p className="text-xs text-fr-gris mt-0.5">Cada compra completada otorga FoodCoins equivalentes al 10% del valor pagado.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-8 h-8 bg-fr-verde/10 rounded-full flex items-center justify-center font-util font-bold text-xs text-fr-verde shrink-0">2</div>
                <div>
                  <h4 className="text-sm font-bold text-fr-carbon">Invita a tus amigos (Ganas S/ 10)</h4>
                  <p className="text-xs text-fr-gris mt-0.5">Recibes 100 FoodCoins (= S/ 10) cuando un invitado complete su primer pedido.</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-8 h-8 bg-fr-verde/10 rounded-full flex items-center justify-center font-util font-bold text-xs text-fr-verde shrink-0">3</div>
                <div>
                  <h4 className="text-sm font-bold text-fr-carbon">Deja tu primera reseña (+50 FC)</h4>
                  <p className="text-xs text-fr-gris mt-0.5">Recibes 50 FoodCoins de regalo al calificar tu primer recojo en la plataforma.</p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                onClick={() => setShowHowToEarn(false)}
                className="w-full bg-fr-verde text-fr-crema font-bold rounded-xl py-3 text-sm hover:bg-fr-verde-hondo transition-fr cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
