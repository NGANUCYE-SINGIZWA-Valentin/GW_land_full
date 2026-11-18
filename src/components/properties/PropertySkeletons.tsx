import React from 'react';
import { Skeleton, SkeletonText, SkeletonAvatar, SkeletonButton } from '@/components/ui/Skeleton';
import { Container } from '@/components/ui/Container';

/**
 * Public Property Card Skeleton matching the exact geometry of Card.tsx PropertyCard
 */
export const PublicPropertyCardSkeleton: React.FC<{
  size?: 'sm' | 'md';
  variant?: 'public' | 'dashboard';
}> = ({ size = 'md', variant = 'public' }) => {
  const isDashboard = variant === 'dashboard';

  return (
    <div
      aria-hidden="true"
      className={`bg-white dark:bg-[#111A29] rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800/80 ${
        isDashboard ? 'flex flex-col sm:flex-row h-auto sm:h-44' : ''
      }`}
    >
      {/* 1. Image Container matching Card.tsx exact heights */}
      <div
        className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 ${
          isDashboard
            ? 'w-full sm:w-44 h-44 sm:h-full'
            : size === 'sm'
            ? 'h-36 sm:h-44'
            : 'h-40 sm:h-52'
        }`}
      >
        <Skeleton className="w-full h-full rounded-none" animation="wave" />

        {!isDashboard && (
          <>
            {/* Top-left badge placeholder */}
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
              <Skeleton className="h-4 w-16 rounded-md bg-white/75 dark:bg-slate-900/60" />
            </div>

            {/* Top-right compare & favorite buttons placeholder */}
            <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
              <Skeleton className="w-7 h-7 rounded-xl bg-white/80 dark:bg-slate-900/60" />
            </div>
          </>
        )}
      </div>

      {/* 2. Content Zone matching Card.tsx p-4 and line heights */}
      <div className="p-4 flex flex-col justify-between flex-grow min-w-0">
        <div>
          {/* Price Header */}
          <div className="flex justify-between items-baseline gap-2 mb-1.5">
            <Skeleton className="h-6 sm:h-7 w-28 sm:w-36 rounded-lg" animation="wave" />
            {isDashboard && <Skeleton className="h-4 w-10 rounded-md shrink-0" />}
          </div>

          {/* Title */}
          <Skeleton className="h-4 sm:h-5 w-11/12 rounded-md mb-1" />

          {/* Location */}
          <div className="flex items-center gap-1.5 h-4">
            <Skeleton className="w-3 h-3 rounded-full shrink-0" />
            <Skeleton className="h-3.5 w-2/3 rounded-md" />
          </div>
        </div>

        {/* 3. Footer Section */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Skeleton className="w-3 h-3 rounded-sm shrink-0" />
            <Skeleton className="h-4 w-16 rounded-md" />
          </div>
          {isDashboard ? (
            <div className="flex items-center gap-1">
              <Skeleton className="w-6 h-6 rounded-lg" />
              <Skeleton className="w-6 h-6 rounded-lg" />
            </div>
          ) : (
            <Skeleton className="h-4 w-20 rounded-md" />
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * Filter Sidebar Skeleton for the property listings page
 */
export const PropertyFilterSkeleton: React.FC = () => {
  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-5 shadow-xs">
      {/* Title */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
        <Skeleton className="h-5 w-24 rounded-lg" />
        <Skeleton className="h-4 w-4 rounded-md" />
      </div>

      <div className="mt-4 space-y-5">
        {/* Search text input */}
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-28 rounded-md" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>

        {/* District select */}
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-32 rounded-md" />
          <Skeleton className="h-10 w-full rounded-xl" />
        </div>

        {/* Price range pills */}
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-24 rounded-md" />
          <div className="grid grid-cols-2 gap-1.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full rounded-lg" />
            ))}
          </div>
        </div>

        {/* Land size range pills */}
        <div className="space-y-2">
          <Skeleton className="h-3.5 w-20 rounded-md" />
          <div className="grid grid-cols-2 gap-1.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-8 w-full rounded-lg" />
            ))}
          </div>
        </div>

        {/* Featured checkbox */}
        <div className="pt-2 flex items-center gap-2">
          <Skeleton className="w-4 h-4 rounded-md shrink-0" />
          <Skeleton className="h-4 w-32 rounded-md" />
        </div>

        {/* Reset button */}
        <Skeleton className="h-11 w-full rounded-xl mt-4" />
      </div>
    </div>
  );
};

/**
 * Property Card Collection Skeleton supporting Grid, Split (vertical stack), and Horizontal Map Strip layouts
 */
export const PropertyGridSkeleton: React.FC<{
  count?: number;
  layout?: 'grid' | 'split' | 'horizontal';
  columnsClassName?: string;
  size?: 'sm' | 'md';
}> = ({
  count = 6,
  layout = 'grid',
  columnsClassName = 'grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-2 xl:grid-cols-3',
  size = 'md',
}) => {
  if (layout === 'split') {
    return (
      <div className="space-y-4" role="status" aria-busy="true" aria-label="Loading properties">
        {Array.from({ length: count }).map((_, i) => (
          <PublicPropertyCardSkeleton key={i} size={size} />
        ))}
      </div>
    );
  }

  if (layout === 'horizontal') {
    return (
      <div
        className="flex gap-4 overflow-hidden pb-3"
        role="status"
        aria-busy="true"
        aria-label="Loading mapped properties"
      >
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="w-72 shrink-0">
            <PublicPropertyCardSkeleton size="sm" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={columnsClassName} role="status" aria-busy="true" aria-label="Loading properties">
      {Array.from({ length: count }).map((_, i) => (
        <PublicPropertyCardSkeleton key={i} size={size} />
      ))}
    </div>
  );
};

/**
 * Full Page Skeleton for Property Listings Page (/properties)
 */
export const PropertyListingPageSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#f7f9fb] dark:bg-slate-950 pb-16 transition-colors duration-300">
      <Container>
        <section className="py-8 md:py-12">
          {/* Header & View Switcher Skeleton */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
            <div className="space-y-2">
              <Skeleton className="h-8 sm:h-9 w-64 sm:w-80 rounded-xl" />
              <Skeleton className="h-4 w-36 rounded-md" />
            </div>
            <Skeleton className="h-9 w-56 rounded-2xl" />
          </div>

          <div className="grid items-start gap-6 lg:gap-8 md:grid-cols-[260px_1fr] lg:grid-cols-[280px_1fr]">
            {/* Left Filter Sidebar */}
            <aside className="hidden md:block md:sticky md:top-24">
              <PropertyFilterSkeleton />
            </aside>

            {/* Right Listings Grid */}
            <div className="min-w-0 space-y-6">
              <Skeleton className="h-[62px] w-full rounded-2xl" />
              <PropertyGridSkeleton count={6} />

              {/* Pagination bar skeleton */}
              <div className="mt-8 flex items-center justify-center gap-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <Skeleton className="h-4 w-28 rounded-md" />
                <Skeleton className="h-9 w-9 rounded-full" />
              </div>
            </div>
          </div>
        </section>
      </Container>
    </div>
  );
};

/**
 * Complete Skeleton for Property Details Page (/properties/:slug)
 * Matches the exact geometry of PropertyDetailsPage.tsx to eliminate layout shift
 */
export const PropertyDetailsSkeleton: React.FC = () => {
  return (
    <div className="min-h-screen bg-brand-surface dark:bg-slate-950 transition-colors duration-300 animate-fadeIn">
      {/* Breadcrumb Skeleton */}
      <div className="px-6 lg:px-16 max-w-7xl mx-auto pt-6">
        <div className="flex items-center gap-2 py-2">
          <Skeleton className="h-3.5 w-12 rounded-md" />
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <Skeleton className="h-3.5 w-20 rounded-md" />
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <Skeleton className="h-3.5 w-36 rounded-md" />
        </div>
      </div>

      {/* Gallery Skeleton */}
      <div className="mx-auto w-full bg-brand-surface dark:bg-slate-950 pt-3 md:py-6 space-y-8 md:space-y-10">
        <div className="px-6 lg:px-16 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
            {/* Main Featured Photo (2 columns) */}
            <div className="sm:col-span-2 h-72 sm:h-[420px] rounded-2xl overflow-hidden bg-slate-200/80 dark:bg-slate-800/80">
              <Skeleton className="w-full h-full rounded-none" animation="wave" />
            </div>
            {/* 2 stacked side photos */}
            <div className="grid grid-rows-2 gap-3 h-72 sm:h-[420px]">
              <div className="rounded-2xl overflow-hidden bg-slate-200/80 dark:bg-slate-800/80">
                <Skeleton className="w-full h-full rounded-none" animation="wave" />
              </div>
              <div className="rounded-2xl overflow-hidden bg-slate-200/80 dark:bg-slate-800/80">
                <Skeleton className="w-full h-full rounded-none" animation="wave" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full bg-brand-surface dark:bg-slate-950 py-4 md:py-8 space-y-8 md:space-y-10">
        <Container>
          <div className="relative rounded-[2.5rem] p-8 md:p-12 overflow-hidden bg-gradient-to-b from-white dark:from-slate-900 via-white/35 dark:via-slate-900/50 to-white/3 dark:to-slate-900/10 border border-white/60 dark:border-slate-800 backdrop-blur-md shadow-[0_20px_50px_-12px_rgba(148,163,184,0.12)]">
            <div className="relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Left Column - Main Details (2 cols) */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Title and Price Header */}
                  <div className="flex flex-wrap justify-between items-start gap-4 pb-2">
                    <div className="space-y-2 flex-1 min-w-[240px]">
                      <Skeleton className="h-8 sm:h-9 w-4/5 rounded-xl" />
                      <Skeleton className="h-6 w-1/2 rounded-lg" />
                    </div>
                    <div className="text-right space-y-1.5 shrink-0">
                      <Skeleton className="h-8 sm:h-9 w-36 sm:w-44 rounded-xl ml-auto" />
                      <Skeleton className="h-4 w-24 rounded-md ml-auto" />
                    </div>
                  </div>

                  {/* Location & Meta tags */}
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <Skeleton className="w-4 h-4 rounded-full" />
                      <Skeleton className="h-4 w-40 rounded-md" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Skeleton className="w-4 h-4 rounded-full" />
                      <Skeleton className="h-4 w-20 rounded-md" />
                    </div>
                  </div>

                  {/* Rwanda Land Authority UPI Box Skeleton */}
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/80 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
                      <div className="space-y-1.5">
                        <Skeleton className="h-3 w-32 rounded-md" />
                        <Skeleton className="h-5 w-44 rounded-md" />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Skeleton className="h-8 w-24 rounded-xl" />
                      <Skeleton className="h-8 w-28 rounded-xl" />
                    </div>
                  </div>

                  {/* Action CTA Buttons (Site visit & Loan Calculator) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <Skeleton className="h-12 w-full rounded-2xl" />
                    <Skeleton className="h-12 w-full rounded-2xl" />
                  </div>

                  {/* Description Skeleton */}
                  <div className="pt-4 space-y-3">
                    <Skeleton className="h-6 w-36 rounded-lg" />
                    <SkeletonText lines={4} lineClassName="h-3.5" />
                  </div>

                  {/* Key Features Grid Skeleton */}
                  <div className="pt-4 space-y-4">
                    <Skeleton className="h-6 w-44 rounded-lg" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {Array.from({ length: 6 }).map((_, i) => (
                        <div
                          key={i}
                          className="p-3.5 bg-slate-50/70 dark:bg-slate-800/40 rounded-xl flex items-center gap-3 border border-slate-100 dark:border-slate-800/60"
                        >
                          <Skeleton className="w-7 h-7 rounded-lg shrink-0" />
                          <div className="space-y-1.5 flex-1">
                            <Skeleton className="h-2.5 w-20 rounded-md" />
                            <Skeleton className="h-4 w-32 rounded-md" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Location Map Placeholder Skeleton */}
                  <div className="pt-4 space-y-3">
                    <Skeleton className="h-6 w-32 rounded-lg" />
                    <Skeleton className="h-72 w-full rounded-2xl" animation="wave" />
                  </div>
                </div>

                {/* Right Column - Sidebar (1 col) */}
                <div className="lg:col-span-1 space-y-6">
                  {/* Seller Profile Card Skeleton */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-4">
                    <Skeleton className="h-5 w-28 rounded-md" />
                    <div className="flex items-center gap-3">
                      <SkeletonAvatar size={48} />
                      <div className="space-y-1.5 flex-1">
                        <Skeleton className="h-4 w-32 rounded-md" />
                        <Skeleton className="h-3 w-20 rounded-md" />
                      </div>
                    </div>
                    <Skeleton className="h-11 w-full rounded-xl mt-2" />
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2">
                      <Skeleton className="w-4 h-4 rounded-full" />
                      <Skeleton className="h-3.5 w-32 rounded-md" />
                    </div>
                  </div>

                  {/* Direct Inquiry Form Skeleton */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm space-y-3.5">
                    <Skeleton className="h-5 w-36 rounded-md mb-2" />
                    <Skeleton className="h-10 w-full rounded-lg" />
                    <Skeleton className="h-10 w-full rounded-lg" />
                    <Skeleton className="h-10 w-full rounded-lg" />
                    <Skeleton className="h-24 w-full rounded-lg" />
                    <SkeletonButton className="h-11 w-full rounded-xl mt-1" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </div>
    </div>
  );
};
