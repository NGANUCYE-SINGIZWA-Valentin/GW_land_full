import { Trees, Home, Building2 } from 'lucide-react';
import { PropertyCategory } from '@/types/property';

export interface CategoryDisplayConfig {
  label: string;
  color: string;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  icon: typeof Trees;
  description: string;
}

export const CATEGORY_KEYS: PropertyCategory[] = ['land', 'house', 'commercial'];

export const CATEGORY_CONFIG: Record<PropertyCategory, CategoryDisplayConfig> = {
  land: {
    label: 'Land',
    color: '#10B981', // Emerald green
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/50',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    borderColor: 'border-emerald-500',
    icon: Trees,
    description: 'Residential, agricultural, and mixed-use plots',
  },
  house: {
    label: 'House',
    color: '#54B5BB', // GW Land Teal
    badgeBg: 'bg-teal-50 dark:bg-teal-950/50',
    badgeText: 'text-[#127277] dark:text-[#54B5BB]',
    borderColor: 'border-[#54B5BB]',
    icon: Home,
    description: 'Residential homes, duplexes, and apartments',
  },
  commercial: {
    label: 'Commercial',
    color: '#1B395F', // GW Land Navy
    badgeBg: 'bg-indigo-50 dark:bg-indigo-950/50',
    badgeText: 'text-[#1B395F] dark:text-indigo-300',
    borderColor: 'border-[#1B395F]',
    icon: Building2,
    description: 'Offices, retail complexes, and warehouses',
  },
};

export const getCategoryConfig = (cat?: PropertyCategory | null): CategoryDisplayConfig => {
  if (cat && CATEGORY_CONFIG[cat]) {
    return CATEGORY_CONFIG[cat];
  }
  return CATEGORY_CONFIG.land;
};
