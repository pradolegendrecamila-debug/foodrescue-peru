'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { Plus, X, Tag, Package, Calendar, Clock, Sparkles } from 'lucide-react';
import { db, Pack, Business } from '@/lib/db';
import { useAppStore } from '@/lib/store';
import { formatCurrency, format12hTime, calculateDiscountPct, isValidDiscount } from '@/lib/business-rules';
import TicketCard from '@/components/packs/TicketCard';
import { track } from '@/lib/analytics';

export default function BusinessPacksPage() {
  const currentUser = useAppStore(state => state.currentUser);

  const [business, setBusiness] = useState<Business | null>(null);
  const [packs, setPacks] = useState<Pack[]>([]);
  const [showForm, setShowForm] = useState(false);

  // Form Fields
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState('Cafetería');
  const [fotoUrl, setFotoUrl] = useState('/img/pack-sorpresa.webp');
  const [precioOriginal, setPrecioOriginal] = useState<number>(0);
  const [precioRescate, setPrecioRescate] = useState<number>(0);
  const [stock, setStock] = useState<number>(3);
  const [recojoInicio, setRecojoInicio] = useState('18:00');
  const [recojoFin, setRecojoFin] = useState('20:00');
  const [repetirDiario, setRepetirDiario] = useState(true);

  // Errors
  const [error, setError] = useState('');

  const loadData = () => {
    if (!currentUser) return;
    const biz = db.businesses.getByUserId(currentUser.id);
    if (!biz) return;
    setBusiness(biz);

    const bizPacks = db.packs.getForBusiness(biz.id);
    // Sort descending by created_en
    bizPacks.sort((a, b) => new Date(b.creado_en).getTime() - new Date(a.creado_en).getTime());
    setPacks(bizPacks);
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  // Compute live discount percentage
  const liveDiscountPct = calculateDiscountPct(precioOriginal, precioRescate);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!nombre.trim() || !descripcion.trim()) {
      setError('Por favor, completa el nombre y la descripción.');
      return;
    }

    if (precioOriginal <= 0 || precioRescate <= 0) {
      setError('Por favor, ingresa precios mayores a cero.');
      return;
    }

    // RN-01 Discount limits validator
    if (liveDiscountPct < 40 || liveDiscountPct > 70) {
      setError('El descuento debe estar entre 40 % y 70 %.');
      return;
    }

    // Validate times
    const [startH, startM] = recojoInicio.split(':').map(Number);
    const [endH, endM] = recojoFin.split(':').map(Number);
    const startMins = startH * 60 + startM;
    const endMins = endH * 60 + endM;

    if (endMins <= startMins) {
      setError('La hora de fin de recojo debe ser posterior a la de inicio.');
      return;
    }

    if (!business) return;

    // Create Pack in DB
    const newPack = db.packs.create({
      id: `pack-${Math.random().toString(36).substr(2, 9)}`,
      business_id: business.id,
      nombre: nombre.trim(),
      descripcion: descripcion.trim(),
      categoria,
      foto_url: fotoUrl,
      precio_original: precioOriginal,
      precio_rescate: precioRescate,
      descuento_pct: liveDiscountPct,
      stock_inicial: stock,
      stock_actual: stock,
      recojo_inicio: recojoInicio,
      recojo_fin: recojoFin,
      fecha: new Date().toISOString().split('T')[0],
      repetir_diario: repetirDiario,
      estado: stock > 0 ? 'activo' : 'agotado',
      creado_en: new Date().toISOString()
    });

    track('pack_published', {
      pack_id: newPack.id,
      precio: precioRescate,
      descuento: liveDiscountPct
    });

    alert('¡Pack publicado con éxito!');
    setShowForm(false);
    
    // Clear Form fields
    setNombre('');
    setDescripcion('');
    setPrecioOriginal(0);
    setPrecioRescate(0);
    setStock(3);
    setRecojoInicio('18:00');
    setRecojoFin('20:00');

    loadData();
  };

  if (!business) return null;

  // Mock pack for B2C Live Preview card rendering
  const previewPack: Pack = {
    id: 'pack-preview',
    business_id: business.id,
    nombre: nombre || 'Nombre del Pack Sorpresa',
    descripcion: descripcion || 'Descripción del contenido...',
    categoria,
    foto_url: fotoUrl,
    precio_original: precioOriginal || 25,
    precio_rescate: precioRescate || 10,
    descuento_pct: liveDiscountPct || 60,
    stock_inicial: stock,
    stock_actual: stock,
    recojo_inicio: recojoInicio,
    recojo_fin: recojoFin,
    fecha: new Date().toISOString().split('T')[0],
    repetir_diario: repetirDiario,
    estado: 'activo',
    creado_en: new Date().toISOString()
  };

  return (
    <main className="flex-grow flex flex-col p-5 select-none relative pb-6">
      
      {/* Page Title & Add Button */}
      <div className="flex justify-between items-center mb-5">
        <h3 className="font-display text-sm font-bold text-fr-verde-hondo uppercase tracking-wider">Tus Packs Publicados</h3>
        <button
          onClick={() => setShowForm(true)}
          className="w-10 h-10 bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema rounded-full flex items-center justify-center shadow transition-fr active:scale-95 cursor-pointer"
          aria-label="Publicar Pack"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {/* Packs list B2B */}
      <div className="space-y-4 flex-grow">
        {packs.length > 0 ? (
          packs.map((p) => {
            const isAgotado = p.stock_actual === 0;
            return (
              <div key={p.id} className="bg-fr-blanco border border-fr-kraft rounded-2xl p-4 shadow-sm flex justify-between items-center">
                <div className="flex gap-3 min-w-0">
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-fr-crema border border-fr-kraft shrink-0">
                    <Image
                      src={p.foto_url}
                      alt={p.nombre}
                      fill
                      className="object-cover"
                      sizes="48px"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-display text-xs font-bold text-fr-carbon truncate">{p.nombre}</h4>
                    <p className="text-[10px] text-fr-gris mt-0.5">
                      Recojo: {format12hTime(p.recojo_inicio)} – {format12hTime(p.recojo_fin)}
                    </p>
                    <span className="text-[10px] text-fr-gris block">
                      Stock: <strong className={isAgotado ? 'text-fr-rojo' : 'text-fr-verde'}>{p.stock_actual}</strong> / {p.stock_inicial}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0 gap-1">
                  <span className="text-xs font-bold text-fr-verde font-util">{formatCurrency(p.precio_rescate)}</span>
                  {p.stock_actual <= 0 ? (
                    <span className="text-[9px] uppercase tracking-wider font-bold bg-fr-rojo/10 text-fr-rojo px-1.5 py-0.5 rounded">
                      Agotado
                    </span>
                  ) : (
                    <span className="text-[9px] uppercase tracking-wider font-bold bg-fr-verde/10 text-fr-verde px-1.5 py-0.5 rounded">
                      Activo
                    </span>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex-grow flex flex-col items-center justify-center py-20 text-center">
            <Package className="w-12 h-12 text-fr-kraft mb-2" />
            <h4 className="font-display text-sm font-bold text-fr-carbon">No tienes packs publicados</h4>
            <p className="text-xs text-fr-gris px-6 mt-1">Comienza publicando tu primer pack de rescate.</p>
          </div>
        )}
      </div>

      {/* Creation form dialog modal */}
      {showForm && (
        <div className="fixed inset-0 bg-fr-carbon/40 backdrop-blur-sm z-50 flex items-end justify-center">
          <div className="w-full max-w-[430px] bg-fr-blanco rounded-t-[20px] p-6 max-h-[90vh] overflow-y-auto animate-slideUp border-t border-fr-kraft space-y-5">
            
            {/* Form Header */}
            <div className="flex justify-between items-center pb-3 border-b border-fr-kraft">
              <h3 className="font-display text-base font-bold text-fr-verde-hondo">Nuevo Pack Rescate</h3>
              <button 
                onClick={() => setShowForm(false)}
                className="w-8 h-8 rounded-full bg-fr-crema flex items-center justify-center text-fr-carbon hover:bg-fr-kraft transition-fr"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            {/* Live Preview section */}
            <div className="bg-fr-crema border border-fr-kraft p-4 rounded-xl relative select-none scale-95 origin-top mb-1 shadow-inner">
              <div className="flex gap-2 items-center mb-3">
                <Sparkles className="w-4 h-4 text-fr-verde animate-pulse" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-fr-gris">Vista previa en vivo</span>
              </div>
              
              {/* Render simulated card feed preview */}
              <div className="pointer-events-none opacity-85">
                <TicketCard
                  pack={previewPack}
                  business={business}
                  isFavorite={false}
                  onToggleFavorite={() => {}}
                  userCoords={null}
                />
              </div>
            </div>

            {/* Error display */}
            {error && <p className="text-fr-rojo text-xs font-semibold text-center">{error}</p>}

            {/* Form */}
            <form onSubmit={handleSave} className="space-y-4 text-left">
              <div>
                <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Nombre comercial del pack</label>
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full border border-fr-kraft rounded-lg h-10 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr text-fr-carbon"
                  placeholder="Ej. Pack Sorpresa Panadería"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Qué puede venir (Descripción)</label>
                <textarea
                  required
                  rows={2}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  className="w-full border border-fr-kraft rounded-lg p-2.5 text-xs focus:outline-none focus:border-fr-verde transition-fr text-fr-carbon"
                  placeholder="Croissants, ciabattas, facturas dulces, etc..."
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Categoría</label>
                  <select
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value)}
                    className="w-full border border-fr-kraft rounded-lg h-10 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr text-fr-carbon bg-fr-blanco"
                  >
                    <option value="Panadería">Panadería</option>
                    <option value="Cafetería">Cafetería</option>
                    <option value="Menú del día">Menú del día</option>
                    <option value="Supermercado">Supermercado</option>
                    <option value="Postres">Postres</option>
                    <option value="Frutas">Frutas</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Foto del pack</label>
                  <select
                    value={fotoUrl}
                    onChange={(e) => setFotoUrl(e.target.value)}
                    className="w-full border border-fr-kraft rounded-lg h-10 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr text-fr-carbon bg-fr-blanco"
                  >
                    <option value="/img/pack-panaderia.webp">Panadería</option>
                    <option value="/img/pack-cafeteria.webp">Cafetería</option>
                    <option value="/img/pack-menu.webp">Menú del día</option>
                    <option value="/img/pack-supermercado.webp">Supermercado</option>
                    <option value="/img/pack-pasteleria.webp">Pastelería</option>
                    <option value="/img/pack-jugueria.webp">Juguería</option>
                    <option value="/img/pack-sorpresa.webp">Bolsa Sorpresa</option>
                  </select>
                </div>
              </div>

              {/* Pricing controls */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Precio original (S/)</label>
                  <input
                    type="number"
                    step="0.10"
                    required
                    value={precioOriginal || ''}
                    onChange={(e) => setPrecioOriginal(parseFloat(e.target.value) || 0)}
                    className="w-full border border-fr-kraft rounded-lg h-10 px-3 text-xs font-util focus:outline-none focus:border-fr-verde transition-fr text-fr-carbon"
                    placeholder="25.00"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Precio rescate (S/)</label>
                  <input
                    type="number"
                    step="0.10"
                    required
                    value={precioRescate || ''}
                    onChange={(e) => setPrecioRescate(parseFloat(e.target.value) || 0)}
                    className="w-full border border-fr-kraft rounded-lg h-10 px-3 text-xs font-util focus:outline-none focus:border-fr-verde transition-fr text-fr-carbon"
                    placeholder="10.00"
                  />
                </div>
              </div>

              {/* Discount Live calculation check */}
              {liveDiscountPct > 0 && (
                <div className="bg-fr-crema border border-fr-kraft rounded-xl p-3 flex justify-between items-center select-none text-xs">
                  <span className="font-semibold text-fr-carbon">Porcentaje de descuento calculado:</span>
                  <span className={`font-util font-bold px-2 py-0.5 rounded-lg ${
                    liveDiscountPct >= 40 && liveDiscountPct <= 70
                      ? 'bg-fr-verde/10 text-fr-verde'
                      : 'bg-fr-rojo/10 text-fr-rojo'
                  }`}>
                    {liveDiscountPct}% DTO.
                  </span>
                </div>
              )}

              {/* Stock and Time picker windows */}
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Stock</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={stock}
                    onChange={(e) => setStock(parseInt(e.target.value) || 1)}
                    className="w-full border border-fr-kraft rounded-lg h-10 px-3 text-xs font-util focus:outline-none focus:border-fr-verde transition-fr text-fr-carbon"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Inicio recojo</label>
                  <input
                    type="time"
                    required
                    value={recojoInicio}
                    onChange={(e) => setRecojoInicio(e.target.value)}
                    className="w-full border border-fr-kraft rounded-lg h-10 px-2 text-xs font-util focus:outline-none focus:border-fr-verde transition-fr text-fr-carbon bg-fr-blanco"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Fin recojo</label>
                  <input
                    type="time"
                    required
                    value={recojoFin}
                    onChange={(e) => setRecojoFin(e.target.value)}
                    className="w-full border border-fr-kraft rounded-lg h-10 px-2 text-xs font-util focus:outline-none focus:border-fr-verde transition-fr text-fr-carbon bg-fr-blanco"
                  />
                </div>
              </div>

              {/* Repetir toggle */}
              <div className="flex justify-between items-center pt-2 select-none">
                <label className="text-xs font-bold text-fr-carbon uppercase">Repetir todos los días</label>
                <input
                  type="checkbox"
                  checked={repetirDiario}
                  onChange={(e) => setRepetirDiario(e.target.checked)}
                  className="w-5 h-5 accent-fr-verde cursor-pointer"
                />
              </div>

              {/* Submit CTA */}
              <div className="pt-4">
                <button
                  type="submit"
                  className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema font-bold rounded-xl h-11 transition-fr shadow flex items-center justify-center cursor-pointer active:scale-95"
                >
                  Publicar Pack Rescate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
