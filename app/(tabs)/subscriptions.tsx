import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Platform } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useSubscriptions, SubscriptionCategory } from '@/contexts/SubscriptionContext';
import { SubscriptionCard } from '@/components/SubscriptionCard';
import { CATEGORIES, getCategoryColor } from '@/lib/helpers';

type FilterType = 'all' | 'active' | 'paused';

export default function SubscriptionsScreen() {
  const insets = useSafeAreaInsets();
  const { subscriptions } = useSubscriptions();
  const [filter, setFilter] = useState<FilterType>('all');
  const [categoryFilter, setCategoryFilter] = useState<SubscriptionCategory | 'all'>('all');

  const filtered = useMemo(() => {
    let result = [...subscriptions];
    if (filter === 'active') result = result.filter(s => !s.isPaused);
    if (filter === 'paused') result = result.filter(s => s.isPaused);
    if (categoryFilter !== 'all') result = result.filter(s => s.category === categoryFilter);
    return result.sort((a, b) => a.name.localeCompare(b.name));
  }, [subscriptions, filter, categoryFilter]);

  const usedCategories = useMemo(() => {
    const cats = new Set(subscriptions.map(s => s.category));
    return CATEGORIES.filter(c => cats.has(c.key));
  }, [subscriptions]);

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'web' ? 34 : 100 }]}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ height: webTopInset }} />
        <View style={styles.filterRow}>
          {[
            { key: 'all' as FilterType, label: 'Все' },
            { key: 'active' as FilterType, label: 'Активные' },
            { key: 'paused' as FilterType, label: 'На паузе' },
          ].map(f => (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>{f.label}</Text>
            </Pressable>
          ))}
        </View>

        {usedCategories.length > 1 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catRow}>
            <Pressable
              onPress={() => setCategoryFilter('all')}
              style={[styles.catChip, categoryFilter === 'all' && styles.catChipActive]}
            >
              <Text style={[styles.catChipText, categoryFilter === 'all' && styles.catChipTextActive]}>Все</Text>
            </Pressable>
            {usedCategories.map(cat => {
              const active = categoryFilter === cat.key;
              const color = getCategoryColor(cat.key);
              return (
                <Pressable
                  key={cat.key}
                  onPress={() => setCategoryFilter(cat.key)}
                  style={[styles.catChip, active && { backgroundColor: color, borderColor: color }]}
                >
                  <Text style={[styles.catChipText, active && { color: '#fff' }]}>{cat.label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        )}

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Feather name="search" size={32} color={Colors.light.textTertiary} />
            <Text style={styles.emptyText}>
              {subscriptions.length === 0 ? 'Нет подписок' : 'Ничего не найдено'}
            </Text>
          </View>
        ) : (
          <Animated.View entering={FadeInDown.duration(300)}>
            <Text style={styles.countText}>{filtered.length} подпис{filtered.length === 1 ? 'ка' : filtered.length < 5 ? 'ки' : 'ок'}</Text>
            {filtered.map(sub => (
              <SubscriptionCard
                key={sub.id}
                subscription={sub}
                onPress={() => router.push({ pathname: '/add-subscription', params: { editId: sub.id } })}
              />
            ))}
          </Animated.View>
        )}
      </ScrollView>

      <Pressable
        onPress={() => {
          if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          router.push('/add-subscription');
        }}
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
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
    marginTop: 4,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.light.surfaceSecondary,
  },
  filterChipActive: {
    backgroundColor: Colors.light.tint,
  },
  filterText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textSecondary,
  },
  filterTextActive: {
    color: '#fff',
  },
  catRow: {
    marginBottom: 16,
  },
  catChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    marginRight: 8,
    backgroundColor: Colors.light.card,
  },
  catChipActive: {
    backgroundColor: Colors.light.tint,
    borderColor: Colors.light.tint,
  },
  catChipText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textSecondary,
  },
  catChipTextActive: {
    color: '#fff',
  },
  countText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textTertiary,
    marginBottom: 10,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 12,
  },
  emptyText: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textTertiary,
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
