import { SubscriptionCategory, Currency, BillingCycle } from '@/contexts/SubscriptionContext';
import Colors from '@/constants/colors';

export const CATEGORIES: { key: SubscriptionCategory; label: string; icon: string }[] = [
  { key: 'streaming', label: 'Стриминг', icon: 'play-circle' },
  { key: 'cloud', label: 'Облако', icon: 'cloud' },
  { key: 'sport', label: 'Спорт', icon: 'activity' },
  { key: 'education', label: 'Образование', icon: 'book-open' },
  { key: 'music', label: 'Музыка', icon: 'headphones' },
  { key: 'gaming', label: 'Игры', icon: 'monitor' },
  { key: 'productivity', label: 'Продуктивность', icon: 'zap' },
  { key: 'food', label: 'Еда', icon: 'coffee' },
  { key: 'news', label: 'Новости', icon: 'file-text' },
  { key: 'other', label: 'Другое', icon: 'grid' },
];

export const CURRENCIES: { key: Currency; symbol: string; label: string }[] = [
  { key: 'RUB', symbol: '\u20BD', label: 'Рубли' },
  { key: 'USD', symbol: '$', label: 'Доллары' },
  { key: 'EUR', symbol: '\u20AC', label: 'Евро' },
];

export const BILLING_CYCLES: { key: BillingCycle; label: string }[] = [
  { key: 'monthly', label: 'Ежемесячно' },
  { key: 'yearly', label: 'Ежегодно' },
  { key: 'weekly', label: 'Еженедельно' },
  { key: 'one-time', label: 'Разовый' },
];

export function getCategoryColor(category: SubscriptionCategory): string {
  return Colors.light.categories[category] || Colors.light.categories.other;
}

export function getCategoryLabel(category: SubscriptionCategory): string {
  return CATEGORIES.find(c => c.key === category)?.label || 'Другое';
}

export function getCategoryIcon(category: SubscriptionCategory): string {
  return CATEGORIES.find(c => c.key === category)?.icon || 'grid';
}

export function getCurrencySymbol(currency: Currency): string {
  return CURRENCIES.find(c => c.key === currency)?.symbol || currency;
}

export function formatMoney(amount: number, currency: Currency): string {
  const sym = getCurrencySymbol(currency);
  const formatted = amount.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  if (currency === 'RUB') return `${formatted} ${sym}`;
  return `${sym}${formatted}`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const day = date.getDate();
  const months = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  return `${day} ${months[date.getMonth()]}`;
}

export function formatMonthLabel(monthKey: string): string {
  const months = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
  const [, m] = monthKey.split('-').map(Number);
  return months[m - 1];
}

export function getDaysUntil(dateStr: string): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr);
  target.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getBillingLabel(cycle: BillingCycle): string {
  return BILLING_CYCLES.find(c => c.key === cycle)?.label || cycle;
}

export const POPULAR_SUBSCRIPTIONS = [
  { name: 'Netflix', category: 'streaming' as SubscriptionCategory, cost: 799, currency: 'RUB' as Currency },
  { name: 'Spotify', category: 'music' as SubscriptionCategory, cost: 199, currency: 'RUB' as Currency },
  { name: 'YouTube Premium', category: 'streaming' as SubscriptionCategory, cost: 299, currency: 'RUB' as Currency },
  { name: 'iCloud+', category: 'cloud' as SubscriptionCategory, cost: 99, currency: 'RUB' as Currency },
  { name: 'Яндекс Плюс', category: 'streaming' as SubscriptionCategory, cost: 299, currency: 'RUB' as Currency },
  { name: 'VK Музыка', category: 'music' as SubscriptionCategory, cost: 169, currency: 'RUB' as Currency },
];
