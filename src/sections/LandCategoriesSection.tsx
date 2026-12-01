import React from 'react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { useLocations } from '@/hooks/useLocations';
import { Home, Building2, Sprout, Layers, MapPin, ArrowUpRight, Compass } from 'lucide-react';

const LAND_CATEGORIES = [
  {
    key: 'residential',
    title: 'Residential Plots',
    subtitle: 'R1 & R2 zoned plots for family homes, villas, and apartment developments.',
    icon: Home,
    href: '/properties?land_use=residential',
  },
  {
    key: 'commercial',
    title: 'Commercial Land',
    subtitle: 'High-visibility frontage parcels suited for offices, hospitality, and retail.',
    icon: Building2,
    href: '/properties?land_use=commercial',
  },
  {
    key: 'mixed',
    title: 'Mixed-Use Parcels',
    subtitle: 'Versatile urban corridors approved for combined residential and commercial builds.',
    icon: Layers,
    href: '/properties?land_use=mixed',
  },
  {
    key: 'agricultural',
    title: 'Agricultural & Estate',
    subtitle: 'Expansive rural acreage for farming, agribusiness, and eco-lodges.',
    icon: Sprout,
    href: '/properties?land_use=agricultural',
  },
];

export const LandCategoriesSection: React.FC = () => {
  const { districts } = useLocations();
  const topDistricts = (districts || []).slice(0, 8);

  return (
    <section
      id="explore-rwanda"
      className="py-16 bg-slate-50/80 dark:bg-slate-900/50 border-y border-slate-200/70 dark:border-slate-800/80 transition-colors duration-300"
    >
      <Container>
        {/* Categories Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-secondary mb-2">
              Explore by Land Use &amp; Location
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Browse Land Categories Across Rwanda
            </h2>
          </div>
          <Link
            to="/properties?view=map"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-primary dark:text-brand-secondary hover:underline"
          >
            <Compass size={16} />
            Open Interactive Rwanda Map
          </Link>
        </div>

        {/* 4 Land-Use Categories */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {LAND_CATEGORIES.map((cat) => (
            <Link
              key={cat.key}
              to={cat.href}
              className="group bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 hover:border-brand-secondary/60 dark:hover:border-brand-secondary/50 shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-brand-primary/8 dark:bg-brand-secondary/15 text-brand-primary dark:text-brand-secondary flex items-center justify-center mb-4 group-hover:bg-brand-primary group-hover:text-white dark:group-hover:bg-brand-secondary dark:group-hover:text-slate-950 transition-colors">
                  <cat.icon size={20} />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-1.5">
                  {cat.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {cat.subtitle}
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs font-bold text-brand-primary dark:text-brand-secondary">
                <span>Browse parcels</span>
                <ArrowUpRight size={15} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

        {/* Live District Quick-Discovery Strip */}
        {topDistricts.length > 0 && (
          <div className="mt-12 pt-10 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Explore Rwanda by District
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Jump straight into active parcels across Kigali and regional districts.
                </p>
              </div>
              <Link
                to="/properties"
                className="text-xs font-bold text-brand-primary dark:text-brand-secondary hover:underline whitespace-nowrap"
              >
                All Districts →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3">
              {topDistricts.map((district) => (
                <Link
                  key={district.id}
                  to={`/properties?district_id=${district.id}`}
                  className="group flex items-center justify-between gap-2 px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-brand-secondary/60 transition-all"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MapPin size={15} className="text-brand-secondary shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-800 dark:text-slate-100 truncate">
                        {district.name}
                      </p>
                      {district.province && (
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                          {district.province}
                        </p>
                      )}
                    </div>
                  </div>
                  <ArrowUpRight
                    size={14}
                    className="text-slate-400 group-hover:text-brand-primary dark:group-hover:text-brand-secondary shrink-0 transition-colors"
                  />
                </Link>
              ))}
            </div>
          </div>
        )}
      </Container>
    </section>
  );
};
