import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, typography, spacing } from '../utils/theme';
import { NutriContext } from '../context/NutriContext';
import { FREQUENCIES, PORTIONS } from '../utils/constants';

export const FoodItem = ({ food, isSelected, onSelect, onRemove }) => {
  const { updateFoodDetails, selectedFoods } = useContext(NutriContext);
  
  const currentSelection = selectedFoods.find(f => f.id === food.id);

  return (
    <View style={[styles.container, isSelected && styles.selectedContainer]}>
      <TouchableOpacity 
        style={styles.header}
        onPress={() => isSelected ? onRemove(food.id) : onSelect(food)}
      >
        <View style={styles.iconContainer}>
          <Ionicons name="restaurant-outline" size={24} color={isSelected ? colors.primary : colors.textLight} />
        </View>
        <View style={styles.textContainer}>
          <Text style={[styles.name, isSelected && styles.selectedText]}>{food.name}</Text>
          <Text style={styles.category}>{food.category}</Text>
        </View>
        <Ionicons 
          name={isSelected ? "checkmark-circle" : "add-circle-outline"} 
          size={28} 
          color={isSelected ? colors.primary : colors.border} 
        />
      </TouchableOpacity>

      {isSelected && currentSelection && (
        <View style={styles.expandedContent}>
          <Text style={styles.label}>Frequency</Text>
          <View style={styles.chipRow}>
            {FREQUENCIES.map(freq => (
              <TouchableOpacity 
                key={freq}
                style={[styles.chip, currentSelection.frequency === freq && styles.chipActive]}
                onPress={() => updateFoodDetails(food.id, freq, currentSelection.portion)}
              >
                <Text style={[styles.chipText, currentSelection.frequency === freq && styles.chipTextActive]}>{freq}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Portion Size</Text>
          <View style={styles.chipRow}>
            {PORTIONS.map(port => (
              <TouchableOpacity 
                key={port}
                style={[styles.chip, currentSelection.portion === port && styles.chipActive]}
                onPress={() => updateFoodDetails(food.id, currentSelection.frequency, port)}
              >
                <Text style={[styles.chipText, currentSelection.portion === port && styles.chipTextActive]}>{port}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    marginBottom: spacing.s,
    borderWidth: 1,
    borderColor: 'transparent',
    overflow: 'hidden',
  },
  selectedContainer: {
    borderColor: colors.primaryDark,
    backgroundColor: colors.surfaceHighlight,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.m,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.m,
  },
  textContainer: {
    flex: 1,
  },
  name: {
    ...typography.body,
    fontWeight: 'bold',
  },
  selectedText: {
    color: colors.primary,
  },
  category: {
    ...typography.bodySmall,
  },
  expandedContent: {
    padding: spacing.m,
    paddingTop: 0,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    marginTop: spacing.xs,
  },
  label: {
    ...typography.label,
    marginTop: spacing.s,
    marginBottom: spacing.xs,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  chip: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.s,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    ...typography.bodySmall,
  },
  chipTextActive: {
    color: colors.surface,
    fontWeight: 'bold',
  }
});
