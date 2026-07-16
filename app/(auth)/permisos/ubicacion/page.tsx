'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { MapPin, Check } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { track } from '@/lib/analytics';

const DISTRITOS = [
  'Trujillo Centro',
  'Víctor Larco',
  'La Esperanza',
  'El Porvenir',
  'Huanchaco',
  'Moche',
  'Laredo',
  'Salaverry'
];

export default function LocationPermissionPage() {
  const router = useRouter();
  const setDistrict = useAppStore(state => state.setDistrict);
  const setUserLocation = useAppStore(state => state.setUserLocation);
  
  const [showDistritos, setShowDistritos] = useState(false);
  const [selectedDistrito, setSelectedDistrito] = useState('Trujillo Centro');

  const handleGrantLocation = () => {
    track('location_granted', { method: 'browser_gps' });
    
    // Simulate GPS coords center for Victor Larco since Café Aroma is there
    setUserLocation({ lat: -8.1206, lng: -79.0407 });
    setDistrict('Víctor Larco');
    
    router.push('/permisos/notificaciones');
  };

  const handleSelectDistrict = (distrito: string) => {
    setSelectedDistrito(distrito);
    setDistrict(distrito);
    
    // Mock coordinates based on selected district
    if (distrito === 'Víctor Larco') {
      setUserLocation({ lat: -8.1250, lng: -79.0350 });
    } else if (distrito === 'Trujillo Centro') {
      setUserLocation({ lat: -8.1116, lng: -79.0288 });
    } else if (distrito === 'La Esperanza') {
      setUserLocation({ lat: -8.0790, lng: -79.0490 });
    } else if (distrito === 'El Porvenir') {
      setUserLocation({ lat: -8.0830, lng: -79.0150 });
    } else if (distrito === 'Huanchaco') {
      setUserLocation({ lat: -8.0770, lng: -79.1170 });
    }
    
    track('location_granted', { method: 'manual_district', district: distrito });
    router.push('/permisos/notificaciones');
  };

  return (
    <main className="flex-1 flex flex-col bg-fr-crema p-6 justify-between select-none">
      {/* Spacer */}
      <div />

      {/* Main Content */}
      <div className="flex flex-col items-center text-center">
        {/* Large Pin Graphic */}
        <div className="relative w-36 h-36 mb-6">
          <Image
            src="/img/map-pin.svg"
            alt="Ubicación"
            fill
            className="object-contain"
          />
        </div>

        <h1 className="font-display text-2xl font-bold text-fr-verde-hondo mb-3">
          ¿Dónde te mostramos packs?
        </h1>
        <p className="text-fr-carbon text-sm px-4 leading-relaxed mb-6">
          Usamos tu ubicación solo para mostrarte los locales más cercanos. No la compartimos con nadie.
        </p>

        {/* District list manual overlay */}
        {showDistritos && (
          <div className="w-full max-h-48 overflow-y-auto bg-fr-blanco border border-fr-kraft rounded-[12px] p-2 space-y-1 mb-4 shadow-inner">
            {DISTRITOS.map((dist) => (
              <button
                key={dist}
                type="button"
                onClick={() => handleSelectDistrict(dist)}
                className="w-full flex items-center justify-between px-4 py-2.5 rounded-lg text-sm text-fr-carbon hover:bg-fr-crema hover:text-fr-verde font-medium transition-fr"
              >
                <span>{dist}</span>
                {selectedDistrito === dist && <Check className="w-4 h-4 text-fr-verde" />}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Buttons */}
      <div className="flex flex-col gap-3">
        <button
          onClick={handleGrantLocation}
          className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-[12px] h-[52px] transition-fr shadow-md flex items-center justify-center cursor-pointer active:scale-98"
        >
          Activar ubicación
        </button>

        {!showDistritos && (
          <button
            onClick={() => setShowDistritos(true)}
            className="w-full bg-transparent hover:bg-fr-kraft/20 border-1.5 border-fr-verde text-fr-verde font-semibold rounded-[12px] h-[52px] transition-fr flex items-center justify-center cursor-pointer"
          >
            Elegir distrito manualmente
          </button>
        )}
      </div>
    </main>
  );
}
