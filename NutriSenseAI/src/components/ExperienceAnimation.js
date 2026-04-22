import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing, Dimensions } from 'react-native';
import { colors, spacing, typography } from '../utils/theme';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - spacing.l * 2;

const FOOD_ITEMS = [
  { icon: 'leaf', color: '#10B981', name: 'Spinach', iron: '2.7mg', protein: '2.9g' },
  { icon: 'cup-water', color: '#3B82F6', name: 'Milk', calcium: '125mg', protein: '3.4g' },
  { icon: 'grain', color: '#F59E0B', name: 'Dal', protein: '24g', iron: '4mg' },
  { icon: 'food-apple', color: '#EF4444', name: 'Apple', fiber: '2.4g', vitC: '4.6mg' },
];

export const ExperienceAnimation = () => {
  const [stage, setStage] = useState(0); // 0: Profile, 1: Food, 2: Result
  const [currentFoodIdx, setCurrentFoodIdx] = useState(-1);
  const [nutrients, setNutrients] = useState({ iron: 0, protein: 0 });
  
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const dialAnim = useRef(new Animated.Value(0)).current;

  // Auto-typing profile
  const [profileText, setProfileText] = useState({ age: '', weight: '', budget: '' });

  useEffect(() => {
    const interval = setInterval(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        setStage((prev) => (prev + 1) % 3);
        
        if (stage === 2) {
            setProfileText({ age: '', weight: '', budget: '' });
            setCurrentFoodIdx(-1);
            setNutrients({ iron: 0, protein: 0 });
            dialAnim.setValue(0);
        }

        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });
    }, 4000);

    return () => clearInterval(interval);
  }, [stage]);

  // Stage 0: Profile typing
  useEffect(() => {
    if (stage === 0) {
      setTimeout(() => setProfileText(p => ({ ...p, age: '28' })), 600);
      setTimeout(() => setProfileText(p => ({ ...p, weight: '72 kg' })), 1400);
      setTimeout(() => setProfileText(p => ({ ...p, budget: '₹3,000' })), 2200);
    }
  }, [stage]);

  // Stage 1: Food Selection & Nutrition Calculation
  useEffect(() => {
    if (stage === 1) {
      const timers = FOOD_ITEMS.map((_, i) => {
        return setTimeout(() => {
          setCurrentFoodIdx(i);
          setNutrients(prev => ({
            iron: prev.iron + (i % 2 === 0 ? 1.5 : 0.5),
            protein: prev.protein + (i === 2 ? 12 : 3)
          }));
        }, 800 * (i + 1));
      });
      return () => timers.forEach(t => clearTimeout(t));
    }
  }, [stage]);

  // Stage 2: Dial
  useEffect(() => {
    if (stage === 2) {
        Animated.timing(dialAnim, {
            toValue: 1,
            duration: 2500,
            easing: Easing.out(Easing.back(1.5)),
            useNativeDriver: true,
        }).start();
    }
  }, [stage]);

  const renderStage = () => {
    switch (stage) {
      case 0:
        return (
          <View style={styles.cardContent}>
            <View style={styles.headerRow}>
                <Ionicons name="person-circle" size={32} color={colors.primary} />
                <Text style={styles.cardTitle}>Personalized Profile</Text>
            </View>
            <View style={styles.profileBox}>
              <View style={styles.demoRow}>
                <Text style={styles.demoLabel}>Age</Text>
                <Text style={styles.demoValue}>{profileText.age}</Text>
              </View>
              <View style={styles.demoRow}>
                <Text style={styles.demoLabel}>Weight</Text>
                <Text style={styles.demoValue}>{profileText.weight}</Text>
              </View>
              <View style={styles.demoRow}>
                <Text style={styles.demoLabel}>Monthly Budget</Text>
                <Text style={styles.demoValue}>{profileText.budget}</Text>
              </View>
            </View>
          </View>
        );
      case 1:
        return (
          <View style={styles.cardContent}>
            <View style={styles.headerRow}>
                <Ionicons name="cart" size={32} color={colors.secondary} />
                <Text style={styles.cardTitle}>Dynamic Diet Log</Text>
            </View>
            <View style={styles.foodArea}>
                <View style={styles.foodGrid}>
                    {FOOD_ITEMS.map((item, i) => (
                        <View key={i} style={[
                            styles.foodIcon, 
                            { borderColor: currentFoodIdx >= i ? item.color : colors.border },
                            currentFoodIdx === i && styles.activeFood
                        ]}>
                            <MaterialCommunityIcons 
                                name={item.icon} 
                                size={28} 
                                color={currentFoodIdx >= i ? item.color : colors.textLight} 
                            />
                            {currentFoodIdx >= i && (
                                <View style={[styles.checkOverlay, { backgroundColor: item.color }]}>
                                    <Ionicons name="checkmark" size={10} color="#fff" />
                                </View>
                            )}
                        </View>
                    ))}
                </View>
                <View style={styles.nutritionBox}>
                    <Text style={styles.nutriTitle}>Estimated Intake</Text>
                    <View style={styles.nutriRow}>
                        <Text style={styles.nutriLabel}>Iron:</Text>
                        <Text style={styles.nutriValue}>{nutrients.iron.toFixed(1)} mg</Text>
                    </View>
                    <View style={styles.nutriRow}>
                        <Text style={styles.nutriLabel}>Protein:</Text>
                        <Text style={styles.nutriValue}>{nutrients.protein.toFixed(0)} g</Text>
                    </View>
                </View>
            </View>
          </View>
        );
      case 2:
        const rotation = dialAnim.interpolate({
            inputRange: [0, 1],
            outputRange: ['-90deg', '45deg']
        });
        return (
          <View style={styles.cardContent}>
            <View style={styles.headerRow}>
                <Ionicons name="analytics" size={32} color={colors.accent} />
                <Text style={styles.cardTitle}>Risk & Deficiency Analysis</Text>
            </View>
            <View style={styles.resultArea}>
                <View style={styles.speedometer}>
                    <View style={[styles.segment, { backgroundColor: colors.success, transform: [{ rotate: '-45deg' }] }]} />
                    <View style={[styles.segment, { backgroundColor: colors.warning, transform: [{ rotate: '45deg' }] }]} />
                    <View style={[styles.segment, { backgroundColor: colors.danger, transform: [{ rotate: '135deg' }] }]} />
                    <Animated.View style={[styles.needle, { transform: [{ rotate: rotation }] }]} />
                    <View style={styles.needleCenter} />
                </View>
                <View style={styles.scoreInfo}>
                    <Text style={styles.probText}>Nutritional Risk: 68%</Text>
                    <View style={styles.tag}>
                        <Text style={styles.tagText}>High Deficiency Probability</Text>
                    </View>
                </View>
            </View>
          </View>
        );
      default:
        return null;
    }
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {renderStage()}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    height: 240,
    backgroundColor: colors.surface,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.m,
    justifyContent: 'center',
    alignSelf: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 12,
  },
  cardContent: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    marginBottom: spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingBottom: spacing.s,
  },
  cardTitle: {
    ...typography.h3,
    fontSize: 18,
    color: colors.text,
  },
  profileBox: {
    gap: spacing.s,
    paddingHorizontal: spacing.s,
  },
  demoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surfaceHighlight,
    padding: spacing.s,
    borderRadius: 10,
  },
  demoLabel: {
    ...typography.bodySmall,
    color: colors.textLight,
  },
  demoValue: {
    ...typography.body,
    fontWeight: 'bold',
    color: colors.primary,
  },
  foodArea: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 1,
  },
  foodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '55%',
    gap: spacing.s,
  },
  foodIcon: {
    width: 50,
    height: 50,
    backgroundColor: colors.surfaceHighlight,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activeFood: {
    transform: [{ scale: 1.1 }],
  },
  checkOverlay: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#fff',
  },
  nutritionBox: {
    width: '40%',
    backgroundColor: colors.surfaceHighlight,
    padding: spacing.s,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: colors.secondary,
  },
  nutriTitle: {
    ...typography.label,
    fontSize: 9,
    marginBottom: 4,
  },
  nutriRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  nutriLabel: {
    fontSize: 10,
    color: colors.textLight,
  },
  nutriValue: {
    fontSize: 10,
    color: colors.text,
    fontWeight: 'bold',
  },
  resultArea: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.l,
  },
  speedometer: {
    width: 100,
    height: 60,
    justifyContent: 'flex-end',
    alignItems: 'center',
    overflow: 'hidden',
  },
  segment: {
    position: 'absolute',
    bottom: -50,
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 15,
    borderColor: 'transparent',
    borderTopColor: 'inherit',
  },
  needle: {
    position: 'absolute',
    bottom: 0,
    width: 3,
    height: 50,
    backgroundColor: colors.text,
    borderRadius: 2,
  },
  needleCenter: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: colors.text,
    position: 'absolute',
    bottom: -5,
  },
  scoreInfo: {
    flex: 1,
  },
  probText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.accent,
  },
  tag: {
    backgroundColor: 'rgba(244, 63, 94, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  tagText: {
    fontSize: 9,
    color: colors.accent,
    fontWeight: 'bold',
  }
});
