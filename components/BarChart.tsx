import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '@/constants/colors';

interface BarData {
  label: string;
  value: number;
}

interface BarChartProps {
  data: BarData[];
  height?: number;
  barColor?: string;
}

export function BarChart({ data, height = 120, barColor = Colors.light.tint }: BarChartProps) {
  const maxValue = Math.max(...data.map(d => d.value), 1);

  return (
    <View style={[styles.container, { height: height + 30 }]}>
      <View style={[styles.barsContainer, { height }]}>
        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * height * 0.85;
          const isCurrentMonth = index === data.length - 1;
          return (
            <View key={index} style={styles.barWrapper}>
              <View style={[styles.barBackground, { height }]}>
                <View
                  style={[
                    styles.bar,
                    {
                      height: Math.max(barHeight, 4),
                      backgroundColor: isCurrentMonth ? barColor : `${barColor}80`,
                      borderRadius: 6,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.label, isCurrentMonth && styles.labelActive]}>
                {item.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  barsContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 8,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  barBackground: {
    width: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: '70%',
    minWidth: 20,
    maxWidth: 40,
  },
  label: {
    fontSize: 11,
    color: Colors.light.textTertiary,
    marginTop: 6,
    fontFamily: 'Inter_500Medium',
  },
  labelActive: {
    color: Colors.light.tint,
    fontFamily: 'Inter_600SemiBold',
  },
});
