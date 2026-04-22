import React, { useContext, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  SectionList,
  ActivityIndicator,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  Platform,
} from 'react-native';
import { Button } from '../components/Button';
import { NutriContext } from '../context/NutriContext';
import { FOOD_DATABASE, FOOD_GROUPS, FREQUENCIES, PORTIONS } from '../utils/constants';
import { colors, spacing, typography } from '../utils/theme';
import { Ionicons } from '@expo/vector-icons';

// ─── Selected Basket Chip ────────────────────────────────────────────────────
const SelectedChip = ({ food, onRemove }) => (
  <View style={styles.chip}>
    <Text style={styles.chipText} numberOfLines={1}>{food.name}</Text>
    <TouchableOpacity onPress={() => onRemove(food.id)} hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}>
      <Ionicons name="close-circle" size={16} color={colors.textLight} />
    </TouchableOpacity>
  </View>
);

// ─── Food Row (with inline frequency/portion pickers when selected) ─────────
const FoodRow = ({ food, isSelected, selectedData, onSelect, onRemove, onUpdate }) => (
  <View style={[styles.foodRowWrapper, isSelected && styles.foodRowWrapperSelected]}>
    {/* Main tap row */}
    <TouchableOpacity
      activeOpacity={0.7}
      style={styles.foodRow}
      onPress={() => isSelected ? onRemove(food.id) : onSelect(food)}
    >
      <View style={styles.foodRowLeft}>
        <View style={[styles.foodCheckbox, isSelected && styles.foodCheckboxActive]}>
          {isSelected && <Ionicons name="checkmark" size={12} color="#fff" />}
        </View>
        <Text style={[styles.foodName, isSelected && styles.foodNameSelected]}>
          {food.name}
        </Text>
      </View>
      {isSelected && (
        <View style={styles.addedBadge}>
          <Text style={styles.addedBadgeText}>Added</Text>
        </View>
      )}
    </TouchableOpacity>

    {/* Expanded pickers — only visible when selected */}
    {isSelected && selectedData && (
      <View style={styles.expandedContent}>
        {/* Frequency */}
        <Text style={styles.pickerLabel}>Frequency</Text>
        <View style={styles.pickerRow}>
          {FREQUENCIES.map(freq => (
            <TouchableOpacity
              key={freq}
              style={[styles.pickerChip, selectedData.frequency === freq && styles.pickerChipActive]}
              onPress={() => onUpdate(food.id, freq, selectedData.portion)}
            >
              <Text style={[styles.pickerChipText, selectedData.frequency === freq && styles.pickerChipTextActive]}>
                {freq}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Portion */}
        <Text style={styles.pickerLabel}>Portion Size</Text>
        <View style={styles.pickerRow}>
          {PORTIONS.map(port => (
            <TouchableOpacity
              key={port}
              style={[styles.pickerChip, selectedData.portion === port && styles.pickerChipActive]}
              onPress={() => onUpdate(food.id, selectedData.frequency, port)}
            >
              <Text style={[styles.pickerChipText, selectedData.portion === port && styles.pickerChipTextActive]}>
                {port}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    )}
  </View>
);

// ─── Group Header ────────────────────────────────────────────────────────────
const GroupHeader = ({ label, count, isOpen, onToggle }) => (
  <TouchableOpacity style={styles.sectionHeader} activeOpacity={0.8} onPress={onToggle}>
    <Text style={styles.sectionHeaderText}>{label}</Text>
    <View style={styles.sectionHeaderRight}>
      {count > 0 && (
        <View style={styles.sectionBadge}>
          <Text style={styles.sectionBadgeText}>{count}</Text>
        </View>
      )}
      <Ionicons
        name={isOpen ? 'chevron-up' : 'chevron-down'}
        size={16}
        color={colors.textLight}
      />
    </View>
  </TouchableOpacity>
);

// ─── Main Screen ─────────────────────────────────────────────────────────────
export const AssessmentScreen = ({ navigation }) => {
  const { selectedFoods, addFood, removeFood, updateFoodDetails, analyzeData, loading } = useContext(NutriContext);
  const [searchQuery, setSearchQuery] = useState('');
  const [openGroups, setOpenGroups] = useState(
    () => FOOD_GROUPS.reduce((acc, g) => ({ ...acc, [g.key]: true }), {})
  );

  const toggleGroup = useCallback((key) => {
    setOpenGroups(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const sections = FOOD_GROUPS.map(group => {
    const allItems = FOOD_DATABASE.filter(f => f.category === group.key);
    const filtered = searchQuery.trim()
      ? allItems.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()))
      : allItems;
    return {
      group,
      data: openGroups[group.key] ? filtered : [],
      allCount: filtered.length,
      selectedCount: selectedFoods.filter(f => allItems.some(a => a.id === f.id)).length,
    };
  }).filter(s => s.allCount > 0);

  const handleAnalyze = async () => {
    if (selectedFoods.length === 0) {
      Alert.alert('Empty Diet Log', 'Please select at least one food item before starting the analysis.');
      return;
    }
    const success = await analyzeData();
    if (success) {
      navigation.navigate('Results');
    } else {
      Alert.alert('Error', 'Calculating risk. Please ensure our backend engine is running.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* ── Fixed Header ─────────────────────── */}
      <View style={styles.header}>
        <Text style={styles.title}>Your Diet Log</Text>
        <Text style={styles.subtitle}>
          Select foods, then set how often you eat them and in what portion.
        </Text>

        {/* Search */}
        <View style={styles.searchContainer}>
          <Ionicons name="search-outline" size={18} color={colors.textLight} style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search any food…"
            placeholderTextColor={colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close" size={18} color={colors.textLight} />
            </TouchableOpacity>
          )}
        </View>

        {/* ── Selected Basket ─────────────────── */}
        {selectedFoods.length > 0 && (
          <View style={styles.basket}>
            <View style={styles.basketHeader}>
              <Ionicons name="basket-outline" size={15} color={colors.primary} />
              <Text style={styles.basketTitle}>
                {selectedFoods.length} item{selectedFoods.length !== 1 ? 's' : ''} selected
              </Text>
              <TouchableOpacity
                onPress={() => selectedFoods.slice().forEach(f => removeFood(f.id))}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <Text style={styles.clearAll}>Clear all</Text>
              </TouchableOpacity>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {selectedFoods.map(food => (
                <SelectedChip key={food.id} food={food} onRemove={removeFood} />
              ))}
            </ScrollView>
          </View>
        )}
      </View>

      {/* ── Grouped Food List ─────────────────── */}
      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
        renderSectionHeader={({ section }) => (
          <GroupHeader
            label={section.group.label}
            count={section.selectedCount}
            isOpen={openGroups[section.group.key]}
            onToggle={() => toggleGroup(section.group.key)}
          />
        )}
        renderItem={({ item }) => {
          const isSelected = selectedFoods.some(f => f.id === item.id);
          const selectedData = selectedFoods.find(f => f.id === item.id);
          return (
            <FoodRow
              food={item}
              isSelected={isSelected}
              selectedData={selectedData}
              onSelect={addFood}
              onRemove={removeFood}
              onUpdate={updateFoodDetails}
            />
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="search" size={32} color={colors.border} />
            <Text style={styles.emptyText}>No foods match "{searchQuery}"</Text>
          </View>
        }
      />

      {/* ── Footer CTA ───────────────────────── */}
      <View style={styles.footer}>
        {loading ? (
          <ActivityIndicator size="large" color={colors.primary} />
        ) : (
          <Button
            title={selectedFoods.length > 0 ? `Analyze ${selectedFoods.length} Food Items` : 'Select Foods to Continue'}
            onPress={handleAnalyze}
            variant={selectedFoods.length > 0 ? 'primary' : 'secondary'}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },

  // ── Header
  header: {
    paddingHorizontal: spacing.l,
    paddingTop: spacing.xl,
    paddingBottom: spacing.s,
  },
  title: { ...typography.h1, color: colors.primary, marginBottom: spacing.xs },
  subtitle: { ...typography.bodySmall, color: colors.textLight, marginBottom: spacing.m },

  // ── Search
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: spacing.m,
    paddingVertical: Platform.OS === 'ios' ? spacing.m : 4,
    marginBottom: spacing.m,
  },
  searchIcon: { marginRight: spacing.s },
  searchInput: { flex: 1, color: colors.text, fontSize: 15 },

  // ── Basket
  basket: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primaryDark || colors.border,
    padding: spacing.s,
    marginBottom: spacing.s,
  },
  basketHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.s,
  },
  basketTitle: { ...typography.label, color: colors.primary, flex: 1 },
  clearAll: { ...typography.label, color: '#EF4444', fontSize: 12 },
  chipRow: { flexDirection: 'row', gap: spacing.s, paddingBottom: 2 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: 20,
    paddingHorizontal: spacing.s,
    paddingVertical: 4,
    maxWidth: 150,
  },
  chipText: { ...typography.label, color: colors.primary, fontSize: 11, flexShrink: 1 },

  // ── Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.s,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginTop: spacing.xs,
  },
  sectionHeaderText: { ...typography.label, color: colors.text, fontSize: 13, fontWeight: '700' },
  sectionHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.s },
  sectionBadge: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  sectionBadgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },

  // ── Food Row
  foodRowWrapper: {
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  foodRowWrapperSelected: {
    backgroundColor: colors.surface,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
  },
  foodRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: spacing.m,
  },
  foodCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  foodCheckboxActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  foodName: { ...typography.body, color: colors.textLight, flex: 1, fontSize: 14 },
  foodNameSelected: { color: colors.text, fontWeight: '600' },
  addedBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
    backgroundColor: colors.primary + '22',
  },
  addedBadgeText: { color: colors.primary, fontSize: 11, fontWeight: '700' },

  // ── Expanded Frequency/Portion Pickers
  expandedContent: {
    paddingHorizontal: spacing.l,
    paddingBottom: spacing.m,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: spacing.s,
  },
  pickerLabel: {
    ...typography.label,
    color: colors.textLight,
    fontSize: 11,
    marginBottom: 6,
    marginTop: spacing.s,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  pickerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  pickerChip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  pickerChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  pickerChipText: { ...typography.bodySmall, color: colors.textLight, fontSize: 12 },
  pickerChipTextActive: { color: '#fff', fontWeight: 'bold' },

  // ── Empty State
  emptyState: { alignItems: 'center', paddingVertical: spacing.xxl, gap: spacing.m },
  emptyText: { ...typography.body, color: colors.textLight, textAlign: 'center' },

  // ── Footer
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.l,
    paddingVertical: spacing.m,
    paddingBottom: Platform.OS === 'ios' ? 28 : spacing.m,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
