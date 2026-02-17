import React from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, Pressable, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useSubscriptions } from '@/contexts/SubscriptionContext';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const { notificationSettings, updateNotificationSettings } = useSubscriptions();

  const handleToggle = (key: keyof typeof notificationSettings, value: boolean) => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    updateNotificationSettings({ [key]: value });
  };

  const reminderDays = [1, 2, 3, 5, 7];

  const webTopInset = Platform.OS === 'web' ? 67 : 0;

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Platform.OS === 'web' ? 34 : 100 }]}
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
      >
        <View style={{ height: webTopInset }} />
        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={styles.sectionTitle}>Уведомления</Text>

          <View style={styles.card}>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={[styles.settingIcon, { backgroundColor: Colors.light.tintLight }]}>
                  <Feather name="bell" size={18} color={Colors.light.tint} />
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Напоминания о платежах</Text>
                  <Text style={styles.settingDesc}>Уведомлять перед списанием</Text>
                </View>
              </View>
              <Switch
                value={notificationSettings.paymentReminders}
                onValueChange={v => handleToggle('paymentReminders', v)}
                trackColor={{ false: Colors.light.surfaceSecondary, true: Colors.light.tint }}
                thumbColor="#fff"
              />
            </View>

            {notificationSettings.paymentReminders && (
              <View style={styles.subSetting}>
                <Text style={styles.subLabel}>За сколько дней</Text>
                <View style={styles.daysRow}>
                  {reminderDays.map(d => (
                    <Pressable
                      key={d}
                      onPress={() => {
                        if (Platform.OS !== 'web') Haptics.selectionAsync();
                        updateNotificationSettings({ paymentReminderDays: d });
                      }}
                      style={[
                        styles.dayChip,
                        notificationSettings.paymentReminderDays === d && styles.dayChipActive,
                      ]}
                    >
                      <Text style={[
                        styles.dayText,
                        notificationSettings.paymentReminderDays === d && styles.dayTextActive,
                      ]}>
                        {d}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={[styles.settingIcon, { backgroundColor: '#EDE9FE' }]}>
                  <Feather name="bar-chart-2" size={18} color="#8B5CF6" />
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Месячные итоги</Text>
                  <Text style={styles.settingDesc}>Обзор расходов в конце месяца</Text>
                </View>
              </View>
              <Switch
                value={notificationSettings.monthlySummary}
                onValueChange={v => handleToggle('monthlySummary', v)}
                trackColor={{ false: Colors.light.surfaceSecondary, true: Colors.light.tint }}
                thumbColor="#fff"
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={[styles.settingIcon, { backgroundColor: Colors.light.warningLight }]}>
                  <Feather name="alert-triangle" size={18} color={Colors.light.warning} />
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Неиспользуемые подписки</Text>
                  <Text style={styles.settingDesc}>Напоминание проверить нужность</Text>
                </View>
              </View>
              <Switch
                value={notificationSettings.unusedWarnings}
                onValueChange={v => handleToggle('unusedWarnings', v)}
                trackColor={{ false: Colors.light.surfaceSecondary, true: Colors.light.tint }}
                thumbColor="#fff"
              />
            </View>

            <View style={styles.divider} />

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <View style={[styles.settingIcon, { backgroundColor: Colors.light.accentLight }]}>
                  <Feather name="trending-up" size={18} color={Colors.light.accent} />
                </View>
                <View style={styles.settingText}>
                  <Text style={styles.settingLabel}>Рост расходов</Text>
                  <Text style={styles.settingDesc}>Предупреждение при увеличении</Text>
                </View>
              </View>
              <Switch
                value={notificationSettings.costIncrease}
                onValueChange={v => handleToggle('costIncrease', v)}
                trackColor={{ false: Colors.light.surfaceSecondary, true: Colors.light.tint }}
                thumbColor="#fff"
              />
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(100).duration(400)}>
          <Text style={styles.sectionTitle}>О приложении</Text>
          <View style={styles.card}>
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>Версия</Text>
              <Text style={styles.aboutValue}>1.0.0</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.aboutRow}>
              <Text style={styles.aboutLabel}>Данные хранятся</Text>
              <Text style={styles.aboutValue}>Локально на устройстве</Text>
            </View>
          </View>
        </Animated.View>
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
  sectionTitle: {
    fontSize: 17,
    fontFamily: 'Inter_700Bold',
    color: Colors.light.text,
    marginBottom: 12,
    marginTop: 8,
  },
  card: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: Colors.light.border,
    marginBottom: 24,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  settingInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  settingIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.text,
  },
  settingDesc: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  subSetting: {
    paddingHorizontal: 64,
    paddingBottom: 12,
  },
  subLabel: {
    fontSize: 13,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.textSecondary,
    marginBottom: 8,
  },
  daysRow: {
    flexDirection: 'row',
    gap: 8,
  },
  dayChip: {
    width: 40,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.light.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayChipActive: {
    backgroundColor: Colors.light.tint,
  },
  dayText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.textSecondary,
  },
  dayTextActive: {
    color: '#fff',
  },
  divider: {
    height: 1,
    backgroundColor: Colors.light.border,
    marginHorizontal: 14,
  },
  aboutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  aboutLabel: {
    fontSize: 15,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.text,
  },
  aboutValue: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    color: Colors.light.textSecondary,
  },
});
