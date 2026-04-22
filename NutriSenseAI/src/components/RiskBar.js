import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors, typography, spacing } from '../utils/theme';

export const RiskBar = ({ nutrient, probability, risk }) => {
  const percentage = Math.min(100, Math.max(0, probability * 100));
  const animatedWidth = useRef(new Animated.Value(0)).current;

  let riskColor = colors.success;
  if (risk === 'Moderate') riskColor = colors.warning;
  if (risk === 'High') riskColor = colors.danger;

  useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: percentage,
      duration: 900,
      delay: 150,
      useNativeDriver: false,
    }).start();
  }, [percentage]);

  const widthInterpolated = animatedWidth.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.nutrient}>{nutrient.replace(/_/g, ' ')}</Text>
        <View style={styles.rightSide}>
          <Text style={styles.percentage}>{percentage.toFixed(0)}%</Text>
          <View style={[styles.riskBadge, { backgroundColor: riskColor + '22', borderColor: riskColor }]}>
            <Text style={[styles.riskText, { color: riskColor }]}>{risk}</Text>
          </View>
        </View>
      </View>
      <View style={styles.barBackground}>
        <Animated.View
          style={[
            styles.barFill,
            {
              width: widthInterpolated,
              backgroundColor: riskColor,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    padding: spacing.m,
    borderRadius: 12,
    marginBottom: spacing.m,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.s,
  },
  nutrient: {
    ...typography.h3,
    color: colors.text,
    flex: 1,
    textTransform: 'capitalize',
  },
  rightSide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  percentage: {
    ...typography.bodySmall,
    color: colors.textLight,
    fontWeight: '600',
  },
  riskBadge: {
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 12,
    borderWidth: 1,
  },
  riskText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  barBackground: {
    height: 8,
    backgroundColor: colors.surface,
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: 4,
  },
});
