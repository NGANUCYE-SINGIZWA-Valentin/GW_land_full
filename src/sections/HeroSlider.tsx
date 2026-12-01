import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SearchBar } from '@/components/ui/SearchBar';
import { Container } from '@/components/ui/Container';
import { useAuth } from '@/components/auth';
import { ArrowRight, Plus } from 'lucide-react';
import heroKigaliImg from '@/assets/images/hero_kigali_land_1796123951802.jpg';
import heroVillaImg from '@/assets/images/hero_modern_villa_1796123952083.jpg';
import heroCommercialImg from '@/assets/images/hero_commercial_hub_1796123951830.jpg';
import surveyedParcelImg from '@/assets/images/rwandan_surveyed_parcel_1796123953685.jpg';

const SLIDES = [
  {
    image: heroKigaliImg,
    alt: 'Terraced hillside estates overlooking Kigali skyline, Rwanda',
  },
  {
    image: surveyedParcelImg,
    alt: 'Surveyed prime hillside land parcel overlooking Lake Kivu, Rwanda',
  },
  {
    image: heroVillaImg,
    alt: 'Contemporary architectural residential property in Kigali hills',
  },
  {
    image: heroCommercialImg,
    alt: 'Commercial and mixed-use development corridor in Kigali',
  },
];

const AUTOPLAY_INTERVAL_MS = 5500;

export const HeroSlider: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const slideCount = SLIDES.length;

  const handleSubmitProperty = () => {
    navigate(isAuthenticated ? '/dashboard/properties/new' : '/register');
  };

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slideCount);
  }, [slideCount]);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (isHovered) return;
    intervalRef.current = setInterval(goToNext, AUTOPLAY_INTERVAL_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isHovered, currentIndex, goToNext]);

  return (
    <section
      id="hero-slider"
      className="relative w-full min-h-[580px] md:min-h-[680px] flex items-center overflow-hidden bg-[#0B1526]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Cross-fading local editorial photography */}
      {SLIDES.map((slide, index) => (
        <img
          key={slide.alt}
          src={slide.image}
          alt={slide.alt}
          loading={index === 0 ? 'eager' : 'lazy'}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
            index === currentIndex ? 'opacity-100' : 'opacity-0'
          }`}
        />
      ))}

      {/* Crisp architectural contrast scrim */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#070F1C]/80 via-[#0B1526]/65 to-[#070F1C]/88" />

      {/* Content & integrated search */}
      <div className="relative z-10 flex flex-col justify-center w-full py-20 md:py-24 gap-10">
        <Container className="w-full">
          <div className="max-w-3xl mx-auto text-white text-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-secondary mb-3">
              GW LAND · Rwanda Real Estate Platform
            </p>
            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold leading-[1.12] tracking-tight mb-4 antialiased">
              {t('home.heroTitle')}
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-slate-200 leading-relaxed font-normal antialiased max-w-2xl mx-auto mb-8">
              {t('home.heroSubtitle')}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
              <Link
                to="/properties"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-brand-secondary hover:bg-brand-secondary-hover text-slate-950 font-bold text-sm shadow-lg transition-all duration-200"
              >
                {t('home.exploreProperties')}
                <ArrowRight size={16} />
              </Link>
              <button
                type="button"
                onClick={handleSubmitProperty}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border border-white/35 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-bold text-sm transition-all duration-200 cursor-pointer"
              >
                <Plus size={16} />
                {t('home.submitProperty')}
              </button>
            </div>
          </div>
        </Container>

        <div className="w-full max-w-6xl mx-auto flex justify-center px-4 sm:px-6 lg:px-8">
          <SearchBar />
        </div>

        {/* Slide pagination indicator */}
        <div className="flex items-center justify-center gap-2">
          {SLIDES.map((s, idx) => (
            <button
              key={s.alt}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`View slide ${idx + 1}`}
              className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                idx === currentIndex ? 'w-7 bg-brand-secondary' : 'w-2 bg-white/40 hover:bg-white/70'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
