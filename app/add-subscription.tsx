import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, Pressable, TextInput, ScrollView, Platform, Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useSubscriptions, Currency, SubscriptionCategory, BillingCycle } from '@/contexts/SubscriptionContext';
import { CATEGORIES, CURRENCIES, BILLING_CYCLES, getCategoryColor, getCurrencySymbol } from '@/lib/helpers';

export default function AddSubscriptionScreen() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ editId?: string }>();
  const { subscriptions, addSubscription, updateSubscription, deleteSubscription, togglePause } = useSubscriptions();

  const editSub = params.editId ? subscriptions.find(s => s.id === params.editId) : null;

  const [name, setName] = useState(editSub?.name || '');
  const [cost, setCost] = useState(editSub ? String(editSub.cost) : '');
  const [currency, setCurrency] = useState<Currency>(editSub?.currency || 'RUB');
  const [category, setCategory] = useState<SubscriptionCategory>(editSub?.category || 'streaming');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>(editSub?.billingCycle || 'monthly');
  const [billingDay, setBillingDay] = useState(() => {
    if (editSub) return String(new Date(editSub.nextBillingDate).getDate());
    return String(new Date().getDate());
  });

  const isValid = name.trim().length > 0 && !isNaN(parseFloat(cost)) && parseFloat(cost) > 0;

  const handleSave = async () => {
    if (!isValid) return;
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const day = Math.min(Math.max(parseInt(billingDay) || 1, 1), 28);
    const now = new Date();
    let nextDate = new Date(now.getFullYear(), now.getMonth(), day);
    if (nextDate <= now) nextDate.setMonth(nextDate.getMonth() + 1);

    const data = {
      name: name.trim(),
      cost: parseFloat(cost),
      currency,
      category,
      billingCycle,
      nextBillingDate: nextDate.toISOString(),
    };

    if (editSub) {
      await updateSubscription(editSub.id, data);
    } else {
      await addSubscription(data);
    }
    router.back();
  };

  const handleDelete = () => {
    if (!editSub) return;
    Alert.alert('Удалить подписку?', `${editSub.name} будет удалена`, [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Удалить',
        style: 'destructive',
        onPress: async () => {
          await deleteSubscription(editSub.id);
          router.back();
        },
      },
    ]);
  };

  const handlePause = async () => {
    if (!editSub) return;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await togglePause(editSub.id);
    router.back();
  };

  return (
    <View style={[styles.container, { paddingBottom: Platform.OS === 'web' ? 34 : insets.bottom }]}>
      <View style={[styles.header, { paddingTop: Platform.OS === 'web' ? 67 : insets.top + 8 }]}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Feather name="x" size={24} color={Colors.light.text} />
        </Pressable>
        <Text style={styles.headerTitle}>{editSub ? 'Редактировать' : 'Новая подписка'}</Text>
        <Pressable onPress={handleSave} disabled={!isValid} hitSlop={12}>
          <Feather name="check" size={24} color={isValid ? Colors.light.tint : Colors.light.textTertiary} />
        </Pressable>
      </View>

      <ScrollView
        style={styles.form}
        contentContainerStyle={styles.formContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.label}>Название</Text>
        <TextInput
          style={styles.input}
          placeholder="Например: Netflix, Spotify..."
          placeholderTextColor={Colors.light.textTertiary}
          value={name}
          onChangeText={setName}
          autoFocus={!editSub}
        />

        <Text style={styles.label}>Стоимость</Text>
        <View style={styles.costRow}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            placeholder="0"
            placeholderTextColor={Colors.light.textTertiary}
            keyboardType="decimal-pad"
            value={cost}
            onChangeText={setCost}
          />
          <View style={styles.chipRow}>
            {CURRENCIES.map(c => (
              <Pressable
                key={c.key}
                onPress={() => setCurrency(c.key)}
                style={[styles.chip, currency === c.key && styles.chipActive]}
              >
                <Text style={[styles.chipText, currency === c.key && styles.chipTextActive]}>{c.symbol}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        <Text style={styles.label}>Категория</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
          {CATEGORIES.map(cat => {
            const color = getCategoryColor(cat.key);
            const selected = category === cat.key;
            return (
              <Pressable
                key={cat.key}
                onPress={() => setCategory(cat.key)}
                style={[
                  styles.categoryChip,
                  selected && { backgroundColor: color, borderColor: color },
                ]}
              >
                <Feather name={cat.icon as any} size={14} color={selected ? '#fff' : Colors.light.textSecondary} />
                <Text style={[styles.categoryChipText, selected && { color: '#fff' }]}>{cat.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <Text style={styles.label}>Периодичность</Text>
        <View style={styles.billingRow}>
          {BILLING_CYCLES.map(b => (
            <Pressable
              key={b.key}
              onPress={() => setBillingCycle(b.key)}
              style={[styles.billingChip, billingCycle === b.key && styles.billingChipActive]}
            >
              <Text style={[styles.billingText, billingCycle === b.key && styles.billingTextActive]}>{b.label}</Text>
            </Pressable>
          ))}
        </View>

        {billingCycle !== 'one-time' && (
          <>
            <Text style={styles.label}>День списания</Text>
            <TextInput
              style={[styles.input, { width: 100 }]}
              placeholder="1-28"
              placeholderTextColor={Colors.light.textTertiary}
              keyboardType="number-pad"
              value={billingDay}
              onChangeText={setBillingDay}
              maxLength={2}
            />
          </>
        )}

        {editSub && (
          <View style={styles.editActions}>
            <Pressable
              onPress={handlePause}
              style={({ pressed }) => [styles.actionButton, styles.pauseButton, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Feather name={editSub.isPaused ? 'play' : 'pause'} size={18} color={Colors.light.warning} />
              <Text style={[styles.actionText, { color: Colors.light.warning }]}>
                {editSub.isPaused ? 'Возобновить' : 'Приостановить'}
              </Text>
            </Pressable>
            <Pressable
              onPress={handleDelete}
              style={({ pressed }) => [styles.actionButton, styles.deleteButton, { opacity: pressed ? 0.7 : 1 }]}
            >
              <Feather name="trash-2" size={18} color={Colors.light.accent} />
              <Text style={[styles.actionText, { color: Colors.light.accent }]}>Удалить</Text>
            </Pressable>
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
    backgroundColor: Colors.light.surface,
  },
  headerTitle: {
    fontSize: 17,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.text,
  },
  form: {
    flex: 1,
  },
  formContent: {
    padding: 20,
    paddingBottom: 40,
  },
  label: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginTop: 20,
  },
  input: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: Colors.light.text,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  costRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: Colors.light.surfaceSecondary,
  },
  chipActive: {
    backgroundColor: Colors.light.tint,
  },
  chipText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.textSecondary,
  },
  chipTextActive: {
    color: '#fff',
  },
  catScroll: {
    marginBottom: 4,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    marginRight: 8,
    backgroundColor: Colors.light.card,
  },
  categoryChipText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textSecondary,
  },
  billingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  billingChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: Colors.light.surfaceSecondary,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
  },
  billingChipActive: {
    backgroundColor: Colors.light.tint,
    borderColor: Colors.light.tint,
  },
  billingText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textSecondary,
  },
  billingTextActive: {
    color: '#fff',
  },
  editActions: {
    marginTop: 32,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  pauseButton: {
    borderColor: Colors.light.warning,
    backgroundColor: Colors.light.warningLight,
  },
  deleteButton: {
    borderColor: Colors.light.accent,
    backgroundColor: Colors.light.accentLight,
  },
  actionText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
  },
});
