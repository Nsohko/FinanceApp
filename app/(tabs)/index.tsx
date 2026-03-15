import { router } from 'expo-router';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Platform, Pressable, StyleSheet, ScrollView } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { getTotalBalance } from '@/lib/db/queries';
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

export default function HomeScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [balance, setBalance] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setBalance(getTotalBalance());
    }, []),
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <ThemedView style={[styles.header, { backgroundColor: colors.primary }]}>
        <ThemedText type="title" lightColor="#fff" darkColor="#fff" style={styles.greeting}>
          Welcome back
        </ThemedText>
        <ThemedText lightColor="rgba(255,255,255,0.88)" darkColor="rgba(255,255,255,0.88)" style={styles.subtitle}>
          Your financial overview
        </ThemedText>
      </ThemedView>

      <ThemedView style={styles.content}>
        <ThemedView
          style={[
            styles.card,
            { backgroundColor: colors.card },
            cardShadow,
          ]}
          lightColor={colors.card}
          darkColor={colors.card}>
          <ThemedText type="subtitle" style={[styles.cardTitle, { color: colors.icon }]}>
            Total Balance
          </ThemedText>
          <ThemedText type="title" style={[styles.balance, { color: colors.primary }]}>
            {formatCurrency(balance)}
          </ThemedText>
          <ThemedText style={{ color: colors.icon, marginTop: 6, fontSize: 14 }}>
            {balance === 0 ? 'Add accounts to get started' : 'Net worth (assets − debits)'}
          </ThemedText>
        </ThemedView>

        <ThemedText type="subtitle" style={[styles.sectionTitle, { color: colors.text }]}>
          Quick actions
        </ThemedText>
        <ThemedView style={styles.actionsRow}>
          <Pressable onPress={() => router.push('/add-asset')}>
            <ThemedView
              style={[
                styles.actionCard,
                { backgroundColor: colors.card },
                cardShadow,
              ]}
              lightColor={colors.card}
              darkColor={colors.card}>
              <ThemedView style={[styles.iconCircle, { backgroundColor: `${colors.primary}18` }]}>
                <IconSymbol name="creditcard.fill" size={24} color={colors.primary} />
              </ThemedView>
              <ThemedText type="defaultSemiBold" style={[styles.actionLabel, { color: colors.text }]}>
                Add Asset
              </ThemedText>
            </ThemedView>
          </Pressable>
          <Pressable onPress={() => router.push('/add-debit')}>
            <ThemedView
              style={[
                styles.actionCard,
                { backgroundColor: colors.card },
                cardShadow,
              ]}
              lightColor={colors.card}
              darkColor={colors.card}>
              <ThemedView style={[styles.iconCircle, { backgroundColor: `${colors.primary}18` }]}>
                <IconSymbol name="doc.text.fill" size={24} color={colors.primary} />
              </ThemedView>
              <ThemedText type="defaultSemiBold" style={[styles.actionLabel, { color: colors.text }]}>
                Add Debit
              </ThemedText>
            </ThemedView>
          </Pressable>
        </ThemedView>
      </ThemedView>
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
    paddingBottom: 36,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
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
  content: {
    padding: 28,
    gap: 28,
    marginTop: -12,
  },
  card: {
    padding: 28,
    borderRadius: 20,
    overflow: 'hidden',
  },
  cardTitle: {
    marginBottom: 4,
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  balance: {
    fontSize: 38,
    letterSpacing: -1,
  },
  sectionTitle: {
    marginBottom: 12,
    fontSize: 18,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  actionCard: {
    flex: 1,
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    gap: 14,
    overflow: 'hidden',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionLabel: {
    textAlign: 'center',
    fontSize: 14,
  },
});
