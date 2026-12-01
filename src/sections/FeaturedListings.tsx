import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PropertyCard } from '../components/ui/Card';
import { Container } from '@/components/ui/Container';
import { ArrowRight } from 'lucide-react';
import { ScrollReveal } from '@/components/ui/ScrollReveal';
import { PublicPropertyCardSkeleton } from '@/components/properties/PropertySkeletons';
import * as listingsApi from '@/api/listings';
import { adaptListingSummary } from '@/utils/listingAdapters';
import type { Property } from '@/types/property';

export const FeaturedListings: React.FC = () => {
  const { t } = useTranslation();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    listingsApi
      .getPublicListings({ featured: true, limit: 6 })
      .then((res) => !cancelled && setProperties(res.listings.map(adaptListingSummary)))
      .catch(() => !cancelled && setProperties([]))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loading && properties.length === 0) return null;

  return (
    <section
      id="featured"
      className="py-16 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300"
    >
      <Container>
        <ScrollReveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-secondary mb-2">
                Curated Selection
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {t('home.featuredListings')}
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1.5 max-w-xl">
                {t('home.featuredSubtitle')}
              </p>
            </div>

            <Link
              to="/properties"
              className="inline-flex items-center gap-2 text-sm font-bold text-brand-primary dark:text-brand-secondary hover:underline whitespace-nowrap"
            >
              {t('properties.viewAllProperties')}
              <ArrowRight size={15} />
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <PublicPropertyCardSkeleton key={i} />)
            : properties.slice(0, 6).map((prop, idx) => (
                <ScrollReveal key={prop.id} delay={idx * 60}>
                  <PropertyCard property={prop} />
                </ScrollReveal>
              ))}
        </div>

        <div className="flex justify-center mt-10">
          <Link
            to="/properties?featured=true"
            className="group inline-flex items-center justify-center gap-2 bg-brand-primary text-white hover:bg-brand-primary-hover shadow-md hover:shadow-lg transition-all duration-200 font-bold text-sm px-7 py-3.5 rounded-xl cursor-pointer"
          >
            {t('properties.viewAllProperties')}
            <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform duration-200" />
          </Link>
        </div>
      </Container>
    </section>
  );
};
