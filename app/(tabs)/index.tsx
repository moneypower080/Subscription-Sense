import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useSubscriptions } from '@/contexts/SubscriptionContext';
import { PieChart } from '@/components/PieChart';
import { BarChart } from '@/components/BarChart';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { getCategoryColor, getCategoryLabel, formatMoney, formatMonthLabel, getDaysUntil } from '@/lib/helpers';

export default function DashboardScreen() {
  const insets = useSafeAreaInsets();
  const {
    subscriptions, getMonthlyTotal, getCategoryTotals,
    getUpcomingPayments, getMonthlyHistory,
  } = useSubscriptions();

  const activeCount = subscriptions.filter(s => !s.isPaused).length;
  const pausedCount = subscriptions.filter(s => s.isPaused).length;
  const monthlyRUB = getMonthlyTotal('RUB');
  const monthlyUSD = getMonthlyTotal('USD');
  const monthlyEUR = getMonthlyTotal('EUR');
  const categoryTotals = getCategoryTotals();
  const upcoming = getUpcomingPayments(14);
  const history = getMonthlyHistory();

  const pieData = categoryTotals.map(ct => ({
    value: ct.total,
    color: getCategoryColor(ct.category),
    label: getCategoryLabel(ct.category),
  }));

  const barData = history.map(h => ({
    label: formatMonthLabel(h.month),
    value: h.total,
  }));

  const topExpensive = [...subscriptions]
    .filter(s => !s.isPaused)
    .sort((a, b) => {
      const aCost = a.billingCycle === 'yearly' ? a.cost / 12 : a.billingCycle === 'weekly' ? a.cost * 4.33 : a.cost;
      const bCost = b.billingCycle === 'yearly' ? b.cost / 12 : b.billingCycle === 'weekly' ? b.cost * 4.33 : b.cost;
      return bCost - aCost;
    })
    .slice(0, 3);

  const handleAdd = () => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push('/add-subscription');
  };

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'web' ? 34 : 100 }]}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ height: webTopInset }} />
        {subscriptions.length === 0 ? (
          <Animated.View entering={FadeInDown.duration(500)} style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <Feather name="inbox" size={40} color={Colors.light.textTertiary} />
            </View>
            <Text style={styles.emptyTitle}>Пока пусто</Text>
            <Text style={styles.emptyText}>
              Добавьте свою первую подписку{'\n'}и начните отслеживать расходы
            </Text>
            <Pressable
              onPress={handleAdd}
              style={({ pressed }) => [styles.addButton, { opacity: pressed ? 0.85 : 1 }]}
            >
              <Feather name="plus" size={18} color="#fff" />
              <Text style={styles.addButtonText}>Добавить подписку</Text>
            </Pressable>
          </Animated.View>
        ) : (
          <>
            <Animated.View entering={FadeInDown.duration(400)} style={styles.totalCard}>
              <View style={styles.totalHeader}>
                <Text style={styles.totalLabel}>В месяц</Text>
                <View style={styles.badges}>
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{activeCount} акт.</Text>
                  </View>
                  {pausedCount > 0 && (
                    <View style={[styles.badge, styles.badgePaused]}>
                      <Text style={[styles.badgeText, styles.badgePausedText]}>{pausedCount} пауза</Text>
                    </View>
                  )}
                </View>
              </View>
              <View style={styles.totalsRow}>
                {monthlyRUB > 0 && <Text style={styles.totalAmount}>{formatMoney(monthlyRUB, 'RUB')}</Text>}
                {monthlyUSD > 0 && <Text style={styles.totalAmountSecondary}>{formatMoney(monthlyUSD, 'USD')}</Text>}
                {monthlyEUR > 0 && <Text style={styles.totalAmountSecondary}>{formatMoney(monthlyEUR, 'EUR')}</Text>}
              </View>
              <View style={styles.yearlyHint}>
                <Feather name="calendar" size={13} color={Colors.light.textTertiary} />
                <Text style={styles.yearlyText}>
                  ~{formatMoney(monthlyRUB * 12, 'RUB')} / год
                </Text>
              </View>
            </Animated.View>

            {categoryTotals.length > 0 && (
              <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.section}>
                <Text style={styles.sectionTitle}>По категориям</Text>
                <View style={styles.pieSection}>
                  <PieChart data={pieData} size={160} innerRadius={52} />
                  <View style={styles.legendList}>
                    {categoryTotals.sort((a, b) => b.total - a.total).map(ct => (
                      <View key={ct.category} style={styles.legendItem}>
                        <View style={[styles.legendDot, { backgroundColor: getCategoryColor(ct.category) }]} />
                        <Text style={styles.legendLabel} numberOfLines={1}>{getCategoryLabel(ct.category)}</Text>
                        <Text style={styles.legendValue}>{formatMoney(ct.total, 'RUB')}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              </Animated.View>
            )}

            {history.length > 0 && (
              <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.section}>
                <Text style={styles.sectionTitle}>Динамика расходов</Text>
                <View style={styles.chartCard}>
                  <BarChart data={barData} height={100} />
                </View>
              </Animated.View>
            )}

            {upcoming.length > 0 && (
              <Animated.View entering={FadeInDown.delay(250).duration(400)} style={styles.section}>
                <Text style={styles.sectionTitle}>Ближайшие платежи</Text>
                <View style={styles.upcomingCard}>
                  {upcoming.slice(0, 5).map(sub => {
                    const days = getDaysUntil(sub.nextBillingDate);
                    return (
                      <SubscriptionCard
                        key={sub.id}
                        subscription={sub}
                        compact
                        onPress={() => router.push({ pathname: '/add-subscription', params: { editId: sub.id } })}
                      />
                    );
                  })}
                </View>
              </Animated.View>
            )}

            {topExpensive.length > 0 && (
              <Animated.View entering={FadeInDown.delay(300).duration(400)} style={styles.section}>
                <Text style={styles.sectionTitle}>Самые дорогие</Text>
                {topExpensive.map((sub, idx) => (
                  <SubscriptionCard
                    key={sub.id}
                    subscription={sub}
                    onPress={() => router.push({ pathname: '/add-subscription', params: { editId: sub.id } })}
                  />
                ))}
              </Animated.View>
            )}
          </>
        )}
      </ScrollView>

      {subscriptions.length > 0 && (
        <Pressable
          onPress={handleAdd}
          style={({ pressed }) => [
            styles.fab,
            {
              bottom: Platform.OS === 'web' ? 34 + 16 : insets.bottom + 80,
              transform: [{ scale: pressed ? 0.92 : 1 }],
            },
          ]}
        >
          <Feather name="plus" size={24} color="#fff" />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 120,
  },
  emptyIcon: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: Colors.light.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: Colors.light.text,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    color: Colors.light.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.light.tint,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginTop: 24,
  },
  addButtonText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
  },
  totalCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  totalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  totalLabel: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textSecondary,
  },
  badges: {
    flexDirection: 'row',
    gap: 6,
  },
  badge: {
    backgroundColor: Colors.light.tintLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.tint,
  },
  badgePaused: {
    backgroundColor: Colors.light.warningLight,
  },
  badgePausedText: {
    color: Colors.light.warning,
  },
  totalsRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 12,
    flexWrap: 'wrap',
  },
  totalAmount: {
    fontSize: 32,
    fontFamily: 'Inter_700Bold',
    color: Colors.light.text,
  },
  totalAmountSecondary: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.textSecondary,
  },
  yearlyHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
  },
  yearlyText: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.light.textTertiary,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    color: Colors.light.text,
    marginBottom: 12,
  },
  pieSection: {
    backgroundColor: Colors.light.card,
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  legendList: {
    flex: 1,
    gap: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendLabel: {
    flex: 1,
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textSecondary,
  },
  legendValue: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.text,
  },
  chartCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  upcomingCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: Colors.light.tint,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.light.tint,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
});
