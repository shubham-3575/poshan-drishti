import React from 'react';
import { View, StyleSheet } from 'react-native';
import { colors, spacing } from '../utils/theme';

export const Card = ({ children, style }) => {
  return <View style={[styles.card, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: spacing.m,
    marginVertical: spacing.s,
    // Soft shadow for light mode
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2, // for Android
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
  },
});
