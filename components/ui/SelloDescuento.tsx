import React from 'react';

interface SelloDescuentoProps {
  descuento: number;
  className?: string;
  animate?: boolean;
}

export default function SelloDescuento({ descuento, className = '', animate = false }: SelloDescuentoProps) {
  return (
    <div
      className={`
        bg-fr-verde text-fr-crema font-util text-sm font-bold tracking-wider px-3 py-1.5 
        border-2 border-fr-crema rounded-[4px] shadow-sm select-none inline-block
        ${animate ? 'animate-stamp-fall' : 'transform -rotate-8'}
        ${className}
      `}
      style={{
        boxShadow: '0 0 0 3px var(--fr-verde), 0 2px 8px rgba(14,59,38,0.2)',
        borderRadius: '3px 6px 4px 7px' // irregular stamp-like corners
      }}
    >
      <span className="text-xs mr-0.5">DTO.</span>
      <span className="text-base font-extrabold">{descuento}%</span>
    </div>
  );
}
