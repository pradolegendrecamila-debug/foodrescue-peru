'use client';

import React from 'react';
import Link from 'next/link';
import { ShoppingBag, Store } from 'lucide-react';

export default function ChooseRolePage() {
  return (
    <main className="flex-1 flex flex-col bg-fr-crema p-6 justify-between select-none">
      {/* Spacer */}
      <div />

      {/* Title & Cards */}
      <div className="flex flex-col gap-6 w-full">
        <div className="text-center mb-4">
          <h1 className="font-display text-2xl font-bold text-fr-verde-hondo mb-2">
            ¿Cómo quieres usar FoodRescue?
          </h1>
          <p className="text-fr-gris text-sm">
            Elige tu perfil para continuar
          </p>
        </div>

        {/* Card 1: Consumidor B2C */}
        <Link 
          href="/registro?rol=consumidor"
          className="flex items-center gap-4 p-5 bg-fr-blanco border border-fr-kraft rounded-[14px] transition-fr hover:border-fr-verde shadow-sm hover:shadow-md cursor-pointer group active:scale-98"
        >
          <div className="w-12 h-12 bg-fr-crema group-hover:bg-fr-verde/10 rounded-xl flex items-center justify-center border border-fr-kraft group-hover:border-fr-verde/20 transition-fr">
            <ShoppingBag className="w-6 h-6 text-fr-verde" />
          </div>
          <div className="flex-1">
            <h3 className="font-display text-base font-bold text-fr-carbon group-hover:text-fr-verde transition-fr">
              Quiero rescatar comida
            </h3>
            <p className="text-fr-gris text-xs mt-0.5">
              Compra packs con descuento cerca de ti.
            </p>
          </div>
        </Link>

        {/* Card 2: Negocio B2B */}
        <Link 
          href="/registro-negocio"
          className="flex items-center gap-4 p-5 bg-fr-blanco border border-fr-kraft rounded-[14px] transition-fr hover:border-fr-verde shadow-sm hover:shadow-md cursor-pointer group active:scale-98"
        >
          <div className="w-12 h-12 bg-fr-crema group-hover:bg-fr-verde/10 rounded-xl flex items-center justify-center border border-fr-kraft group-hover:border-fr-verde/20 transition-fr">
            <Store className="w-6 h-6 text-fr-verde" />
          </div>
          <div className="flex-1">
            <h3 className="font-display text-base font-bold text-fr-carbon group-hover:text-fr-verde transition-fr">
              Tengo un negocio
            </h3>
            <p className="text-fr-gris text-xs mt-0.5">
              Vende tus excedentes del día en vez de botarlos.
            </p>
          </div>
        </Link>
      </div>

      {/* Footer login link */}
      <div className="text-center text-sm text-fr-carbon pt-4">
        <span>¿Ya tienes cuenta? </span>
        <Link href="/login" className="text-fr-verde font-semibold hover:underline">
          Inicia sesión
        </Link>
      </div>
    </main>
  );
}
