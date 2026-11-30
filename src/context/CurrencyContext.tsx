import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '@/api/client';

export type Currency = 'RWF' | 'USD' | 'EUR' | 'GBP';

export interface CurrencyRates {
  RWF: number;
  USD: number;
  EUR: number;
  GBP: number;
}

const BENCHMARK_RATES: CurrencyRates = {
  RWF: 1,
  USD: 1 / 1380,
  EUR: 1 / 1500,
  GBP: 1 / 1750,
};

const SYMBOLS: Record<Currency, string> = {
  RWF: 'RWF',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

const CURRENCY_STORAGE_KEY = 'gw_land_currency';

interface ExchangeRateResponse {
  base: string;
  rates: CurrencyRates;
  source: 'live' | 'fallback';
  provider: string;
  updated_at: string;
  error?: string;
}

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  rates: CurrencyRates;
  rateStatus: 'loading' | 'live' | 'fallback' | 'error';
  rateProvider: string;
  rateError: string | null;
  lastUpdated: string | null;
  refreshRates: () => Promise<void>;
  convertFromRwf: (amountRwf: number, targetCurrency?: Currency) => number;
  formatPrice: (priceRwf?: number | string | null, priceUsd?: number | string | null) => string;
  formatCurrency: (priceRwf?: number | string | null, priceUsd?: number | string | null) => string;
}

const defaultFormatter = (priceRwf?: number | string | null): string => {
  const num = Number(priceRwf);
  if (!priceRwf || isNaN(num) || num <= 0) return 'Price on request';
  return `RWF ${Math.round(num).toLocaleString()}`;
};

const CurrencyContext = createContext<CurrencyContextType>({
  currency: 'RWF',
  setCurrency: () => {},
  rates: BENCHMARK_RATES,
  rateStatus: 'loading',
  rateProvider: 'GW LAND Benchmark Rate',
  rateError: null,
  lastUpdated: null,
  refreshRates: async () => {},
  convertFromRwf: (amount) => amount,
  formatPrice: defaultFormatter,
  formatCurrency: defaultFormatter,
});

export const CurrencyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currency, setCurrencyState] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (saved === 'RWF' || saved === 'USD' || saved === 'EUR' || saved === 'GBP') {
        return saved;
      }
    } catch {
      /* ignore storage errors */
    }
    return 'RWF';
  });

  const [rates, setRates] = useState<CurrencyRates>(BENCHMARK_RATES);
  const [rateStatus, setRateStatus] = useState<'loading' | 'live' | 'fallback' | 'error'>('loading');
  const [rateProvider, setRateProvider] = useState('GW LAND Benchmark Rate');
  const [rateError, setRateError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const setCurrency = useCallback((next: Currency) => {
    setCurrencyState(next);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const refreshRates = useCallback(async () => {
    setRateStatus('loading');
    try {
      const data = await apiRequest<ExchangeRateResponse>('/payments/exchange-rate', { silent: true });
      if (data?.rates?.USD && Number(data.rates.USD) > 0) {
        setRates({
          RWF: 1,
          USD: Number(data.rates.USD),
          EUR: Number(data.rates.EUR || BENCHMARK_RATES.EUR),
          GBP: Number(data.rates.GBP || BENCHMARK_RATES.GBP),
        });
        setRateStatus(data.source === 'live' ? 'live' : 'fallback');
        setRateProvider(data.provider || 'ExchangeRate-API');
        setRateError(data.error || null);
        setLastUpdated(data.updated_at || new Date().toISOString());
      } else {
        throw new Error('Malformed exchange-rate response');
      }
    } catch {
      setRates(BENCHMARK_RATES);
      setRateStatus('error');
      setRateProvider('GW LAND Benchmark Rate');
      setRateError('Unable to reach live FX feed; displaying benchmark conversions.');
      setLastUpdated(new Date().toISOString());
    }
  }, []);

  useEffect(() => {
    refreshRates();
  }, [refreshRates]);

  const convertFromRwf = useCallback(
    (amountRwf: number, targetCurrency: Currency = currency): number => {
      if (!amountRwf || isNaN(amountRwf)) return 0;
      const rate = rates[targetCurrency] ?? BENCHMARK_RATES[targetCurrency] ?? 1;
      return amountRwf * rate;
    },
    [currency, rates]
  );

  const formatPrice = useCallback(
    (priceRwf?: number | string | null, priceUsd?: number | string | null): string => {
      const numRwf = Number(priceRwf);
      const numUsd = Number(priceUsd);

      // Derive canonical RWF base so all currency switches convert mathematically
      let baseRwf = !isNaN(numRwf) && numRwf > 0 ? numRwf : 0;
      if (baseRwf <= 0 && !isNaN(numUsd) && numUsd > 0) {
        baseRwf = numUsd / (rates.USD || BENCHMARK_RATES.USD);
      }

      if (baseRwf <= 0) return 'Price on request';

      const converted = convertFromRwf(baseRwf, currency);
      if (currency === 'RWF') {
        return `RWF ${Math.round(converted).toLocaleString()}`;
      }
      return `${SYMBOLS[currency] ?? '$'} ${Math.round(converted).toLocaleString()} ${currency}`;
    },
    [currency, convertFromRwf, rates.USD]
  );

  const formatCurrency = formatPrice;

  return (
    <CurrencyContext.Provider
      value={{
        currency,
        setCurrency,
        rates,
        rateStatus,
        rateProvider,
        rateError,
        lastUpdated,
        refreshRates,
        convertFromRwf,
        formatPrice,
        formatCurrency,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);
