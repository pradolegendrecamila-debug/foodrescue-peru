'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2, Upload, MapPin, Check, Info } from 'lucide-react';
import { db } from '@/lib/db';
import { track } from '@/lib/analytics';

const DISTRITOS = ['Trujillo Centro', 'Víctor Larco', 'La Esperanza', 'El Porvenir', 'Huanchaco', 'Moche', 'Laredo', 'Salaverry'];

export default function RegisterBusinessPage() {
  const router = useRouter();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(false);

  // Form Fields
  // Step 1
  const [nombre, setNombre] = useState('');
  const [ruc, setRuc] = useState('');
  const [categoria, setCategoria] = useState('Cafetería');
  const [telefono, setTelefono] = useState('');

  // Step 2
  const [direccion, setDireccion] = useState('');
  const [distrito, setDistrito] = useState('Trujillo Centro');
  const [referencia, setReferencia] = useState('');
  const [lat, setLat] = useState(-8.1116);
  const [lng, setLng] = useState(-79.0288);

  // Step 3
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [responsable, setResponsable] = useState('');

  // Step 4
  const [fachadaFile, setFachadaFile] = useState<File | null>(null);
  const [fachadaName, setFachadaName] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);

  // Errors
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleValidateStep = () => {
    const errs: Record<string, string> = {};

    if (step === 1) {
      if (nombre.trim().length < 3) errs.nombre = 'Escribe el nombre de tu negocio.';
      if (ruc.trim().length !== 11 || !/^\d+$/.test(ruc.trim())) {
        errs.ruc = 'El RUC debe tener 11 dígitos.';
      }
      if (telefono.trim().length < 7) errs.telefono = 'Escribe un teléfono válido.';
    } else if (step === 2) {
      if (direccion.trim().length < 5) errs.direccion = 'Escribe la dirección física.';
      if (referencia.trim().length < 5) errs.referencia = 'Escribe una referencia de ayuda.';
    } else if (step === 3) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) errs.email = 'Ese correo no parece válido.';
      else {
        if (db.users.getByEmail(email)) {
          errs.email = 'Ese correo ya está registrado en la plataforma.';
        }
      }
      if (password.length < 8) errs.password = 'La contraseña debe tener al menos 8 caracteres.';
      if (responsable.trim().length < 3) errs.responsable = 'Escribe el nombre del responsable.';
    } else if (step === 4) {
      if (!fachadaName) errs.upload = 'Sube una foto de la fachada de tu local.';
      if (!acceptTerms) errs.terms = 'Debes aceptar los términos de la comisión.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNextStep = () => {
    if (handleValidateStep()) {
      setStep(step + 1);
    }
  };

  const handlePrevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Max 5 MB rule
    if (file.size > 5 * 1024 * 1024) {
      setErrors({ upload: 'La imagen pesa más de 5 MB.' });
      return;
    }

    setErrors({});
    setFachadaFile(file);
    setFachadaName(file.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!handleValidateStep() || loading) return;

    setLoading(true);

    setTimeout(() => {
      // 1. Create user account
      const newUser = db.users.create({
        id: `usr-${Math.random().toString(36).substr(2, 9)}`,
        nombre: responsable.trim(),
        email: email.trim().toLowerCase(),
        password_hash: password,
        avatar_url: '/img/avatar-default.svg',
        rol: 'negocio',
        distrito,
        lat,
        lng,
        codigo_referido: `BIZ${ruc.slice(0, 4)}`,
        email_verificado: true,
        foodcoins_saldo: 0,
        creado_en: new Date().toISOString()
      });

      // 2. Create pending Business registration
      db.businesses.create({
        id: `biz-${Math.random().toString(36).substr(2, 9)}`,
        user_id: newUser.id,
        nombre: nombre.trim(),
        ruc: ruc.trim(),
        categoria,
        direccion: direccion.trim(),
        distrito,
        lat,
        lng,
        referencia: referencia.trim(),
        logo_url: '/img/neg-market-express.png', // Default business logo placeholder
        foto_fachada_url: '/img/neg-market-express.png',
        estado: 'pendiente', // Verification pending by Admin B2C rule
        plan: 'gratis',
        rating_promedio: 0,
        total_resenas: 0,
        creado_en: new Date().toISOString()
      });

      track('business_sign_up', {
        nombre: nombre.trim(),
        ruc: ruc.trim(),
        categoria
      });

      setLoading(false);
      setCompleted(true);
    }, 1500);
  };

  // Render review success state
  if (completed) {
    return (
      <main className="flex-1 flex flex-col bg-fr-crema p-6 select-none justify-between text-center pb-12">
        <div />
        
        <div className="flex flex-col items-center space-y-5">
          <div className="relative w-44 h-44 opacity-80">
            <Image
              src="/img/empty-packs.png"
              alt="En revisión"
              fill
              className="object-contain"
            />
          </div>

          <h1 className="font-display text-2xl font-bold text-fr-verde-hondo px-4">
            Estamos revisando tu negocio
          </h1>
          <p className="text-fr-carbon text-sm px-6 leading-relaxed">
            Te escribimos a tu correo en menos de 24 horas. Mientras tanto, puedes ir preparando tu primer pack.
          </p>
        </div>

        <div>
          <button
            onClick={() => router.push('/login')}
            className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema font-bold rounded-xl h-[52px] transition-fr shadow flex items-center justify-center cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-grow flex flex-col bg-fr-crema p-5 select-none justify-between">
      
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <button 
            type="button" 
            onClick={step > 1 ? handlePrevStep : () => router.push('/rol')}
            className="w-9 h-9 flex items-center justify-center bg-fr-blanco rounded-full border border-fr-kraft text-fr-carbon hover:bg-fr-kraft transition-fr cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-xl font-bold text-fr-verde-hondo">
            Registra tu negocio
          </h1>
        </div>

        {/* Progress bar with 4 segments */}
        <div className="flex gap-1.5 mb-6">
          {[1, 2, 3, 4].map((s) => (
            <div 
              key={s} 
              className={`h-1.5 flex-1 rounded-full transition-fr ${
                s <= step ? 'bg-fr-verde' : 'bg-fr-kraft'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Main wizard step content */}
      <div className="flex-grow flex flex-col justify-between">
        
        {/* STEP 1: Tu negocio */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider mb-2.5">Paso 1: Tu negocio</h3>
            
            <div>
              <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Nombre comercial</label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-xl h-11 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr"
                placeholder="Ej. Panadería San José"
              />
              {errors.nombre && <p className="text-fr-rojo text-[11px] mt-1">{errors.nombre}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">RUC (11 dígitos)</label>
              <input
                type="text"
                maxLength={11}
                value={ruc}
                onChange={(e) => setRuc(e.target.value.replace(/\D/g, ''))}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-xl h-11 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr font-util"
                placeholder="20123456789"
              />
              {errors.ruc && <p className="text-fr-rojo text-[11px] mt-1">{errors.ruc}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Categoría</label>
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-xl h-11 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr"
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
              <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Teléfono móvil</label>
              <input
                type="text"
                maxLength={9}
                value={telefono}
                onChange={(e) => setTelefono(e.target.value.replace(/\D/g, ''))}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-xl h-11 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr font-util"
                placeholder="999888777"
              />
              {errors.telefono && <p className="text-fr-rojo text-[11px] mt-1">{errors.telefono}</p>}
            </div>
          </div>
        )}

        {/* STEP 2: Ubicación */}
        {step === 2 && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider mb-2.5">Paso 2: Ubicación física</h3>
            
            <div>
              <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Dirección exacta</label>
              <input
                type="text"
                value={direccion}
                onChange={(e) => setDireccion(e.target.value)}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-xl h-11 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr"
                placeholder="Ej. Av. Larco 1234"
              />
              {errors.direccion && <p className="text-fr-rojo text-[11px] mt-1">{errors.direccion}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Distrito</label>
              <select
                value={distrito}
                onChange={(e) => {
                  const d = e.target.value;
                  setDistrito(d);
                  // Dynamic center mock coordinates
                  if (d === 'Víctor Larco') { setLat(-8.1206); setLng(-79.0407); }
                  else if (d === 'La Esperanza') { setLat(-8.0790); setLng(-79.0490); }
                  else if (d === 'Huanchaco') { setLat(-8.0770); setLng(-79.1170); }
                  else { setLat(-8.1116); setLng(-79.0288); }
                }}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-xl h-11 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr"
              >
                {DISTRITOS.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Referencia</label>
              <input
                type="text"
                value={referencia}
                onChange={(e) => setReferencia(e.target.value)}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-xl h-11 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr"
                placeholder="Ej. Frente al Parque Larco"
              />
              {errors.referencia && <p className="text-fr-rojo text-[11px] mt-1">{errors.referencia}</p>}
            </div>

            {/* Static map coordinates display */}
            <div className="bg-fr-blanco border border-fr-kraft rounded-xl p-3.5 flex gap-2.5 items-center">
              <MapPin className="w-5 h-5 text-fr-verde" />
              <div className="text-[11px] text-fr-carbon font-util">
                Coordenadas registradas: {lat.toFixed(4)}, {lng.toFixed(4)}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Cuenta */}
        {step === 3 && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider mb-2.5">Paso 3: Cuenta de acceso</h3>
            
            <div>
              <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Nombre del responsable</label>
              <input
                type="text"
                value={responsable}
                onChange={(e) => setResponsable(e.target.value)}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-xl h-11 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr"
                placeholder="Nombre del dueño o administrador"
              />
              {errors.responsable && <p className="text-fr-rojo text-[11px] mt-1">{errors.responsable}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Correo corporativo</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-xl h-11 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr"
                placeholder="negocio@ejemplo.pe"
              />
              {errors.email && <p className="text-fr-rojo text-[11px] mt-1">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1">Contraseña</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-fr-blanco border border-fr-kraft rounded-xl h-11 px-3 text-xs focus:outline-none focus:border-fr-verde transition-fr"
                placeholder="Crea una contraseña"
              />
              {errors.password && <p className="text-fr-rojo text-[11px] mt-1">{errors.password}</p>}
            </div>
          </div>
        )}

        {/* STEP 4: Verificación */}
        {step === 4 && (
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-fr-carbon uppercase tracking-wider mb-2.5">Paso 4: Verificación de local</h3>
            
            {/* Storefront photo upload placeholder */}
            <div>
              <label className="block text-[11px] font-bold text-fr-gris uppercase mb-1.5">Foto de la fachada (Local)</label>
              <div className="relative border-2 border-dashed border-fr-kraft hover:border-fr-verde rounded-xl p-5 text-center flex flex-col items-center justify-center bg-fr-blanco cursor-pointer select-none transition-fr">
                <input
                  type="file"
                  accept="image/png, image/jpeg"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <Upload className="w-8 h-8 text-fr-verde mb-2" />
                <span className="text-xs font-semibold text-fr-carbon">
                  {fachadaName ? fachadaName : 'Arrastra o selecciona una foto (máx. 5 MB)'}
                </span>
                <span className="text-[10px] text-fr-gris mt-1">Formato JPG, PNG</span>
              </div>
              {errors.upload && <p className="text-fr-rojo text-[11px] mt-1.5 font-semibold">{errors.upload}</p>}
            </div>

            {/* Commercial terms card */}
            <div className="bg-fr-kraft/40 border border-fr-kraft rounded-xl p-4 flex gap-3 select-none">
              <Info className="w-5 h-5 text-fr-verde shrink-0 mt-0.5" />
              <p className="text-xs text-fr-carbon leading-relaxed">
                <strong className="font-bold">Comisión de FoodRescue:</strong> 20% por cada pack vendido en la plataforma. Tú recibes el 80% restante en tu cuenta de banco cada quincena.
              </p>
            </div>

            {/* Terms checkbox */}
            <div className="flex items-start gap-2.5 select-none pt-2">
              <input
                type="checkbox"
                id="biz-terms"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                className="mt-1 w-4.5 h-4.5 accent-fr-verde cursor-pointer"
              />
              <label htmlFor="biz-terms" className="text-xs text-fr-carbon leading-normal font-semibold">
                Acepto los términos comerciales y autorizo la auditoría de mi local.
              </label>
            </div>
            {errors.terms && <p className="text-fr-rojo text-[11px]">{errors.terms}</p>}
          </div>
        )}

        {/* Footer Navigation Buttons */}
        <div className="pt-8">
          {step < 4 ? (
            <button
              type="button"
              onClick={handleNextStep}
              className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema font-bold rounded-xl h-[52px] transition-fr shadow flex items-center justify-center cursor-pointer active:scale-95"
            >
              Siguiente paso
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-crema font-bold rounded-xl h-[52px] transition-fr shadow flex items-center justify-center cursor-pointer active:scale-95 disabled:opacity-40"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Enviando solicitud…
                </>
              ) : (
                'Registrar mi negocio'
              )}
            </button>
          )}
        </div>
      </div>
    </main>
  );
}
