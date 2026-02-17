import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView, TextInput,
  Dimensions, Platform, KeyboardAvoidingView,
} from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import Colors from '@/constants/colors';
import { useSubscriptions, Currency, SubscriptionCategory, BillingCycle } from '@/contexts/SubscriptionContext';
import { POPULAR_SUBSCRIPTIONS, CATEGORIES, getCategoryColor, getCurrencySymbol } from '@/lib/helpers';

const { width } = Dimensions.get('window');

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { addSubscription, completeOnboarding } = useSubscriptions();
  const [step, setStep] = useState(0);
  const [selectedPopular, setSelectedPopular] = useState<number[]>([]);
  const [customName, setCustomName] = useState('');
  const [customCost, setCustomCost] = useState('');
  const [customCurrency, setCustomCurrency] = useState<Currency>('RUB');
  const [customCategory, setCustomCategory] = useState<SubscriptionCategory>('other');
  const [addedCount, setAddedCount] = useState(0);

  const handleTogglePopular = (index: number) => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedPopular(prev =>
      prev.includes(index) ? prev.filter(i => i !== index) : [...prev, index]
    );
  };

  const handleAddPopular = async () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    for (const idx of selectedPopular) {
      const pop = POPULAR_SUBSCRIPTIONS[idx];
      await addSubscription({
        name: pop.name,
        cost: pop.cost,
        currency: pop.currency,
        category: pop.category,
        billingCycle: 'monthly',
        nextBillingDate: nextMonth.toISOString(),
      });
    }
    setAddedCount(selectedPopular.length);
    setStep(2);
  };

  const handleAddCustom = async () => {
    const cost = parseFloat(customCost);
    if (!customName.trim() || isNaN(cost) || cost <= 0) return;
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const nextMonth = new Date();
    nextMonth.setMonth(nextMonth.getMonth() + 1);
    await addSubscription({
      name: customName.trim(),
      cost,
      currency: customCurrency,
      category: customCategory,
      billingCycle: 'monthly',
      nextBillingDate: nextMonth.toISOString(),
    });
    setAddedCount(prev => prev + 1);
    setStep(2);
  };

  const handleFinish = async () => {
    await completeOnboarding();
    router.replace('/(tabs)');
  };

  const renderWelcome = () => (
    <Animated.View entering={FadeInDown.duration(600)} style={styles.stepContainer}>
      <View style={styles.welcomeIconWrap}>
        <Feather name="trending-up" size={48} color={Colors.light.tint} />
      </View>
      <Text style={styles.welcomeTitle}>Контроль подписок</Text>
      <Text style={styles.welcomeSubtitle}>
        Отслеживайте все подписки в одном месте.{'\n'}Экономьте и принимайте осознанные решения.
      </Text>
      <View style={styles.features}>
        {[
          { icon: 'pie-chart', text: 'Визуальная аналитика расходов' },
          { icon: 'bell', text: 'Напоминания о платежах' },
          { icon: 'bar-chart-2', text: 'История и сравнение' },
        ].map((f, i) => (
          <Animated.View key={i} entering={FadeInUp.delay(200 + i * 100).duration(400)} style={styles.featureRow}>
            <View style={styles.featureIcon}>
              <Feather name={f.icon as any} size={20} color={Colors.light.tint} />
            </View>
            <Text style={styles.featureText}>{f.text}</Text>
          </Animated.View>
        ))}
      </View>
      <Pressable
        onPress={() => { setStep(1); if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); }}
        style={({ pressed }) => [styles.primaryButton, { opacity: pressed ? 0.85 : 1 }]}
      >
        <Text style={styles.primaryButtonText}>Начать</Text>
        <Feather name="arrow-right" size={18} color="#fff" />
      </Pressable>
    </Animated.View>
  );

  const renderAddStep = () => (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={{ flex: 1 }}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={styles.stepTitle}>Добавьте подписки</Text>
          <Text style={styles.stepSubtitle}>Выберите из популярных или добавьте свою</Text>

          <Text style={styles.sectionLabel}>Популярные</Text>
          <View style={styles.popularGrid}>
            {POPULAR_SUBSCRIPTIONS.map((sub, idx) => {
              const selected = selectedPopular.includes(idx);
              const catColor = getCategoryColor(sub.category);
              return (
                <Pressable
                  key={idx}
                  onPress={() => handleTogglePopular(idx)}
                  style={[
                    styles.popularItem,
                    selected && { borderColor: catColor, backgroundColor: `${catColor}10` },
                  ]}
                >
                  <View style={[styles.popularCheck, selected && { backgroundColor: catColor }]}>
                    {selected && <Feather name="check" size={12} color="#fff" />}
                  </View>
                  <Text style={styles.popularName}>{sub.name}</Text>
                  <Text style={styles.popularCost}>{sub.cost} {getCurrencySymbol(sub.currency)}</Text>
                </Pressable>
              );
            })}
          </View>

          {selectedPopular.length > 0 && (
            <Pressable
              onPress={handleAddPopular}
              style={({ pressed }) => [styles.primaryButton, { opacity: pressed ? 0.85 : 1, marginBottom: 24 }]}
            >
              <Feather name="plus" size={18} color="#fff" />
              <Text style={styles.primaryButtonText}>
                Добавить {selectedPopular.length} подпис{selectedPopular.length === 1 ? 'ку' : selectedPopular.length < 5 ? 'ки' : 'ок'}
              </Text>
            </Pressable>
          )}

          <Text style={styles.sectionLabel}>Или добавьте свою</Text>
          <View style={styles.customForm}>
            <TextInput
              style={styles.input}
              placeholder="Название сервиса"
              placeholderTextColor={Colors.light.textTertiary}
              value={customName}
              onChangeText={setCustomName}
            />
            <View style={styles.costRow}>
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Стоимость"
                placeholderTextColor={Colors.light.textTertiary}
                keyboardType="numeric"
                value={customCost}
                onChangeText={setCustomCost}
              />
              <View style={styles.currencyPicker}>
                {(['RUB', 'USD', 'EUR'] as Currency[]).map(c => (
                  <Pressable
                    key={c}
                    onPress={() => setCustomCurrency(c)}
                    style={[styles.currencyChip, customCurrency === c && styles.currencyChipActive]}
                  >
                    <Text style={[styles.currencyText, customCurrency === c && styles.currencyTextActive]}>
                      {getCurrencySymbol(c)}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
              {CATEGORIES.map(cat => (
                <Pressable
                  key={cat.key}
                  onPress={() => setCustomCategory(cat.key)}
                  style={[
                    styles.categoryChip,
                    customCategory === cat.key && { backgroundColor: getCategoryColor(cat.key), borderColor: getCategoryColor(cat.key) },
                  ]}
                >
                  <Text style={[
                    styles.categoryChipText,
                    customCategory === cat.key && { color: '#fff' },
                  ]}>
                    {cat.label}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable
              onPress={handleAddCustom}
              disabled={!customName.trim() || !customCost}
              style={({ pressed }) => [
                styles.secondaryButton,
                { opacity: (!customName.trim() || !customCost) ? 0.4 : pressed ? 0.7 : 1 },
              ]}
            >
              <Feather name="plus" size={16} color={Colors.light.tint} />
              <Text style={styles.secondaryButtonText}>Добавить</Text>
            </Pressable>
          </View>

          <Pressable onPress={() => setStep(2)} style={styles.skipButton}>
            <Text style={styles.skipText}>Пропустить</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );

  const renderDone = () => (
    <Animated.View entering={FadeInDown.duration(600)} style={styles.stepContainer}>
      <View style={styles.doneIconWrap}>
        <Feather name="check-circle" size={56} color={Colors.light.success} />
      </View>
      <Text style={styles.welcomeTitle}>Готово!</Text>
      <Text style={styles.welcomeSubtitle}>
        {addedCount > 0
          ? `Вы добавили ${addedCount} подпис${addedCount === 1 ? 'ку' : addedCount < 5 ? 'ки' : 'ок'}.\nВаш дашборд уже ждёт вас.`
          : 'Вы можете добавить подписки позже.\nВаш дашборд уже готов.'
        }
      </Text>
      <Pressable
        onPress={handleFinish}
        style={({ pressed }) => [styles.primaryButton, { opacity: pressed ? 0.85 : 1, marginTop: 32 }]}
      >
        <Text style={styles.primaryButtonText}>Перейти к дашборду</Text>
        <Feather name="arrow-right" size={18} color="#fff" />
      </Pressable>
    </Animated.View>
  );

  return (
    <View style={[styles.container, { paddingTop: Platform.OS === 'web' ? 67 : insets.top }]}>
      <View style={styles.progressBar}>
        {[0, 1, 2].map(i => (
          <View key={i} style={[styles.progressDot, step >= i && styles.progressDotActive]} />
        ))}
      </View>
      {step === 0 && renderWelcome()}
      {step === 1 && renderAddStep()}
      {step === 2 && renderDone()}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  progressBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  progressDot: {
    width: 32,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.light.border,
  },
  progressDotActive: {
    backgroundColor: Colors.light.tint,
  },
  stepContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 60,
  },
  welcomeIconWrap: {
    width: 96,
    height: 96,
    borderRadius: 28,
    backgroundColor: Colors.light.tintLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  doneIconWrap: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.light.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  welcomeTitle: {
    fontSize: 28,
    fontFamily: 'Inter_700Bold',
    color: Colors.light.text,
    textAlign: 'center',
    marginBottom: 12,
  },
  welcomeSubtitle: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
    color: Colors.light.textSecondary,
    textAlign: 'center',
    lineHeight: 24,
  },
  features: {
    marginTop: 32,
    gap: 16,
    width: '100%',
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  featureIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.light.tintLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureText: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.text,
    flex: 1,
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.light.tint,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 32,
    marginTop: 40,
    width: '100%',
  },
  primaryButtonText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: '#fff',
  },
  stepTitle: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    color: Colors.light.text,
    marginTop: 8,
    marginBottom: 6,
  },
  stepSubtitle: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.light.textSecondary,
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 13,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
    marginTop: 4,
  },
  popularGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  popularItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
  },
  popularCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  popularName: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.text,
  },
  popularCost: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.light.textSecondary,
  },
  customForm: {
    gap: 12,
    marginBottom: 20,
  },
  input: {
    backgroundColor: Colors.light.card,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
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
  currencyPicker: {
    flexDirection: 'row',
    gap: 6,
  },
  currencyChip: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: Colors.light.surfaceSecondary,
  },
  currencyChipActive: {
    backgroundColor: Colors.light.tint,
  },
  currencyText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.textSecondary,
  },
  currencyTextActive: {
    color: '#fff',
  },
  categoryScroll: {
    marginVertical: 4,
  },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.light.surfaceSecondary,
    marginRight: 8,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
  },
  categoryChipText: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textSecondary,
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1.5,
    borderColor: Colors.light.tint,
    borderRadius: 12,
    paddingVertical: 14,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.tint,
  },
  skipButton: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  skipText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textTertiary,
  },
});
