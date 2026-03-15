import { Platform, StyleSheet, ScrollView } from 'react-native';

import { IconSymbol } from '@/components/ui/icon-symbol';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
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

export default function DebitsScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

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
});
