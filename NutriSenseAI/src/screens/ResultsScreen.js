import React, { useContext, useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Modal, TouchableOpacity, ActivityIndicator, Platform } from 'react-native';
import { NutriContext } from '../context/NutriContext';
import { RiskBar } from '../components/RiskBar';
import { SwapCard } from '../components/SwapCard';
import { Button } from '../components/Button';
import { colors, spacing, typography } from '../utils/theme';
import { Ionicons } from '@expo/vector-icons';

export const ResultsScreen = ({ navigation }) => {
  const { assessmentResults, swapResults, selectedFoods, getAlternatives, token } = useContext(NutriContext);
  const [altModalVisible, setAltModalVisible] = useState(false);
  const [altLoading, setAltLoading] = useState(false);
  const [alternatives, setAlternatives] = useState([]);
  const [selectedAltFood, setSelectedAltFood] = useState('');

  if (!assessmentResults) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Text style={styles.title}>No Results Found</Text>
        <Button title="Go Back" onPress={() => navigation.goBack()} />
      </SafeAreaView>
    );
  }

  const handleShowAlternatives = async (foodId) => {
    setSelectedAltFood(foodId);
    setAltLoading(true);
    setAltModalVisible(true);
    const alts = await getAlternatives(foodId);
    setAlternatives(alts);
    setAltLoading(false);
  };

  const score = assessmentResults.overall_risk_score * 100;
  let scoreColor = colors.success;
  if (score > 30) scoreColor = colors.warning;
  if (score > 60) scoreColor = colors.danger;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        
        <View style={styles.heroSection}>
          <Text style={styles.heroTitle}>Hidden Hunger Risk</Text>
          <View style={[styles.scoreCircle, { borderColor: scoreColor }]}>
            <Text style={[styles.scoreText, { color: scoreColor }]}>
              {score.toFixed(1)}%
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Your Logged Foods</Text>
        <View style={styles.loggedFoodsContainer}>
          {selectedFoods.map(f => (
            <View key={f.id} style={styles.loggedFoodItem}>
              <View>
                <Text style={styles.loggedFoodName}>{f.name}</Text>
                <Text style={styles.loggedFoodDetail}>{f.frequency} • {f.portion}</Text>
              </View>
              <TouchableOpacity 
                style={styles.swapIconBtn}
                onPress={() => handleShowAlternatives(f.id)}
              >
                <Ionicons name="swap-horizontal" size={20} color={colors.secondary} />
                <Text style={styles.swapIconText}>Alternative</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Deficiency Analysis</Text>
        <View style={styles.card}>
          {Object.entries(assessmentResults.deficiencies).map(([nutrient, data]) => (
            <RiskBar 
              key={nutrient} 
              nutrient={nutrient} 
              probability={data.probability} 
              risk={data.risk} 
            />
          ))}
        </View>

        {swapResults && swapResults.recommendations && swapResults.recommendations.length > 0 && (
          <View style={styles.swapsSection}>
            <Text style={styles.sectionTitle}>Budget-Optimized Swaps</Text>
            <Text style={styles.subtitle}>
              Est. Extra Spend: ₹{swapResults.total_estimated_swap_cost.toFixed(1)} / Month
            </Text>
            
            {swapResults.recommendations.map((rec, index) => (
              <SwapCard 
                key={index}
                nutrient={rec.nutrient}
                suggested_foods={rec.suggested_foods}
              />
            ))}
          </View>
        )}

        {!token && (
          <View style={styles.promoCard}>
            <Ionicons name="cloud-upload-outline" size={32} color={colors.primary} />
            <Text style={styles.promoTitle}>Save these results?</Text>
            <Text style={styles.promoText}>Create a free account to track your progress and never lose your nutritional data.</Text>
            <Button 
              title="Save to My History" 
              onPress={() => navigation.navigate('Auth')} 
              variant="primary" 
            />
          </View>
        )}

      </ScrollView>

      {/* Fixed Footer */}
      <View style={styles.fixedFooter}>
        <Button 
          title={token ? "Done" : "Back to Home"} 
          variant="secondary"
          onPress={() => navigation.navigate('Home')} 
        />
      </View>

      <Modal
        animationType="slide"
        transparent={true}
        visible={altModalVisible}
        onRequestClose={() => setAltModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Alternatives for {selectedAltFood.replace('_', ' ')}</Text>
              <TouchableOpacity onPress={() => setAltModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </TouchableOpacity>
            </View>
            
            {altLoading ? (
              <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 40 }} />
            ) : (
              <View style={styles.altList}>
                {alternatives.length > 0 ? (
                  alternatives.map((alt, index) => (
                    <View key={index} style={styles.altItem}>
                      <Text style={styles.altName}>{alt.food.replace(/_/g, ' ').toUpperCase()}</Text>
                      <Text style={styles.altScore}>{Math.round(alt.similarity_score * 100)}% Nutritional Match</Text>
                    </View>
                  ))
                ) : (
                  <Text style={styles.noAltText}>No close nutritional matches found.</Text>
                )}
              </View>
            )}
            
            <Button title="Close" onPress={() => setAltModalVisible(false)} variant="secondary" />
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centerContainer: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...typography.h2,
    marginBottom: spacing.l,
  },
  content: {
    padding: spacing.l,
    paddingTop: spacing.xl,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  heroTitle: {
    ...typography.h2,
    marginBottom: spacing.m,
  },
  scoreCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 6,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  scoreText: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  sectionTitle: {
    ...typography.h2,
    marginBottom: spacing.xs,
    marginTop: spacing.l,
    color: colors.primary,
  },
  subtitle: {
    ...typography.body,
    color: colors.textLight,
    marginBottom: spacing.m,
  },
  card: {
    backgroundColor: 'transparent',
    marginBottom: spacing.xs,
  },
  swapsSection: {
    marginTop: spacing.s,
  },
  loggedFoodsContainer: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: spacing.m,
    marginTop: spacing.s,
  },
  loggedFoodItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    paddingVertical: spacing.s,
  },
  loggedFoodName: {
    ...typography.body,
    fontWeight: 'bold',
    color: colors.text,
  },
  loggedFoodDetail: {
    ...typography.bodySmall,
    color: colors.textLight,
  },
  swapIconBtn: {
    alignItems: 'center',
    padding: spacing.xs,
  },
  swapIconText: {
    ...typography.label,
    fontSize: 10,
    color: colors.secondary,
    marginTop: 2,
  },
  fixedFooter: {
    padding: spacing.m,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: Platform.OS === 'ios' ? spacing.xl : spacing.m,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.73)',
    justifyContent: 'center',
    padding: spacing.l,
  },
  modalContent: {
    backgroundColor: colors.surface,
    padding: spacing.l,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.l,
  },
  modalTitle: {
    ...typography.h3,
    color: colors.primary,
  },
  altList: {
    marginBottom: spacing.xl,
  },
  altItem: {
    backgroundColor: colors.surfaceHighlight,
    padding: spacing.m,
    borderRadius: 12,
    marginBottom: spacing.s,
  },
  altName: {
    ...typography.body,
    fontWeight: 'bold',
    color: colors.text,
  },
  altScore: {
    ...typography.bodySmall,
    color: colors.secondary,
    fontWeight: 'bold',
  },
  noAltText: {
    ...typography.body,
    color: colors.textLight,
    textAlign: 'center',
    marginVertical: 20,
  },
  promoCard: {
    backgroundColor: colors.surfaceHighlight,
    padding: spacing.l,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: spacing.xl,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  promoTitle: {
    ...typography.h3,
    color: colors.primary,
    marginTop: spacing.s,
  },
  promoText: {
    ...typography.bodySmall,
    color: colors.textLight,
    textAlign: 'center',
    marginVertical: spacing.m,
  },
});
