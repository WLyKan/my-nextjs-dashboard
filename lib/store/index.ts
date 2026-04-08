import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BillingCycle, Country, LimitType, type FilterOptions, type CompareItem } from '../types';

// 主筛选器Store
interface FilterStore {
  filters: FilterOptions;
  setFilters: (filters: Partial<FilterOptions>) => void;
  resetFilters: () => void;
}

export const useFilterStore = create<FilterStore>()(
  persist(
    (set) => ({
      filters: {
        billingCycle: BillingCycle.MONTHLY,
        countries: [Country.CHINA, Country.USA],
      },
      setFilters: (newFilters) =>
        set((state) => ({
          filters: { ...state.filters, ...newFilters },
        })),
      resetFilters: () =>
        set({
          filters: {
            billingCycle: BillingCycle.MONTHLY,
            countries: [Country.CHINA, Country.USA],
          },
        }),
    }),
    {
      name: 'filter-storage',
    }
  )
);

// 对比Store
interface CompareStore {
  compareItems: CompareItem[];
  addToCompare: (item: CompareItem) => void;
  removeFromCompare: (key: string) => void;
  clearCompare: () => void;
  toggleCompare: (item: CompareItem) => void;
}

export const useCompareStore = create<CompareStore>()(
  persist(
    (set) => ({
      compareItems: [],
      addToCompare: (item) =>
        set((state) => {
          if (state.compareItems.length >= 4) {
            return state; // 最多对比4个
          }
          if (state.compareItems.some((i) => i.key === item.key)) {
            return state;
          }
          return { compareItems: [...state.compareItems, item] };
        }),
      removeFromCompare: (key) =>
        set((state) => ({
          compareItems: state.compareItems.filter((i) => i.key !== key),
        })),
      clearCompare: () => set({ compareItems: [] }),
      toggleCompare: (item) =>
        set((state) => {
          const exists = state.compareItems.some((i) => i.key === item.key);
          if (exists) {
            return {
              compareItems: state.compareItems.filter((i) => i.key !== item.key),
            };
          }
          if (state.compareItems.length >= 4) {
            return state;
          }
          return { compareItems: [...state.compareItems, item] };
        }),
    }),
    {
      name: 'compare-storage',
    }
  )
);

// 收藏Store
interface FavoriteStore {
  favorites: string[]; // plan IDs
  addFavorite: (planId: string) => void;
  removeFavorite: (planId: string) => void;
  toggleFavorite: (planId: string) => void;
  isFavorite: (planId: string) => boolean;
}

export const useFavoriteStore = create<FavoriteStore>()(
  persist(
    (set, get) => ({
      favorites: [],
      addFavorite: (planId) =>
        set((state) => ({
          favorites: [...new Set([...state.favorites, planId])],
        })),
      removeFavorite: (planId) =>
        set((state) => ({
          favorites: state.favorites.filter((id) => id !== planId),
        })),
      toggleFavorite: (planId) =>
        set((state) => {
          const exists = state.favorites.includes(planId);
          if (exists) {
            return {
              favorites: state.favorites.filter((id) => id !== planId),
            };
          }
          return {
            favorites: [...new Set([...state.favorites, planId])],
          };
        }),
      isFavorite: (planId) => get().favorites.includes(planId),
    }),
    {
      name: 'favorite-storage',
    }
  )
);

// 汇率Store
type DisplayCurrencyMode = 'CNY' | 'original' | 'both';

interface ExchangeRateStore {
  rates: Record<string, number>;
  lastUpdated: Date | null;
  displayCurrency: DisplayCurrencyMode;
  setRates: (rates: Record<string, number>) => void;
  setDisplayCurrency: (currency: DisplayCurrencyMode) => void;
}

export const useExchangeRateStore = create<ExchangeRateStore>()(
  persist(
    (set) => ({
      rates: {
        USD_TO_CNY: 7.2,
        EUR_TO_CNY: 7.85,
        JPY_TO_CNY: 0.048,
      },
      lastUpdated: null,
      displayCurrency: 'CNY',
      setRates: (rates) =>
        set({
          rates,
          lastUpdated: new Date(),
        }),
      setDisplayCurrency: (currency) => set({ displayCurrency: currency }),
    }),
    {
      name: 'exchange-rate-storage',
    }
  )
);
