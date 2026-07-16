'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Share2, Copy, Check, ArrowLeft, ArrowRight, UserPlus, ShoppingBag, Gift } from 'lucide-react';
import { db, Referral, User } from '@/lib/db';
import { useAppStore } from '@/lib/store';
import { track } from '@/lib/analytics';
import { formatCurrency } from '@/lib/business-rules';

export default function ReferralsPage() {
  const router = useRouter();
  const currentUser = useAppStore(state => state.currentUser);

  const [copied, setCopied] = useState(false);
  const [refsList, setRefsList] = useState<{ id: string; name: string; estado: 'registrado' | 'compro' }[]>([]);

  useEffect(() => {
    if (!currentUser) return;

    // Load referral relationships
    const userReferrals = db.referrals.getByInvitador(currentUser.id);
    const allUsers = db.users.getAll();

    const formattedRefs = userReferrals.map(ref => {
      const invitedUser = allUsers.find(u => u.id === ref.invitado_id);
      return {
        id: ref.id,
        name: invitedUser ? invitedUser.nombre : 'Invitado',
        estado: ref.estado
      };
    });

    setRefsList(formattedRefs);
  }, [currentUser]);

  if (!currentUser) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentUser.codigo_referido);
    setCopied(true);
    track('referral_shared', { method: 'copy_clipboard', codigo: currentUser.codigo_referido });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    const textMessage = `Te regalo S/ 10 para rescatar comida en FoodRescue Perú. Usa mi código de referido ${currentUser.codigo_referido} 👉`;
    
    track('referral_shared', { method: 'web_share', codigo: currentUser.codigo_referido });

    if (navigator.share) {
      navigator.share({
        title: 'Te regalo S/ 10 en FoodRescue Perú',
        text: textMessage,
        url: window.location.origin
      });
    } else {
      navigator.clipboard.writeText(currentUser.codigo_referido);
      alert('Enlace copiado al portapapeles!');
    }
  };

  const totalEarned = refsList.filter(r => r.estado === 'compro').length * 10;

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
        <h1 className="font-display text-xl font-bold text-fr-verde-hondo">Compartir código</h1>
      </div>

      {/* Hero Title */}
      <div className="text-center my-4">
        <h2 className="font-display text-2xl font-bold text-fr-verde-hondo leading-tight mb-2">
          Invita y ganen S/ 10 cada uno
        </h2>
        <p className="text-fr-gris text-xs px-6">
          Comparte tu código y ayuda a tus amigos a salvar comida barata en Trujillo.
        </p>
      </div>

      {/* Code Card Wrapper */}
      <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-5 shadow-sm space-y-4 mb-6">
        <div className="bg-fr-crema border-2 border-dashed border-fr-kraft rounded-xl p-4 flex justify-between items-center relative kraft-texture select-all">
          <span className="font-util text-2xl font-bold text-fr-carbon tracking-wider">
            {currentUser.codigo_referido}
          </span>
          <button
            onClick={handleCopy}
            className="w-10 h-10 bg-fr-blanco rounded-full flex items-center justify-center text-fr-verde hover:bg-fr-crema border border-fr-kraft transition-fr cursor-pointer"
          >
            {copied ? <Check className="w-5 h-5 text-fr-verde" /> : <Copy className="w-5 h-5" />}
          </button>
        </div>

        <button
          onClick={handleShare}
          className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-xl h-12 transition-fr shadow flex items-center justify-center gap-2.5 cursor-pointer"
        >
          <Share2 className="w-4.5 h-4.5" />
          <span>Compartir código</span>
        </button>
      </div>

      {/* How it works 3-step vertical progression */}
      <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-5 shadow-sm space-y-5 mb-6 select-none">
        <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider">¿Cómo funciona?</h3>
        
        <div className="relative space-y-5">
          {/* Vertical connector line */}
          <div className="absolute left-4.5 top-2 bottom-2 w-0.5 bg-fr-kraft z-0"></div>

          {/* Step 1 */}
          <div className="flex gap-4 items-start relative z-10">
            <div className="w-9 h-9 rounded-full bg-fr-crema border border-fr-kraft flex items-center justify-center text-fr-verde shrink-0">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-fr-carbon">1. Compartes tu código</h4>
              <p className="text-[11px] text-fr-gris mt-0.5">Pásale tu código de referido a tus amigos por Yape, WhatsApp o redes sociales.</p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-4 items-start relative z-10">
            <div className="w-9 h-9 rounded-full bg-fr-crema border border-fr-kraft flex items-center justify-center text-fr-verde shrink-0">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-fr-carbon">2. Tu amigo se registra</h4>
              <p className="text-[11px] text-fr-gris mt-0.5">Al registrarse e ingresar tu código de referido, recibe S/ 10 de descuento.</p>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex gap-4 items-start relative z-10">
            <div className="w-9 h-9 rounded-full bg-fr-crema border border-fr-kraft flex items-center justify-center text-fr-verde shrink-0">
              <Gift className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-fr-carbon">3. ¡Ganan S/ 10 cada uno!</h4>
              <p className="text-[11px] text-fr-gris mt-0.5">Cuando tu amigo complete su primer recojo de comida, te regalamos S/ 10.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress invited list */}
      <div className="bg-fr-blanco border border-fr-kraft rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex justify-between items-center pb-2.5 border-b border-fr-kraft/40">
          <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider">Invitados ({refsList.length})</h3>
          <span className="text-xs font-bold text-fr-verde font-util">Ganado: {formatCurrency(totalEarned)}</span>
        </div>

        {refsList.length > 0 ? (
          <div className="space-y-3">
            {refsList.map((ref) => {
              const completed = ref.estado === 'compro';
              return (
                <div key={ref.id} className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-fr-carbon">{ref.name}</span>
                  {completed ? (
                    <span className="text-fr-verde bg-fr-verde/10 px-2 py-0.5 rounded font-semibold font-util">
                      Compró · +S/ 10
                    </span>
                  ) : (
                    <span className="text-fr-gris bg-fr-crema px-2 py-0.5 rounded font-semibold">
                      Registrado
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-fr-gris italic text-center py-2">Aún no has invitado amigos. ¡Empieza hoy!</p>
        )}
      </div>

      {/* Warning terms */}
      <p className="text-[10px] text-fr-gris text-center mt-5 leading-normal">
        * Letra chica: El descuento por referido no se acumula con el cupón de bienvenida en el mismo pedido.
      </p>
    </main>
  );
}
