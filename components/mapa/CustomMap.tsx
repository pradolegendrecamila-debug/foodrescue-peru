'use client';

import React, { useEffect, useRef } from 'react';
import { Pack, Business } from '@/lib/db';
import { formatCurrency } from '@/lib/business-rules';
import 'maplibre-gl/dist/maplibre-gl.css';

interface CustomMapProps {
  packs: Pack[];
  businesses: Business[];
  center: { lat: number; lng: number };
  onSelectPack: (pack: Pack) => void;
}

export default function CustomMap({ packs, businesses, center, onSelectPack }: CustomMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);

  useEffect(() => {
    if (!mapContainer.current) return;

    // Load MapLibre GL dynamically to prevent SSR issues
    const initMap = async () => {
      const maplibregl = (await import('maplibre-gl')).default;

      if (mapRef.current) {
        mapRef.current.remove();
      }

      const map = new maplibregl.Map({
        container: mapContainer.current!,
        style: {
          version: 8,
          sources: {
            'osm': {
              type: 'raster',
              tiles: [
                'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
                'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
                'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png'
              ],
              tileSize: 256,
              attribution: '© OpenStreetMap contributors'
            }
          },
          layers: [
            {
              id: 'osm-layer',
              type: 'raster',
              source: 'osm',
              minzoom: 0,
              maxzoom: 19
            }
          ]
        },
        center: [center.lng, center.lat],
        zoom: 13,
      });

      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');

      mapRef.current = map;

      // Draw initial markers
      updateMarkers(maplibregl);
    };

    initMap();

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, [center.lat, center.lng]);

  // Update markers when packs change
  useEffect(() => {
    if (!mapRef.current) return;
    
    const reloadMarkers = async () => {
      const maplibregl = (await import('maplibre-gl')).default;
      updateMarkers(maplibregl);
    };
    reloadMarkers();
  }, [packs, businesses]);

  const updateMarkers = (maplibregl: any) => {
    const map = mapRef.current;
    if (!map) return;

    // Clear old markers
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // Add a user marker
    const userEl = document.createElement('div');
    userEl.className = 'w-6 h-6 bg-fr-naranja rounded-full border-4 border-fr-crema shadow-lg flex items-center justify-center';
    
    const userMarker = new maplibregl.Marker({ element: userEl })
      .setLngLat([center.lng, center.lat])
      .addTo(map);
      
    markersRef.current.push(userMarker);

    // Filter packs that are active and have businesses
    packs.forEach(pack => {
      const biz = businesses.find(b => b.id === pack.business_id);
      if (!biz) return;

      // Create Custom HTML element for marker showing the price
      const markerEl = document.createElement('div');
      markerEl.className = 'flex flex-col items-center cursor-pointer transition-fr hover:scale-110 active:scale-95';
      
      // Pin shape with Price text inside
      markerEl.innerHTML = `
        <div class="bg-fr-verde text-fr-crema font-util text-xs font-bold px-2 py-1 rounded-full border-2 border-fr-crema shadow-md whitespace-nowrap">
          S/ ${pack.precio_rescate.toFixed(2)}
        </div>
        <div class="w-2 h-2 bg-fr-verde rotate-45 -mt-1 border-r-2 border-b-2 border-fr-crema shadow-sm"></div>
      `;

      // Set click listener
      markerEl.addEventListener('click', (e) => {
        e.stopPropagation();
        onSelectPack(pack);
      });

      const marker = new maplibregl.Marker({ element: markerEl })
        .setLngLat([biz.lng, biz.lat])
        .addTo(map);

      markersRef.current.push(marker);
    });
  };

  return (
    <div className="relative w-full h-full">
      <div ref={mapContainer} className="w-full h-full" />
    </div>
  );
}
