import React from 'react';
import { View, Text, StyleSheet, Pressable, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { Subscription } from '@/contexts/SubscriptionContext';
import { getCategoryColor, getCategoryIcon, formatMoney, formatDate, getDaysUntil, getBillingLabel } from '@/lib/helpers';

interface SubscriptionCardProps {
  subscription: Subscription;
  onPress?: () => void;
  onLongPress?: () => void;
  compact?: boolean;
}

export function SubscriptionCard({ subscription, onPress, onLongPress, compact }: SubscriptionCardProps) {
  const categoryColor = getCategoryColor(subscription.category);
  const daysUntil = getDaysUntil(subscription.nextBillingDate);
  const iconName = getCategoryIcon(subscription.category) as any;

  const handleLongPress = () => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onLongPress?.();
  };

  if (compact) {
    return (
      <Pressable
        onPress={onPress}
        onLongPress={handleLongPress}
        style={({ pressed }) => [styles.compactCard, { opacity: pressed ? 0.7 : 1 }]}
      >
        <View style={[styles.iconContainer, { backgroundColor: `${categoryColor}18` }]}>
          <Feather name={iconName} size={18} color={categoryColor} />
        </View>
        <View style={styles.compactInfo}>
          <Text style={styles.compactName} numberOfLines={1}>{subscription.name}</Text>
          <Text style={styles.compactDate}>
            {daysUntil === 0 ? 'Сегодня' : daysUntil === 1 ? 'Завтра' : `${formatDate(subscription.nextBillingDate)}`}
          </Text>
        </View>
        <Text style={styles.compactCost}>
          {formatMoney(subscription.cost, subscription.currency)}
        </Text>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      onLongPress={handleLongPress}
      style={({ pressed }) => [
        styles.card,
        subscription.isPaused && styles.cardPaused,
        { opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <View style={styles.cardHeader}>
        <View style={[styles.iconContainer, { backgroundColor: `${categoryColor}18` }]}>
          <Feather name={iconName} size={20} color={categoryColor} />
        </View>
        <View style={styles.cardInfo}>
          <Text style={[styles.cardName, subscription.isPaused && styles.textPaused]} numberOfLines={1}>
            {subscription.name}
          </Text>
          <Text style={styles.cardMeta}>
            {getBillingLabel(subscription.billingCycle)}
            {subscription.isPaused ? ' \u00B7 Пауза' : ''}
          </Text>
        </View>
        <View style={styles.costContainer}>
          <Text style={[styles.cardCost, subscription.isPaused && styles.textPaused]}>
            {formatMoney(subscription.cost, subscription.currency)}
          </Text>
          {!subscription.isPaused && subscription.billingCycle !== 'one-time' && (
            <Text style={styles.cardNextDate}>
              {daysUntil <= 0
                ? 'Сегодня'
                : daysUntil === 1
                  ? 'Завтра'
                  : `через ${daysUntil} дн.`}
            </Text>
          )}
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: Colors.light.border,
  },
  cardPaused: {
    opacity: 0.6,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardInfo: {
    flex: 1,
    marginLeft: 12,
  },
  cardName: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.text,
  },
  cardMeta: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  costContainer: {
    alignItems: 'flex-end',
  },
  cardCost: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
    color: Colors.light.text,
  },
  cardNextDate: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.light.textTertiary,
    marginTop: 2,
  },
  textPaused: {
    color: Colors.light.textTertiary,
  },
  compactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
  },
  compactInfo: {
    flex: 1,
    marginLeft: 10,
  },
  compactName: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: Colors.light.text,
  },
  compactDate: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    color: Colors.light.textTertiary,
    marginTop: 1,
  },
  compactCost: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.light.text,
  },
});
