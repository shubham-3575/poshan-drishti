import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing } from '../utils/theme';

export const SwapCard = ({ nutrient, suggested_foods }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Boost your {nutrient.replace('_', ' ')}</Text>
      
      {suggested_foods.map((item, index) => (
        <View key={index} style={styles.itemRow}>
          <Text style={styles.foodName}>{item.food.replace(/_/g, ' ').toUpperCase()}</Text>
          <Text style={styles.price}>₹{item.cost_per_100g.toFixed(1)} / 100g</Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.successLight, // Pastel green background
    borderWidth: 1,
    borderColor: '#bbf7d0', // Very light green border
    padding: spacing.m,
    borderRadius: 12,
    marginBottom: spacing.m,
  },
  title: {
    ...typography.h3,
    color: colors.primaryDark,
    marginBottom: spacing.s,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surface, // White items inside the pastel card
    padding: spacing.s,
    borderRadius: 8,
    marginBottom: spacing.xs,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  foodName: {
    ...typography.body,
    color: colors.text,
  },
  price: {
    ...typography.body,
    color: colors.success,
    fontWeight: 'bold',
  }
});
