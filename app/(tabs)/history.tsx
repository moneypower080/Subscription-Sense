import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Platform } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useSubscriptions } from '@/contexts/SubscriptionContext';
import { BarChart } from '@/components/BarChart';
import { formatMoney, formatMonthLabel } from '@/lib/helpers';
import { Feather } from '@expo/vector-icons';

export default function HistoryScreen() {
  const { getMonthlyHistory, subscriptions } = useSubscriptions();
  const history = getMonthlyHistory();

  const barData = useMemo(() =>
    history.map(h => ({ label: formatMonthLabel(h.month), value: h.total })),
    [history]
  );

  const monthComparisons = useMemo(() => {
    if (history.length < 2) return [];
    const results = [];
    for (let i = 1; i < history.length; i++) {
      const prev = history[i - 1];
      const curr = history[i];
      const diff = curr.total - prev.total;
      const pct = prev.total > 0 ? ((diff / prev.total) * 100) : 0;
      results.push({
        month: curr.month,
        total: curr.total,
        diff,
        pct,
      });
    }
    return results;
  }, [history]);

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
          <View style={styles.empty}>
            <Feather name="bar-chart-2" size={32} color={Colors.light.textTertiary} />
            <Text style={styles.emptyText}>История появится после добавления подписок</Text>
          </View>
        ) : (
          <>
            <Animated.View entering={FadeInDown.duration(400)} style={styles.chartSection}>
              <Text style={styles.sectionTitle}>Расходы по месяцам</Text>
              <View style={styles.chartCard}>
                <BarChart data={barData} height={130} />
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.section}>
              <Text style={styles.sectionTitle}>Сравнение</Text>
              {monthComparisons.length === 0 ? (
                <Text style={styles.noData}>Недостаточно данных для сравнения</Text>
              ) : (
                monthComparisons.reverse().map((mc, idx) => {
                  const isUp = mc.diff > 0;
                  const isDown = mc.diff < 0;
                  return (
                    <Animated.View
                      key={mc.month}
                      entering={FadeInDown.delay(150 + idx * 60).duration(300)}
                      style={styles.comparisonCard}
                    >
                      <View style={styles.compLeft}>
                        <Text style={styles.compMonth}>{formatMonthLabel(mc.month)}</Text>
                        <Text style={styles.compTotal}>{formatMoney(mc.total, 'RUB')}</Text>
                      </View>
                      <View style={[
                        styles.compBadge,
                        isUp ? styles.compBadgeUp : isDown ? styles.compBadgeDown : styles.compBadgeNeutral,
                      ]}>
                        {(isUp || isDown) && (
                          <Feather
                            name={isUp ? 'trending-up' : 'trending-down'}
                            size={14}
                            color={isUp ? Colors.light.accent : Colors.light.success}
                          />
                        )}
                        <Text style={[
                          styles.compPct,
                          isUp ? styles.compPctUp : isDown ? styles.compPctDown : styles.compPctNeutral,
                        ]}>
                          {isUp ? '+' : ''}{mc.pct.toFixed(0)}%
                        </Text>
                      </View>
                    </Animated.View>
                  );
                })
              )}
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.section}>
              <Text style={styles.sectionTitle}>Итого за 6 месяцев</Text>
              <View style={styles.summaryCard}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Общие расходы</Text>
                  <Text style={styles.summaryValue}>
                    {formatMoney(history.reduce((s, h) => s + h.total, 0), 'RUB')}
                  </Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>Среднее в месяц</Text>
                  <Text style={styles.summaryValue}>
                    {formatMoney(history.reduce((s, h) => s + h.total, 0) / Math.max(history.length, 1), 'RUB')}
                  </Text>
                </View>
              </View>
            </Animated.View>
          </>
        )}
      </ScrollView>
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
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textTertiary,
    textAlign: 'center',
  },
  chartSection: {
    marginBottom: 24,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    color: Colors.light.text,
    marginBottom: 12,
  },
  chartCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  noData: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.light.textTertiary,
  },
  comparisonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.light.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  compLeft: {
    gap: 2,
  },
  compMonth: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textSecondary,
  },
  compTotal: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    color: Colors.light.text,
  },
  compBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  compBadgeUp: {
    backgroundColor: Colors.light.accentLight,
  },
  compBadgeDown: {
    backgroundColor: Colors.light.successLight,
  },
  compBadgeNeutral: {
    backgroundColor: Colors.light.surfaceSecondary,
  },
  compPct: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  compPctUp: {
    color: Colors.light.accent,
  },
  compPctDown: {
    color: Colors.light.success,
  },
  compPctNeutral: {
    color: Colors.light.textSecondary,
  },
  summaryCard: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  summaryLabel: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textSecondary,
  },
  summaryValue: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    color: Colors.light.text,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginVertical: 10,
  },
});
