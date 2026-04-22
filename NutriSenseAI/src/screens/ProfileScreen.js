import React, { useContext } from 'react';
import { View, Text, TextInput, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { NutriContext } from '../context/NutriContext';
import { Button } from '../components/Button';
import { colors, spacing, typography } from '../utils/theme';
import { Ionicons } from '@expo/vector-icons';

export const ProfileScreen = ({ navigation }) => {
  const { userProfile, setUserProfile, user } = useContext(NutriContext);

  const updateProfile = (key, value) => {
    setUserProfile((prev) => ({ ...prev, [key]: value }));
  };

  // ── Logged-in users: skip demographics, go straight to Assessment
  if (user) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Ready to Assess?</Text>
            <Text style={styles.subtitle}>
              Your profile is already set up. We'll use the details from your account to personalize the analysis.
            </Text>
          </View>

          {/* Read-only profile summary */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Ionicons name="person-outline" size={18} color={colors.primary} />
              <Text style={styles.summaryLabel}>Name</Text>
              <Text style={styles.summaryValue}>{user.full_name || '—'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Ionicons name="calendar-outline" size={18} color={colors.primary} />
              <Text style={styles.summaryLabel}>Age</Text>
              <Text style={styles.summaryValue}>{userProfile.age || '—'} yrs</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Ionicons name="body-outline" size={18} color={colors.primary} />
              <Text style={styles.summaryLabel}>Sex</Text>
              <Text style={styles.summaryValue}>{userProfile.sex || '—'}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Ionicons name="barbell-outline" size={18} color={colors.primary} />
              <Text style={styles.summaryLabel}>Weight</Text>
              <Text style={styles.summaryValue}>{userProfile.weight || '—'} kg</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryRow}>
              <Ionicons name="wallet-outline" size={18} color={colors.primary} />
              <Text style={styles.summaryLabel}>Monthly Budget</Text>
              <Text style={styles.summaryValue}>₹{userProfile.budget || '—'}</Text>
            </View>
          </View>

          <Text style={styles.hint}>
            To update these details, edit your profile settings. 
            For now, tap below to select your food items and run the Micro-Nutrient Risk Analysis.
          </Text>

        </ScrollView>
        <View style={styles.fixedFooter}>
          <Button
            title="Select Foods & Analyze →"
            onPress={() => navigation.navigate('Assessment')}
            variant="primary"
          />
        </View>
      </SafeAreaView>
    );
  }

  // ── Guest users: collect demographics first
  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Your AI Profile</Text>
          <Text style={styles.subtitle}>
            Our Micro-Nutrient Risk engine needs a few basic details to calculate your precise hidden hunger risk.
          </Text>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Age</Text>
          <TextInput
            style={styles.input}
            value={userProfile.age}
            onChangeText={(text) => updateProfile('age', text)}
            keyboardType="numeric"
            placeholder="e.g. 25"
            placeholderTextColor={colors.textLight}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Biological Sex</Text>
          <View style={styles.row}>
            <View style={styles.flexBtn}>
              <Button
                title="Female"
                variant={userProfile.sex === 'female' ? 'primary' : 'secondary'}
                onPress={() => updateProfile('sex', 'female')}
              />
            </View>
            <View style={{ width: spacing.m }} />
            <View style={styles.flexBtn}>
              <Button
                title="Male"
                variant={userProfile.sex === 'male' ? 'primary' : 'secondary'}
                onPress={() => updateProfile('sex', 'male')}
              />
            </View>
          </View>
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Weight (kg)</Text>
          <TextInput
            style={styles.input}
            value={userProfile.weight}
            onChangeText={(text) => updateProfile('weight', text)}
            keyboardType="numeric"
            placeholder="e.g. 60"
            placeholderTextColor={colors.textLight}
          />
        </View>

        <View style={styles.formGroup}>
          <Text style={styles.label}>Monthly Diet Budget (INR)</Text>
          <TextInput
            style={styles.input}
            value={userProfile.budget}
            onChangeText={(text) => updateProfile('budget', text)}
            keyboardType="numeric"
            placeholder="e.g. 2000"
            placeholderTextColor={colors.textLight}
          />
          <Text style={styles.budgetHint}>Used to calculate cost-effective food swaps.</Text>
        </View>

      </ScrollView>
      <View style={styles.fixedFooter}>
        <Button
          title="Continue to Food Selection →"
          onPress={() => navigation.navigate('Assessment')}
          variant="primary"
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.l, paddingBottom: spacing.xxl },

  header: { marginBottom: spacing.xl, marginTop: spacing.m },
  title: { ...typography.h1, color: colors.primary, marginBottom: spacing.xs },
  subtitle: { ...typography.body, color: colors.textLight },

  // Logged-in summary card
  summaryCard: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.m,
    marginBottom: spacing.l,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.s,
    gap: spacing.s,
  },
  summaryLabel: { ...typography.body, color: colors.textLight, flex: 1 },
  summaryValue: { ...typography.body, color: colors.text, fontWeight: '700' },
  divider: { height: 1, backgroundColor: colors.border },
  hint: {
    ...typography.bodySmall,
    color: colors.textLight,
    marginBottom: spacing.xl,
    lineHeight: 20,
  },

  // Guest form
  formGroup: { marginBottom: spacing.l },
  label: { ...typography.label, marginBottom: spacing.s, color: colors.text },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: spacing.m,
    color: colors.text,
    fontSize: 16,
  },
  row: { flexDirection: 'row' },
  flexBtn: { flex: 1 },
  budgetHint: {
    ...typography.bodySmall,
    marginTop: spacing.xs,
    color: colors.primaryDark || colors.textLight,
  },

  fixedFooter: {
    padding: spacing.m,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: Platform.OS === 'ios' ? spacing.xl : spacing.m,
  },
});
