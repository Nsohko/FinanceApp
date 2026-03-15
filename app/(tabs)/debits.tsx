import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Platform, Pressable, StyleSheet, ScrollView } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { getDebits, type Debit } from '@/lib/db/queries';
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

export default function DebitsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [items, setItems] = useState<Debit[]>([]);

  useFocusEffect(
    useCallback(() => {
      setItems(getDebits());
    }, []),
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={styles.header}>
        <ThemedText type="title" style={[styles.title, { color: colors.text }]}>
          Debits
        </ThemedText>
        <ThemedText style={[styles.subtitle, { color: colors.icon }]}>
          Track your expenses, bills, and outgoing transactions
        </ThemedText>
      </ThemedView>

      {items.length === 0 ? (
        <Pressable onPress={() => router.push('/add-debit')}>
          <ThemedView
            style={[
              styles.emptyState,
              { backgroundColor: colors.card },
              cardShadow,
            ]}
            lightColor={colors.card}
            darkColor={colors.card}>
            <ThemedView style={[styles.iconWrapper, { backgroundColor: `${colors.primary}14` }]}>
              <IconSymbol name="doc.text.fill" size={40} color={colors.primary} />
            </ThemedView>
            <ThemedText type="subtitle" style={[styles.emptyTitle, { color: colors.text }]}>
              No debits yet
            </ThemedText>
            <ThemedText style={[styles.emptyDescription, { color: colors.icon }]}>
              Add your expenses and bills to monitor your spending and stay on top of payments.
            </ThemedText>
          </ThemedView>
        </Pressable>
      ) : (
        <ThemedView style={styles.list}>
          {items.map((item) => (
            <ThemedView
              key={item.id}
              style={[styles.itemCard, { backgroundColor: colors.card }, cardShadow]}
              lightColor={colors.card}
              darkColor={colors.card}>
              <ThemedText type="defaultSemiBold" style={{ color: colors.text }}>
                {item.name}
              </ThemedText>
              <ThemedText type="subtitle" style={{ color: colors.primary, marginTop: 4 }}>
                {formatCurrency(item.amount)}
              </ThemedText>
              {item.category && (
                <ThemedText style={{ color: colors.icon, fontSize: 13, marginTop: 2 }}>
                  {item.category}
                </ThemedText>
              )}
            </ThemedView>
          ))}
          <Pressable
            style={[styles.addButton, { backgroundColor: colors.primary }]}
            onPress={() => router.push('/add-debit')}>
            <IconSymbol name="plus" size={24} color="#fff" />
            <ThemedText type="defaultSemiBold" style={styles.addButtonText}>
              Add Debit
            </ThemedText>
          </Pressable>
        </ThemedView>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 28,
    paddingTop: 56,
    paddingBottom: 28,
  },
  title: {
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  emptyState: {
    marginHorizontal: 28,
    padding: 40,
    borderRadius: 20,
    alignItems: 'center',
    gap: 20,
    overflow: 'hidden',
  },
  iconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    textAlign: 'center',
    fontSize: 18,
  },
  emptyDescription: {
    textAlign: 'center',
    lineHeight: 24,
    fontSize: 15,
  },
  list: {
    marginHorizontal: 28,
    gap: 12,
    paddingBottom: 28,
  },
  itemCard: {
    padding: 20,
    borderRadius: 16,
    overflow: 'hidden',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 18,
    borderRadius: 16,
    marginTop: 8,
  },
  addButtonText: {
    color: '#fff',
  },
});
