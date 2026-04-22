import React, { useContext, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Dimensions, TouchableOpacity } from 'react-native';
import { Button } from '../components/Button';
import { colors, spacing, typography } from '../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import { NutriContext } from '../context/NutriContext';

import { ExperienceAnimation } from '../components/ExperienceAnimation';

const { width } = Dimensions.get('window');

export const HomeScreen = ({ navigation }) => {
  const { user, history, logout } = useContext(NutriContext);

  useEffect(() => {
    if (user) {
      // Delay ensures logout state has fully settled before we redirect,
      // preventing a race condition where stale user state bounces back to Dashboard.
      const timer = setTimeout(() => {
        navigation.replace('Dashboard');
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [user, navigation]);

  const latestScore = history.length > 0 ? history[0].overall_score * 100 : null;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        
        <View style={styles.topActions}>
          {user ? (
            <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
              <Ionicons name="log-out-outline" size={16} color={colors.accent} />
              <Text style={styles.logoutText}>Log Out</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.authLinks}>
              <TouchableOpacity onPress={() => navigation.navigate('Auth', { initialIsLogin: true })} style={styles.loginBtn}>
                <Text style={styles.loginText}>Log In</Text>
              </TouchableOpacity>
              <View style={styles.authDivider} />
              <TouchableOpacity onPress={() => navigation.navigate('Auth', { initialIsLogin: false })} style={styles.registerBtn}>
                <Text style={styles.registerText}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.heroSection}>
          <View style={styles.logoContainer}>
            <Ionicons name="analytics" size={40} color={colors.primary} />
          </View>
          <Text style={styles.title}>NutriSense AI</Text>
          <Text style={styles.tagline}>Precision Micro-Nutrient Intelligence.</Text>
        </View>

        {/* --- THE ANIMATED EXPERIENCE --- */}
        <View style={styles.animationSection}>
          <ExperienceAnimation />
          <Text style={styles.animationCaption}>Real-time nutritional risk simulation.</Text>
        </View>

        {user && (
          <View style={styles.personalizedSection}>
            <Text style={styles.sectionTitle}>Welcome back, {user.email.split('@')[0]}</Text>
            <View style={styles.summaryCard}>
              <View style={styles.scoreInfo}>
                <Text style={styles.summaryLabel}>Latest Risk Score</Text>
                <Text style={[styles.summaryScore, { color: latestScore > 30 ? colors.warning : colors.primary }]}>
                  {latestScore !== null ? `${latestScore.toFixed(1)}%` : 'N/A'}
                </Text>
              </View>
              <Button 
                title="View Dashboard" 
                variant="secondary" 
                onPress={() => navigation.navigate('Dashboard')} 
              />
            </View>
          </View>
        )}

        <View style={styles.featuresSection}>
            <Text style={styles.sectionTitle}>Key Intelligence</Text>
            <View style={styles.featureGrid}>
                <View style={styles.featureItem}>
                    <Ionicons name="leaf" size={24} color={colors.primary} />
                    <Text style={styles.featureText}>IFCT 2017 Library</Text>
                </View>
                <View style={styles.featureItem}>
                    <Ionicons name="wallet" size={24} color={colors.secondary} />
                    <Text style={styles.featureText}>Budget Swaps</Text>
                </View>
                <View style={styles.featureItem}>
                    <Ionicons name="share-social" size={24} color={colors.accent} />
                    <Text style={styles.featureText}>Similarity Match</Text>
                </View>
            </View>
        </View>

        <View style={styles.footer}>
          <Button
            title={user ? "Analyze My Diet Again" : "Check My Nutritional Risk"}
            onPress={() => navigation.navigate('Profile')}
            variant="primary"
          />
          {!user && (
            <Text style={styles.guestNote}>No account needed · Free · Takes 2 minutes</Text>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: spacing.l,
    paddingBottom: spacing.xxl,
  },
  topActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: spacing.m,
  },
  authLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.s,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  authDivider: {
    width: 1,
    height: 14,
    backgroundColor: colors.border,
  },
  loginBtn: {
    padding: spacing.xs,
  },
  loginText: {
    color: colors.textLight,
    fontWeight: 'bold',
    fontSize: 13,
  },
  registerBtn: {
    padding: spacing.xs,
  },
  registerText: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 13,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.m,
    paddingVertical: spacing.xs,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  logoutText: {
    color: colors.accent,
    fontWeight: 'bold',
    fontSize: 13,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  logoContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: spacing.xs,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  title: {
    ...typography.h1,
    color: colors.text,
    fontSize: 28,
  },
  tagline: {
    ...typography.bodySmall,
    color: colors.textLight,
    textAlign: 'center',
  },
  animationSection: {
    marginVertical: spacing.l,
    alignItems: 'center',
  },
  animationCaption: {
    ...typography.label,
    fontSize: 9,
    marginTop: spacing.s,
    color: colors.primary,
    opacity: 0.8,
  },
  personalizedSection: {
    marginBottom: spacing.xl,
    backgroundColor: colors.surface,
    padding: spacing.m,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.primaryDark,
  },
  summaryCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.s,
  },
  scoreInfo: {
    flex: 1,
  },
  summaryLabel: {
    ...typography.label,
    color: colors.textLight,
  },
  summaryScore: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  featuresSection: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    ...typography.h2,
    color: colors.text,
    marginBottom: spacing.m,
    fontSize: 20,
  },
  featureGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  featureItem: {
    alignItems: 'center',
    width: '30%',
    backgroundColor: colors.surface,
    padding: spacing.s,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featureText: {
    ...typography.label,
    fontSize: 8,
    marginTop: spacing.xs,
    color: colors.text,
    textAlign: 'center',
  },
  footer: {
    width: '100%',
  },
  guestNote: {
    textAlign: 'center',
    marginTop: 10,
    fontSize: 12,
    color: colors.textLight,
    letterSpacing: 0.3,
  },
});
