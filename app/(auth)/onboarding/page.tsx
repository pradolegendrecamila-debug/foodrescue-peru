'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { track } from '@/lib/analytics';

const SLIDES = [
  {
    image: '/img/onb-1.png',
    title: 'Cada noche se bota comida buena',
    subtitle: 'Panaderías, cafeterías y restaurantes de Trujillo terminan el día con productos frescos que nadie compró.'
  },
  {
    image: '/img/onb-2.png',
    title: 'Encuéntrala cerca de ti',
    subtitle: 'Te mostramos los packs disponibles a menos de 5 km, con su hora de recojo y cuánto ahorras.'
  },
  {
    image: '/img/onb-3.png',
    title: 'Págala hasta 70 % menos',
    subtitle: 'Reservas desde la app, recoges en el local y te llevas comida de calidad por una fracción del precio.'
  }
];

export default function OnboardingPage() {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide < SLIDES.length - 1) {
      setCurrentSlide(currentSlide + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    track('onboarding_complete');
    router.push('/rol');
  };

  const current = SLIDES[currentSlide];

  return (
    <main className="flex-1 flex flex-col bg-fr-crema p-6 justify-between select-none">
      {/* Header Row */}
      <div className="flex justify-end items-center h-10">
        {currentSlide < SLIDES.length - 1 && (
          <button 
            onClick={handleFinish} 
            className="text-fr-gris font-medium text-sm hover:text-fr-carbon transition-fr"
          >
            Saltar
          </button>
        )}
      </div>

      {/* Illustration Area */}
      <div className="flex-1 flex flex-col items-center justify-center my-4">
        <div className="relative w-64 h-64 mb-8 bg-fr-blanco rounded-3xl p-4 border border-fr-kraft shadow-sm flex items-center justify-center">
          <Image
            src={current.image}
            alt={current.title}
            width={240}
            height={240}
            className="object-contain"
            priority
          />
        </div>

        {/* Text */}
        <h2 className="font-display text-2xl font-bold text-fr-verde-hondo text-center mb-3 px-4">
          {current.title}
        </h2>
        <p className="text-fr-carbon text-center text-sm px-6 leading-relaxed">
          {current.subtitle}
        </p>
      </div>

      {/* Footer Area */}
      <div className="flex flex-col gap-6 items-center">
        {/* Indicators: 3 lines instead of dots */}
        <div className="flex gap-2">
          {SLIDES.map((_, index) => (
            <div 
              key={index} 
              className={`h-1.5 rounded-full transition-fr ${
                index === currentSlide ? 'w-8 bg-fr-verde' : 'w-4 bg-fr-kraft'
              }`}
            />
          ))}
        </div>

        {/* Action Button */}
        <button
          onClick={handleNext}
          className="w-full bg-fr-verde hover:bg-fr-verde-hondo text-fr-blanco font-semibold rounded-[12px] h-[52px] transition-fr shadow-md flex items-center justify-center cursor-pointer active:scale-98"
        >
          {currentSlide === SLIDES.length - 1 ? 'Empezar' : 'Siguiente'}
        </button>
      </div>
    </main>
  );
}
