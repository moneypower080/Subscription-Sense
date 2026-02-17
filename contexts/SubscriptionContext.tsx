import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';

export type SubscriptionCategory =
  | 'streaming'
  | 'cloud'
  | 'sport'
  | 'education'
  | 'music'
  | 'gaming'
  | 'productivity'
  | 'food'
  | 'news'
  | 'other';

export type Currency = 'RUB' | 'USD' | 'EUR';

export type BillingCycle = 'monthly' | 'yearly' | 'weekly' | 'one-time';

export interface Subscription {
  id: string;
  name: string;
  cost: number;
  currency: Currency;
  category: SubscriptionCategory;
  billingCycle: BillingCycle;
  nextBillingDate: string;
  isPaused: boolean;
  createdAt: string;
  color?: string;
}

export interface NotificationSettings {
  paymentReminders: boolean;
  paymentReminderDays: number;
  monthlySummary: boolean;
  unusedWarnings: boolean;
  costIncrease: boolean;
}

interface SubscriptionContextValue {
  subscriptions: Subscription[];
  notificationSettings: NotificationSettings;
  isLoading: boolean;
  hasCompletedOnboarding: boolean;
  addSubscription: (sub: Omit<Subscription, 'id' | 'createdAt' | 'isPaused'>) => Promise<void>;
  updateSubscription: (id: string, updates: Partial<Subscription>) => Promise<void>;
  deleteSubscription: (id: string) => Promise<void>;
  togglePause: (id: string) => Promise<void>;
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  getMonthlyTotal: (currency: Currency) => number;
  getCategoryTotals: () => { category: SubscriptionCategory; total: number; count: number }[];
  getUpcomingPayments: (days: number) => Subscription[];
  getMonthlyHistory: () => { month: string; total: number }[];
}

const STORAGE_KEYS = {
  SUBSCRIPTIONS: '@subscriptions_data',
  NOTIFICATIONS: '@notification_settings',
  ONBOARDING: '@onboarding_complete',
};

const defaultNotificationSettings: NotificationSettings = {
  paymentReminders: true,
  paymentReminderDays: 3,
  monthlySummary: true,
  unusedWarnings: false,
  costIncrease: true,
};

const SubscriptionContext = createContext<SubscriptionContextValue | null>(null);

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>(defaultNotificationSettings);
  const [isLoading, setIsLoading] = useState(true);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [subsData, notifData, onboardData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.SUBSCRIPTIONS),
        AsyncStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
        AsyncStorage.getItem(STORAGE_KEYS.ONBOARDING),
      ]);

      if (subsData) setSubscriptions(JSON.parse(subsData));
      if (notifData) setNotificationSettings(JSON.parse(notifData));
      if (onboardData) setHasCompletedOnboarding(JSON.parse(onboardData));
    } catch (e) {
      console.error('Failed to load data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveSubscriptions = async (subs: Subscription[]) => {
    await AsyncStorage.setItem(STORAGE_KEYS.SUBSCRIPTIONS, JSON.stringify(subs));
  };

  const addSubscription = useCallback(async (sub: Omit<Subscription, 'id' | 'createdAt' | 'isPaused'>) => {
    const newSub: Subscription = {
      ...sub,
      id: Crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      isPaused: false,
    };
    setSubscriptions(prev => {
      const next = [...prev, newSub];
      saveSubscriptions(next);
      return next;
    });
  }, []);

  const updateSubscription = useCallback(async (id: string, updates: Partial<Subscription>) => {
    setSubscriptions(prev => {
      const next = prev.map(s => (s.id === id ? { ...s, ...updates } : s));
      saveSubscriptions(next);
      return next;
    });
  }, []);

  const deleteSubscription = useCallback(async (id: string) => {
    setSubscriptions(prev => {
      const next = prev.filter(s => s.id !== id);
      saveSubscriptions(next);
      return next;
    });
  }, []);

  const togglePause = useCallback(async (id: string) => {
    setSubscriptions(prev => {
      const next = prev.map(s => (s.id === id ? { ...s, isPaused: !s.isPaused } : s));
      saveSubscriptions(next);
      return next;
    });
  }, []);

  const updateNotificationSettings = useCallback(async (settings: Partial<NotificationSettings>) => {
    setNotificationSettings(prev => {
      const next = { ...prev, ...settings };
      AsyncStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(next));
      return next;
    });
  }, []);

  const completeOnboarding = useCallback(async () => {
    setHasCompletedOnboarding(true);
    await AsyncStorage.setItem(STORAGE_KEYS.ONBOARDING, JSON.stringify(true));
  }, []);

  const getMonthlyTotal = useCallback((currency: Currency) => {
    return subscriptions
      .filter(s => !s.isPaused && s.currency === currency)
      .reduce((sum, s) => {
        if (s.billingCycle === 'monthly') return sum + s.cost;
        if (s.billingCycle === 'yearly') return sum + s.cost / 12;
        if (s.billingCycle === 'weekly') return sum + s.cost * 4.33;
        return sum;
      }, 0);
  }, [subscriptions]);

  const getCategoryTotals = useCallback(() => {
    const totals: Record<string, { total: number; count: number }> = {};
    subscriptions
      .filter(s => !s.isPaused)
      .forEach(s => {
        if (!totals[s.category]) totals[s.category] = { total: 0, count: 0 };
        let monthlyAmount = s.cost;
        if (s.billingCycle === 'yearly') monthlyAmount = s.cost / 12;
        if (s.billingCycle === 'weekly') monthlyAmount = s.cost * 4.33;
        totals[s.category].total += monthlyAmount;
        totals[s.category].count += 1;
      });
    return Object.entries(totals).map(([category, data]) => ({
      category: category as SubscriptionCategory,
      total: data.total,
      count: data.count,
    }));
  }, [subscriptions]);

  const getUpcomingPayments = useCallback((days: number) => {
    const now = new Date();
    const future = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    return subscriptions
      .filter(s => {
        if (s.isPaused) return false;
        const date = new Date(s.nextBillingDate);
        return date >= now && date <= future;
      })
      .sort((a, b) => new Date(a.nextBillingDate).getTime() - new Date(b.nextBillingDate).getTime());
  }, [subscriptions]);

  const getMonthlyHistory = useCallback(() => {
    const months: Record<string, number> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      months[key] = 0;
    }

    subscriptions.filter(s => !s.isPaused).forEach(s => {
      const created = new Date(s.createdAt);
      Object.keys(months).forEach(monthKey => {
        const [y, m] = monthKey.split('-').map(Number);
        const monthDate = new Date(y, m - 1, 1);
        if (created <= new Date(y, m, 0)) {
          let amount = s.cost;
          if (s.billingCycle === 'yearly') amount = s.cost / 12;
          if (s.billingCycle === 'weekly') amount = s.cost * 4.33;
          months[monthKey] += amount;
        }
      });
    });

    return Object.entries(months).map(([month, total]) => ({ month, total }));
  }, [subscriptions]);

  const value = useMemo(() => ({
    subscriptions,
    notificationSettings,
    isLoading,
    hasCompletedOnboarding,
    addSubscription,
    updateSubscription,
    deleteSubscription,
    togglePause,
    updateNotificationSettings,
    completeOnboarding,
    getMonthlyTotal,
    getCategoryTotals,
    getUpcomingPayments,
    getMonthlyHistory,
  }), [subscriptions, notificationSettings, isLoading, hasCompletedOnboarding, addSubscription, updateSubscription, deleteSubscription, togglePause, updateNotificationSettings, completeOnboarding, getMonthlyTotal, getCategoryTotals, getUpcomingPayments, getMonthlyHistory]);

  return (
    <SubscriptionContext.Provider value={value}>
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscriptions() {
  const context = useContext(SubscriptionContext);
  if (!context) {
    throw new Error('useSubscriptions must be used within SubscriptionProvider');
  }
  return context;
}
