import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  ScrollView,
  TextInput,
  useWindowDimensions,
  View,
  Modal,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import {
  getTotalBalance,
  getCombinedEntries,
  type AssetDebitEntry,
  type AssetFilters,
  type DebitFilters,
} from '@/lib/db/queries';
import { useColorScheme } from '@/hooks/use-color-scheme';

const cardShadow = Platform.select({
  ios: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
  },
  android: { elevation: 4 },
  default: {},
});

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

type KindFilter = 'all' | 'asset' | 'debit';

const ASSET_TYPES = ['all', 'bank', 'investment', 'cash', 'other'] as const;
const DEBIT_CATEGORIES = ['all', 'expense', 'bill', 'subscription', 'other'] as const;

export default function HomeScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { width } = useWindowDimensions();
  const isNarrow = width < 400;

  const [balance, setBalance] = useState(0);
  const [entries, setEntries] = useState<AssetDebitEntry[]>([]);

  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [assetType, setAssetType] = useState('');
  const [debitCategory, setDebitCategory] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [minDate, setMinDate] = useState('');
  const [maxDate, setMaxDate] = useState('');
  const [filtersVisible, setFiltersVisible] = useState(false);

  const activeFilterCount = [
    assetType.trim(),
    debitCategory.trim(),
    minAmount,
    maxAmount,
    minDate,
    maxDate,
  ].filter(Boolean).length;

  const applyFilters = useCallback(() => {
    setBalance(getTotalBalance());
    const af: AssetFilters = {};
    const df: DebitFilters = {};
    if (assetType.trim()) af.type = assetType.trim();
    if (debitCategory.trim()) df.category = debitCategory.trim();
    const min = parseFloat(minAmount);
    const max = parseFloat(maxAmount);
    if (!isNaN(min)) {
      af.minAmount = min;
      df.minAmount = min;
    }
    if (!isNaN(max)) {
      af.maxAmount = max;
      df.maxAmount = max;
    }
    const minD = minDate ? Math.floor(new Date(minDate).getTime() / 1000) : undefined;
    const maxD = maxDate ? Math.floor(new Date(maxDate).getTime() / 1000) : undefined;
    if (minD) {
      af.minDate = minD;
      df.minDate = minD;
    }
    if (maxD) {
      af.maxDate = maxD;
      df.maxDate = maxD;
    }
    setEntries(getCombinedEntries(af, df, kindFilter));
  }, [kindFilter, assetType, debitCategory, minAmount, maxAmount, minDate, maxDate]);

  // Run when filters change (including when user closes the filter modal)
  useEffect(() => {
    applyFilters();
  }, [applyFilters]);

  // Also refresh when screen gains focus (e.g. after adding entry from Add tab)
  useFocusEffect(
    useCallback(() => {
      applyFilters();
    }, [applyFilters]),
  );

  const clearFilters = () => {
    setAssetType('');
    setDebitCategory('');
    setMinAmount('');
    setMaxAmount('');
    setMinDate('');
    setMaxDate('');
  };

  const padding = isNarrow ? 16 : 24;

  const sheetHeight = Math.min(Dimensions.get('window').height * 0.75, 500);

  const FilterSheet = () => (
    <View style={styles.sheetContainer}>
      <View style={[styles.sheetHandleBar, { backgroundColor: colors.icon }]} />
      <View style={[styles.sheetHeader, { borderBottomColor: colors.border }]}>
        <Pressable onPress={clearFilters} hitSlop={16}>
          <ThemedText style={{ color: colors.primary, fontSize: 16, fontWeight: '600' }}>
            Clear all
          </ThemedText>
        </Pressable>
        <ThemedText type="subtitle" style={{ color: colors.text, fontSize: 18 }}>
          Filters
        </ThemedText>
        <Pressable onPress={() => setFiltersVisible(false)} hitSlop={16}>
          <ThemedText style={{ color: colors.primary, fontSize: 16, fontWeight: '600' }}>
            Done
          </ThemedText>
        </Pressable>
      </View>
      <ScrollView
        style={styles.sheetScroll}
        contentContainerStyle={styles.sheetContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.sheetSection}>
          <ThemedText type="subtitle" style={[styles.sheetLabel, { color: colors.icon }]}>
            Asset type
          </ThemedText>
          <View style={styles.chipRow}>
            {ASSET_TYPES.map((t) => (
              <Pressable
                key={t}
                onPress={() => setAssetType(t === 'all' ? '' : assetType === t ? '' : t)}
                style={[
                  styles.sheetChip,
                  {
                    backgroundColor: (t === 'all' && !assetType) || assetType === t ? colors.primary : colors.card,
                    borderColor: (t === 'all' && !assetType) || assetType === t ? colors.primary : colors.border,
                  },
                ]}>
                <ThemedText
                  style={{
                    color: (t === 'all' && !assetType) || assetType === t ? '#fff' : colors.text,
                    fontSize: 15,
                    fontWeight: '500',
                  }}>
                  {t === 'all' ? 'All' : t}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.sheetSection}>
          <ThemedText type="subtitle" style={[styles.sheetLabel, { color: colors.icon }]}>
            Debit category
          </ThemedText>
          <View style={styles.chipRow}>
            {DEBIT_CATEGORIES.map((c) => (
              <Pressable
                key={c}
                onPress={() => setDebitCategory(c === 'all' ? '' : debitCategory === c ? '' : c)}
                style={[
                  styles.sheetChip,
                  {
                    backgroundColor: (c === 'all' && !debitCategory) || debitCategory === c ? colors.primary : colors.card,
                    borderColor: (c === 'all' && !debitCategory) || debitCategory === c ? colors.primary : colors.border,
                  },
                ]}>
                <ThemedText
                  style={{
                    color: (c === 'all' && !debitCategory) || debitCategory === c ? '#fff' : colors.text,
                    fontSize: 15,
                    fontWeight: '500',
                  }}>
                  {c === 'all' ? 'All' : c}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.sheetSection}>
          <ThemedText type="subtitle" style={[styles.sheetLabel, { color: colors.icon }]}>
            Amount range
          </ThemedText>
          <View style={styles.sheetRow}>
            <TextInput
              style={[styles.sheetInput, { backgroundColor: colors.card, color: colors.text }]}
              placeholder="Min"
              placeholderTextColor={colors.icon}
              value={minAmount}
              onChangeText={setMinAmount}
              keyboardType="decimal-pad"
            />
            <ThemedText style={{ color: colors.icon, fontSize: 18 }}>–</ThemedText>
            <TextInput
              style={[styles.sheetInput, { backgroundColor: colors.card, color: colors.text }]}
              placeholder="Max"
              placeholderTextColor={colors.icon}
              value={maxAmount}
              onChangeText={setMaxAmount}
              keyboardType="decimal-pad"
            />
          </View>
        </View>

        <View style={styles.sheetSection}>
          <ThemedText type="subtitle" style={[styles.sheetLabel, { color: colors.icon }]}>
            Date range
          </ThemedText>
          <View style={styles.sheetRow}>
            <TextInput
              style={[styles.sheetInput, { backgroundColor: colors.card, color: colors.text }]}
              placeholder="From"
              placeholderTextColor={colors.icon}
              value={minDate}
              onChangeText={setMinDate}
            />
            <ThemedText style={{ color: colors.icon, fontSize: 18 }}>–</ThemedText>
            <TextInput
              style={[styles.sheetInput, { backgroundColor: colors.card, color: colors.text }]}
              placeholder="To"
              placeholderTextColor={colors.icon}
              value={maxDate}
              onChangeText={setMaxDate}
            />
          </View>
          <ThemedText style={{ color: colors.icon, fontSize: 12, marginTop: 6 }}>
            Use YYYY-MM-DD format
          </ThemedText>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={['top']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, { paddingHorizontal: padding }]}
        showsVerticalScrollIndicator={false}>
        <ThemedView style={[styles.header, { backgroundColor: colors.primary, marginHorizontal: -padding }]}>
          <ThemedText type="title" lightColor="#fff" darkColor="#fff" style={styles.greeting}>
            Welcome back
          </ThemedText>
          <ThemedText lightColor="rgba(255,255,255,0.88)" darkColor="rgba(255,255,255,0.88)" style={styles.subtitle}>
            Your financial overview
          </ThemedText>
        </ThemedView>

        <ThemedView
          style={[
            styles.card,
            { backgroundColor: colors.card },
            cardShadow,
          ]}
          lightColor={colors.card}
          darkColor={colors.card}>
          <ThemedText type="subtitle" style={[styles.cardTitle, { color: colors.icon }]}>
            Net Worth
          </ThemedText>
          <ThemedText
            type="title"
            style={[
              styles.balance,
              {
                color: balance >= 0 ? colors.success : colors.warning,
              },
            ]}>
            {formatCurrency(balance)}
          </ThemedText>
          <ThemedText style={{ color: colors.icon, marginTop: 6, fontSize: 14 }}>
            {balance === 0 ? 'Add entries to get started' : 'Assets − Debits'}
          </ThemedText>
        </ThemedView>

        {/* Type filter - always visible, horizontal chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.typeFilterRow}
          style={styles.typeFilterScroll}>
          {(['all', 'asset', 'debit'] as const).map((k) => (
            <Pressable
              key={k}
              onPress={() => setKindFilter(k)}
              style={[
                styles.typeChip,
                {
                  backgroundColor: kindFilter === k ? colors.primary : colors.card,
                  ...(kindFilter === k ? {} : cardShadow),
                },
              ]}>
              <ThemedText
                style={{
                  color: kindFilter === k ? '#fff' : colors.text,
                  fontSize: 15,
                  fontWeight: '600',
                }}>
                {k === 'all' ? 'All' : k === 'asset' ? 'Assets' : 'Debits'}
              </ThemedText>
            </Pressable>
          ))}
        </ScrollView>

        {/* Filter button - opens bottom sheet */}
        <Pressable
          onPress={() => setFiltersVisible(true)}
          style={[styles.filterButton, { backgroundColor: colors.card }, cardShadow]}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <View style={styles.filterButtonLeft}>
            <IconSymbol
              name="line.3.horizontal.decrease.circle"
              size={22}
              color={activeFilterCount > 0 ? colors.primary : colors.icon}
            />
            <ThemedText
              type="defaultSemiBold"
              style={{ color: activeFilterCount > 0 ? colors.primary : colors.text, marginLeft: 10 }}>
              Filters
            </ThemedText>
          </View>
          {activeFilterCount > 0 && (
            <View style={[styles.filterBadge, { backgroundColor: colors.primary }]}>
              <ThemedText style={styles.filterBadgeText}>{activeFilterCount}</ThemedText>
            </View>
          )}
        </Pressable>

        <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
          Entries
        </ThemedText>

        {entries.length === 0 ? (
          <ThemedView
            style={[styles.emptyState, { backgroundColor: colors.card }, cardShadow]}
            lightColor={colors.card}
            darkColor={colors.card}>
            <ThemedText style={{ color: colors.icon, textAlign: 'center' }}>
              No entries match your filters. Add assets or debits in the Add tab.
            </ThemedText>
          </ThemedView>
        ) : isNarrow ? (
          <View style={styles.cardList}>
            {entries.map((entry) => (
              <View
                key={`${entry.kind}-${entry.id}`}
                style={[
                  styles.entryCard,
                  {
                    backgroundColor: entry.kind === 'asset' ? `${colors.success}14` : `${colors.warning}14`,
                    borderLeftColor: entry.kind === 'asset' ? colors.success : colors.warning,
                  },
                ]}>
                <ThemedText type="defaultSemiBold" style={{ color: colors.text }} numberOfLines={1}>
                  {entry.name}
                </ThemedText>
                <ThemedText
                  type="subtitle"
                  style={{ color: entry.kind === 'asset' ? colors.success : colors.warning, marginTop: 4 }}>
                  {entry.kind === 'asset' ? '+' : '−'}
                  {formatCurrency(entry.amount)}
                </ThemedText>
                <ThemedText style={{ color: colors.icon, fontSize: 12, marginTop: 2 }} numberOfLines={1}>
                  {entry.kind === 'asset' ? (entry.type ?? '—') : (entry.category ?? '—')}
                </ThemedText>
              </View>
            ))}
          </View>
        ) : (
          <ThemedView style={[styles.table, { borderColor: colors.border }]}>
            <View style={[styles.tableHeader, { borderBottomColor: colors.border, backgroundColor: colors.card }]}>
              <ThemedText type="defaultSemiBold" style={[styles.colName, { color: colors.icon }]}>
                Name
              </ThemedText>
              <ThemedText type="defaultSemiBold" style={[styles.colAmount, { color: colors.icon }]}>
                Amount
              </ThemedText>
              <ThemedText type="defaultSemiBold" style={[styles.colType, { color: colors.icon }]}>
                Type
              </ThemedText>
            </View>
            {entries.map((entry) => (
              <View
                key={`${entry.kind}-${entry.id}`}
                style={[
                  styles.tableRow,
                  {
                    backgroundColor: entry.kind === 'asset' ? `${colors.success}12` : `${colors.warning}12`,
                    borderBottomColor: colors.border,
                  },
                ]}>
                <ThemedText type="default" style={[styles.colName, { color: colors.text }]} numberOfLines={1}>
                  {entry.name}
                </ThemedText>
                <ThemedText
                  type="defaultSemiBold"
                  style={[styles.colAmount, { color: entry.kind === 'asset' ? colors.success : colors.warning }]}>
                  {entry.kind === 'asset' ? '+' : '−'}
                  {formatCurrency(entry.amount)}
                </ThemedText>
                <ThemedText type="default" style={[styles.colType, { color: colors.icon }]} numberOfLines={1}>
                  {entry.kind === 'asset' ? (entry.type ?? '—') : (entry.category ?? '—')}
                </ThemedText>
              </View>
            ))}
          </ThemedView>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>

      <Modal
        visible={filtersVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setFiltersVisible(false)}>
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={() => setFiltersVisible(false)} />
          <View style={[styles.sheet, { backgroundColor: colors.background, height: sheetHeight }]}>
            <FilterSheet />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingTop: 12,
    paddingBottom: 24,
    gap: 16,
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    marginHorizontal: -24,
  },
  greeting: {
    color: '#fff',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    marginTop: 6,
    letterSpacing: 0.2,
  },
  card: {
    padding: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  cardTitle: {
    marginBottom: 4,
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  balance: {
    fontSize: 32,
    letterSpacing: -1,
  },
  typeFilterScroll: {
    marginHorizontal: -4,
  },
  typeFilterRow: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 4,
  },
  typeChip: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    minHeight: 44,
    justifyContent: 'center',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderRadius: 14,
    minHeight: 52,
  },
  filterButtonLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  filterBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  filterBadgeText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
  },
  sectionTitle: {
    marginTop: 8,
    fontSize: 17,
  },
  emptyState: {
    padding: 24,
    borderRadius: 16,
    overflow: 'hidden',
  },
  table: {
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
  },
  tableHeader: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    alignItems: 'center',
  },
  cardList: {
    gap: 10,
  },
  entryCard: {
    padding: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    minHeight: 72,
    justifyContent: 'center',
  },
  colName: {
    flex: 2,
    fontSize: 14,
  },
  colAmount: {
    flex: 1.2,
    fontSize: 14,
    textAlign: 'right',
  },
  colType: {
    flex: 1,
    fontSize: 12,
    textAlign: 'right',
  },
  // Modal / Sheet
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    width: '100%',
  },
  sheetContainer: {
    flex: 1,
    paddingBottom: 24,
  },
  sheetHandleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
    marginBottom: 8,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  sheetScroll: {
    flex: 1,
  },
  sheetContent: {
    padding: 20,
    paddingTop: 24,
    paddingBottom: 24,
  },
  sheetSection: {
    marginBottom: 24,
  },
  sheetLabel: {
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 12,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  sheetChip: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 22,
    borderWidth: 1.5,
  },
  sheetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sheetInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e5e5e5',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    minHeight: 48,
  },
});
