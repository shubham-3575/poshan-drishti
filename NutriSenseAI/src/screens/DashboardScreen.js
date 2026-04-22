import React, { useContext, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { SwapCard } from '../components/SwapCard';
import { NutriContext } from '../context/NutriContext';
import { colors, spacing, typography } from '../utils/theme';
import { RiskBar } from '../components/RiskBar';
import { API_BASE_URL } from '../utils/constants';
import { Ionicons } from '@expo/vector-icons';
import axios from 'axios';

export const DashboardScreen = ({ navigation }) => {
  const { history, user, logout, token, userProfile } = useContext(NutriContext);

  const [recsVisible, setRecsVisible] = useState(false);
  const [recsLoading, setRecsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState(null);

  const averageScore = history.length > 0
    ? (history.reduce((acc, curr) => acc + curr.overall_score, 0) / history.length) * 100
    : 0;

  // Most recent assessment from history
  const latestAssessment = history.length > 0 ? history[0] : null;

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, Log Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
            navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
          },
        },
      ]
    );
  };

  const handleLoadRecommendations = async () => {
    if (recsVisible && recommendations) {
      setRecsVisible(false);
      return;
    }
    if (!latestAssessment) return;

    // Extract deficiencies at Moderate or High risk from the latest assessment
    const deficiencies = Object.entries(latestAssessment.deficiencies)
      .filter(([, data]) => data.risk === 'Moderate' || data.risk === 'High')
      .map(([name]) => name);

    if (deficiencies.length === 0) {
      Alert.alert(
        '🎉 Great News!',
        'Your latest assessment shows no significant deficiency risks. Keep up the healthy diet!'
      );
      return;
    }

    setRecsLoading(true);
    setRecsVisible(true);
    try {
      const res = await axios.post(`${API_BASE_URL}/food-swaps`, {
        deficiencies,
        monthly_budget: parseFloat(userProfile?.budget) || 2000,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRecommendations(res.data);
    } catch (err) {
      console.error('Recommendations error:', err.message);
      Alert.alert('Error', 'Could not fetch recommendations. Please try again.');
      setRecsVisible(false);
    } finally {
      setRecsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* ── Header ─────────────────────────── */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Welcome back 👋</Text>
            <Text style={styles.title}>{user?.full_name || user?.email?.split('@')[0]}</Text>
          </View>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color={colors.textLight} />
          </TouchableOpacity>
        </View>

        {/* ── Average Risk Summary ────────────── */}
        <Card style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Average Risk Score</Text>
          <Text style={[styles.summaryValue, { color: averageScore > 30 ? colors.warning : colors.primary }]}>
            {averageScore.toFixed(1)}%
          </Text>
          <Text style={styles.summaryDetail}>
            Based on your last {history.length} assessment{history.length !== 1 ? 's' : ''}.
          </Text>
        </Card>

        {/* ── Quick Recommendations ───────────── */}
        {latestAssessment && (
          <View style={styles.recsSection}>
            <TouchableOpacity
              style={styles.recsTrigger}
              activeOpacity={0.8}
              onPress={handleLoadRecommendations}
            >
              <View style={styles.recsTriggerLeft}>
                <Ionicons name="nutrition-outline" size={20} color={colors.primary} />
                <View>
                  <Text style={styles.recsTriggerTitle}>Smart Recommendations</Text>
                  <Text style={styles.recsTriggerSub}>Based on your most recent assessment</Text>
                </View>
              </View>
              {recsLoading
                ? <ActivityIndicator size="small" color={colors.primary} />
                : <Ionicons
                    name={recsVisible ? 'chevron-up' : 'chevron-forward'}
                    size={18}
                    color={colors.primary}
                  />
              }
            </TouchableOpacity>

            {/* Latest deficiency snapshot */}
            {recsVisible && !recsLoading && (
              <View style={styles.recsContent}>
                {/* Deficiency bars from latest assessment */}
                <Text style={styles.recsSubheading}>Latest Deficiency Profile</Text>
                <View style={styles.deficiencyCard}>
                  {Object.entries(latestAssessment.deficiencies).map(([nutrient, data]) => (
                    <RiskBar
                      key={nutrient}
                      nutrient={nutrient}
                      probability={data.probability}
                      risk={data.risk}
                    />
                  ))}
                </View>

                {/* Swap recommendations */}
                {recommendations?.recommendations?.length > 0 ? (
                  <>
                    <View style={styles.swapHeader}>
                      <Text style={styles.recsSubheading}>Budget-Optimized Food Swaps</Text>
                      <Text style={styles.swapCost}>
                        Est. ₹{recommendations.total_estimated_swap_cost?.toFixed(1)} extra / month
                      </Text>
                    </View>
                    {recommendations.recommendations.map((rec, idx) => (
                      <SwapCard
                        key={idx}
                        nutrient={rec.nutrient}
                        suggested_foods={rec.suggested_foods}
                      />
                    ))}
                  </>
                ) : recommendations ? (
                  <View style={styles.allGoodBox}>
                    <Ionicons name="checkmark-circle" size={32} color={colors.success} />
                    <Text style={styles.allGoodText}>No significant deficiency risks detected!</Text>
                  </View>
                ) : null}
              </View>
            )}
          </View>
        )}

        {/* ── Assessment History ──────────────── */}
        <Text style={styles.sectionTitle}>Assessment History</Text>
        {history.length > 0 ? (
          history.map((item) => (
            <Card key={item.id} style={styles.historyCard}>
              <View style={styles.historyHeader}>
                <Text style={styles.historyDate}>{new Date(item.timestamp).toLocaleDateString()}</Text>
                <Text style={[styles.historyScore, { color: item.overall_score * 100 > 30 ? colors.warning : colors.primary }]}>
                  Score: {(item.overall_score * 100).toFixed(1)}%
                </Text>
              </View>
              <View style={styles.divider} />
              {Object.entries(item.deficiencies).map(([name, data]) => (
                <View key={name} style={styles.nutrientRow}>
                  <Text style={styles.nutrientName}>{name.replace(/_/g, ' ')}</Text>
                  <Text style={[
                    styles.nutrientRisk,
                    { color: data.risk === 'Low' ? colors.success : data.risk === 'Moderate' ? colors.warning : colors.danger }
                  ]}>
                    {data.risk}
                  </Text>
                </View>
              ))}
            </Card>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="leaf-outline" size={36} color={colors.border} />
            <Text style={styles.emptyText}>No assessments saved yet.</Text>
            <Button
              title="Start Micro-Nutrient Risk Assessment"
              onPress={() => navigation.navigate('Profile')}
            />
          </View>
        )}

      </ScrollView>

      {/* ── Fixed Footer Action ──────────────────── */}
      <View style={styles.fixedFooter}>
        <Button
          title="Analyze Again"
          variant="primary"
          onPress={() => navigation.navigate('Profile')}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.l, paddingBottom: spacing.xxl },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.m,
    marginBottom: spacing.xl,
  },
  greeting: { ...typography.bodySmall, color: colors.textLight },
  title: { ...typography.h1, color: colors.text, marginTop: 2 },
  logoutBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Summary Card
  summaryCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    backgroundColor: colors.surfaceHighlight,
    marginBottom: spacing.l,
  },
  summaryLabel: { ...typography.label, color: colors.textLight },
  summaryValue: { fontSize: 48, fontWeight: 'bold', marginVertical: spacing.s },
  summaryDetail: { ...typography.bodySmall, color: colors.textLight },

  // Quick Recommendations
  recsSection: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primaryDark || colors.border,
    marginBottom: spacing.l,
    overflow: 'hidden',
  },
  recsTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.m,
  },
  recsTriggerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.m,
    flex: 1,
  },
  recsTriggerTitle: { ...typography.body, color: colors.text, fontWeight: '700' },
  recsTriggerSub: { ...typography.label, color: colors.textLight, fontSize: 11 },
  recsContent: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.m,
  },
  recsSubheading: {
    ...typography.label,
    color: colors.secondary || colors.primary,
    fontSize: 12,
    marginBottom: spacing.s,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  deficiencyCard: {
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: spacing.s,
    marginBottom: spacing.m,
  },
  swapHeader: { marginBottom: spacing.s },
  swapCost: { ...typography.bodySmall, color: colors.textLight },
  allGoodBox: {
    alignItems: 'center',
    paddingVertical: spacing.l,
    gap: spacing.s,
  },
  allGoodText: { ...typography.body, color: colors.success, textAlign: 'center' },

  // Section Title
  sectionTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.m,
    fontSize: 18,
  },

  // History Cards
  historyCard: { marginBottom: spacing.m },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.s,
  },
  historyDate: { ...typography.body, fontWeight: 'bold', color: colors.text },
  historyScore: { ...typography.label },
  divider: { height: 1, backgroundColor: colors.border, marginBottom: spacing.s },
  nutrientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  nutrientName: { ...typography.bodySmall, color: colors.textLight },
  nutrientRisk: { ...typography.bodySmall, fontWeight: 'bold' },

  // Empty State
  emptyState: {
    padding: spacing.xl,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 16,
    gap: spacing.m,
  },
  emptyText: { ...typography.body, color: colors.textLight },

  // Fixed Footer
  fixedFooter: {
    padding: spacing.m,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: Platform.OS === 'ios' ? spacing.xl : spacing.m, // safe area spacing
  },
});
